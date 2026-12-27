#!/usr/bin/env bash
# Deploy the site (Cloudflare Worker `preisser-solutions-site`, https://preissersolutions.com) from THIS machine.
# Run it through _workspace/tools/deploy.sh <repo dir> <sha> [--dry-run], which hands it CLOUDFLARE_API_TOKEN from the vault.
#   --dry-run  every check and the full build; nothing is uploaded.
set -euo pipefail
SHA_ARG="${1:?usage: deploy-from-clean-checkout.sh <sha on origin/main> [--dry-run]}"; DRY=0
case "${2:-}" in "") ;; --dry-run) DRY=1 ;; *) echo "unknown argument: $2" >&2; exit 2 ;; esac

REPO="$(cd "$(dirname "$0")/.." && pwd)"
WORKER="preisser-solutions-site"; HOST="https://preissersolutions.com"; GH_REPO="TylerPreisser/preisser-solutions"
export CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-af76b8aeaa433c3fd3c17ce77375062f}"
[ -n "${CLOUDFLARE_API_TOKEN:-}" ] || { echo "FATAL: run through _workspace/tools/deploy.sh <repo dir> <sha>" >&2; exit 1; }

LOCK="${TMPDIR:-/tmp}/preisser-solutions-deploy.lock"; exec 9>"$LOCK"
flock -n 9 || { echo "FATAL: another preisser-solutions deploy holds $LOCK" >&2; exit 1; }

# The sha is the tip of origin/main and its gate is green.
git -C "$REPO" fetch -q origin main
SHA="$(git -C "$REPO" rev-parse "${SHA_ARG}^{commit}")"
[ "$SHA" = "$(git -C "$REPO" rev-parse origin/main)" ] || { echo "FATAL: $SHA is not the tip of origin/main" >&2; exit 1; }
STATE="$(gh api "repos/$GH_REPO/commits/$SHA/status" --jq '[.statuses[] | select(.context=="ci-local")][0].state')"
[ "$STATE" = success ] || { echo "FATAL: $SHA has no green ci-local status (found '${STATE:-none}')" >&2; exit 1; }

SCRATCH="$(mktemp -d)"; WT="$SCRATCH/site"
git -C "$REPO" worktree add --detach "$WT" "$SHA" > /dev/null
trap 'git -C "$REPO" worktree remove --force "$WT" > /dev/null 2>&1 || true; rm -rf "$SCRATCH"' EXIT
cd "$WT"; TAG="${SHA:0:7}-$(date -u +%Y%m%dT%H%M%SZ)"

echo "== building $SHA ($TAG)"
npm ci --no-audit --no-fund > "$SCRATCH/npm-ci.log" 2>&1 || { cat "$SCRATCH/npm-ci.log"; exit 1; }
npm run build
[ -s dist/index.html ] && [ -s dist/404.html ] || { echo "FATAL: the build has no index.html or 404.html" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "FATAL: the build changed tracked files:" >&2; git status --short >&2; exit 1; }

PREV="$(npx wrangler deployments list --name "$WORKER" --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const d=JSON.parse(s.slice(s.indexOf("["))).sort((a,b)=>a.created_on<b.created_on?1:-1)[0];console.log(d.versions[0].version_id)})')"
[ -n "$PREV" ] || { echo "FATAL: cannot read the live version, so there is no rollback target" >&2; exit 1; }
ROLLBACK="python3 ~/.claude/tools/secrets.py env PS_ADMIN_ENV.cloudflare_api_token:CLOUDFLARE_API_TOKEN -- npx wrangler rollback $PREV --name $WORKER --yes"
echo "ROLLBACK: $ROLLBACK"
if [ "$DRY" = 1 ]; then npx wrangler deploy --dry-run; echo "DRY-RUN COMPLETE for $SHA; nothing was deployed"; exit 0; fi

npx wrangler deploy --tag "${SHA:0:7}" --message "$TAG"

# wrangler's exit 0 proves nothing: the live home page must be this build, byte for byte, and a missing asset a 404 no-store.
fail() { echo "FAILED: $1" >&2; echo "ROLLBACK: $ROLLBACK" >&2; exit 1; }
OK=0
for i in $(seq 1 12); do
  curl -sS -o "$SCRATCH/live.html" "$HOST/?cb=$TAG-$i" || true
  cmp -s "$SCRATCH/live.html" dist/index.html && { OK=1; break; }
  sleep 5
done
[ "$OK" = 1 ] || fail "$HOST does not serve this build"
HDR="$(curl -sSI "$HOST/_astro/does-not-exist-deploy-probe.js" | tr -d '\r')"
grep -q ' 404' <<< "$HDR" && grep -qi '^cache-control: no-store' <<< "$HDR" || fail "a missing asset is not a 404 no-store: $HDR"
echo "DEPLOYED $SHA ($TAG) to $HOST; previous version $PREV"
echo "ROLLBACK: $ROLLBACK"

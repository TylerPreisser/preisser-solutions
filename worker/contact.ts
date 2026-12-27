import { CONTACT_EMAIL } from "../src/data/site-config";
import type { Env } from "./types";

const DEFAULT_FROM = "Preisser Solutions <website@preissersolutions.com>";
const DEFAULT_TO = CONTACT_EMAIL;

const LIMITS = {
  name: 200,
  email: 320,
  phone: 60,
  company: 200,
  need: 200,
  timeline: 100,
  details: 5000,
} as const;

type FieldName = keyof typeof LIMITS;

const ATOM = "[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+";
const EMAIL_PATTERN = new RegExp(
  `^${ATOM}(?:\\.${ATOM})*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\\.)+[A-Za-z]{2,63}$`
);

const MAX_BODY_BYTES = 128 * 1024;

const ALLOWED_HOSTS = new Set([
  "preissersolutions.com",
  "www.preissersolutions.com",
  "preview.preissersolutions.com",
  "localhost",
  "127.0.0.1",
]);

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

function hostAllowed(value: string): boolean {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return (
      ALLOWED_HOSTS.has(host) ||
      host === "preisser-solutions.pages.dev" ||
      host.endsWith(".preisser-solutions.pages.dev")
    );
  } catch {
    return false;
  }
}

function fromOurSite(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite.toLowerCase() === "cross-site") return false;

  const origin = request.headers.get("origin");
  if (origin) return hostAllowed(origin);

  const referer = request.headers.get("referer");
  if (referer) return hostAllowed(referer);

  return false;
}

async function readCapped(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function clean(value: unknown, field: FieldName): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, LIMITS[field]);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

async function handlePost(request: Request, env: Env): Promise<Response> {
  if (!fromOurSite(request)) {
    return jsonResponse({ ok: false, error: "This request did not come from our site." }, 403);
  }

  let raw: string | null;
  try {
    raw = await readCapped(request);
  } catch {
    return jsonResponse({ ok: false, error: "Malformed request." }, 400);
  }
  if (raw === null) {
    return jsonResponse({ ok: false, error: "Request too large." }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return jsonResponse({ ok: false, error: "Malformed request." }, 400);
  }
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    return jsonResponse({ ok: false, error: "Malformed request." }, 400);
  }

  const record = payload as Record<string, unknown>;

  if (typeof record.website === "string" && record.website.trim() !== "") {
    return jsonResponse({ ok: true }, 200);
  }

  const name = clean(record.name, "name");
  const email = clean(record.email, "email");
  const phone = clean(record.phone, "phone");
  const company = clean(record.company, "company");
  const need = clean(record.need, "need");
  const timeline = clean(record.timeline, "timeline");
  const details = clean(record.details, "details");

  const missing: string[] = [];
  if (!name) missing.push("name");
  if (!email) missing.push("email");
  if (!need) missing.push("need");
  if (!details) missing.push("details");

  if (missing.length > 0) {
    return jsonResponse({ ok: false, error: "Missing required fields.", fields: missing }, 400);
  }

  if (hasControlChars(email) || !EMAIL_PATTERN.test(email)) {
    return jsonResponse({ ok: false, error: "Invalid email address.", fields: ["email"] }, 400);
  }

  if (!env.RESEND_API_KEY) {
    console.error("[contact] RESEND_API_KEY is not set on this environment");
    return jsonResponse({ ok: false, error: "Email is not configured." }, 503);
  }

  const rows: Array<[string, string]> = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "Not provided"],
    ["Company", company || "Not provided"],
    ["Needs", need],
    ["Timeline", timeline || "Not provided"],
  ];

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.6;color:#0A1628">
      <h2 style="margin:0 0 16px;font-size:18px">New enquiry from preissersolutions.com</h2>
      <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:20px">
        ${rows
          .map(
            ([label, value]) =>
              `<tr>
                 <td style="padding:4px 16px 4px 0;color:#697386;vertical-align:top;white-space:nowrap">${label}</td>
                 <td style="padding:4px 0"><strong>${escapeHtml(value)}</strong></td>
               </tr>`
          )
          .join("")}
      </table>
      <div style="padding:16px;background:#F6F9FC;border-radius:8px;border:1px solid #E6EBF1">
        <div style="color:#697386;margin-bottom:8px">Project details</div>
        <div style="white-space:pre-wrap">${escapeHtml(details)}</div>
      </div>
      <p style="margin-top:20px;color:#697386;font-size:13px">
        Reply directly to this email to answer ${escapeHtml(name)}.
      </p>
    </div>
  `;

  const text = [
    "New enquiry from preissersolutions.com",
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "Project details:",
    details,
  ].join("\n");

  let resendResponse: Response;
  try {
    resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM || DEFAULT_FROM,
        to: [env.CONTACT_TO || DEFAULT_TO],
        reply_to: email,
        subject: singleLine(`New enquiry: ${company || name}`),
        html,
        text,
      }),
      signal: AbortSignal.timeout(8_000),
    });
  } catch (error) {
    console.error("[contact] network failure calling Resend", error);
    return jsonResponse({ ok: false, error: "Could not reach the mail service." }, 502);
  }

  if (!resendResponse.ok) {
    const detail = await resendResponse.text().catch(() => "<unreadable>");
    console.error(`[contact] Resend rejected the send (${resendResponse.status}): ${detail}`);
    return jsonResponse({ ok: false, error: "The message could not be sent." }, 502);
  }

  return jsonResponse({ ok: true }, 200);
}

export async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method.toUpperCase() === "POST") {
    return handlePost(request, env);
  }
  return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
}

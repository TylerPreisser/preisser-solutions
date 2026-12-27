import { ProductScreen } from "../ProductScreen";
import { fixture, type MatchOutcome } from "@/data/demos/preisser-back-office";
import { usdCents } from "@/data/demos/_money";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "15 Mar 2026" formatted deterministically without Intl locale drift. */
function dayWords(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function outcomeOf(id: string): Extract<MatchOutcome, { kind: "queued" }> {
  const o = fixture.outcomes.find((x) => x.deposit.id === id);
  if (!o || o.kind !== "queued") {
    throw new Error(`[deposit-matcher] "${id}" is not a queued outcome`);
  }
  return o;
}

function CollisionRow({ ph }: { ph: boolean }) {
  const o = outcomeOf("d4");
  const exactInvoice = o.candidates.find((inv) => inv.totalCents === o.deposit.cents);
  if (!exactInvoice) throw new Error("[deposit-matcher] the collision row has no exact-match invoice");
  const rowCls = ph ? "bo-row bo-row--ph" : "bo-row bo-row--desk";
  const dateCls = ph ? "bo-row__date bo-row__date--ph" : "bo-row__date";
  return (
    <li className={rowCls} data-deposit={o.deposit.id}>
      <div className="bo-row__head">
        <span className="bo-row__name">{o.deposit.descriptor}</span>
        <span className={dateCls}>{dayWords(o.deposit.posted)}</span>
        <span className="bo-row__amount">{usdCents(o.deposit.cents)}</span>
        <div className="bo-row__controls">
          <span className="bo-action" tabIndex={-1} aria-hidden="true">
            Less
          </span>
        </div>
      </div>
      <div className="bo-detail">
        <div className="bo-reading">
          <p className="bo-reading__line">
            {exactInvoice.number} ({usdCents(exactInvoice.totalCents)}) &middot; likely
          </p>
          <p className="bo-reading__quote">&ldquo;{o.basis}&rdquo;</p>
          <span className="bo-action bo-action--go" tabIndex={-1} aria-hidden="true">
            It&apos;s invoice {exactInvoice.number}
          </span>
        </div>
      </div>
    </li>
  );
}

function CollapsedRow({ id, ph }: { id: string; ph: boolean }) {
  const o = outcomeOf(id);
  const rowCls = ph ? "bo-row bo-row--ph" : "bo-row bo-row--desk";
  const dateCls = ph ? "bo-row__date bo-row__date--ph" : "bo-row__date";
  return (
    <li className={rowCls} data-deposit={o.deposit.id}>
      <div className="bo-row__head">
        <span className="bo-row__name">{o.deposit.descriptor}</span>
        <span className={dateCls}>{dayWords(o.deposit.posted)}</span>
        <span className="bo-row__amount">{usdCents(o.deposit.cents)}</span>
        <div className="bo-row__controls">
          <span className="bo-action" tabIndex={-1} aria-hidden="true">
            Pick the invoice
          </span>
        </div>
      </div>
    </li>
  );
}

function ReviewGroup({ ph }: { ph: boolean }) {
  const homeless = fixture.homeless;
  return (
    <>
      <div className="bo-chips">
        <span className="bo-chip" data-active>
          Review
        </span>
        <span className="bo-chip">Books</span>
        <span className="bo-chip">Taxes</span>
        <span className="bo-chip">Log</span>
      </div>
      <div className="bo-group">
        <p className="bo-group__head">
          Money in without a home <span>&middot; {homeless.length}</span>
        </p>
        <ul className="bo-list">
          {homeless.map((o) =>
            o.reason === "collision" ? (
              <CollisionRow key={o.deposit.id} ph={ph} />
            ) : (
              <CollapsedRow key={o.deposit.id} id={o.deposit.id} ph={ph} />
            ),
          )}
        </ul>
      </div>
    </>
  );
}

/**
 * The Screen beat: "Money · Review" recreated, driven directly from
 * fixture.homeless so the row set and count never drift from the fixture.
 */
export function ReviewScreen() {
  return (
    <ProductScreen
      chrome="Money · Review"
      desk={<ReviewGroup ph={false} />}
      phone={<ReviewGroup ph={true} />}
    />
  );
}

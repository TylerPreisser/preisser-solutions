import { fixture, stages } from "@/data/demos/preisser-back-office";
import { usdCents } from "@/data/demos/_money";

function depositOf(id: string) {
  const d = fixture.deposits.find((x) => x.id === id);
  if (!d) throw new Error(`[deposit-matcher] no deposit "${id}"`);
  return d;
}

const readBeat = stages[0].beats.find((b) => b.id === "matching");

function captionOf(k: number): string {
  if (!readBeat || readBeat.kind !== "read") {
    throw new Error('[deposit-matcher] beat "matching" is not a read beat');
  }
  const step = readBeat.steps[k - 1];
  if (!step) throw new Error(`[deposit-matcher] read beat has no step ${k}`);
  return step.caption;
}

/**
 * The Read beat: five steps showing the matcher deciding on each bank row.
 * FIX-10: Step 1 immediately populates the white bank-feed box with all 5
 * incoming deposit rows (descriptor + amount) so Step 1 never looks like a
 * blank white box; steps 2 through 5 highlight each row and reveal its
 * high-contrast decision badge (Paid / Held for a person / Not posted yet).
 */
export function MatchingRead() {
  const d1 = depositOf("d1");
  const d2 = depositOf("d2");
  const d3 = depositOf("d3");
  const d4 = depositOf("d4");
  const d5 = depositOf("d5");

  return (
    <div className="bo-read">
      <div className="bo-read__head" data-stage-step="1" data-fx="rise">
        <span className="bo-read__title">Today&apos;s bank feed</span>
        <span className="bo-read__sub">5 deposits</span>
        <p className="bo-read__caption">{captionOf(1)}</p>
      </div>

      <div className="bo-read__row" data-bo-step="2">
        <span className="bo-read__name" data-stage-step="1" data-fx="rise">
          {d1.descriptor}
        </span>
        <span className="bo-read__amount" data-stage-step="1" data-fx="rise">
          {usdCents(d1.cents)}
        </span>
        <span className="bo-read__tag bo-read__tag--paid" data-stage-step="2" data-fx="pop">
          Paid
        </span>
        <p className="bo-read__caption" data-stage-step="2" data-fx="rise">
          {captionOf(2)}
        </p>
      </div>

      <div className="bo-read__row" data-bo-step="3">
        <span className="bo-read__name" data-stage-step="1" data-fx="rise">
          {d2.descriptor}
        </span>
        <span className="bo-read__amount" data-stage-step="1" data-fx="rise">
          {usdCents(d2.cents)}
        </span>
        <span className="bo-read__tag bo-read__tag--paid" data-stage-step="3" data-fx="pop">
          Paid
        </span>
        <p className="bo-read__caption" data-stage-step="3" data-fx="rise">
          {captionOf(3)}
        </p>
      </div>

      <div className="bo-read__row" data-bo-step="3">
        <span className="bo-read__name" data-stage-step="1" data-fx="rise">
          {d3.descriptor}
        </span>
        <span className="bo-read__amount" data-stage-step="1" data-fx="rise">
          {usdCents(d3.cents)}
        </span>
        <span className="bo-read__tag bo-read__tag--paid" data-stage-step="3" data-fx="pop">
          Paid
        </span>
        <p className="bo-read__caption" data-stage-step="3" data-fx="rise">
          {captionOf(3)}
        </p>
      </div>

      <div className="bo-read__row" data-bo-step="4">
        <span className="bo-read__name" data-stage-step="1" data-fx="rise">
          {d4.descriptor}
        </span>
        <span className="bo-read__amount" data-stage-step="1" data-fx="rise">
          {usdCents(d4.cents)}
        </span>
        <span className="bo-read__tag bo-read__tag--held" data-stage-step="4" data-fx="pop">
          Held for a person
        </span>
        <p className="bo-read__note" data-stage-step="4" data-fx="rise">
          This deposit matches an invoice, but the amount is also two smaller invoices combined.
        </p>
        <p className="bo-read__caption" data-stage-step="4" data-fx="rise">
          {captionOf(4)}
        </p>
      </div>

      <div className="bo-read__row" data-bo-step="5">
        <span className="bo-read__name" data-stage-step="1" data-fx="rise">
          {d5.descriptor}
        </span>
        <span className="bo-read__amount" data-stage-step="1" data-fx="rise">
          {usdCents(d5.cents)}
        </span>
        <span className="bo-read__tag bo-read__tag--wait" data-stage-step="5" data-fx="pop">
          Not posted yet
        </span>
        <p className="bo-read__caption" data-stage-step="5" data-fx="rise">
          {captionOf(5)}
        </p>
      </div>
    </div>
  );
}

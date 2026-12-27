import { fixture } from "@/data/demos/preisser-back-office";
import { usdCents } from "@/data/demos/_money";

function queuedOf(id: string) {
  const o = fixture.outcomes.find((x) => x.deposit.id === id);
  if (!o || o.kind !== "queued") {
    throw new Error(`[deposit-matcher] "${id}" is not a queued outcome`);
  }
  return o;
}

/**
 * The Caught beat: three refusal reasons matchDeposits() actually returns,
 * distinct from the collision already shown in the Read beat.
 * FIX-10: Cards render on solid #FFFBF0 surface with #4A3500 title (10.7:1 AA)
 * and #1E293B body (13.9:1 AA) so they stay crisp over both dark and light mats.
 */
export function HeldCards() {
  const noCounterparty = queuedOf("d6");
  const noExactAmount = queuedOf("d7");
  const unexplained = queuedOf("d8");

  return (
    <div className="bo-caught">
      <div className="bo-caught__card" data-bo-card="1" data-stage-step="1" data-fx="pop">
        <p className="bo-caught__title">A deposit with no name on it.</p>
        <p className="bo-caught__body">
          {noCounterparty.deposit.descriptor} for {usdCents(noCounterparty.deposit.cents)}. {noCounterparty.basis}
        </p>
      </div>
      <div className="bo-caught__card" data-bo-card="2" data-stage-step="2" data-fx="pop">
        <p className="bo-caught__title">A deposit that matches no open invoice for its client.</p>
        <p className="bo-caught__body">
          {noExactAmount.deposit.descriptor}, {usdCents(noExactAmount.deposit.cents)}. {noExactAmount.basis}
        </p>
      </div>
      <div className="bo-caught__card" data-bo-card="3" data-stage-step="3" data-fx="pop">
        <p className="bo-caught__title">A deposit that repeats one already paid.</p>
        <p className="bo-caught__body">
          {unexplained.deposit.descriptor}, {usdCents(unexplained.deposit.cents)}. {unexplained.basis}
        </p>
      </div>
    </div>
  );
}

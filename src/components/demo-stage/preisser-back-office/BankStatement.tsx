import { fixture } from "@/data/demos/preisser-back-office";
import { usdCents } from "@/data/demos/_money";

/**
 * Rows shown before the phone-only fold (back-office.css nth-of-type(n+5));
 * keep the two numbers in step.
 */
const VISIBLE_ROWS = 4;

/**
 * The Before beat: a bank statement beside a spreadsheet of open invoices,
 * plain paper rather than the ps-admin skin, so the recreated Screen beat
 * reads as a different thing entirely.
 */
export function BankStatement() {
  const moreDeposits = fixture.deposits.length - VISIBLE_ROWS;
  const moreInvoices = fixture.invoices.length - VISIBLE_ROWS;
  return (
    <div className="bo-paper">
      <div className="bo-paper__panel">
        <p className="bo-paper__head">Bank statement: deposits</p>
        {fixture.deposits.map((d) => (
          <div className="bo-paper__row" key={d.id}>
            <span>{d.descriptor}</span>
            <span className="bo-paper__amount">{usdCents(d.cents)}</span>
          </div>
        ))}
        {moreDeposits > 0 ? <p className="bo-paper__more">+{moreDeposits} more</p> : null}
      </div>
      <div className="bo-paper__panel">
        <p className="bo-paper__head">Ledger: open invoices</p>
        {fixture.invoices.map((i) => (
          <div className="bo-paper__row" key={i.number}>
            <span>
              {i.number}, {i.client}
            </span>
            <span className="bo-paper__amount">{usdCents(i.totalCents)}</span>
          </div>
        ))}
        {moreInvoices > 0 ? <p className="bo-paper__more">+{moreInvoices} more</p> : null}
      </div>
    </div>
  );
}

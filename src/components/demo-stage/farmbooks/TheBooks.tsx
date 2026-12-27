import { categoryIcon } from "./category-icons";
import { Doc } from "./icons";
import { HeroTotal } from "./HeroTotal";
import { money } from "./money";
import { MONTH, MONTH_BILLS, MONTH_TOTAL, monthFraction } from "@/data/demos/farmbooks";
import { business } from "@/data/demos/_invented";
import { ProductScreen } from "../ProductScreen";

function LedgerRow({ label, amount, bills, step }: { label: string; amount: number; bills: number; step: number }) {
  const Icon = categoryIcon(label);
  const pct = monthFraction(amount) * 100;
  return (
    <div className="fb-books__row">
      <span
        className="fb-books__fill"
        data-stage-step={step}
        data-fx="sweep"
        style={{ width: `${pct}%` }}
        aria-hidden="true"
      />
      <span className="fb-books__icon">
        <Icon size={17} strokeWidth={2} />
      </span>
      <span className="fb-books__meta">
        <span className="fb-books__label">{label}</span>
        <span className="fb-books__count">{bills === 1 ? "1 bill" : `${bills} bills`}</span>
      </span>
      <span className="fb-books__amount fb-tnum">{money(amount, { show: true, exact: true })}</span>
    </div>
  );
}

function MonthRollup() {
  return (
    <div className="fb-books-wrap">
      <div className="fb-books">
        <p className="fb-eyebrow">June</p>
        <p className="fb-books__farm">{business("coyote-draw-farms").name}</p>
        <div className="fb-books__total">
          <HeroTotal value={MONTH_TOTAL} show exact />
        </div>
        <p className="fb-books__bills">
          <Doc size={16} className="fb-books__bills-icon" aria-hidden />
          {`${MONTH_BILLS} bills`}
        </p>

        <p className="fb-eyebrow fb-books__subhead">Where it went</p>
        <div className="fb-books__ledger">
          {MONTH.map((row, i) => (
            <LedgerRow key={row.label} label={row.label} amount={row.amount} bills={row.bills} step={i + 1} />
          ))}
        </div>

        <p className="fb-books__foot">At year end your CPA gets one file, built from the bills themselves.</p>
      </div>
    </div>
  );
}

export function TheBooks() {
  return <ProductScreen chrome="FarmBooks · Month" tag="Demonstration data" desk={<MonthRollup />} />;
}

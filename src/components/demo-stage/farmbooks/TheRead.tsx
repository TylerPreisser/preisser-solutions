import type { ReactNode } from "react";
import {
  READ_LINES,
  READ_LINE_SUM,
  READ_LINE_SUM_CENTS,
  READ_PRINTED_TOTAL,
  READ_REGIONS,
  READ_SORTED,
  READ_STEP_BODIES,
  TICKET_ALT,
  TICKET_SRC,
  type ReadRegion,
} from "@/data/demos/farmbooks";
import { money } from "./money";
import { ProductScreen } from "../ProductScreen";
import { ReadFollow } from "./ReadFollow";

const USD = (n: number) => money(n, { exact: true });

const boxStyle = (b: ReadRegion["box"]) => ({
  left: `${b.x * 100}%`,
  top: `${b.y * 100}%`,
  width: `${b.w * 100}%`,
  height: `${b.h * 100}%`,
});

function PanelHead({ children }: { children: ReactNode }) {
  return <p className="fb-eyebrow">{children}</p>;
}

function Body({ children }: { children: ReactNode }) {
  return <p className="fb-read__body">{children}</p>;
}

function Card({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <div className="fb-read__card" data-fb-card={step}>
      <PanelHead>{title}</PanelHead>
      <div data-stage-step={step} data-fx="ghost">
        {children}
      </div>
    </div>
  );
}

function CameraCheckCard() {
  return (
    <Card step={1} title="Before the shutter will fire">
      <Body>{READ_STEP_BODIES[0]}</Body>
      <ul className="fb-read__checks">
        {[
          ["Light", "Enough of it, and no glare across the paper."],
          ["Frame", "All four corners of the bill inside the shot."],
          ["Focus", "Sharp enough to read the smallest printed line."],
        ].map(([name, why]) => (
          <li key={name} className="fb-read__check-item">
            <p className="fb-read__check-name">{name}</p>
            <p className="fb-read__check-why">{why}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function FieldTable({ rows, title, body }: { rows: readonly ReadRegion[]; title: string; body: string }) {
  const step = rows[0]?.step ?? 1;
  return (
    <Card step={step} title={title}>
      <Body>{body}</Body>
      <dl className="fb-read__dl">
        {rows.map((r) => (
          <div key={r.id} className="fb-read__dl-row">
            <dt className="fb-read__dt">{r.label}</dt>
            <dd className={`fb-read__dd${r.num ? " fb-display-num" : ""}`}>{r.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function CategoryCard() {
  return (
    <Card step={4} title="Where each line went">
      <Body>{READ_STEP_BODIES[3]}</Body>
      <ul className="fb-read__cat-list">
        {READ_SORTED.map((row, i) => (
          <li key={row.printed} className="fb-read__cat-item">
            <div className="fb-read__cat-left">
              <p className="fb-read__printed">{row.printed}</p>
              <p className="fb-read__cat-name">{row.category}</p>
            </div>
            <p className="fb-read__cat-amt fb-display-num">{USD(row.amount)}</p>
            <span className="sr-only">{`Line ${i + 1}`}</span>
          </li>
        ))}
      </ul>
      <p className="fb-read__note">
        Co-op shorthand gets translated. The words the vendor printed are kept beside the reading.
      </p>
    </Card>
  );
}

interface TapeRow {
  label: string;
  value: string | null;
  quiet: boolean;
  rule?: boolean;
  count?: boolean;
}

function ArithmeticTape() {
  const rows: TapeRow[] = [
    ...READ_SORTED.map((row) => ({ label: row.category, value: USD(row.amount), quiet: true })),
    { label: "Four lines, added up", value: null, quiet: false, count: true },
    { label: "Total printed on the bill", value: USD(READ_PRINTED_TOTAL), quiet: false, rule: true },
  ];
  return (
    <Card step={5} title="The arithmetic">
      <Body>{READ_STEP_BODIES[4]}</Body>
      <dl className="fb-read__dl">
        {rows.map((r) => (
          <div
            key={r.label}
            className={`fb-read__tape-row${r.quiet ? "" : " fb-read__tape-row--summary"}${r.rule ? " fb-read__tape-row--rule" : ""}`}
          >
            <dt className={`fb-read__dt${r.quiet ? " fb-read__dt--quiet" : ""}`}>{r.label}</dt>
            {r.count ? (
              <dd
                className="fb-read__dd fb-read__dd--strong fb-display-num"
                data-stage-step={5}
                data-count-to={READ_LINE_SUM_CENTS}
                data-count-format="usd-cents"
              >
                {USD(READ_LINE_SUM)}
              </dd>
            ) : (
              <dd
                className={`fb-read__dd fb-display-num ${r.quiet ? "fb-read__dd--quiet" : "fb-read__dd--strong"}`}
              >
                {r.value}
              </dd>
            )}
          </div>
        ))}
      </dl>
      <div className="fb-read__diff">
        <span className="fb-read__diff-val fb-display-num">Difference {USD(0)}</span>
        <span className="fb-read__diff-label">the lines match the printed total</span>
      </div>
      <p className="fb-read__note">
        If these two disagree by more than two cents, the bill stops and waits for you.
      </p>
    </Card>
  );
}

function BooksCard() {
  return (
    <Card step={6} title="In the books">
      <Body>{READ_STEP_BODIES[5]}</Body>
      <p className="fb-read__booked-total fb-display-num">{USD(READ_PRINTED_TOTAL)}</p>
      <p className="fb-read__booked-sub">filed under four categories, from one photograph</p>
      <ul className="fb-read__booked-list">
        {READ_SORTED.map((row) => (
          <li key={row.category} className="fb-read__booked-row">
            <span className="fb-read__booked-cat">{row.category}</span>
            <span className="fb-read__booked-amt fb-display-num">{USD(row.amount)}</span>
          </li>
        ))}
      </ul>
      <p className="fb-read__booked-foot">
        You typed none of it, and the bill it came from is one tap away for as long as you keep the farm.
      </p>
    </Card>
  );
}

const VENDOR_ROWS = READ_REGIONS.filter((r) => ["vendor", "date", "invoice"].includes(r.id));

export function TheRead() {
  return <ProductScreen chrome="FarmBooks · Read" tag="Demonstration data" desk={<ReadDesk />} />;
}

function ReadDesk() {
  return (
    <div className="fb-read">
      <ReadFollow />
      <div className="fb-read__cover" aria-hidden="true" />
      <div className="fb-read__photo-sticky">
        <div className="fb-read__photo">
          <img src={TICKET_SRC} alt={TICKET_ALT} loading="lazy" decoding="async" />
          {READ_REGIONS.map((r) => (
            <span
              key={r.id}
              className="fb-read__box"
              data-stage-step={r.step}
              data-fx="pop"
              style={boxStyle(r.box)}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
      <div className="fb-read__cards">
        <CameraCheckCard />
        <FieldTable rows={VENDOR_ROWS} title="On the ticket" body={READ_STEP_BODIES[1]} />
        <FieldTable rows={READ_LINES} title="Every line" body={READ_STEP_BODIES[2]} />
        <CategoryCard />
        <ArithmeticTape />
        <BooksCard />
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { Check, Doc, Ruler, Spreadsheet } from "./icons";
import { categoryIcon } from "./category-icons";
import { money } from "./money";
import { WORKBOOK, YEAR_VIEWS, yearLargest, type WorkbookRow, type YearView } from "@/data/demos/farmbooks";
import { ProductScreen } from "../ProductScreen";

const USD = (n: number) => money(n, { exact: true });

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="fb-year__tile">
      <p className="fb-eyebrow">{label}</p>
      <p className="fb-year__tile-val">{children}</p>
    </div>
  );
}

function Row({ row, view }: { row: WorkbookRow; view: YearView }) {
  const Icon = view === "categories" ? categoryIcon(row.name) : view === "fields" ? Ruler : Doc;
  const largest = yearLargest(view, false);
  const width = Math.max(0.03, Math.min(1, row.amount / largest));
  const rate = view === "fields" && row.acres ? row.amount / row.acres : null;
  return (
    <div className="fb-year__row">
      <span
        className="fb-year__row-fill"
        data-stage-step={1}
        data-fx="sweep"
        style={{ width: `${width * 100}%` }}
        aria-hidden="true"
      />
      <span className="fb-books__icon">
        <Icon size={17} strokeWidth={2} />
      </span>
      <span className="fb-books__meta">
        <span className="fb-year__row-name">{row.name}</span>
        {view === "fields" && (
          <span className="fb-year__row-sub fb-tnum">
            {row.acres ? `${row.acres.toFixed(1)} acres` : row.note}
            {rate !== null && <> · {USD(rate)}/ac</>}
          </span>
        )}
      </span>
      <span className="fb-year__row-amt fb-tnum">{USD(row.amount)}</span>
    </div>
  );
}

function CutPanel({ view }: { view: YearView }) {
  const active = YEAR_VIEWS.find((v) => v.id === view)!;
  const rows = WORKBOOK[view];
  return (
    <div className="fb-year__panel" data-fb-cut={view}>
      <p className="fb-year__blurb">{active.blurb}</p>
      <div className="fb-year__rows">
        {rows.map((row) => (
          <Row key={row.name} row={row} view={view} />
        ))}
      </div>
    </div>
  );
}

function YearDashboard() {
  return (
    <div className="fb-year">
      <div className="fb-year__head">
        <div className="fb-year__head-left">
          <p className="fb-eyebrow fb-eyebrow--wide fb-eyebrow--accent">{WORKBOOK.farm}</p>
          <p className="fb-year__period">{WORKBOOK.period}</p>
        </div>
        <span className="fb-year__xlsx-pill">
          <Spreadsheet size={15} strokeWidth={2} aria-hidden />
          Exports to .xlsx
        </span>
      </div>

      <div className="fb-year__tiles">
        <Tile label="Total spent">{USD(WORKBOOK.totalSpent)}</Tile>
        <Tile label="Line items">{WORKBOOK.lineItems}</Tile>
        <Tile label="Documents read">{WORKBOOK.documents}</Tile>
        <Tile label="Acres tracked">{WORKBOOK.acres.toFixed(0)}</Tile>
      </div>

      <input type="radio" name="fb-year-cut" id="fb-cut-categories" className="ps-visually-hidden" defaultChecked />
      <input type="radio" name="fb-year-cut" id="fb-cut-vendors" className="ps-visually-hidden" />
      <input type="radio" name="fb-year-cut" id="fb-cut-fields" className="ps-visually-hidden" />
      <div className="fb-year__cut-bar" role="group" aria-label="How to slice the year">
        <label htmlFor="fb-cut-categories" className="fb-year__cut-label">
          By category
        </label>
        <label htmlFor="fb-cut-vendors" className="fb-year__cut-label">
          By vendor
        </label>
        <label htmlFor="fb-cut-fields" className="fb-year__cut-label">
          By field
        </label>
      </div>

      <div className="fb-year__panels">
        <CutPanel view="categories" />
        <CutPanel view="vendors" />
        <CutPanel view="fields" />
      </div>

      <div className="fb-year__footer">
        <span className="fb-year__footer-ok">
          <Check size={15} strokeWidth={2.6} aria-hidden />
          Every cut of the year adds to the same total
        </span>
        <span className="fb-year__footer-total fb-tnum">{USD(WORKBOOK.totalSpent)}</span>
      </div>
    </div>
  );
}

const EXPORT_COLUMNS: Record<YearView, string> = {
  categories: "Category",
  vendors: "Vendor",
  fields: "Field",
};

function ExportTable({ view }: { view: YearView }) {
  const rows = WORKBOOK[view];
  const isFields = view === "fields";
  const table = (
    <table className={`fb-year__export-table${isFields ? " fb-year__export-table--field" : ""}`}>
      <caption className="sr-only">{`FarmBooks-2026.xlsx, ${EXPORT_COLUMNS[view]} tab`}</caption>
      <thead>
        <tr>
          <th>{EXPORT_COLUMNS[view]}</th>
          {isFields && <th>Acres</th>}
          <th>Amount</th>
          {isFields && <th>$/acre</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <td>{row.name}</td>
            {isFields && <td className="fb-tnum">{row.acres ? row.acres.toFixed(1) : (row.note ?? "–")}</td>}
            <td className="fb-tnum">{USD(row.amount)}</td>
            {isFields && <td className="fb-tnum">{row.acres ? USD(row.amount / row.acres) : "–"}</td>}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th>Matches the ledger total</th>
          {isFields && <td />}
          <td className="fb-tnum">{USD(WORKBOOK.totalSpent)}</td>
          {isFields && <td />}
        </tr>
      </tfoot>
    </table>
  );
  if (!isFields) return table;
  return (
    <div className="fb-year__export-field-wrap">
      <div
        className="fb-year__export-scroller"
        data-stage-scroller
        role="region"
        aria-label="Field tab, at-a-glance export"
        tabIndex={0}
      >
        {table}
      </div>
      <p className="fb-year__export-hint">Swipe to see acres and cost per acre.</p>
    </div>
  );
}

function ExportPane() {
  return (
    <div className="fb-year__export">
      <div className="fb-year__export-head">
        <p className="fb-eyebrow fb-eyebrow--wide">What the year looks like as a file</p>
        <p className="fb-eyebrow fb-tnum">farm-books-2026.xlsx</p>
      </div>
      <p className="fb-year__export-intro">
        One workbook, a tab for each of the three questions above: category, vendor, field, rebuilt here as plain
        tables rather than a picture, so every figure stays reachable at any width.
      </p>
      <div className="fb-year__export-tables">
        <ExportTable view="categories" />
        <ExportTable view="vendors" />
        <ExportTable view="fields" />
      </div>
      <p className="fb-year__export-note">
        <strong>A sample export</strong>: this is what the file looks like, filled in with an invented farm and
        invented bills. No real client&apos;s books are pictured here.
      </p>
    </div>
  );
}

export function TheYear() {
  return (
    <div className="fb-year-stack">
      <ProductScreen chrome="FarmBooks · Your year" tag="Demonstration data" desk={<YearDashboard />} />
      <ProductScreen chrome="farm-books-2026.xlsx" tag="Demonstration data" desk={<ExportPane />} />
    </div>
  );
}

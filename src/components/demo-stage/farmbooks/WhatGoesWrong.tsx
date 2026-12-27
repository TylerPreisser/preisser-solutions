import {
  COOP_BILL,
  COOP_LINE_SUM,
  COOP_OVERCHARGE,
  COOP_PRINTED_TOTAL,
  RELIST_AMOUNT,
  RELIST_DOC,
  SHARE_APPLICATION,
  SHARE_FARM,
  SHARE_LANDOWNER,
} from "@/data/demos/farmbooks";
import { money } from "./money";
import { WheatAgent } from "./WheatAgent";

const USD = (n: number) => money(n, { exact: true });

function Money({ amount, tone = "" }: { amount: number; tone?: "" | "amber" | "muted" | "strike" }) {
  const cls = tone ? `fb-wrong__money fb-wrong__money--${tone}` : "fb-wrong__money";
  return <span className={cls}>{USD(amount)}</span>;
}

function ScenarioA() {
  return (
    <div className="fb-wrong__card">
      <p className="fb-wrong__title">The co-op billed you wrong.</p>
      <div data-stage-step={1} data-fx="ghost">
        <p className="fb-wrong__intro">
          Add up the co-op&rsquo;s own line items and you do not get the total printed at the bottom of their bill.
          The total is the number you would have paid.
        </p>
        <div className="fb-wrong__cols">
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">What the paper says</p>
            <div className="fb-wrong__paper">
              {COOP_BILL.map((row) => (
                <div key={row.label} className="fb-wrong__line">
                  <span className="fb-wrong__line-label">{row.label}</span>
                  <Money amount={row.amount} />
                </div>
              ))}
              <div className="fb-wrong__paper-total">
                <span>Total due</span>
                <Money amount={COOP_PRINTED_TOTAL} />
              </div>
            </div>
          </div>
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">What FarmBooks did</p>
            <p className="fb-wrong__did">
              The line amounts are added up and checked against the total printed on the bill, down to two cents.
              When the two disagree, the bill is held.
            </p>
            <div className="fb-wrong__inset">
              <div className="fb-wrong__math-row">
                <span>Sum of the line amounts</span>
                <Money amount={COOP_LINE_SUM} />
              </div>
              <div className="fb-wrong__math-row">
                <span>Total printed on the bill</span>
                <Money amount={COOP_PRINTED_TOTAL} />
              </div>
              <div className="fb-wrong__math-row fb-wrong__math-row--off">
                <span>Off by</span>
                <Money amount={COOP_OVERCHARGE} tone="amber" />
              </div>
            </div>
          </div>
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">Where it ends</p>
            <div className="fb-wrong__end-row">
              <WheatAgent state="flag" size={40} />
              <span className="fb-wrong__badge fb-wrong__badge--amber">1 bill needs your eyes</span>
            </div>
            <p className="fb-wrong__caption">
              The bill stops here and waits for you, so you find <Money amount={COOP_OVERCHARGE} /> before you pay it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScenarioB() {
  return (
    <div className="fb-wrong__card">
      <p className="fb-wrong__title">You were billed for ground you farm on shares.</p>
      <div data-stage-step={2} data-fx="ghost">
        <p className="fb-wrong__intro">
          The application is billed to you whole, because you are the one who ordered it. Two-thirds of that ground
          is not yours to pay for, and on the bill it looks exactly like your expense.
        </p>
        <div className="fb-wrong__cols">
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">What the paper says</p>
            <div className="fb-wrong__paper">
              <div aria-hidden="true" className="fb-wrong__bar-full" />
              <div className="fb-wrong__bar-meta">
                <span>Billed to you, in one invoice</span>
                <Money amount={SHARE_APPLICATION} />
              </div>
            </div>
          </div>
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">What FarmBooks did</p>
            <p className="fb-wrong__did">
              The expense is cut to the share you actually farm. The rest is recorded as money the landowner owes
              back to you.
            </p>
            <div className="fb-wrong__inset">
              <div aria-hidden="true" className="fb-wrong__bar-split">
                <span className="fb-wrong__bar-farm" />
                <span className="fb-wrong__bar-land" />
              </div>
              <dl className="fb-wrong__share-dl">
                <div className="fb-wrong__share-row">
                  <dt className="fb-wrong__share-dt">Your third, the only part that is your expense</dt>
                  <dd className="fb-wrong__share-dd">
                    <Money amount={SHARE_FARM} />
                  </dd>
                </div>
                <div className="fb-wrong__share-row">
                  <dt className="fb-wrong__share-dt fb-wrong__share-dt--muted">
                    The landowner&rsquo;s two-thirds, owed back to you
                  </dt>
                  <dd className="fb-wrong__share-dd">
                    <Money amount={SHARE_LANDOWNER} tone="muted" />
                  </dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">Where it ends</p>
            <span className="fb-wrong__badge fb-wrong__badge--ok">In the books</span>
            <p className="fb-wrong__caption">
              <Money amount={SHARE_LANDOWNER} /> comes off your expenses and onto what the landowner owes you.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScenarioC() {
  return (
    <div className="fb-wrong__card">
      <p className="fb-wrong__title">The same load, billed twice.</p>
      <div data-stage-step={3} data-fx="ghost">
        <p className="fb-wrong__intro">
          You send the ticket in the day the load comes. At the end of the month the co-op&rsquo;s statement bills
          you for that same load again.
        </p>
        <div className="fb-wrong__cols">
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">What the paper says</p>
            <div className="fb-wrong__paper-stack">
              {["Delivery ticket", "Co-op monthly statement"].map((sheet) => (
                <div key={sheet} className="fb-wrong__paper">
                  <p className="fb-wrong__part-label">{sheet}</p>
                  <div className="fb-wrong__doc-row">
                    <span className="fb-wrong__doc-code">{RELIST_DOC} · Fertilizer</span>
                    <Money amount={RELIST_AMOUNT} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">What FarmBooks did</p>
            <p className="fb-wrong__did">
              The second copy is matched to the load already in your books, and stops there.
            </p>
            <div className="fb-wrong__inset">
              <div className="fb-wrong__doc-row">
                <span className="fb-wrong__doc-code fb-wrong__doc-code--strike">{RELIST_DOC}</span>
                <Money amount={RELIST_AMOUNT} tone="strike" />
              </div>
              <p className="fb-wrong__caption">Already in the books: the statement line never posts.</p>
            </div>
          </div>
          <div className="fb-wrong__col">
            <p className="fb-wrong__part-label">Where it ends</p>
            <ul className="fb-wrong__relist-end">
              <li className="fb-wrong__relist-item">
                <p className="fb-wrong__relist-head">
                  That load costs you {USD(RELIST_AMOUNT)}, not {USD(RELIST_AMOUNT * 2)}.
                </p>
                <p className="fb-wrong__relist-sub">
                  Matched on the vendor, the amount and the date: same vendor, same amount, inside forty-five days.
                </p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WhatGoesWrong() {
  return (
    <div className="fb-wrong">
      <ScenarioA />
      <ScenarioB />
      <ScenarioC />
    </div>
  );
}

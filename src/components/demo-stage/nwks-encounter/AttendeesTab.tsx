import { useState } from "react";
import { ProductScreen } from "../ProductScreen";
import { StepNote } from "./StepNote";
import { ATTENDEES, attendeeName, attendeeTown, type Attendee } from "@/data/demos/nwks-encounter";

function initials(a: Attendee): string {
  const p = attendeeName(a).split(" ");
  return `${p[0]?.[0] ?? ""}${p[1]?.[0] ?? ""}`.toLowerCase();
}

function timesText(n: number): string {
  return n === 0 ? "first time" : `${n} time${n === 1 ? "" : "s"} before`;
}

function Facts({ items }: { items: readonly string[] }) {
  return (
    <>
      {items.map((f, i) => (
        <span key={f}>
          {i > 0 ? " · " : ""}
          <span className="nwks-fact">{f}</span>
        </span>
      ))}
    </>
  );
}

function registeredMeta(a: Attendee): string[] {
  const times = a.timesAttended === 0 ? "First time" : `${a.timesAttended} time${a.timesAttended === 1 ? "" : "s"} before`;
  return [times, attendeeTown(a), `Size ${a.shirtSize}`];
}

function Body() {
  const registered = ATTENDEES.filter((a) => a.status === "registered");
  const waitlist = ATTENDEES.filter((a) => a.status.startsWith("waitlist"));
  const dropped = ATTENDEES.filter((a) => a.status === "dropped");

  const [view, setView] = useState<"registered" | "waitlist" | "dropped">("registered");
  const [dropId, setDropId] = useState<string | null>(() => registered[registered.length - 1]?.personId ?? null);
  const [offered, setOffered] = useState<Set<string>>(new Set());

  return (
    <div className="nwks-body">
      <div className="nwks-row" style={{ justifyContent: "space-between" }}>
        <div className="nwks-seg" role="tablist" aria-label="Attendee views">
          <button type="button" role="tab" aria-selected={view === "registered"} onClick={() => setView("registered")}>
            Registered ({registered.length})
          </button>
          <button type="button" role="tab" aria-selected={view === "waitlist"} onClick={() => setView("waitlist")}>
            Wait List ({waitlist.length})
          </button>
          <button type="button" role="tab" aria-selected={view === "dropped"} onClick={() => setView("dropped")}>
            Dropped ({dropped.length})
          </button>
        </div>
        <button type="button" className="nwks-btn nwks-desk-only">
          Export ▾
        </button>
      </div>

      <StepNote tab="attendees" k={1} />
      <div className="nwks-roster" data-stage-step="1" data-fx="rise">
        {registered.map((a) => (
          <div className="nwks-r-row" key={a.personId}>
            <span className="nwks-avatar" aria-hidden="true">
              {initials(a)}
            </span>
            <div className="nwks-r-main">
              <div className="nwks-r-top">
                <span className="nwks-r-name">{attendeeName(a)}</span>
                <span className={`nwks-pill ${a.paid ? "nwks-pill--good" : "nwks-pill--warn"}`}>
                  {a.paid ? "Paid" : "Not paid"}
                </span>
              </div>
              <div className="nwks-r-meta">
                <Facts items={registeredMeta(a)} />
              </div>
            </div>
            <div className="nwks-r-actions">
              {a.paid ? null : (
                <button type="button" className="nwks-btn">
                  Mark paid
                </button>
              )}
              <button
                type="button"
                className="nwks-btn"
                onClick={() => setDropId(dropId === a.personId ? null : a.personId)}
              >
                Drop
              </button>
            </div>
            {dropId === a.personId ? (
              <div className="nwks-drop-box" data-stage-step="2" data-fx="rise">
                <textarea placeholder="Reason for the drop" />
                {a.wasAlreadyPaid ? (
                  <p className="nwks-pill nwks-pill--warn" style={{ width: "fit-content" }}>
                    Was already paid: dropping does not clear or refund it
                  </p>
                ) : null}
                <div className="nwks-row">
                  <button type="button" className="nwks-btn nwks-btn--primary" onClick={() => setDropId(null)}>
                    Confirm drop
                  </button>
                  <button type="button" className="nwks-btn" onClick={() => setDropId(null)}>
                    Cancel
                  </button>
                </div>
                <StepNote tab="attendees" k={2} />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <p className="nwks-h" data-stage-step="3" data-fx="ghost">
        Wait list
      </p>
      <StepNote tab="attendees" k={3} />
      <div className="nwks-roster" data-fx="rise">
        {waitlist.map((a) => {
          const isOffered = a.status === "waitlist-offered" || offered.has(a.personId);
          return (
            <div
              className="nwks-r-row"
              key={a.personId}
              data-stage-step={a.status === "waitlist-offered" ? "4" : "3"}
              data-fx="ghost"
            >
              <span className="nwks-avatar" aria-hidden="true">
                {initials(a)}
              </span>
              <div className="nwks-r-main">
                <div className="nwks-r-top">
                  <span className="nwks-r-name">{attendeeName(a)}</span>
                  <span className={`nwks-pill ${isOffered ? "nwks-pill--good" : "nwks-pill--warn"}`}>
                    {a.status === "waitlist-pending"
                      ? "Needs your decision"
                      : isOffered
                        ? "Offer sent"
                        : `No. ${a.waitlistPosition} in line`}
                  </span>
                </div>
                <div className="nwks-r-meta">
                  <Facts items={[`Waiting ${a.daysWaiting} days`, attendeeTown(a), timesText(a.timesAttended)]} />
                </div>
                {a.status === "waitlist-pending" && a.selfReportedTimes !== undefined ? (
                  <div className="nwks-r-meta nwks-r-flag">
                    He wrote {a.selfReportedTimes} times; the record shows {a.timesAttended}
                  </div>
                ) : null}
                {a.reasonForReturning ? <div className="nwks-quote">&ldquo;{a.reasonForReturning}&rdquo;</div> : null}
              </div>
              <div className="nwks-r-actions">
                {a.status === "waitlist-pending" ? (
                  <>
                    <button type="button" className="nwks-btn nwks-btn--primary">
                      Approve as attendee
                    </button>
                    <button type="button" className="nwks-btn">
                      Ask for a reason
                    </button>
                  </>
                ) : isOffered ? (
                  <span className="nwks-status-line">Awaiting his reply</span>
                ) : (
                  <button
                    type="button"
                    className="nwks-btn nwks-btn--primary"
                    onClick={() => setOffered((s) => new Set(s).add(a.personId))}
                  >
                    Give the seat
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <StepNote tab="attendees" k={4} />
      <p className="nwks-h">Dropped</p>
      <div className="nwks-roster">
        {dropped.map((a) => (
          <div className="nwks-r-row" key={a.personId}>
            <span className="nwks-avatar" aria-hidden="true">
              {initials(a)}
            </span>
            <div className="nwks-r-main">
              <div className="nwks-r-top">
                <span className="nwks-r-name">{attendeeName(a)}</span>
                {a.wasAlreadyPaid ? <span className="nwks-pill nwks-pill--warn">Was paid</span> : null}
              </div>
              <div className="nwks-r-meta">{a.droppedReason}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AttendeesScreen() {
  return <ProductScreen chrome="NWKS Admin · Attendees" tag="Recreation" desk={<Body />} />;
}

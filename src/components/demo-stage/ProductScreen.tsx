import type { ReactNode } from "react";

export function ProductScreen({
  chrome,
  tag,
  desk,
  phone,
  scroll,
}: {
  chrome: string;
  tag?: string;
  desk: ReactNode;
  phone?: ReactNode;
  scroll?: { label: string };
}) {
  return (
    <div className="demo-screen" data-demo-screen>
      <div className="demo-screen__chrome" aria-hidden="true">
        <span className="demo-screen__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="demo-screen__title">{chrome}</span>
        {tag ? <span className="demo-screen__tag">{tag}</span> : null}
      </div>
      {scroll ? (
        <div
          className="demo-screen__body demo-screen__scroller"
          data-stage-scroller
          role="region"
          aria-label={scroll.label}
          tabIndex={0}
        >
          {desk}
        </div>
      ) : (
        <div className="demo-screen__body" aria-hidden="true">
          <div className={phone ? "demo-screen__desk" : undefined}>{desk}</div>
          {phone ? <div className="demo-screen__phone">{phone}</div> : null}
        </div>
      )}
    </div>
  );
}

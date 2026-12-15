"use client";

import { useState } from "react";

export default function CollapsibleSection({ kicker, title, subtitle, badgeText, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="collapse-box">
      <button type="button" className="collapse-trigger" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <div>
          {kicker && <span className="collapse-kicker">{kicker}</span>}
          <div className="collapse-title">{title}</div>
          {subtitle && <div className="collapse-sub">{subtitle}</div>}
        </div>
        <span className="collapse-toggle-pill">
          {open ? "Hide −" : `${badgeText || "Expand"} +`}
        </span>
      </button>
      {open && <div className="collapse-body">{children}</div>}
    </div>
  );
}

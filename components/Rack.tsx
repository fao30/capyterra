"use client";

import { useEffect, useRef, useState } from "react";
import { createRack } from "@/lib/rackEngine";
import { products, SIZES, WA_NUMBER, formatPrice } from "@/lib/products";

import type { RackApi } from "@/lib/rackEngine";

export default function Rack() {
  const stageRef = useRef<HTMLDivElement>(null);
  const rack = useRef<RackApi | null>(null);
  const [active, setActive] = useState(0);
  const [pulled, setPulled] = useState<number | null>(null);
  const [size, setSize] = useState("L");
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!stageRef.current) return;
    rack.current = createRack(stageRef.current, products, {
      onActive: (i: number) => setActive(i),
      onPull: (i: number | null) => setPulled(i),
      onZoom: (z: number) => setZoom(z),
    });
    return () => rack.current?.destroy();
  }, []);

  const p = products[pulled ?? active];
  const waText = encodeURIComponent(
    p.soon
      ? `Hi Capyterra! Please let me know when the ${p.name} tee is released.`
      : `Hi Capyterra! I'd like to order the ${p.name} tee, size ${size}.`
  );
  const a = products[active];
  const waHref = WA_NUMBER
    ? `https://wa.me/${WA_NUMBER}?text=${waText}`
    : `https://wa.me/?text=${waText}`;

  return (
    <section className="shop" id="shop">
      <div ref={stageRef} className="stage" tabIndex={0} aria-label="Clothing rack. Drag left or right to browse, tap a shirt to pull it out." />

      {/* caption under the rack */}
      <div className={`rack-caption ${pulled !== null ? "is-hidden" : ""}`} aria-live="polite">
        <button className="arrow" onClick={() => rack.current?.prev()} aria-label="Previous shirt" disabled={active === 0}>←</button>
        <div className="caption-text" key={active}>
          <span className="count">{String(active + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}</span>
          <h2>{a.name}</h2>
          <p>{a.soon ? <span className="soon-badge">Coming soon</span> : a.country}</p>
          <button className="pull-btn" onClick={() => rack.current?.pullActive()}>{a.soon ? "Take a peek" : "Take it off the rack"}</button>
        </div>
        <button className="arrow" onClick={() => rack.current?.next()} aria-label="Next shirt" disabled={active === products.length - 1}>→</button>
      </div>
      <p className={`hint ${pulled !== null ? "is-hidden" : ""}`}>Drag the hangers left and right · tap or pull a shirt down to take a closer look</p>

      {/* zoom controls for the pulled shirt */}
      <div className={`zoom-bar ${pulled !== null ? "is-open" : ""}`} data-rk-ignore aria-hidden={pulled === null}>
        <button onClick={() => rack.current?.zoomOut()} disabled={zoom <= 1.01} aria-label="Zoom out">−</button>
        <span>{Math.round(zoom * 100)}%</span>
        <button onClick={() => rack.current?.zoomIn()} disabled={zoom >= 3.19} aria-label="Zoom in">+</button>
        {zoom > 1.01 && <button className="zoom-reset" onClick={() => rack.current?.resetZoom()}>Reset</button>}
      </div>

      {/* detail panel for the pulled shirt */}
      <aside className={`detail ${pulled !== null ? "is-open" : ""}`} aria-hidden={pulled === null} data-rk-ignore>
        <div className="detail-inner" key={pulled ?? -1}>
          <span className="eyebrow">{p.country}</span>
          <h2>{p.name}</h2>
          {p.soon ? (
            <>
              <span className="soon-badge">Coming soon</span>
              <p className="desc soon-desc">
                Next stop: {p.name}. This tee is still in its bag while we finish the pen-and-ink sketch of the city
                and choose a local saying for the back. Be the first to know when it lands on the rack.
              </p>
              <div className="actions">
                <a className="btn primary" href={waHref} target="_blank" rel="noreferrer">Notify me via WhatsApp</a>
              </div>
            </>
          ) : (
            <>
            <p className="saying">{p.saying}</p>
            <p className="meaning">{p.meaning}</p>
            <p className="landmarks">{p.landmarks}</p>
            <p className="desc">
              Oversized fit in heavyweight 20s combed cotton: thick, soft and structured. A detailed pen-and-ink sketch of {p.name} on the back,
              a small line icon on the chest, and our capybara woven label at the hem.
            </p>
            <div className="price">{formatPrice(p.price)}</div>
            <div className="sizes" role="radiogroup" aria-label="Size">
              {SIZES.map((s) => (
                <button key={s} role="radio" aria-checked={size === s} className={size === s ? "on" : ""} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
            <div className="actions">
              <a className="btn primary" href={waHref} target="_blank" rel="noreferrer">Order via WhatsApp</a>
              <button className="btn" onClick={() => rack.current?.flip()}>Turn around ↻</button>
            </div>
            </>
          )}
          <button className="back-link" onClick={() => rack.current?.release()}>← Put it back on the rack</button>
          <p className="tip">Tap the shirt or use + to zoom in · drag sideways to turn it around.</p>
        </div>
      </aside>
    </section>
  );
}

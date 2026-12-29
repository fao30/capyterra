// Capyterra clothing-rack engine.
// Framework-free: builds the hanging shirts inside `stage` and animates them
// with one requestAnimationFrame loop. Used by components/Rack.tsx.
//
//   const rack = createRack(stage, products, { onActive, onPull });
//   rack.go(i) · rack.next() · rack.prev() · rack.pull(i) · rack.release()
//   rack.flip() · rack.destroy()


export function createRack(stage, products, { onActive = () => {}, onPull = () => {}, onZoom = () => {}, hangerSrc = "/hanger.webp" } = {}) {
  const N = products.length;
  stage.classList.add("rk-stage");

  const rail = document.createElement("div");
  rail.className = "rk-rail";
  stage.appendChild(rail);

  const items = products.map((p, i) => {
    const el = document.createElement("div");
    el.className = p.soon ? "rk-item rk-soon" : "rk-item";
    el.dataset.index = String(i);
    el.innerHTML = `
      <div class="rk-swing">
        <img class="rk-hanger" src="${hangerSrc}" alt="" draggable="false">
        <div class="rk-tee">
          <img class="rk-face rk-front" src="${p.front}" alt="${p.name} tee, front" draggable="false">
          <img class="rk-face rk-back" src="${p.back}" alt="${p.name} tee, back" draggable="false">
          ${p.soon ? `<div class="rk-bag rk-bag-f"><span>CAPYTERRA</span></div><div class="rk-bag rk-bag-b"></div>` : ""}
        </div>
        ${p.soon ? `<div class="rk-tag" aria-hidden="true"><i></i><small>Coming soon</small><b>${p.name}</b></div>` : ""}
      </div>`;
    stage.appendChild(el);
    return {
      el,
      swing: el.querySelector(".rk-swing"),
      tee: el.querySelector(".rk-tee"),
      hanger: el.querySelector(".rk-hanger"),
      th: 0, om: 0,            // swing angle + angular velocity
      lag: 0, lagV: 0,         // fabric trailing behind the hanger
      drop: 1, dropV: 0,       // entrance animation (1 = above the stage)
      born: performance.now() + 250 + i * 110,
      pull: 0, pullV: 0,       // 0 = on the rack, 1 = pulled to the front
    };
  });

  // ---- state ----
  let pos = 0, vel = 0, target = 0;            // rack position in "hanger" units
  let pulled = -1;                              // index of pulled shirt, -1 = none
  let spin = 0, spinV = 0, spinTarget = 0;      // rotation of the pulled shirt (deg)
  let zoom = 1, zoomV = 0, zoomTarget = 1;      // magnification of the pulled shirt (1 = fit)
  let panX = 0, panY = 0;                       // pan while magnified (screen px)
  const ZMAX = 3.2;
  const pointers = new Map();
  let pinch = null;
  let active = -1;
  let W = 1, H = 1, k = 1, T = 330, wide = true;
  let raf = 0, alive = true;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const step = () => (110 + 40 * k) * k;         // px per hanger while dragging

  function measure() {
    const r = stage.getBoundingClientRect();
    W = r.width; H = r.height;
    wide = W > 860;
    const tee = clamp(Math.min(W * (wide ? 0.3 : 0.46), (H - 250) / 1.12), 150, 440);
    k = tee / 330; T = tee;
    stage.style.setProperty("--rk-tee", `${Math.round(tee)}px`);
  }
  const ro = new ResizeObserver(measure);
  ro.observe(stage);
  measure();

  // ---- pointer handling ----
  let drag = null;
  function itemFromEvent(e) {
    const el = e.target.closest?.(".rk-item");
    return el ? Number(el.dataset.index) : -1;
  }
  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest?.("[data-rk-ignore]")) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pulled >= 0 && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y), z0: zoomTarget };
      drag = null; return;
    }
    stage.setPointerCapture?.(e.pointerId);
    drag = {
      x0: e.clientX, y0: e.clientY, lx: e.clientX, lt: performance.now(),
      pos0: pos, spin0: spin, px0: panX, py0: panY, idx: itemFromEvent(e), axis: null, moved: false, pullDrag: 0,
    };
  }
  function onMove(e) {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      setZoom(pinch.z0 * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(pinch.d0, 1));
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.axis && Math.hypot(dx, dy) > 7) {
      drag.moved = true;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    const now = performance.now();
    if (pulled < 0) {
      if (drag.axis === "x") {
        pos = drag.pos0 - dx / step();
        if (pos < 0) pos = -Math.pow(-pos, 0.7) * 0.5;               // rubber band
        if (pos > N - 1) pos = N - 1 + Math.pow(pos - (N - 1), 0.7) * 0.5;
        const dt = Math.max(1, now - drag.lt);
        vel = (-(e.clientX - drag.lx) / step()) * (16 / dt);
      } else if (drag.axis === "y" && drag.idx === active && dy > 0) {
        drag.pullDrag = clamp(dy / (220 * k), 0, 1);                  // pull toward you
        items[active].pull = drag.pullDrag * 0.6;
      }
    } else if (zoomTarget > 1.01 && drag.moved) {
      panX = drag.px0 + dx; panY = drag.py0 + dy; clampPan();          // move around the close-up
    } else if (drag.axis === "x") {
      spin = drag.spin0 + dx * 0.6;                                   // turn the shirt
      spinTarget = spin;
    } else if (drag.axis === "y" && dy < -90) {
      drag = null; release();                                         // push it back
      return;
    }
    drag.lx = e.clientX; drag.lt = now;
  }
  function onUp(e) {
    pointers.delete(e.pointerId);
    if (pinch) { if (pointers.size < 2) pinch = null; drag = null; return; }
    if (!drag) return;
    const d = drag; drag = null;
    if (pulled < 0) {
      if (!d.moved) {                                                 // tap
        if (d.idx >= 0 && d.idx === active) pull(d.idx);
        else if (d.idx >= 0) go(d.idx);
      } else if (d.axis === "x") {
        target = clamp(Math.round(pos + vel * 9), 0, N - 1);
      } else if (d.axis === "y") {
        if (d.pullDrag > 0.35) pull(active);
      }
    } else {
      if (!d.moved) {
        if (d.idx === pulled) setZoom(zoomTarget > 1.01 ? 1 : 2.2); else if (zoomTarget > 1.01) setZoom(1); else release();
      } else if (d.axis === "x" && zoomTarget <= 1.01) {
        spinTarget = Math.round(spin / 180) * 180;
      }
    }
  }
  function onWheel(e) {
    if (pulled >= 0) { e.preventDefault(); setZoom(zoomTarget * Math.exp(-e.deltaY * 0.0022)); return; }
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!d) return;
    e.preventDefault();
    wheelAcc += d;
    if (Math.abs(wheelAcc) > 60) { go(target + Math.sign(wheelAcc)); wheelAcc = 0; }
  }
  let wheelAcc = 0;
  function onKey(e) {
    if (e.target.closest?.("input, textarea, select")) return;
    if (e.key === "ArrowRight") { pulled < 0 ? next() : (spinTarget += 180); }
    else if (e.key === "ArrowLeft") { pulled < 0 ? prev() : (spinTarget -= 180); }
    else if (e.key === "Enter" && pulled < 0 && e.target === stage) pull(active);
    else if ((e.key === "+" || e.key === "=") && pulled >= 0) setZoom(zoomTarget + 0.5);
    else if (e.key === "-" && pulled >= 0) setZoom(zoomTarget - 0.5);
    else if (e.key === "Escape") { if (zoomTarget > 1.01) setZoom(1); else release(); }
  }

  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);
  stage.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);

  // ---- actions ----
  function go(i) { if (pulled < 0) target = clamp(i, 0, N - 1); }
  function next() { go(target + 1); }
  function prev() { go(target - 1); }
  function pull(i) {
    if (i < 0 || i >= N) return;
    target = i; pulled = i; spinTarget = 0;
    stage.classList.add("rk-is-pulled");
    onPull(i);
  }
  function release() {
    if (pulled < 0) return;
    pulled = -1; spinTarget = Math.round(spin / 360) * 360; setZoom(1);
    stage.classList.remove("rk-is-pulled");
    onPull(null);
  }
  function clampPan() {
    const lim = (zoomTarget - 1) * T * 0.75;
    panX = clamp(panX, -lim, lim); panY = clamp(panY, -lim * 1.1, lim * 1.1);
  }
  function setZoom(z) {
    zoomTarget = clamp(z, 1, ZMAX);
    if (zoomTarget <= 1.001) { panX = 0; panY = 0; }
    clampPan();
    onZoom(zoomTarget);
  }
  function flip() { if (pulled >= 0) spinTarget = Math.round(spinTarget / 180) * 180 + 180; }

  // ---- frame loop ----
  function frame(now) {
    if (!alive) return;
    const dragging = drag && drag.axis === "x" && pulled < 0;
    if (!dragging) {
      const a = (target - pos) * 0.085;
      vel = (vel + a) * 0.78;
      pos += vel;
    }
    const a2 = clamp(Math.round(pos), 0, N - 1);
    if (a2 !== active) { active = a2; onActive(active); }

    spinV = (spinV + (spinTarget - spin) * 0.09) * 0.74;
    spin += spinV;
    zoomV = (zoomV + (zoomTarget - zoom) * 0.08) * 0.75;
    zoom += zoomV;
    stage.classList.toggle("rk-zoomed", zoomTarget > 1.01);

    let maxPull = 0;
    for (const it of items) maxPull = Math.max(maxPull, it.pull);

    const railY = H * 0.1;
    for (let i = 0; i < N; i++) {
      const it = items[i];
      // entrance: each hanger drops onto the rail
      if (now > it.born) {
        it.dropV = (it.dropV + (0 - it.drop) * 0.06) * 0.8;
        it.drop += it.dropV;
      }
      // pull spring
      const pTarget = i === pulled ? 1 : 0;
      if (!(drag && drag.axis === "y" && pulled < 0 && i === active)) {
        it.pullV = (it.pullV + (pTarget - it.pull) * 0.07) * 0.76;
        it.pull += it.pullV;
      }
      const p = clamp(it.pull, 0, 1.1);

      // rack layout: focused shirt gets room, the rest are packed side-on
      const d = i - pos, ad = Math.abs(d), s = Math.sign(d);
      const W1 = 260 * k, W2 = 64 * k;
      let x = s * (ad < 1 ? ad * W1 : W1 + (ad - 1) * W2);
      let ry = -s * Math.min(ad, 1) * 74;
      let z = -Math.min(ad, 1) * 160 - Math.max(ad - 1, 0) * 8;
      let y = railY - 0.028 * T - it.drop * (H * 0.9);

      // pulled to the front
      const big = wide ? Math.min(1.75, (H * 0.9) / (1.11 * T)) : Math.min(1.7, (H * 0.6) / (1.11 * T));
      const frontX = wide ? -W * 0.2 : 0;
      const frontY = wide ? H * 0.04 : H * 0.01;
      x = x * (1 - p) + frontX * p;
      y = y + (frontY - y) * p;
      z = z * (1 - p);
      ry = ry * (1 - p);
      const sc = 1 + (big - 1) * p;

      // swing like a hanger: lean against the motion, then settle
      const drive = reduce ? 0 : clamp(-vel * 260, -16, 16) * (1 - p);
      it.om += (drive - it.th) * 0.03 - it.om * 0.07;
      it.th += it.om;
      const idle = reduce ? 0 : Math.sin(now * 0.0011 + i * 1.7) * 0.7 * (1 - p);
      const drop = it.dropV * -40;

      const others = i === pulled ? 0 : maxPull;
      const fade = 1 - Math.min(ad, 6) * 0.07;
      // magnify around the middle of the shirt, then pan
      const cy = 0.55 * T, mag = i === pulled ? zoom : 1;
      const zt = i === pulled && Math.abs(zoom - 1) > 0.001
        ? ` translate(${panX / sc}px, ${panY / sc}px) translate(0px, ${cy}px) scale(${mag}) translate(0px, ${-cy}px)` : "";
      if (i === pulled) x *= 1 - clamp(zoom - 1, 0, 1);          // centre the shirt while magnified
      it.el.style.transform =
        `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) scale(${sc})${zt}`;
      it.el.style.zIndex = String(i === pulled || p > 0.05 ? 2000 : 1000 - Math.round(ad * 10));
      it.el.style.opacity = String(clamp(1 - others * 0.75, 0, 1));
      it.el.style.filter = `brightness(${fade})`;
      it.swing.style.transform = `rotateZ(${it.th + idle + drop}deg)`;
      const turn = i === pulled || p > 0.02 ? `rotateY(${spin * p}deg)` : "rotateY(0deg)";
      // the hem trails behind the shoulders like real fabric, then settles with a soft wobble
      const lagT = reduce ? 0 : clamp(vel * 140 + it.om * 2.2, -9, 9) * (1 - p) + (reduce ? 0 : spinV * 0.12 * p);
      it.lagV = (it.lagV + (lagT - it.lag) * 0.08) * 0.82;
      it.lag += it.lagV;
      const breathe = 1 + (reduce ? 0 : Math.sin(now * 0.0016 + i) * 0.004) - Math.abs(it.lag) * 0.002;
      it.tee.style.transform = `${turn} skewX(${it.lag}deg) scaleY(${breathe})`;
      it.hanger.style.transform = turn;
      it.el.classList.toggle("rk-active", i === active && pulled < 0);
    }
    rail.style.top = `${railY - 0.018 * T}px`;
    stage.style.setProperty("--rk-pull", String(maxPull));
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    go, next, prev, pull, release, flip,
    zoomIn: () => setZoom(zoomTarget + 0.6), zoomOut: () => setZoom(zoomTarget - 0.6), resetZoom: () => setZoom(1),
    pullActive: () => pull(active),
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("wheel", onWheel);
      stage.querySelectorAll(".rk-item, .rk-rail").forEach((n) => n.remove());
      stage.classList.remove("rk-stage", "rk-is-pulled");
    },
  };
}

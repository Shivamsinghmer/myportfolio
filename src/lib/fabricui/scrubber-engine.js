import { ClothDrop } from "./cloth-drop";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export class Scrubber {
  // the threads: how far the one under the pointer is drawn out (px), how wide
  // the swell is (px along the rail), how stiff each spring is, how much of its
  // speed it keeps (lower is calmer), and how strongly it's tied to its neighbours
  static WAVE = { reach: 26, spread: 30, stiff: 300, damp: 17, tie: 140, lit: 0.14 };
  // ms before the first card (0: at once; its picture is made as the pointer
  // comes onto the rail), and how long it stays once the pointer has gone
  // (crossing a gap doesn't drop it)
  static CARD = { delay: 0, linger: 160, gap: 14 };

  /**
   * @param {HTMLElement} root  the .scrub element
   * @param {{ orientation?: "vertical" | "horizontal", onSelect?: (index: number) => void }} [options]
   */
  constructor(root, { orientation = "vertical", onSelect } = {}) {
    this.root = root;
    this.onSelect = onSelect;
    this.rail = /** @type {HTMLElement} */ (root.querySelector(".scrub__rail"));
    this.reduce = matchMedia("(prefers-reduced-motion: reduce)");
    this.setOrientation(orientation);
    this.at = null;          // the pointer's place along the rail (px), or null when it's away
    this.hot = -1;           // the item the card is showing
    this.raf = 0;
    this.#cardInit();
    this.#read();
    // the card's picture, made ahead (the first one also loads the fonts it needs)
    if (this.ticks.length) { this.#fill(0); this.card.prerender(); }
    // items added, taken away or changed: read them again
    this.mo = new MutationObserver(() => this.#read());
    this.mo.observe(this.rail, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-title", "data-detail", "data-weight", "aria-current"] });
    this.ro = new ResizeObserver(() => this.#measure());
    this.ro.observe(this.rail);

    const o = { passive: true };
    // coming onto the rail: the nearest item's card picture starts being made now, so it's ready to drop
    this.rail.addEventListener("pointerenter", e => {
      if (e.pointerType === "touch" || this.cardRoot.hasAttribute("data-visible")) return;
      const i = this.#nearest(this.#along(e));
      if (i >= 0) { this.#fill(i); this.card.prerender(); }
    }, o);
    this.rail.addEventListener("pointermove", e => { if (e.pointerType !== "touch" || this.dragging) this.#point(e); }, o);
    this.rail.addEventListener("pointerleave", () => { if (!this.dragging) this.#away(); });
    this.rail.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      this.dragging = true;
      this.rail.setPointerCapture?.(e.pointerId);
      this.#point(e);
    });
    const end = e => {
      if (!this.dragging) return;
      this.dragging = false;
      const i = this.#nearest(this.#along(e));
      if (i >= 0) this.select(i);
      if (e.pointerType === "touch" || !this.rail.matches(":hover")) this.#away();
    };
    this.rail.addEventListener("pointerup", end);
    this.rail.addEventListener("pointercancel", () => { this.dragging = false; this.#away(); });
    // a click from the keyboard (Enter / Space on a tick): pointer clicks are handled on release
    this.rail.addEventListener("click", e => {
      const t = /** @type {HTMLElement} */ (e.target).closest(".scrub__tick");
      if (t && e.detail === 0) this.select(this.ticks.indexOf(t));
    });
    this.rail.addEventListener("keydown", e => this.#key(e));
    this.rail.addEventListener("focusin", e => {
      const t = /** @type {HTMLElement} */ (e.target).closest(".scrub__tick");
      if (!t || !t.matches(":focus-visible")) return;
      const i = this.ticks.indexOf(t);
      this.at = this.pos[i];
      this.#wake();
      this.#card(i, true);
    });
    this.rail.addEventListener("focusout", e => { if (!this.rail.contains(/** @type {Node} */ (e.relatedTarget))) this.#away(); });
  }

  /** @param {"vertical" | "horizontal"} o */
  setOrientation(o) {
    this.vertical = o !== "horizontal";
    this.root.dataset.orientation = this.vertical ? "vertical" : "horizontal";
    if (this.ticks) this.#measure();
  }

  /** Pick an item: it becomes the current one (aria-current), and onSelect hears of it. */
  select(i) {
    if (i < 0 || i >= this.ticks.length) return;
    this.onSelect?.(i);
  }

  destroy() {
    cancelAnimationFrame(this.raf); this.raf = 0;
    clearTimeout(this.cardT); clearTimeout(this.leaveT);
    this.mo.disconnect(); this.ro.disconnect();
  }

  // ---------------------------------------------------------------- the ticks

  #read() {
    this.ticks = [...this.rail.querySelectorAll(".scrub__tick")];
    this.lines = this.ticks.map(t => /** @type {HTMLElement} */ (t.querySelector(".scrub__line")));
    const n = this.ticks.length;
    // keep each thread's state where it was if the count didn't change
    if (!this.L || this.L.length !== n) { this.L = new Float32Array(n); this.V = new Float32Array(n); }
    // roving tab stop: the current item (or the first)
    const cur = Math.max(0, this.ticks.findIndex(t => t.getAttribute("aria-current") === "true"));
    this.ticks.forEach((t, i) => { t.tabIndex = i === cur ? 0 : -1; });
    this.#measure();
    if (this.hot >= n) this.#away(true);
    else if (this.hot >= 0) this.#fill(this.hot);
  }

  #measure() {
    const r = this.rail.getBoundingClientRect();
    this.r = r;
    this.pos = this.ticks.map(t => {
      const b = t.getBoundingClientRect();
      return this.vertical ? b.top + b.height / 2 - r.top : b.left + b.width / 2 - r.left;
    });
    this.#wake();
  }

  /** px along the rail for a pointer event */
  #along(e) {
    const r = this.rail.getBoundingClientRect();
    return this.vertical ? e.clientY - r.top : e.clientX - r.left;
  }

  /** the item nearest a place along the rail */
  #nearest(a) {
    let best = -1, bd = Infinity;
    for (let i = 0; i < this.pos.length; i++) { const d = Math.abs(this.pos[i] - a); if (d < bd) { bd = d; best = i; } }
    return best;
  }

  #point(e) {
    clearTimeout(this.leaveT);
    this.at = this.#along(e);
    this.#wake();
    const i = this.#nearest(this.at);
    if (i >= 0) this.#card(i, false);
  }

  #away(now = false) {
    this.at = null;
    this.#wake();
    clearTimeout(this.cardT); clearTimeout(this.leaveT);
    const hide = () => { this.#mark(-1); this.card.unpop(); };
    if (now) hide(); else this.leaveT = setTimeout(hide, Scrubber.CARD.linger);
  }

  #wake() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.#frame(t)); } }

  /** Where each thread is headed: its own length, plus the swell under the pointer. */
  #target(i) {
    const W = Scrubber.WAVE;
    if (this.at == null) return 0;
    const d = (this.pos[i] - this.at) / W.spread;
    return W.reach * Math.exp(-d * d);
  }

  #frame(now) {
    const W = Scrubber.WAVE, n = this.ticks.length, { L, V } = this;
    let dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    let moving = false;
    if (this.reduce.matches) {
      for (let i = 0; i < n; i++) { L[i] = this.#target(i); V[i] = 0; }
    } else {
      // a few small steps a frame: the tie between neighbours is stiff
      const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
      for (let s = 0; s < steps; s++) {
        for (let i = 0; i < n; i++) {
          const pull = W.stiff * (this.#target(i) - L[i]);
          const tie = W.tie * ((i > 0 ? L[i - 1] : L[i]) + (i < n - 1 ? L[i + 1] : L[i]) - 2 * L[i]);
          V[i] += (pull + tie - W.damp * V[i]) * h;
        }
        for (let i = 0; i < n; i++) L[i] += V[i] * h;
      }
    }
    for (let i = 0; i < n; i++) {
      const l = L[i];
      if (Math.abs(V[i]) > 0.5 || Math.abs(l - this.#target(i)) > 0.05) moving = true;
      // drawn out by l px (scaled from its own length), brighter the further it's drawn
      const k = Math.max(0, Math.min(1, l / W.reach));
      this.lines[i].style.setProperty("--pull", l.toFixed(2) + "px");
      this.lines[i].style.setProperty("--lit", (k * W.lit).toFixed(3));
    }
    this.raf = moving ? requestAnimationFrame(t => this.#frame(t)) : 0;
  }

  #key(e) {
    const t = /** @type {HTMLElement} */ (e.target).closest(".scrub__tick");
    if (!t) return;
    const i = this.ticks.indexOf(t), n = this.ticks.length;
    const next = this.vertical ? "ArrowDown" : "ArrowRight", prev = this.vertical ? "ArrowUp" : "ArrowLeft";
    let j = -1;
    if (e.key === next) j = Math.min(n - 1, i + 1);
    else if (e.key === prev) j = Math.max(0, i - 1);
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = n - 1;
    else if (e.key === "Escape" && this.hot >= 0) { e.preventDefault(); this.#away(true); return; }
    if (j < 0) return;
    e.preventDefault();
    this.ticks.forEach((x, k) => { x.tabIndex = k === j ? 0 : -1; });
    this.ticks[j].focus();
  }

  // ---------------------------------------------------------------- the card (fabric)

  #cardInit() {
    const r = this.cardRoot = document.createElement("div");
    r.className = "scrub-card";
    r.setAttribute("aria-hidden", "true");   // what it says is in each tick's own label
    r.innerHTML = `<div class="cloth"><canvas></canvas></div>` +
      `<div class="scrub-card__body"><div class="scrub-card__inner"></div></div>`;
    this.root.append(r);
    this.cardBody = /** @type {HTMLElement} */ (r.querySelector(".scrub-card__body"));
    this.cardInner = /** @type {HTMLElement} */ (r.querySelector(".scrub-card__inner"));
    this.card = new ClothDrop({ root: r, body: this.cardBody, inner: this.cardInner, stage: r.querySelector(".cloth"),
                                canvas: r.querySelector("canvas"), tuck: 0 });
    this.card.popAmount = 0.7;
  }

  #fill(i) {
    const t = this.ticks[i];
    const title = t.dataset.title || t.getAttribute("aria-label") || "", detail = t.dataset.detail || "";
    const html = `<div class="scrub-card__title">${esc(title)}</div>` + (detail ? `<div class="scrub-card__detail">${esc(detail)}</div>` : "");
    if (this.cardInner.innerHTML !== html) this.cardInner.innerHTML = html;
  }

  /**
   * Put the card beside tick i: centred on it along the rail, and across it
   * always the same distance out (past the longest a thread can be drawn), so
   * it only ever moves along the rail, never toward or away from it.
   */
  #place(i) {
    const rr = this.root.getBoundingClientRect(), r = this.rail.getBoundingClientRect();
    const w = this.cardRoot.offsetWidth, h = this.cardRoot.offsetHeight;   // (the card may reach past the scrubber: give it room)
    const out = this.#clear();
    let x, y;
    if (this.vertical) {
      x = r.left - rr.left + out;
      y = r.top - rr.top + this.pos[i] - h / 2;
    } else {
      x = r.left - rr.left + this.pos[i] - w / 2;
      y = r.bottom - rr.top - out - h;
    }
    this.cardRoot.style.left = x.toFixed(1) + "px";
    this.cardRoot.style.top = y.toFixed(1) + "px";
  }

  /** The item the card is about: its tick alone is lit white. */
  #mark(i) {
    this.ticks[this.hot]?.removeAttribute("data-hot");
    this.hot = i;
    this.ticks[i]?.setAttribute("data-hot", "");
  }

  /** How far out from the rail the card sits: past the longest drawn-out thread (the current one aside), plus the gap. */
  #clear() {
    let base = 0;
    this.ticks.forEach((t, k) => { if (t.getAttribute("aria-current") !== "true") base = Math.max(base, this.#base(k)); });
    return (base || this.#base(0)) + Scrubber.WAVE.reach + Scrubber.CARD.gap;
  }

  /** a tick's own length at rest (from its CSS; read once per tick, not every frame) */
  #base(i) {
    const l = this.lines[i];
    return (l.__len ??= parseFloat(getComputedStyle(l).getPropertyValue("--len")) || 14);
  }

  /**
   * Show item i's card. The first time it drops in as cloth (after a short
   * wait, from the pointer); after that it changes in place and slides along.
   */
  #card(i, now) {
    if (i === this.hot) return;
    clearTimeout(this.cardT);
    const showing = this.cardRoot.hasAttribute("data-visible");
    const go = () => {
      this.#mark(i);
      if (this.cardRoot.hasAttribute("data-cloth")) this.card.cut();   // still dropping: the live card takes over
      this.#fill(i);
      this.#place(i);
      if (!showing) this.card.pop();
    };
    if (showing || now) go(); else this.cardT = setTimeout(go, Scrubber.CARD.delay);
  }
}

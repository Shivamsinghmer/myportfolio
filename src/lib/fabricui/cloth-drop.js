import { Dither } from "./dither";

/**
 * cloth-drop.js — the library's open/close motion, shared by every component
 * that drops open (calendar, accordion, …).
 *
 * ClothDrop: the open/close motion.
 *
 * Open is a dropped cloth: the panel falls under gravity from behind the
 * trigger (the calendar rides its bottom edge), the top edge catches, the
 * fabric stretches a touch and springs back, a wave runs up from the hem and
 * the drape folds and sway it was thrown into settle.
 *
 * The falling cloth is one finely subdivided WebGL mesh, textured with the
 * browser's own rendering of the calendar (the real HTML + CSS + Geist, drawn
 * through an SVG foreignObject), so its text is pixel-identical to the page.
 * Fold shadows and sheen are Bayer-dithered; a flat cloth has none, so the
 * hand-off to the live calendar at the end is invisible. Textures are
 * prepared ahead of time, whenever the calendar's content changes.
 *
 * Close is a plain collapse on the real panel (no cloth): the FAQ card's
 * power3.inOut height tween, the content pinned to the bottom edge so it
 * slides up under the trigger, fading 1 → 0.15 on p².
 *
 * Markup it expects (class names are the component's own):
 *   root    gets [data-visible] while the panel shows, [data-cloth] while the
 *           cloth is drawn (style the real body opacity:0 under [data-cloth])
 *   body    the panel; tucked `tuck` px up behind the trigger (margin-top:-tuck,
 *           padding-top:tuck); overflow:hidden
 *   inner   the content inside the body
 *   stage   absolutely positioned at the body's top edge, holds `canvas`
 *   shadow  optional drop-shadow layer
 * Options:
 *   inflow  true when the panel takes up space in the layout (accordion): the
 *           body's height follows the falling cloth, so what's below moves with it.
 *           false when it overlays (dropdown).
 *   tuck    px the body tucks up behind its trigger (15); 0 for panels with no
 *           trigger, like toasts, which drop in from their own top edge.
 */
export class ClothDrop {
  static G = 6000;          // gravity on the falling cloth, px/s²
  static V0 = 260;          // the little push of letting go, px/s
  static CATCH = { w: 21, z: 0.62 }; // top edge catches: the cloth stretches and springs back (damped enough not to swing short of its rest, which read as a last downward settle)
  static BOUNCE = 0.2;      // share of the fall speed that carries into the stretch
  static IMPACT_FOLD = 0.035; // folds kicked up by the catch, per px/s of fall speed
  static IMPACT_SWAY = 0.028; // hem kicked forward by the catch, per px/s
  static RIPPLE = 7;        // wave that runs up from the hem on the catch, px
  static CLOSE = { ms: 550, ease: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) }; // collapse: power3.inOut
  static GX = 60;           // cloth mesh resolution (smooth folds, smooth hem)
  static GY = 72;
  static FOCAL = 560;       // perspective, px
  static LAMBDA = 104;      // fold width, px
  static AMAX = 22;         // deepest fold, px
  static BILLOW = 0.006;    // air: fold depth per px/s of panel speed
  static SWAY = 0.0045;     // hem lean per px/s of panel speed
  static A_SPRING = { w: 10.5, z: 0.36 };  // fold depth: lively, breathes a couple of times
  static S_SPRING = { w: 7.5, z: 0.44 };  // hem sway: slower, pendulum-like
  static PAD = 80;          // overflow room around the body for the cloth canvas
  static TOP = 15;          // default tuck: how far the panel sits up behind its trigger
  static DITHER = 2;        // dither cell, CSS px
  static BILLOW_SWEEP = 2.3; // billow: seconds per wave pass
  // fold (a map, in soft fabric): crease bands in px (the round each fold
  // makes; the outer folds are wider so they wrap round the ones inside, and
  // wide enough that the folds are soft and plump, not creased), the springs
  // each panel swings on (well damped: fabric flows, it doesn't flick), how
  // little a landing panel bounces, how far a swinging edge trails, how much
  // a lifted panel sags under its own weight, and the camera's distance
  static FOLD = {
    wl: 14, wr: 26, wy: 58,
    // the guide: where hands would take each fold (the cloth follows it loosely).
    // Opening is one timeline, 0 folded → 1 open, run on a minimum-jerk curve
    // (no sudden starts or stops, even turned round mid-way); each fold is a
    // smooth window of it, overlapping: the half, then the right third, then
    // the left. Seconds for the whole way open / closed; how far a hover peeks.
    openTime: 2.3, closeTime: 2.5, peekT: 0.07,   // the peek: the cover's edge lifts ~15px, no more
    windows: [[0, 0.5], [0.27, 0.76], [0.5, 1]],
    focal: 1500,
    puff: 1.2,        // how much rounder a fold's loop gets mid-way (air caught in it)
    // the cloth (simulated): particle spacing, gravity while it moves (px/s²),
    // how loosely it follows the guide across and up/down (lower is floppier),
    // velocity kept per step, extra air drag on rising and falling, layer
    // thickness, constraint passes per step
    grid: 12, gravity: 800, followXY: 0.12, followZ: 0.05, hold: 0.4, damp: 0.96, airZ: 0.95, thick: 4, iters: 5,
    // while someone has hold of it: solver passes per step; the tightest a
    // two-cell span may close up to (0–1 of its rest length; this keeps every
    // fold rounded); the rate it relaxes back to flat after release; the
    // distance a gripped point travels before resistance builds; and the grip's
    // height (a start, then more the further it's dragged, up to a ceiling)
    holdIters: 8, crease: 0.5, settle: 0.02, reach: 220, liftBase: 10, lift: 0.4, liftMax: 120,
  };

  constructor({ root, body, inner, stage, canvas, shadow = null, onHidden, inflow = false, tuck = ClothDrop.TOP, mesh = null, shade = "dither", pad = ClothDrop.PAD }) {
    Object.assign(this, { root, body, inner, stage, canvas, shadow, onHidden, inflow, shade, pad });
    globalThis.__fabricOwned?.push(this);   // destroyed with the component that made it (mount.js)
    // the mesh's grid lines, 0–1 across and down: even by default; a fold
    // (see unfold) packs extra lines into its creases so they bend smoothly
    const even = n => Array.from({ length: n + 1 }, (_, i) => i / n);
    this.gu = mesh?.u || even(ClothDrop.GX);
    this.gv = mesh?.v || even(ClothDrop.GY);
    this.craf = 0;
    this.reduce = matchMedia("(prefers-reduced-motion: reduce)");
    // where the cloth hangs from, in body coords: the trigger's edge, or 0 for
    // panels with no trigger (toasts), which drop in from their top edge
    this.top = tuck;
    this.hc = tuck;
    if (inflow && !root.hasAttribute("data-visible")) body.style.height = this.hc + "px";
    this.h = this.hc;
    this.v = 0;
    this.A = 0; this.vA = 0;   // fold depth spring
    this.S = 0; this.vS = 0;   // sway spring
    this.phi = 0;
    this.raf = 0;
    this.token = 0;
    this.frame = this.frame.bind(this);
    this.popFrame = this.popFrame.bind(this);
    this.voiceFrame = this.voiceFrame.bind(this);
    this.cushionFrame = this.cushionFrame.bind(this);
    this.foldFrame = this.foldFrame.bind(this);
    this.gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
    if (this.gl) this.#initGL();
  }

  // ------------------------------------------------------------ public

  async show() {
    if (this.reduce.matches || !this.gl) return this.#instant(true);
    const token = ++this.token;
    if (this.craf) {
      // reopening mid-collapse: the cloth drops from the panel's current height
      cancelAnimationFrame(this.craf);
      this.craf = 0;
      this.#clearBody();
    }
    this.#measure();
    const ready = this.#texture(); // instant when already prepared
    if (ready instanceof Promise) {
      // Not prepared yet (first open, or the content just changed): keep the
      // panel hidden for the few ms it takes, then drop.
      this.root.removeAttribute("data-visible");
      await ready;
      if (token !== this.token) return; // closed again meanwhile
    }
    this.#go();
  }

  /** Close: a plain collapse of the real panel. */
  hide() {
    this.token++;
    if (this.reduce.matches || !this.gl) return this.#instant(false);
    clearTimeout(this.fadeT);
    if (!this.raf) this.stage.style.display = "none"; // a hand-off fade in progress
    // If the cloth is still dropping, stop it and hand over to the real panel
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.stage.style.display = "none";
    }
    this.A = this.vA = this.S = this.vS = 0;
    this.ripple = null; this.rip = 0;
    if (!this.root.hasAttribute("data-visible") && !this.craf) { this.onHidden?.(); return; } // never got going
    this.root.setAttribute("data-visible", "");
    this.root.removeAttribute("data-cloth");
    if (!this.craf) {
      this.#measure();
      this.h = clamp(this.h || this.he, this.hc, this.he);
    }
    const from = this.h, t0 = performance.now(), { ms, ease } = ClothDrop.CLOSE;
    const shadow0 = this.shadow ? +this.shadow.style.opacity || 1 : 1;
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      this.#setBody(from + (this.hc - from) * ease(k), shadow0);
      if (k < 1) { this.craf = requestAnimationFrame(step); return; }
      this.craf = 0;
      this.#clearBody(true);
      this.h = this.hc;
      this.root.removeAttribute("data-visible");
      this.#shadowTo(0);
      this.onHidden?.();
    };
    cancelAnimationFrame(this.craf);
    this.#setBody(from, shadow0);
    this.craf = requestAnimationFrame(step);
  }

  /**
   * Pop: for panels that appear in place (dialogs). Fades in while scaling up
   * from 95% from the centre on a soft spring; a light ripple runs around the
   * edges only, like fabric settling, and fades; then it lands exactly flat
   * and dissolves into the live panel.
   */
  async pop() {
    if (this.reduce.matches || !this.gl) return this.#instant(true);
    const token = ++this.token;
    cancelAnimationFrame(this.uraf); this.uraf = 0;
    this.body.style.opacity = ""; this.body.style.transform = "";
    this.#measure();
    const ready = this.#texture();
    if (ready instanceof Promise) {
      this.root.removeAttribute("data-visible");
      await ready;
      if (token !== this.token) return;
    }
    this.popping = true; this.sliding = this.rippling = this.shaking = this.voicing = false;
    this.pt = 0;
    this.alpha = 0;
    this.h = this.he; this.v = 0; this.phase = "catch";
    this.A = this.vA = this.S = this.vS = 0; this.ripple = null; this.rip = 0;
    this.#prepCanvas();
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.popFrame);
  }

  /** Unpop: a quick, quiet exit, 140ms fade with a slight scale-down. No cloth. */
  unpop() {
    const token = ++this.token;
    clearTimeout(this.fadeT);
    // closed mid-pop: leave from where it is (its fade and scale so far)
    let a0 = 1, s0 = 1;
    if (this.popping) {
      const t = this.pt, w = 18;
      a0 = this.alpha;
      s0 = 0.95 + 0.05 * (1 - (1 + w * t) * Math.exp(-w * t));
    }
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
    this.popping = false;
    this.stage.style.display = "none";
    this.root.removeAttribute("data-cloth");
    if (!this.root.hasAttribute("data-visible")) { this.onHidden?.(); return; }
    if (this.reduce.matches) return this.#instant(false);
    const t0 = performance.now(), ms = 140;
    const step = now => {
      if (token !== this.token) return;                  // reopened meanwhile
      const k = Math.min(1, (now - t0) / ms), e = k * k; // ease-in: leaves without lingering
      this.body.style.opacity = (a0 * (1 - e)).toFixed(3);
      this.body.style.transform = `scale(${(s0 * (1 - 0.03 * e)).toFixed(4)})`;
      if (k < 1) { this.uraf = requestAnimationFrame(step); return; }
      this.uraf = 0;
      this.body.style.opacity = ""; this.body.style.transform = "";
      this.root.removeAttribute("data-visible");
      this.onHidden?.();
    };
    this.body.style.opacity = a0.toFixed(3);
    this.body.style.transform = `scale(${s0.toFixed(4)})`;
    cancelAnimationFrame(this.uraf);
    this.uraf = requestAnimationFrame(step);
  }

  popFrame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.pt += dt;
    const t = this.pt, land = this.sliding ? 0.6 : this.rippling ? 0.86 : this.shaking ? 0.5 : 0.48;
    this.alpha = this.sliding || this.shaking ? 1 : this.rippling ? smooth01(t / 0.16) : smooth01(t / 0.14);
    // lands flat: the last of the motion eased to exactly zero
    this.flat = t < land ? 1 : 1 - smooth01((t - land) / 0.14);
    if (this.flat <= 0) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.alpha = 1;
      this.root.removeAttribute("data-cloth");
      this.#render();
      this.popping = this.sliding = this.rippling = this.shaking = this.voicing = false;
      Object.assign(this.canvas.style, { transition: "opacity 90ms ease-out", opacity: 0 });
      this.fadeT = setTimeout(() => {
        this.stage.style.display = "none";
        this.canvas.style.transition = "none";
        this.canvas.style.opacity = 1;
      }, 110);
      return;
    }
    this.#render();
    this.raf = requestAnimationFrame(this.popFrame);
  }

  /**
   * Slide: for sheets. The panel is pulled in from the side like a length of
   * fabric: its leading edge leads (bowed, the corners trailing a touch), the
   * rest follows a beat behind and billows softly with the speed, the edge
   * lands with a little give, and a wave runs back across the cloth from the
   * edge that stopped first. Then it lies flat and hands off to the live panel.
   * `dist` is how far off to start, in px; `dir` is the way it travels:
   * "up" (in from below, a bottom sheet) or "left" (in from the right).
   */
  async slide(dist, dir = "up") {
    if (this.reduce.matches || !this.gl) return this.#instant(true);
    const token = ++this.token;
    cancelAnimationFrame(this.uraf); this.uraf = 0;
    this.body.style.transform = "";
    this.#measure();
    const ready = this.#texture();
    if (ready instanceof Promise) {
      this.root.removeAttribute("data-visible");
      await ready;
      if (token !== this.token) return;
    }
    this.sdir = dir;
    this.sd = dist ?? (dir === "up" ? this.he : this.W) + 24;
    if (dir === "up") this.extraB = this.sd; else this.extraR = this.sd;
    this.sliding = true;
    this.popping = this.rippling = this.shaking = this.voicing = false;
    this.pt = 0;
    this.alpha = 1;
    this.h = this.he; this.v = 0; this.phase = "catch";
    this.A = this.vA = this.S = this.vS = 0; this.ripple = null; this.rip = 0;
    this.#prepCanvas();
    this.extraR = this.extraB = 0;
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.popFrame);
  }

  /** Unslide: back out the way it came, ease-in, 260ms. No cloth. */
  unslide() {
    const token = ++this.token;
    clearTimeout(this.fadeT);
    const x0 = this.sliding ? this.#slideX(this.pt) * this.flat : 0; // closed mid-slide: from where it is
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
    this.sliding = false;
    this.stage.style.display = "none";
    this.root.removeAttribute("data-cloth");
    if (!this.root.hasAttribute("data-visible")) { this.onHidden?.(); return; }
    if (this.reduce.matches) return this.#instant(false);
    const to = this.sd ?? this.he + 24, t0 = performance.now(), ms = 260;
    const axis = this.sdir === "left" ? "X" : "Y";
    const step = now => {
      if (token !== this.token) return;
      const k = Math.min(1, (now - t0) / ms), e = k * k;
      this.body.style.transform = `translate${axis}(${(x0 + (to - x0) * e).toFixed(2)}px)`;
      if (k < 1) { this.uraf = requestAnimationFrame(step); return; }
      this.uraf = 0;
      this.body.style.transform = "";
      this.root.removeAttribute("data-visible");
      this.onHidden?.();
    };
    this.body.style.transform = `translate${axis}(${x0.toFixed(2)}px)`;
    cancelAnimationFrame(this.uraf);
    this.uraf = requestAnimationFrame(step);
  }

  /** The leading edge's offset at time t: a spring thrown in, a little give on landing. */
  #slideX(t) {
    if (t <= 0) return this.sd;
    const D = this.sd, w = 15, z = 0.82, v0 = -D * 3.2, wd = w * Math.sqrt(1 - z * z);
    return Math.exp(-z * w * t) * (D * Math.cos(wd * t) + ((v0 + z * w * D) / wd) * Math.sin(wd * t));
  }

  #deformSlide(X, Y, out) {
    const { W, he, pt: t } = this, f = this.flat, up = this.sdir !== "left";
    // along: the direction of travel, 0 at the leading edge; across: the other way
    const L = up ? he : W, C = up ? W : he;
    const u = (up ? Y : X) / L, c = ((up ? X : Y) - C / 2) / (C / 2), vb = c * c;
    // the leading edge leads, lifted at its middle with the corners a touch
    // behind (a bowed edge); the far edge follows a beat later
    const lag = 0.022 * u + 0.014 * vb * (1 - u);
    const x = this.#slideX(t - lag);
    const vel = (x - this.#slideX(t - lag - 0.004)) / 0.004;
    // billow: the cloth pillows softly with its speed
    const billow = Math.min(Math.abs(vel) * 0.008, 10) * 4 * u * (1 - u) * (1 - 0.6 * vb);
    // the wave: thrown back across the cloth from the edge that landed first,
    // a full crest and trough, fading as it reaches the far edge
    const d = u - (t - 0.2) / 0.36;
    const k = Math.exp(-((d / 0.26) ** 2)) * Math.cos(d * 9)
      * smooth01((t - 0.15) / 0.08) * Math.exp(-Math.max(0, t - 0.15) * 2.1);
    const along = x + 3 * k;
    out[0] = up ? X : X + along * f;
    out[1] = up ? Y + along * f : Y;
    out[2] = (billow + 15 * k * (1 - 0.35 * vb)) * f;
    return out;
  }

  /**
   * swapIn: for content that swaps in place (tabs). The panel stays put; its
   * new content fades in while settling a few px in from the side it came
   * from, and a wave runs through the fabric from that side. The edges hold
   * still (the wave lives inside the panel), so the panel's outline never
   * doubles against the live one underneath.
   *
   * Expects the live body to stay visible under [data-cloth] with only its
   * content hidden: the cloth fades in over it, and where they're the same
   * (the panel's background) nothing changes.
   * `dir` is 1 when the new content comes from the right, -1 from the left.
   */
  async swapIn(dir = 1) {
    if (this.reduce.matches || !this.gl) return this.#instant(true);
    const token = ++this.token;
    this.#measure();
    const ready = this.#texture();
    if (ready instanceof Promise) {
      // not prepared yet: show it plainly rather than make anyone wait
      this.#instant(true);
      return;
    }
    if (token !== this.token) return;
    this.rdir = dir;
    this.rippling = true;
    this.popping = this.sliding = this.shaking = this.voicing = false;
    this.pt = 0;
    this.alpha = 0;
    this.h = this.he; this.v = 0; this.phase = "catch";
    this.A = this.vA = this.S = this.vS = 0; this.ripple = null; this.rip = 0;
    this.#prepCanvas();
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.popFrame);
  }

  #deformRipple(X, Y, out) {
    const { W, he, pt: t, rdir } = this, f = this.flat;
    const u = rdir > 0 ? 1 - X / W : X / W;               // 0 where the content comes in
    const hold = smooth01(Math.min(X, W - X, Y, he - Y) / 18); // edges still, interior free
    const w = 20, p = 1 - (1 + w * t) * Math.exp(-w * t);   // settle in: fast, no overshoot
    // a short train of waves rolling across from that side: three or four
    // crests under a soft envelope, the fronts bowed (the middle runs ahead
    // of the top and bottom), fading as they go
    const cy = (Y - he / 2) / (he / 2);
    const d = u - t / 0.66 + 0.08 * cy * cy;
    const k = Math.exp(-((d / 0.34) ** 2)) * Math.sin(d * 17)
      * smooth01(t / 0.07) * Math.exp(-t * 1.5);
    out[0] = X + rdir * (10 * (1 - p) + 1.5 * k) * hold * f; // mirrored with the direction // the cloth bunches and stretches with the crests
    out[1] = Y;
    out[2] = 9 * k * hold * f;
    return out;
  }

  /**
   * Speak: for someone talking (an avatar). While on, the element turns to
   * cloth and soft ripples run out from its middle with a voice-like rhythm,
   * swelling it a touch; off, the voice dies away, the cloth lies flat and it
   * hands back to the live element, pixel for pixel. speak(true) again while
   * it's still settling just picks the voice back up.
   */
  speak(on) { return this.#loop(on, "voice"); }

  /**
   * Billow: for something waiting (a skeleton). While on, it turns to cloth
   * and a slow wave rolls across it, again and again, its folds lit by the
   * dither; off, the wave dies away, the cloth lies flat and hands back to the
   * live element, pixel for pixel, then calls onRest (if set).
   */
  billow(on) { return this.#loop(on, "billow"); }

  async #loop(on, kind) {
    if (this.reduce.matches || !this.gl) return;
    this.vTarget = on ? 1 : 0;
    if (!on || this.voicing) return;    // off: the loop eases down and lands on its own
    const token = ++this.token;
    cancelAnimationFrame(this.uraf); this.uraf = 0;
    this.#measure();
    const ready = this.#texture();
    if (ready instanceof Promise) {
      await ready;
      if (token !== this.token || !this.vTarget) return;
    }
    this.voicing = true;
    this.loopKind = kind;
    this.popping = this.sliding = this.rippling = this.shaking = false;
    this.pt = 0;
    this.vl = 0;
    this.alpha = 1;
    this.h = this.he; this.v = 0; this.phase = "catch";
    this.A = this.vA = this.S = this.vS = 0; this.ripple = null; this.rip = 0;
    this.#prepCanvas();
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.voiceFrame);
  }

  voiceFrame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    const t = (this.pt += dt);
    // a voice: a few wobbling rates, never quite repeating
    const rhythm = 0.55 + 0.45 * Math.abs(Math.sin(t * 4.4) * Math.sin(t * 1.5 + 1) + 0.3 * Math.sin(t * 7.8)); // unhurried
    const billow = this.loopKind === "billow";
    const goal = (this.vTarget || 0) * (billow ? 1 : rhythm);
    this.vl += (goal - this.vl) * (1 - Math.exp(-dt * (this.vTarget ? (billow ? 3 : 6) : billow ? 6 : 4)));
    this.flat = 1;
    if (!this.vTarget && this.vl < 0.004) {
      // quiet: lie flat and hand back
      this.vl = 0;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.root.removeAttribute("data-cloth");
      this.#render();
      this.voicing = false;
      Object.assign(this.canvas.style, { transition: "opacity 90ms ease-out", opacity: 0 });
      this.fadeT = setTimeout(() => {
        this.stage.style.display = "none";
        this.canvas.style.transition = "none";
        this.canvas.style.opacity = 1;
      }, 110);
      const rest = this.onRest; this.onRest = null;
      rest?.();
      return;
    }
    this.#render();
    this.raf = requestAnimationFrame(this.voiceFrame);
  }

  #deformBillow(X, Y, out) {
    const { W, he, pt: t } = this, L = this.vl;
    // a crest rolls across on the same shallow diagonal as the dither glint,
    // one pass every SWEEP seconds; between passes the cloth lies calm
    const SWEEP = ClothDrop.BILLOW_SWEEP;
    const u = (X + 0.35 * Y) / (W + 0.35 * he);
    const c = ((t / SWEEP) % 1) * 1.8 - 0.4;
    const d = u - c;
    const k = Math.exp(-((d / 0.2) ** 2)) * Math.sin(d * 15);
    // edges move less than the middle, so the card keeps its shape
    const hold = 0.35 + 0.65 * smooth01(Math.min(X, W - X, Y, he - Y) / 26);
    out[0] = X - 2 * k * hold * L;             // the fabric bunches into the crest
    out[1] = Y;
    out[2] = 12 * k * hold * L;
    return out;
  }

  #deformVoice(X, Y, out) {
    const { W, he, pt: t } = this, L = this.vl;
    const cx = W / 2, cy = he / 2, dx = X - cx, dy = Y - cy;
    const r = Math.hypot(dx, dy) / (Math.min(W, he) / 2);      // 0 middle … 1 edge
    const wave = Math.sin(r * 9 - t * 5.8) * (0.35 + 0.65 * Math.min(1, r)); // ripples drift outward slowly
    const swell = 1 + 0.04 * L;                                  // a touch bigger while talking
    out[0] = cx + dx * swell;
    out[1] = cy + dy * swell;
    out[2] = 5.5 * L * wave;
    return out;
  }

  /**
   * Cushion: for a drop target. While something is dragged over it, it turns
   * to cloth held at its edges, like fabric stretched on a frame, and sags
   * under the pointer (following it smoothly). impact(x, y) is the drop: the
   * weight lands, the cloth dips and bounces back, and a ring runs out from
   * where it hit; then it lies flat and hands back to the live element, pixel
   * for pixel, and calls onRest (if set). cushion(false) without a drop just
   * lets it spring back. Coordinates are in the element's own px.
   */
  async cushion(on, x, y) {
    if (this.reduce.matches || !this.gl) return;
    if (x !== undefined) this.cushionTo(x, y);
    this.cOn = !!on;
    if (!on || this.cushioning) return;
    const token = ++this.token;
    cancelAnimationFrame(this.uraf); this.uraf = 0;
    this.#measure();
    const ready = this.#texture();
    if (ready instanceof Promise) {
      await ready;
      if (token !== this.token || !this.cOn) return;
    }
    this.#cushionStart();
  }

  cushionTo(x, y) { this.ctx = x; this.cty = y; }

  async impact(x, y) {
    if (this.reduce.matches || !this.gl) return;
    this.cushionTo(x, y);
    this.cOn = false;
    if (!this.cushioning) {
      const token = ++this.token;
      cancelAnimationFrame(this.uraf); this.uraf = 0;
      this.#measure();
      const ready = this.#texture();
      if (ready instanceof Promise) {
        await ready;
        if (token !== this.token) return;
      }
      this.#cushionStart();
    }
    this.vD += 8;                       // the weight lands: a quick dip…
    this.ti = this.pt;                  // …and a ring runs out from where it hit
    this.tix = this.ctx; this.tiy = this.cty;
  }

  #cushionStart() {
    this.cushioning = true;
    this.popping = this.sliding = this.rippling = this.shaking = this.voicing = false;
    this.pt = 0;
    this.alpha = 1;
    this.cx = this.ctx ?? this.W / 2; this.cy = this.cty ?? this.he / 2;
    this.vcx = this.vcy = 0;
    this.D = 0; this.vD = 0; this.ti = null;
    this.h = this.he; this.v = 0; this.phase = "catch";
    this.A = this.vA = this.S = this.vS = 0; this.ripple = null; this.rip = 0;
    this.#prepCanvas();
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.cushionFrame);
  }

  cushionFrame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.pt += dt;
    const sub = 4, h = dt / sub, goal = this.cOn ? 1 : 0;
    for (let i = 0; i < sub; i++) {
      // the low point follows the pointer, smoothly
      this.vcx += (-(10 * 10) * (this.cx - this.ctx) - 2 * 0.9 * 10 * this.vcx) * h;
      this.vcy += (-(10 * 10) * (this.cy - this.cty) - 2 * 0.9 * 10 * this.vcy) * h;
      this.cx += this.vcx * h; this.cy += this.vcy * h;
      // how deep it sags: springy, so letting go bounces
      this.vD += (-(12 * 12) * (this.D - goal) - 2 * 0.32 * 12 * this.vD) * h;
      this.D += this.vD * h;
    }
    this.flat = 1;
    const since = this.ti == null ? Infinity : this.pt - this.ti;
    if (!this.cOn && Math.abs(this.D) < 0.01 && Math.abs(this.vD) < 0.08 && since > (this.cushionSettle ?? 1.25)) {
      // still: lie flat and hand back
      this.D = this.vD = 0; this.ti = null;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.root.removeAttribute("data-cloth");
      this.#render();
      this.cushioning = false;
      Object.assign(this.canvas.style, { transition: "opacity 90ms ease-out", opacity: 0 });
      this.fadeT = setTimeout(() => {
        this.stage.style.display = "none";
        this.canvas.style.transition = "none";
        this.canvas.style.opacity = 1;
      }, 110);
      const rest = this.onRest; this.onRest = null;
      rest?.();
      return;
    }
    this.#render();
    this.raf = requestAnimationFrame(this.cushionFrame);
  }

  #deformCushion(X, Y, out) {
    const { W, he } = this;
    // held at the edges, like fabric on a frame (a narrower hem on small areas, so they still move)
    const hold = smooth01(Math.min(X, W - X, Y, he - Y) / Math.min(34, he * 0.3, W * 0.3));
    const R = Math.max(70, Math.min(W, he) * 0.6);
    const r = Math.hypot(X - this.cx, Y - this.cy);
    let z = -20 * this.D * Math.exp(-((r / R) ** 2));               // the sag under the pointer
    if (this.ti != null) {
      // the ring from the drop: a short wave train running outward, fading
      const t = this.pt - this.ti, d = Math.hypot(X - this.tix, Y - this.tiy) - t * 300;
      z += 6 * Math.exp(-t * 2.6) * Math.sin(d / 15) * Math.exp(-((d / 75) ** 2));
    }
    out[0] = X;
    out[1] = Y;
    out[2] = z * hold;
    return out;
  }

  /**
   * Shake: error feedback for something already on screen (an input). It's
   * flicked like a piece of cloth: a sideways wobble that travels along it
   * (the far end a beat behind the near one), with a wave and its dithered
   * light running through, dying away fast; then it lies flat and hands
   * back to the live element, pixel for pixel.
   * Content that changes mid-shake should call cut() first.
   */
  async shake() {
    if (this.reduce.matches || !this.gl) return;
    const token = ++this.token;
    cancelAnimationFrame(this.uraf); this.uraf = 0;
    this.#measure();
    const ready = this.#texture();
    if (ready instanceof Promise) {
      await ready;                      // a few ms: the content just changed
      if (token !== this.token) return;
    }
    this.shaking = true;
    this.popping = this.sliding = this.rippling = false;
    this.pt = 0;
    this.alpha = 1;
    this.h = this.he; this.v = 0; this.phase = "catch";
    this.A = this.vA = this.S = this.vS = 0; this.ripple = null; this.rip = 0;
    this.#prepCanvas();
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.popFrame);
  }

  #deformShake(X, Y, out) {
    const { W, he, pt: t } = this, f = this.flat;
    const u = X / W;
    const decay = Math.exp(-t * 7.5) * smooth01(t / 0.03);
    // the wobble: sideways, travelling along the cloth
    const dx = 6 * Math.sin(t * 42 - u * 2.6) * decay;
    // the wave and its light, running the same way
    const d = u - t / 0.32;
    const k = Math.exp(-((d / 0.35) ** 2)) * Math.sin(d * 13) * Math.exp(-t * 4) * smooth01(t / 0.04);
    const cy = (Y - he / 2) / (he / 2);
    out[0] = X + dx * f;
    out[1] = Y + 0.6 * dx * cy * cy * Math.sign(cy) * 0.15 * f;  // the long edges ruffle a touch
    out[2] = (7 * k + 2.5 * Math.cos(t * 42 - u * 2.6) * decay) * f;
    return out;
  }

  /**
   * Pop geometry: scale up from the centre, and one soft wave that starts in
   * the middle and ripples outwards through the fabric, lifting the edges as
   * it passes them and leaving off the border.
   */
  #deformPop(X, Y, out) {
    const { W, he, pt: t } = this, f = this.flat;
    const cx = W / 2, cy = he / 2, rx = (X - cx) / cx, ry = (Y - cy) / cy;
    const w = 18;                                          // spring: fast, no overshoot
    const p = 1 - (1 + w * t) * Math.exp(-w * t);
    const sc = 1 + (0.95 + 0.05 * p - 1) * f;
    // distance from the middle on a rounded-rectangle scale (0 centre, 1 at
    // every edge), so the wavefront keeps the panel's shape and meets all
    // four edges together
    const r = Math.sqrt(Math.sqrt(rx ** 4 + ry ** 4));
    const R = t / 0.34;                                    // the front reaches the edges at 0.34s
    const d = r - R;
    // the ripple's strength follows the panel's size: a dialog gets the full
    // swell, a 40px bar a gentle one (popAmount scales it further, default 1)
    const amp = (this.popAmount ?? 1) * Math.min(1, he / 140);
    const k = Math.exp(-((d / 0.2) ** 2)) * Math.cos(d * 9)  // one crest with a soft trough behind
      * smooth01(t / 0.04) * Math.exp(-t * 2.2) * f * amp;
    out[0] = cx + (X - cx) * sc + rx * 1.4 * r * r * k;   // the border swells as it passes…
    out[1] = cy + (Y - cy) * sc + ry * 1.4 * r * r * k;
    out[2] = (4.5 + 7 * r * r) * k;                        // …gentle in the middle, fuller at the edges
    return out;
  }

  // ------------------------------------------------------------ fold (a map)

  /**
   * Fold: a sheet of thin fabric folded like a walking map. Rolled in thirds
   * across (the left third in over the middle, the right third over both),
   * then in half, the bottom up over the top, so the back of the
   * bottom-middle panel is the cover. The folded packet sits in the middle
   * of where the open sheet goes.
   *
   * The cloth is simulated: a grid of particles joined by distance
   * constraints (stretch, shear, a little bending), with inertia, gravity
   * while it moves, air drag, and a table it lies on with friction. A guide
   * says where hands would take it: each fold's crease rolls out along the
   * cloth while what's left of the flap is carried over (#fabric). The cloth
   * follows the guide loosely, so it lags, sags, swings past and settles on
   * its own. Each particle has a floor (the layer really beneath it, or the
   * table), so layers rest on each other and never pass through.
   *
   * The picture is the guide's exact shape (fine, crisp folds) plus the
   * cloth's own movement on top of it, smoothly interpolated. At rest that
   * movement eases to nothing, so the folded packet is exact and the open
   * sheet hands off to the live one pixel for pixel.
   *
   * unfold() opens it (the half first, then the right third, then the left,
   * overlapping); fold() runs it back; peek(on) lifts the cover's edge.
   * Needs the mesh from ClothDrop.foldMesh(W, H) and setBack(canvas): the
   * sheet's other side, the body's size.
   */
  static foldMesh(W, H, step = 4, fine = 1.5) {
    const B = ClothDrop.FOLD;
    const lines = (L, bands) => {
      const out = new Set([0, L]);
      for (let x = 0; x < L; x += step) out.add(x);
      for (const [a, b] of bands) for (let x = a; x <= b; x += fine) out.add(Math.max(0, Math.min(L, x)));
      return [...out].sort((a, b) => a - b).filter((v, i, arr) => i === 0 || v - arr[i - 1] > 0.05).map(v => v / L);
    };
    return {
      u: lines(W, [[W / 3 - B.wl - 1, W / 3 + 1], [(2 * W) / 3 - 1, (2 * W) / 3 + B.wr + 1]]),
      v: lines(H, [[H / 2 - 1, H / 2 + B.wy + 1]]),
    };
  }

  /** The sheet's other side (a canvas the body's size, at the screen's density). */
  setBack(cv) {
    const gl = this.gl;
    if (!gl) return;
    this.backTex ??= gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.backTex);
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
                          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, p, v);
    // stretched onto a power-of-two canvas (it's sampled 0–1 across, so the
    // stretch doesn't show), so it can be mipmapped like the front
    const pow2 = n => 2 ** Math.ceil(Math.log2(Math.max(1, n)));
    const sq = document.createElement("canvas");
    sq.width = pow2(cv.width); sq.height = pow2(cv.height);
    const g = sq.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(cv, 0, 0, sq.width, sq.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sq);
    gl.generateMipmap(gl.TEXTURE_2D);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.activeTexture(gl.TEXTURE0);
  }

  /** Show it folded, no animation (the initial state). Resolves once it's drawn. */
  async folded() {
    if (!this.gl) return;
    const token = ++this.token;
    this.#measure();
    await this.#texture();
    if (token !== this.token) return;
    this.#foldStart([Math.PI, Math.PI, Math.PI]);
    this.fopen = false;
    this.#render();
    this.onFoldShape?.(this.fbox);
  }

  /** Open it. From folded, or mid-fold (it turns round). */
  async unfold() {
    if (!this.gl) return;
    if (!this.folding) return;                       // already open
    this.fopen = true; this.fpeek = false;
    this.#foldRun();
  }

  /** Fold it back up. From open (the live sheet), or mid-unfold. */
  async fold() {
    if (!this.gl) return;
    if (!this.folding) {
      const token = ++this.token;
      clearTimeout(this.fadeT);
      this.#measure();
      const ready = this.#texture();                 // its picture as it is now (where the pin is)
      if (ready instanceof Promise) { await ready; if (token !== this.token) return; }
      this.#foldStart([0, 0, 0]);
      this.#render();                                // drawn now, in the frame the live sheet hides: no blank frame
    }
    this.fopen = false; this.fpeek = false;
    this.#foldRun();
  }

  /**
   * Take hold of the open sheet at (x, y), body coords: the nearest point of
   * the cloth follows the hand from then on (drag), lifting as it's pulled,
   * and the rest follows because the cloth keeps its length. Fold a corner
   * over, bunch it up; on release() it relaxes, lies down and returns to its place,
   * then hands back to the live sheet. Resolves false if it can't be held
   * now (folding up, or no WebGL).
   */
  async grab(x, y) {
    if (!this.gl || (this.folding && !this.fopen)) return false;
    if (!this.folding) {
      const token = ++this.token;
      clearTimeout(this.fadeT);
      this.#measure();
      const ready = this.#texture();                 // its picture as it is now (where the pin is)
      if (ready instanceof Promise) { await ready; if (token !== this.token) return false; }
      this.#foldStart([0, 0, 0]);
      this.fopen = true;
    }
    const S = this.sim, { p } = S;
    let best = 0, bd = Infinity;
    for (let k = 0; k < S.N; k++) {
      const d = (p[k * 3] - x) ** 2 + (p[k * 3 + 1] - y) ** 2 - p[k * 3 + 2] * 4;   // the top layer wins
      if (d < bd) { bd = d; best = k; }
    }
    S.held = best; S.loose = 1; S.grab0 = [x, y];
    this.#handAt(x, y);
    this.#foldRun();
    this.#render();
    return true;
  }

  drag(x, y) { if (this.sim && this.sim.held >= 0) this.#handAt(x, y); }

  release() {
    if (!this.sim || this.sim.held < 0) return;
    this.sim.held = -1;
    this.#foldRun();
  }

  /** Where the hand is, in the cloth's space: lifted by how far it's pulled, with a reach. */
  #handAt(x, y) {
    const S = this.sim, F = ClothDrop.FOLD, k = S.held, t = S.t;
    const z = Math.min(F.liftMax, F.liftBase + Math.hypot(x - S.grab0[0], y - S.grab0[1]) * F.lift);
    // the pointer is on the screen; the hand is z up, nearer the camera: undo the perspective
    const s = F.focal / (F.focal - z), cx = this.W / 2, cy = this.he / 2;
    let hx = cx + (x - cx) / s, hy = cy + (y - cy) / s;
    // beyond `reach` from its resting place, only a fifth of any further drag gets through
    let dx = hx - t[k * 3], dy = hy - t[k * 3 + 1];
    const d = Math.hypot(dx, dy);
    if (d > F.reach) { const f = (F.reach + (d - F.reach) * 0.2) / d; dx *= f; dy *= f; }
    S.hand = [t[k * 3] + dx, t[k * 3 + 1] + dy, z];
  }

  /** Lift the cover's edge a little (hovering the folded packet), or let it down. */
  peek(on) {
    if (!this.folding || this.fopen) return;
    this.fpeek = on;
    this.#foldRun();
  }

  #foldStart(angles) {
    this.folding = true;
    this.popping = this.sliding = this.rippling = this.shaking = this.voicing = this.cushioning = false;
    this.fa = angles.slice(); this.fv = [0, 0, 0];
    this.fT = angles[0] === 0 ? 1 : 0; this.ftw = null;
    this.flat = 1; this.fsettle = null; this.fdk = 1; this.fmot = 0;
    this.#prepCanvas();
    this.#simInit();
    this.#foldPrep();
    this.#simTargets();
    this.sim.p.set(this.sim.t); this.sim.pp.set(this.sim.t); this.sim.d.fill(0);
  }

  #foldRun() {
    this.fsettle = null; this.flat = 1; this.fdk = 1;
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.foldFrame); }
  }

  /**
   * Head for T1 (0 folded, 1 open) on a minimum-jerk curve that starts from
   * where the timeline is and how fast it's going, so turning round mid-way
   * is as smooth as starting.
   */
  #foldAim(T1, now) {
    if (this.ftw && this.ftw.T1 === T1) return;
    const cur = this.#foldTween(now), F = ClothDrop.FOLD;
    const dist = Math.max(0.001, Math.abs(T1 - cur.T));
    const D = Math.max(0.45, (T1 > cur.T ? F.openTime : F.closeTime) * Math.pow(dist, 0.6));
    // from rest it sets off promptly (like a hand would) and eases in at the end;
    // already moving, it carries on from its own speed
    const v0 = Math.abs(cur.v) < 0.05 ? (0.9 * (T1 - cur.T)) / D : cur.v;
    this.ftw = { t0: now, T0: cur.T, v0, T1, D };
  }

  /** Where the timeline is at time now, and its speed (per second). */
  #foldTween(now) {
    const w = this.ftw;
    if (!w) return { T: this.fT, v: 0, done: true };
    const s = Math.min(1, Math.max(0, (now - w.t0) / 1000 / w.D));
    if (s >= 1) return { T: w.T1, v: 0, done: true };
    const d = w.T1 - w.T0, v0 = w.v0 * w.D;
    const c3 = 10 * d - 6 * v0, c4 = -15 * d + 8 * v0, c5 = 6 * d - 3 * v0;
    return {
      T: w.T0 + v0 * s + c3 * s ** 3 + c4 * s ** 4 + c5 * s ** 5,
      v: (v0 + 3 * c3 * s * s + 4 * c4 * s ** 3 + 5 * c5 * s ** 4) / w.D,
      done: false,
    };
  }

  /** Each fold's closedness (π folded, 0 flat) and how fast it's changing, from the timeline. */
  #foldFromT(T, v) {
    const P = Math.PI, W = ClothDrop.FOLD.windows;
    for (let i = 0; i < 3; i++) {
      const [a, b] = W[i], u = Math.max(0, Math.min(1, (T - a) / (b - a)));
      const e = u * u * u * (u * (u * 6 - 15) + 10), de = 30 * u * u * (u - 1) * (u - 1);
      this.fa[i] = P * (1 - e);
      this.fv[i] = u > 0 && u < 1 ? (-P * de * v) / (b - a) : 0;
    }
  }

  foldFrame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    const B = ClothDrop.FOLD;
    // the guide runs on the cloth's own clock, not the wall's: a slow or dropped
    // frame slows them both the same, so the guide never runs ahead of the cloth
    // (the cloth is stepped at most 1/30 s a frame, and left behind it tangles)
    this.fclock = (this.fclock || 0) + dt * 1000;
    const clk = this.fclock;
    // the guide: one timeline, on its curve
    this.#foldAim(this.fopen ? 1 : this.fpeek ? B.peekT : 0, clk);
    const tw = this.#foldTween(clk);
    this.fT = tw.T;
    // once the guide is done, the cloth is drawn home harder and harder: it can't
    // get caught folded the wrong way round (a turned-round fold can leave a
    // corner like that, and its lengths alone won't undo it)
    this.frest = tw.done ? (this.frest || 0) + dt : 0;
    this.#foldFromT(tw.T, tw.v);
    // the cloth: gravity only acts while it's being moved (at rest it lies where it lies)
    const stir = Math.min(1, (Math.abs(this.fv[0]) + Math.abs(this.fv[1]) + Math.abs(this.fv[2])) / 2);
    this.fmot += (stir - this.fmot) * (1 - Math.exp(-dt * (stir > this.fmot ? 10 : 3)));
    this.#foldPrep();
    this.#simTargets();
    this.#simFloors();
    const S = this.sim;
    if (S.held < 0 && S.loose > 0) S.loose = Math.max(0, S.loose - dt * 1.4);
    const n = Math.max(1, Math.ceil(dt * 120)), hs = dt / n;
    // lying on itself (folded over by hand, or on its way back home after): kept on top
    const self = S.loose > 0 || (this.fopen && tw.done && (S.off || 0) > 4);
    for (let k = 0; k < n; k++) { this.#simStep(hs); if (self) this.#simSelf(); }
    const moved = this.#simDisp();

    // at rest: the guide still, the cloth still and close to it. Then what's left of
    // its own movement eases out (and, opening, the guide's last fraction too)
    const calm = tw.done && moved.speed < 0.25 && (moved.off < 6 || this.frest > 0.8) && S.held < 0 && S.loose < 0.4;
    if (calm) this.fsettle = (this.fsettle ?? 0) + dt;
    else this.fsettle = null;
    const ease = this.fsettle == null ? 1 : 1 - smooth01(this.fsettle / 0.26);
    this.fdk = ease;
    if (this.fopen) this.flat = ease;
    if (ease <= 0) {
      cancelAnimationFrame(this.raf); this.raf = 0;
      if (this.fopen) {
        this.fa = [0, 0, 0]; this.fv = [0, 0, 0];
        this.#render();
        this.onFoldShape?.(this.fbox);
        this.folding = false;
        this.root.removeAttribute("data-cloth");
        Object.assign(this.canvas.style, { transition: "opacity 90ms ease-out", opacity: 0 });
        this.fadeT = setTimeout(() => {
          this.stage.style.display = "none";
          this.canvas.style.transition = "none";
          this.canvas.style.opacity = 1;
        }, 110);
        this.onUnfolded?.();
      } else {
        // folded (or peeking): rests exactly where it's headed
        this.#foldFromT(this.fT, 0); this.flat = 1;
        this.#foldPrep(); this.#simTargets();
        this.sim.p.set(this.sim.t); this.sim.pp.set(this.sim.t); this.sim.d.fill(0);
        this.#render();
        this.onFoldShape?.(this.fbox);
        if (!this.fpeek) this.onFolded?.();
      }
      return;
    }
    this.#render();
    this.onFoldShape?.(this.fbox);
    this.raf = requestAnimationFrame(this.foldFrame);
  }

  // ---- the guide: where each fold's hands would have it

  /**
   * One fold at closedness c (π folded, 0 laid flat): the free edge is
   * lifted and carried over while the crease rolls out along the cloth; the
   * part already laid out lies on the table, the fold is a soft loop
   * (rounder mid-way), and what's left of the flap is over it at angle a.
   * Worked out once a frame. w: the fold's band; L: the panel's length.
   */
  #foldShape(c, w, L) {
    const P = Math.PI, q = Math.max(0, Math.min(1, 1 - c / P));
    const a = P * Math.pow(1 - q, 1.25);
    const p = L * q * q * (3 - 2 * q);
    const wl = w * (1 + ClothDrop.FOLD.puff * Math.sin(P * q));
    return { a, p, w: wl, R: Math.abs(a) < 1e-6 ? 0 : wl / a, ca: Math.cos(a), sa: Math.sin(a) };
  }

  /** A point s along from the fold line, at height z in the stack, through fold shape S. Writes [along, up]. */
  #fabric(s, z, S, out) {
    if (s <= S.p) { out[0] = s; out[1] = z; return out; }   // laid out already
    const d = s - S.p;
    let p, q;
    if (!S.R) { p = Math.min(d, S.w); q = z; }
    else {
      const k = (Math.min(d, S.w) / S.w) * S.a, r = S.R - z;  // round the loop (outer layers on the outside)
      p = r * Math.sin(k); q = S.R - r * Math.cos(k);
    }
    if (d > S.w) { const t = d - S.w; p += t * S.ca; q += t * S.sa; }
    out[0] = p + S.p; out[1] = q;
    return out;
  }

  #foldPrep() {
    const { W, he: H } = this, f = this.flat ?? 1, B = ClothDrop.FOLD;
    this.fsh = [
      this.#foldShape(this.fa[0] * f, B.wy, H / 2),
      this.#foldShape(this.fa[1] * f, B.wr, W / 3),
      this.#foldShape(this.fa[2] * f, B.wl, W / 3),
    ];
    const open = c => { const q = Math.max(0, Math.min(1, 1 - c / Math.PI)); return q * q * (3 - 2 * q); };
    this.fdx = (W / 6) * (open(this.fa[2] * f) - open(this.fa[1] * f));
    this.fdy = (H / 4) * (1 - open(this.fa[0] * f));
  }

  #deformFold(X, Y, out) {
    const { W, he: H } = this, [Sy, Sr, Sl] = this.fsh;
    const c1 = W / 3, c2 = (2 * W) / 3, cy = H / 2;
    const r = this.froll || (this.froll = [0, 0]);
    let x = X, y = Y, z = 0;
    if (X < c1) { this.#fabric(c1 - X, 0, Sl, r); x = c1 - r[0]; z = r[1]; }
    else if (X > c2) { this.#fabric(X - c2, 0, Sr, r); x = c2 + r[0]; z = r[1]; }
    if (Y > cy) { this.#fabric(Y - cy, z, Sy, r); y = cy + r[0]; z = r[1]; }
    out[0] = x + this.fdx; out[1] = y + this.fdy; out[2] = z;
    return out;
  }

  // ---- the cloth

  #simInit() {
    const { W, he: H } = this, F = ClothDrop.FOLD;
    const NX = Math.round(W / F.grid) + 1, NY = Math.round(H / F.grid) + 1, N = NX * NY;
    const sx = W / (NX - 1), sy = H / (NY - 1), c1 = W / 3, c2 = (2 * W) / 3, cy = H / 2;
    const m = new Float32Array(N * 2), pin = new Uint8Array(N), hold = new Float32Array(N);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, X = i * sx, Y = j * sy;
      m[k * 2] = X; m[k * 2 + 1] = Y;
      // the top-middle panel lies at the bottom of the stack, on the table, under
      // everything: it's what the rest moves from, so it keeps closest to the
      // guide; the hold fades out smoothly from it (no hard edge to kink at)
      const ox = Math.max(0, c1 + 20 - X, X - (c2 - 20)), oy = Math.max(0, Y - (cy - 20));
      const out = Math.hypot(ox, oy) / 110;
      hold[k] = out >= 1 ? 0 : 1 - out * out * (3 - 2 * out);
    }
    const A = [], B = [], L = [], S = [];
    const link = (a, b, st) => { A.push(a); B.push(b); L.push(Math.hypot(m[a * 2] - m[b * 2], m[a * 2 + 1] - m[b * 2 + 1])); S.push(st); };
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      if (i + 1 < NX) link(k, k + 1, 1);                                   // stretch
      if (j + 1 < NY) link(k, k + NX, 1);
      if (i + 1 < NX && j + 1 < NY) { link(k, k + NX + 1, 0.6); link(k + 1, k + NX, 0.6); }   // shear
      if (i + 2 < NX) link(k, k + 2, -0.15);                               // a little bending: thin cloth
      if (j + 2 < NY) link(k, k + 2 * NX, -0.15);                          // (negative: a two-cell span, see #simStep)
    }
    // the picture samples the cloth's movement smoothly (Catmull-Rom), per mesh column and row
    const samp = (us, n) => {
      const idx = new Int32Array(us.length * 4), wt = new Float32Array(us.length * 4), lw = new Float32Array(us.length * 2);
      us.forEach((u, q) => {
        const g = u * (n - 1), i0 = Math.min(n - 2, Math.floor(g)), t = g - i0, t2 = t * t, t3 = t2 * t;
        const w = [(-t3 + 2 * t2 - t) / 2, (3 * t3 - 5 * t2 + 2) / 2, (-3 * t3 + 4 * t2 + t) / 2, (t3 - t2) / 2];
        for (let a = 0; a < 4; a++) { idx[q * 4 + a] = Math.max(0, Math.min(n - 1, i0 - 1 + a)); wt[q * 4 + a] = w[a]; }
        lw[q * 2] = 1 - t; lw[q * 2 + 1] = t;
      });
      return { idx, wt, lw };
    };
    this.sim = {
      NX, NY, N, m, pin, hold,
      ca: Int32Array.from(A), cb: Int32Array.from(B), cl: Float32Array.from(L), cs: Float32Array.from(S),
      p: new Float32Array(N * 3), pp: new Float32Array(N * 3), t: new Float32Array(N * 3), d: new Float32Array(N * 3),
      floor: new Float32Array(N), gapDn: new Float32Array(N), gapUp: new Float32Array(N), next: new Int32Array(N), head: null,
      held: -1, hand: [0, 0, 0], grab0: [0, 0], loose: 0, shead: null,
      col: samp(this.gu, NX), row: samp(this.gv, NY),
    };
  }

  /**
   * Where the guide puts each particle this frame, and the lengths the cloth
   * keeps between them: the guide's own (so round a fold's loop they're
   * shorter than flat). The cloth holds its shape together without ever
   * fighting the guide, and at rest it lies exactly on it.
   */
  #simTargets() {
    const S = this.sim, D = [0, 0, 0], t = S.t;
    for (let k = 0; k < S.N; k++) {
      this.#deformFold(S.m[k * 2], S.m[k * 2 + 1], D);
      t[k * 3] = D[0]; t[k * 3 + 1] = D[1]; t[k * 3 + 2] = D[2];
    }
    const { ca, cb, cl } = S;
    for (let c = 0; c < ca.length; c++) {
      const a = ca[c] * 3, b = cb[c] * 3;
      cl[c] = Math.hypot(t[b] - t[a], t[b + 1] - t[a + 1], t[b + 2] - t[a + 2]);
    }
  }

  /**
   * Each particle's floor: the highest layer really beneath it (by where the
   * guide has everything, which is always in order), or the table. Parts of
   * the same layer nearby don't count.
   */
  #simFloors() {
    const S = this.sim, F = ClothDrop.FOLD, { t, m, N, next, floor, gapDn, gapUp } = S, cell = F.grid;
    const ox = -200, oy = -200, CW = Math.ceil((this.W + 400) / cell), CH = Math.ceil((this.he + 400) / cell);
    if (!S.head || S.head.length !== CW * CH) S.head = new Int32Array(CW * CH);
    const head = S.head;
    head.fill(-1);
    const cx = k => Math.max(0, Math.min(CW - 1, Math.floor((t[k * 3] - ox) / cell)));
    const cyf = k => Math.max(0, Math.min(CH - 1, Math.floor((t[k * 3 + 1] - oy) / cell)));
    for (let k = 0; k < N; k++) { const c = cyf(k) * CW + cx(k); next[k] = head[c]; head[c] = k; }
    const near2 = (cell * 1.3) ** 2, same2 = (cell * 3.5) ** 2;   // wide enough to catch a layer's edge under a sliding one
    for (let k = 0; k < N; k++) {
      const z = t[k * 3 + 2], x = t[k * 3], y = t[k * 3 + 1], ix = cx(k), iy = cyf(k);
      let f = -Infinity, up = Infinity;                    // the layers beneath and above (none yet)
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const jx = ix + dx, jy = iy + dy;
        if (jx < 0 || jy < 0 || jx >= CW || jy >= CH) continue;
        for (let j = head[jy * CW + jx]; j >= 0; j = next[j]) {
          const zj = t[j * 3 + 2];
          if (zj > z - 0.5 && zj < z + 0.5) continue;
          if (zj < z ? zj <= f : zj >= up) continue;
          const ex = t[j * 3] - x, ey = t[j * 3 + 1] - y;
          if (ex * ex + ey * ey > near2) continue;
          const mx = m[j * 2] - m[k * 2], my = m[j * 2 + 1] - m[k * 2 + 1];
          if (mx * mx + my * my < same2) continue;            // the same stretch of cloth
          if (zj < z) f = zj; else up = zj;
        }
      }
      gapDn[k] = z - f;                                     // Infinity: nothing beneath but the table
      gapUp[k] = up - z;
      // a layer lying on the table (at 0) counts too: a flap landing on a flat
      // panel rests on it, it doesn't sink through it to the table
      floor[k] = f > -Infinity ? Math.max(0, Math.min(f + F.thick, z)) : 0;   // never above where the guide has it
    }
  }

  #simStep(h) {
    const S = this.sim, F = ClothDrop.FOLD, { p, pp, t, pin, N, floor, hold } = S;
    const g = F.gravity * this.fmot * h * h, damp = F.damp, air = F.airZ;
    for (let k = 0, q = 0; k < N; k++, q += 3) {
      if (pin[k]) { p[q] = pp[q] = t[q]; p[q + 1] = pp[q + 1] = t[q + 1]; p[q + 2] = pp[q + 2] = t[q + 2]; continue; }
      const vx = (p[q] - pp[q]) * damp, vy = (p[q + 1] - pp[q + 1]) * damp, vz = (p[q + 2] - pp[q + 2]) * damp * air;
      pp[q] = p[q]; pp[q + 1] = p[q + 1]; pp[q + 2] = p[q + 2];
      const hk = hold[k], loose = S.loose;
      let kxy = F.followXY + (F.hold - F.followXY) * hk, kz = F.followZ + (F.hold - F.followZ) * hk;
      const boost = 1 + Math.min(6, (this.frest || 0) * 8);
      kxy = Math.min(0.5, kxy * boost); kz = Math.min(0.5, kz * boost);
      if (loose > 0) {
        // gripped: the spring to its resting place is all but switched off, so the
        // grip leads; released, that spring fades back in at the `settle` rate and
        // the sheet lies down again
        const f = 1 - loose * 0.96;
        kxy = F.settle * f; kz = F.settle * f;
      }
      let x = p[q] + vx, y = p[q + 1] + vy, z = p[q + 2] + vz - g * (1 - hk);
      // drawn toward where the guide has it: loosely, so it lags, sags and swings
      x += (t[q] - x) * kxy; y += (t[q + 1] - y) * kxy; z += (t[q + 2] - z) * kz;
      p[q] = x; p[q + 1] = y; p[q + 2] = z;
    }
    const { ca, cb, cl, cs } = S, nc = ca.length, held = S.held;
    if (held >= 0) { p[held * 3] = S.hand[0]; p[held * 3 + 1] = S.hand[1]; p[held * 3 + 2] = S.hand[2]; }
    const iters = held >= 0 || S.loose > 0 ? F.holdIters : F.iters;
    for (let it = 0; it < iters; it++) {
      for (let c = 0; c < nc; c++) {
        const ia = ca[c], ib = cb[c], a = ia * 3, b = ib * 3;
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (l < 1e-6) continue;
        const wa = pin[ia] || ia === held ? 0 : 1, wb = pin[ib] || ib === held ? 0 : 1, ws = wa + wb;
        if (!ws) continue;
        let st = cs[c];
        if (st < 0) {
          // a two-cell span (negative stiffness marks it): the closer its ends
          // come, the tighter the fold. Below the crease limit it's forced back
          // open in full, so folds stay rounded
          if (l < cl[c] * F.crease) { const k = ((l - cl[c] * F.crease) / l) / ws;
            p[a] += dx * k * wa; p[a + 1] += dy * k * wa; p[a + 2] += dz * k * wa;
            p[b] -= dx * k * wb; p[b + 1] -= dy * k * wb; p[b + 2] -= dz * k * wb; continue; }
          st = -st;
        }
        const k = ((l - cl[c]) / l) * st / ws;
        p[a] += dx * k * wa; p[a + 1] += dy * k * wa; p[a + 2] += dz * k * wa;
        p[b] -= dx * k * wb; p[b + 1] -= dy * k * wb; p[b + 2] -= dz * k * wb;
      }
    }
    // the table and the layers beneath: it rests on them, with friction
    for (let k = 0, q = 0; k < N; k++, q += 3) {
      if (pin[k] || p[q + 2] >= floor[k]) continue;
      p[q + 2] = floor[k];
      pp[q] += (p[q] - pp[q]) * 0.3; pp[q + 1] += (p[q + 1] - pp[q + 1]) * 0.3;
      if (pp[q + 2] < p[q + 2]) pp[q + 2] = p[q + 2];
    }
  }

  /**
   * Folded over by hand, the cloth lies on itself: parts of it that are close
   * on the table but far apart along the cloth are kept a layer's thickness
   * apart, the higher one on top, so a folded corner never sinks into the
   * sheet under it.
   */
  #simSelf() {
    const S = this.sim, F = ClothDrop.FOLD, { p, pp, t, m, N, floor } = S, cell = F.grid, T = 6;
    const ox = -300, oy = -300, CW = Math.ceil((this.W + 600) / cell), CH = Math.ceil((this.he + 600) / cell);
    if (!S.shead || S.shead.length !== CW * CH) { S.shead = new Int32Array(CW * CH); S.snext = new Int32Array(N); S.scell = new Int32Array(N); }
    const head = S.shead, next = S.snext, at = S.scell;
    head.fill(-1);
    for (let k = 0; k < N; k++) {
      const ix = Math.max(0, Math.min(CW - 1, Math.floor((p[k * 3] - ox) / cell)));
      const iy = Math.max(0, Math.min(CH - 1, Math.floor((p[k * 3 + 1] - oy) / cell)));
      const c = iy * CW + ix; at[k] = c; next[k] = head[c]; head[c] = k;
    }
    // near enough to be over it: past the farthest a point can be from the
    // nearest point of a sheet under it (half a cell's diagonal), so nothing slips between
    const near2 = (cell * 0.95) ** 2, far2 = (cell * 3.5) ** 2;
    // how far a point has been moved from where the guide has it: the part pulled over is on top
    const moved = k => Math.abs(p[k * 3] - t[k * 3]) + Math.abs(p[k * 3 + 1] - t[k * 3 + 1]);
    for (let k = 0; k < N; k++) {
      const a = k * 3, c = at[k], ix = c % CW, iy = (c - ix) / CW;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const jx = ix + dx, jy = iy + dy;
        if (jx < 0 || jy < 0 || jx >= CW || jy >= CH) continue;
        for (let j = head[jy * CW + jx]; j >= 0; j = next[j]) {
          if (j <= k) continue;
          const b = j * 3, ex = p[b] - p[a], ey = p[b + 1] - p[a + 1];
          if (ex * ex + ey * ey > near2) continue;
          const mx = m[j * 2] - m[k * 2], my = m[j * 2 + 1] - m[k * 2 + 1];
          if (mx * mx + my * my < far2) continue;            // the same stretch of cloth
          const dz = p[b + 2] - p[a + 2];
          if (Math.abs(dz) >= T) continue;
          // which is on top: where they were a step ago (so one can't sink through
          // the other in a step), and when level, the one that's been pulled over
          const was = pp[b + 2] - pp[a + 2];
          const bUp = Math.abs(was) > 1 ? was > 0 : moved(j) > moved(k);
          const up = bUp ? b : a, down = bUp ? a : b, ku = up / 3, kd = down / 3;
          const gap = p[up + 2] - p[down + 2], need = T - gap;
          if (need <= 0) continue;
          // the lower one gives what it can (down to what it rests on), the upper the rest
          const give = kd === S.held ? 0 : Math.max(0, Math.min(need / 2, p[down + 2] - floor[kd]));
          if (give) p[down + 2] -= give;
          if (ku !== S.held) {
            p[up + 2] += need - give;
            if (pp[up + 2] < p[up + 2]) pp[up + 2] = p[up + 2];   // it lands: no bounce
          }
        }
      }
    }
  }

  /** The cloth's own movement (where it is, less where the guide has it), for the picture. */
  #simDisp() {
    const S = this.sim, { p, pp, t, d, N, gapDn, gapUp } = S;
    let speed = 0, off = 0;
    for (let q = 0, k = 0; q < N * 3; q += 3, k++) {
      const dx = p[q] - t[q], dy = p[q + 1] - t[q + 1];
      // up and down, it's drawn no more than 45% of the way to the layer beneath
      // or above (that one gives at most 45% too): layers in a stack keep their
      // order whatever the cloth is doing, so one never shows through another
      let dz = p[q + 2] - t[q + 2];
      if (gapDn[k] < Infinity) dz = Math.max(dz, -0.45 * gapDn[k]);
      if (gapUp[k] < Infinity) dz = Math.min(dz, 0.45 * gapUp[k]);
      d[q] = dx; d[q + 1] = dy; d[q + 2] = dz;
      const o = Math.abs(dx) + Math.abs(dy) + Math.abs(p[q + 2] - t[q + 2]); if (o > off) off = o;
      const v = Math.abs(p[q] - pp[q]) + Math.abs(p[q + 1] - pp[q + 1]) + Math.abs(p[q + 2] - pp[q + 2]); if (v > speed) speed = v;
    }
    S.off = off;
    return { speed, off };
  }

  /** Add the cloth's movement at mesh vertex (i, j) to D (smoothly, from the particles around it). */
  #simAdd(i, j, D) {
    const S = this.sim, { d, NX } = S, ci = S.col.idx, cw = S.col.wt, ri = S.row.idx, rw = S.row.wt, k = this.fdk;
    let x = 0, y = 0, z = 0;
    for (let b = 0; b < 4; b++) {
      const wb = rw[j * 4 + b];
      if (!wb) continue;
      const row = ri[j * 4 + b] * NX;
      for (let a = 0; a < 4; a++) {
        const w = wb * cw[i * 4 + a], q = (row + ci[i * 4 + a]) * 3;
        x += w * d[q]; y += w * d[q + 1];
      }
    }
    // up and down: straight between the four nearest points, so it can never
    // overshoot below them (a smooth curve can, and dip a layer into the one under it)
    const cl = S.col.lw, rl = S.row.lw;
    for (let b = 0; b < 2; b++) {
      const row = ri[j * 4 + 1 + b] * NX, wb = rl[j * 2 + b];
      for (let a = 0; a < 2; a++) z += wb * cl[i * 2 + a] * d[(row + ci[i * 4 + 1 + a]) * 3 + 2];
    }
    D[0] += x * k; D[1] += y * k; D[2] += z * k;
  }

  /**
   * Cut the cloth short and show the live panel now. For when the content
   * is about to change mid-animation (typing into a command menu): the
   * cloth's texture would no longer match, so the real panel takes over.
   */
  cut() {
    if (!this.root.hasAttribute("data-cloth")) return;
    cancelAnimationFrame(this.raf); this.raf = 0;
    clearTimeout(this.fadeT);
    this.popping = this.sliding = this.rippling = this.shaking = this.voicing = this.cushioning = this.folding = false;
    this.stage.style.display = "none";
    Object.assign(this.canvas.style, { transition: "none", opacity: 1 });
    this.root.removeAttribute("data-cloth");
  }

  /** Jump straight to open or closed, no animation (initial state). */
  snap(open) {
    this.token++;
    cancelAnimationFrame(this.raf); this.raf = 0;
    cancelAnimationFrame(this.uraf); this.uraf = 0;
    clearTimeout(this.fadeT);
    this.popping = this.sliding = this.rippling = this.shaking = this.voicing = this.cushioning = false;
    this.body.style.opacity = ""; this.body.style.transform = "";
    cancelAnimationFrame(this.craf); this.craf = 0;
    this.stage.style.display = "none";
    this.root.removeAttribute("data-cloth");
    this.#instant(open);
  }

  /**
   * Stop everything: its owner is going away. The drawing context is let go
   * too, once the canvas has left the page (a canvas that's staying, as in a
   * remount, keeps it for the next ClothDrop).
   */
  destroy() {
    this.token++;
    clearTimeout(this.preT); clearTimeout(this.fadeT);
    cancelAnimationFrame(this.raf); cancelAnimationFrame(this.craf); cancelAnimationFrame(this.uraf);
    this.raf = this.craf = this.uraf = 0;
    this.onHidden = this.onRest = null;
    const { gl, canvas } = this;
    if (gl) setTimeout(() => { if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext(); }, 0);
  }

  /** Prepare the cloth texture for the body's current content, in the background. */
  prerender() {
    if (!this.gl) return;
    clearTimeout(this.preT);
    this.preT = setTimeout(() => { this.#measure(); this.#texture(); }, 60);
  }

  // ------------------------------------------------------------ collapse helpers

  /** Real panel at height h, content pinned to its bottom edge (FAQ style). */
  #setBody(h, shadow0) {
    this.h = h;
    const p = clamp((h - this.hc) / (this.he - this.hc), 0, 1);
    this.body.style.height = `${h}px`;
    this.inner.style.transform = `translate3d(0, ${(h - this.he).toFixed(2)}px, 0)`;
    this.inner.style.opacity = (0.15 + 0.85 * p * p).toFixed(3);
    this.#shadowTo((shadow0 * p * p).toFixed(3));
  }

  #clearBody(closed = false) {
    this.body.style.height = closed && this.inflow ? this.hc + "px" : "";
    this.inner.style.transform = "";
    this.inner.style.opacity = "";
  }

  #shadowTo(v) {
    if (this.shadow) this.shadow.style.opacity = v;
  }

  #instant(open) {
    this.root.toggleAttribute("data-visible", open);
    if (this.inflow) this.body.style.height = open ? "" : this.hc + "px";
    this.#shadowTo(open ? 1 : 0);
    this.h = open ? this.he || this.body.offsetHeight : this.hc;
  }

  #measure() {
    const prev = this.body.style.height;
    // its own height: whatever its CSS gives it (content height for panels,
    // a fixed height for things like a text field), not an animation's
    this.body.style.height = "";
    // fractional sizes: rounding here would jump the layout at the hand-off
    const r = this.body.getBoundingClientRect();
    this.W = r.width;
    this.he = r.height;
    this.body.style.height = prev;
  }

  // ------------------------------------------------------------ texture

  /** The body's look, keyed by its markup. Returns a Promise if it has to be made. */
  #texture() {
    // keyed on the calendar's content (not the wrapper's open/closed attributes), and on
    // the theme it's shown in, so a light / dark switch never replays the old picture
    // (and its fill as it is now: if its colour changed, the picture is redrawn)
    const theme = this.root.closest("[data-theme]")?.getAttribute("data-theme") || "";
    const fill = getComputedStyle(this.body).backgroundColor;
    const key = theme + ":" + fill + ":" + ClothDrop.density(this.W, this.he).toFixed(2) + ":" + this.W + "x" + this.he + this.inner.innerHTML;
    if (key === this.texKey) return true;
    if (this.texJob && this.texJob.key === key) return this.texJob.p;
    const p = this.#rasterize().then(cv => {
      if (this.texJob?.key !== key) return;
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      // mipmapped (the canvas is a power of two), and sharpened along a tilt
      // where the card allows: 1:1 it's the picture exactly; seen small or at
      // an angle, it's smooth rather than pixelated
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      // 1 css px = cv.scale texels exactly: the mesh samples it 1:1, no stretch
      this.texUV = [(this.W * cv.scale) / cv.width, (this.he * cv.scale) / cv.height];
      this.texKey = key;
      this.texJob = null;
    });
    this.texJob = { key, p };
    return p;
  }

  /** Render the body's real HTML/CSS (with Geist embedded) into a canvas. */
  async #rasterize() {
    const fontCss = await ClothDrop.fontCss();
    const { W, he } = this;
    // Rendered at the screen's real pixel density: the panel is laid out at
    // zoom = dpr and drawn 1:1. (Laying it out at 1x and scaling the image up
    // rounds text baselines differently from the page, so lines landed up to
    // a device pixel off and jumped at the hand-off.)
    const dpr = ClothDrop.density(W, he);
    // every stylesheet we can read (inline <style> and same-origin files)
    const css = [...document.styleSheets].map(sh => {
      try { return [...sh.cssRules].map(r => r.cssText).join("\n"); } catch { return ""; }
    }).join("\n");
    const clone = this.body.cloneNode(true);
    clone.removeAttribute("id");
    // its measured box, exactly: sizes the page resolves against the screen
    // (max-height: calc(100% - …), width: min(…, 100% - …)) would resolve
    // against the snapshot's frame instead and crop or narrow the picture
    clone.setAttribute("style", `margin:0;visibility:visible;opacity:1;position:relative;inset:auto;transform:none;` +
      `width:${W}px;height:${he}px;min-width:0;min-height:0;max-width:none;max-height:none;`);
    // the content's resting state, not a collapse-in-progress transform/opacity
    // (when the body is its own content, the clone is it: nothing inside to clear,
    // and a class shared with something inside would clear the wrong element's style)
    if (this.inner !== this.body) clone.querySelector("." + this.inner.classList[0])?.removeAttribute("style");
    const html = new XMLSerializer().serializeToString(clone);
    // what the calendar inherits from the page (font, size, colour, smoothing)
    const rs = getComputedStyle(this.root);
    // how deep the fold shadows go: the theme's --fabric-fold-shade (light cloth wants it gentler)
    this.foldShade = parseFloat(rs.getPropertyValue("--fabric-fold-shade")) || 0.62;
    const inherit = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "color",
      "-webkit-font-smoothing", "text-rendering", "font-feature-settings"]
      .map(p => `${p}:${rs.getPropertyValue(p)}`).join(";").replace(/"/g, "'");
    // (the wrapper below takes the root's class for its CSS, but not its
    // placement on the page: a centred dialog's offsets, or a translate used
    // to centre it, would shift the render and crop it)
    // the component's own data-* state (e.g. a toast's kind), so its CSS matches
    const dataAttrs = [...this.root.attributes]
      .filter(at => at.name.startsWith("data-") && !["data-cloth", "data-visible", "data-open"].includes(at.name))
      .map(at => `${at.name}="${at.value.replace(/"/g, "&quot;")}"`).join(" ");
    // the CSS goes into XML: a "<" in it (Tailwind's @property syntax: "<length>") would break the image
    // only the scope classes (fui fui-<name>) from the scope element: not its
    // own classes, whose CSS may place it on the page and shift the render
    const scope = [...(this.root.closest(".fui")?.classList ?? ["fui"])].filter(c => c === "fui" || c.startsWith("fui-")).join(" ");
    const xml = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    // the elements around it on the page, as boxless wrappers (display: contents)
    // with their classes and data-* state: CSS written against an ancestor
    // (".settings .row", a page's own styles) matches the picture as it does the
    // page, and what they pass down (colour, font) is passed down here too
    const attr = t => xml(t).replace(/"/g, "&quot;");
    const around = [];
    for (let a = this.root.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) around.unshift(a);
    const aroundOpen = around.map(a => `<div class="${attr(a.getAttribute("class") || "")}" ` +
      [...a.attributes].filter(at => at.name.startsWith("data-") && !["data-cloth", "data-visible", "data-open"].includes(at.name))
        .map(at => `${at.name}="${attr(at.value)}"`).join(" ") + ` style="display:contents">`).join("");
    const aroundClose = "</div>".repeat(around.length);
    // the theme the component is shown in (data-theme on <html> or a wrapper), so the picture is drawn in it too
    const theme = this.root.closest("[data-theme]")?.getAttribute("data-theme");
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W * dpr}" height="${he * dpr}">` +
      `<foreignObject width="100%" height="100%">` +
      // inside the component's Fabric Kit scope (its CSS is written as
      // :where(.fui-<name>) …), like on the page
      `<div xmlns="http://www.w3.org/1999/xhtml" class="${scope}" ${theme ? `data-theme="${attr(theme)}" ` : ""}style="display:block;margin:0;padding:0;width:${W}px;height:${he}px">` + aroundOpen +
      `<div class="${this.root.className}" ${dataAttrs} data-visible="" data-open="" style="position:relative;left:0;top:0;right:auto;bottom:auto;margin:0;transform:none;translate:none;rotate:none;scale:none;width:${W}px;height:${he}px;zoom:${dpr};${inherit}">` +
      `<style>${xml(fontCss + "\n" + css)}\n/* the resting state: no animation mid-play (a digit popping in, a blinking caret) */ * { animation: none !important; transition: none !important; }</style>${html.replace(/^<div xmlns="http:\/\/www.w3.org\/1999\/xhtml"/, "<div")}` +
      `</div>` + aroundClose + `</div></foreignObject></svg>`;
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = () => rej(new Error("cloth texture failed"));
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
    const cv = document.createElement("canvas");
    // a power-of-two canvas (the picture in its top-left corner), so the cloth
    // can be mipmapped: a fold tilted away, or the sheet seen small, then reads
    // smooth instead of shimmering, and hairlines don't drop out
    const cw = Math.ceil(W * dpr), ch = Math.ceil(he * dpr), pow2 = n => 2 ** Math.ceil(Math.log2(Math.max(1, n)));
    cv.width = pow2(cw);
    cv.height = pow2(ch);
    cv.scale = dpr;
    const g = cv.getContext("2d", { willReadFrequently: true });
    // The embedded font can land a while after the image does (until then
    // the text is in a fallback face). Redraw until two draws in a row match.
    const sig = () => {
      const d = g.getImageData(0, 0, cw, ch).data;
      let a = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { a = (a + d[i]) % 65521; b = (b + a) % 65521; }
      return a * 65536 + b;
    };
    let last = -1;
    for (let i = 0; i < 20; i++) {
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(img, 0, 0); // 1:1, already at device resolution
      const now = sig();
      if (i > 0 && now === last) break;
      last = now;
      await new Promise(r => setTimeout(r, 60));
    }
    return cv;
  }

  /**
   * The page's fonts as data URLs (an SVG image can't load outside files), so
   * the snapshot's text is the page's text. Every @font-face the page can see
   * (next/font, your own CSS, or a Google Fonts stylesheet). Fetched once.
   */
  static fontCss() {
    return (ClothDrop._font ??= (async () => {
      const toData = async url => {
        const u8 = new Uint8Array(await (await fetch(url)).arrayBuffer());
        let bin = "";
        for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
        const type = /\.woff2(\?|$)/.test(url) ? "font/woff2" : /\.woff(\?|$)/.test(url) ? "font/woff" : "font/ttf";
        return `data:${type};base64,${btoa(bin)}`;
      };
      const inline = async (css, base) => {
        for (const m of [...new Set(css.match(/url\([^)]+\)/g) || [])]) {
          const raw = m.slice(4, -1).replace(/['"]/g, "");
          if (raw.startsWith("data:")) continue;
          try { css = css.split(m).join(`url(${await toData(new URL(raw, base).href)})`); } catch { /* leave it */ }
        }
        return css;
      };
      let out = "";
      for (const sh of document.styleSheets) {
        let rules;
        try { rules = sh.cssRules; } catch { continue; }   // cross-origin sheets can't be read
        const faces = [...rules].filter(r => r instanceof CSSFontFaceRule).map(r => r.cssText).join("\n");
        if (faces) out += await inline(faces, sh.href || location.href);
      }
      // a Google Fonts stylesheet (cross-origin, so read it directly)
      const href = [...document.querySelectorAll('link[rel="stylesheet"]')]
        .map(l => l.href).find(h => h.includes("fonts.googleapis.com"));
      if (href) out += await inline(await (await fetch(href.replace("display=swap", "display=block"))).text(), href);
      return out;
    })().catch(() => ""));
  }

  // ------------------------------------------------------------ drop

  #go() {
    const { he } = this;
    // Let go: free fall from wherever it is (keeps any upward speed it had)
    this.phase = this.h < he ? "fall" : "catch";
    if (this.phase === "fall") this.v = Math.max(this.v, ClothDrop.V0);
    this.#prepCanvas();
    if (this.inflow) this.body.style.height = Math.min(this.h, this.he) + "px";
    this.#render();
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  /**
   * The pixel density the cloth and its picture are drawn at: the screen's
   * (devicePixelRatio), times the pinch zoom when the page is zoomed in that
   * way (devicePixelRatio doesn't see pinch or screen zoom, so the picture was
   * made at 1:1 and then magnified, and its text went soft). Capped so a
   * large cloth's picture stays a sensible size.
   */
  static density(w, h) {
    const dpr = Math.max(1, devicePixelRatio || 1);
    const zoom = (typeof visualViewport !== "undefined" && visualViewport?.scale) || 1;
    if (zoom <= 1.01) return dpr;
    return Math.max(dpr, Math.min(dpr * zoom, 8, 4096 / Math.max(1, w), 4096 / Math.max(1, h)));
  }

  #prepCanvas() {
    const PAD = this.pad, { W, he } = this;
    // Canvas covers the body plus room to sway and stretch. Its size is a whole
    // number of device pixels, so the browser never rescales it. (Zoomed in,
    // it's drawn at the zoomed density, as its picture is.)
    const dpr = ClothDrop.density(W, he);
    const pw = Math.ceil((W + PAD * 2 + (this.extraR || 0)) * dpr), ph = Math.ceil((he + PAD * 2 + (this.extraB || 0)) * dpr);
    clearTimeout(this.fadeT);
    Object.assign(this.stage.style, { width: W + "px", height: he + "px", display: "block" });
    Object.assign(this.canvas.style, { width: pw / dpr + "px", height: ph / dpr + "px", opacity: 1, transition: "none" });
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
    this.CW = pw / dpr; this.CH = ph / dpr; this.dpr = dpr;
    this.snapX = this.snapY = null;
    this.flat = 1;      // 1 = full cloth motion, eased to 0 to land exactly flat
    this.landT = null;
    // The cloth takes over the picture; the real body stays in place but
    // transparent underneath, so it's clickable right away.
    this.root.setAttribute("data-visible", "");
    this.root.setAttribute("data-cloth", "");
  }

  frame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    const C = ClothDrop;

    // Gravity: the cloth falls freely until its top edge catches at the
    // trigger, then the fabric stretches a touch and springs back.
    const sub = Math.max(1, Math.ceil(dt * 240)), hs = dt / sub;
    for (let s = 0; s < sub; s++) {
      if (this.phase === "fall") {
        this.v += C.G * hs;
        this.h += this.v * hs;
        if (this.h >= this.he) {
          const vc = this.v;
          this.phase = "catch";
          this.h = this.he;
          // carries on into a small stretch, never more than ~2.5% of the
          // panel, so short panels (toasts) don't visibly stretch their text
          this.v = Math.min(vc * C.BOUNCE, (0.025 * this.he * C.CATCH.w) / 0.6);
          this.vA += vc * C.IMPACT_FOLD;        // the jolt throws the cloth into folds
          this.vS += vc * C.IMPACT_SWAY;        // and kicks the hem forward
          this.ripple = { a: C.RIPPLE * Math.min(1, vc / 1800), t: 0 };
        }
      } else {
        this.v += (-(C.CATCH.w * C.CATCH.w) * (this.h - this.he) - 2 * C.CATCH.z * C.CATCH.w * this.v) * hs;
        this.h += this.v * hs;
      }
    }
    if (this.ripple) this.ripple.t += dt;

    // Cloth: springs chase targets set by the panel's speed
    const aT = Math.min(C.AMAX, Math.abs(this.v) * C.BILLOW);
    const sT = clamp(this.v * C.SWAY, -14, 14);
    for (let s = 0; s < sub; s++) {
      this.vA += (-(C.A_SPRING.w * C.A_SPRING.w) * (this.A - aT) - 2 * C.A_SPRING.z * C.A_SPRING.w * this.vA) * hs;
      this.A += this.vA * hs;
      this.vS += (-(C.S_SPRING.w * C.S_SPRING.w) * (this.S - sT) - 2 * C.S_SPRING.z * C.S_SPRING.w * this.vS) * hs;
      this.S += this.vS * hs;
    }
    this.phi += dt * (0.9 + Math.abs(this.v) * 0.0016); // folds drift sideways a little

    const p = clamp((this.h - this.hc) / (this.he - this.hc), 0, 1);
    this.rip = this.ripple ? this.ripple.a * Math.exp(-this.ripple.t / 0.28) : 0;
    this.#shadowTo((p * p * Math.min(1, 1 - Math.abs(this.A) / C.AMAX)).toFixed(3));

    // Landing: once under about a pixel of motion is left, ease what remains
    // to exactly zero (160ms), so the cloth is pixel-identical to the live
    // panel at the swap; a leftover fraction of a pixel would read as a shift.
    const calm = this.phase === "catch" && Math.abs(this.A) < 1.2 && Math.abs(this.S) < 1.2 &&
      this.rip < 1 && Math.abs(this.h - this.he) < 1 && Math.abs(this.v) < 30;
    if (calm && this.landT === null) this.landT = 0;
    if (this.landT !== null) {
      this.landT += dt;
      this.flat = 1 - smooth01(this.landT / 0.16);
    }
    if (this.landT !== null && this.flat <= 0) {
      this.h = this.he;
      this.v = 0;
      this.ripple = null; this.rip = 0;
      this.A = this.vA = this.S = this.vS = 0;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      // The texture is the real panel, pixel for pixel: the live one goes in
      // underneath and the cloth dissolves into it, so not even a difference
      // in edge smoothing can read as a jump.
      this.root.setAttribute("data-visible", "");
      this.root.removeAttribute("data-cloth");
      this.#render();
      Object.assign(this.canvas.style, { transition: "opacity 90ms ease-out", opacity: 0 });
      this.fadeT = setTimeout(() => {
        this.stage.style.display = "none";
        this.canvas.style.transition = "none";
        this.canvas.style.opacity = 1;
      }, 110);
      if (this.inflow) this.body.style.height = "";
      this.#shadowTo(1);
      return;
    }
    // In-flow: what's below moves with the falling cloth. After the catch the
    // layout holds its final height; the stretch and springback stay on the
    // cloth, so nothing below bobs while it settles.
    if (this.inflow) this.body.style.height = (this.phase === "fall" ? Math.min(this.h, this.he) : this.he).toFixed(2) + "px";
    this.#render();
    this.raf = requestAnimationFrame(this.frame);
  }

  /**
   * Material point (X, Y) of the full body sheet → deformed position in body
   * coords (x, y, z). The panel shows the bottom h px of the sheet, so the
   * flat position is y = Y - (he - h).
   */
  #deform(X, Y, out) {
    if (this.folding) return this.#deformFold(X, Y, out);
    if (this.popping) return this.#deformPop(X, Y, out);
    if (this.sliding) return this.#deformSlide(X, Y, out);
    if (this.rippling) return this.#deformRipple(X, Y, out);
    if (this.shaking) return this.#deformShake(X, Y, out);
    if (this.voicing) return this.loopKind === "billow" ? this.#deformBillow(X, Y, out) : this.#deformVoice(X, Y, out);
    if (this.cushioning) return this.#deformCushion(X, Y, out);
    const { LAMBDA, AMAX } = ClothDrop, TOP = this.top;
    const { W, he, phi } = this, f = this.flat ?? 1;
    const h = he + (this.h - he) * f, A = this.A * f, S = this.S * f;
    // Shorter than full: the bottom h px show (unrolling from under the
    // trigger). Longer than full: the fabric is stretched by the catch.
    const y = h <= he ? Y - (he - h) : TOP + (Y - TOP) * ((h - TOP) / (he - TOP));
    const d = clamp((y - TOP) / Math.max(h - TOP, 48), 0, 1); // 0 pinned at trigger → 1 at hem
    const env = d * Math.sqrt(d);                                // folds open up toward the hem
    const th = (Math.PI * 2 * X) / LAMBDA + phi + y * 0.011;
    const amt = Math.abs(A) / AMAX;
    out[0] = W / 2 + (X - W / 2) * (1 - 0.045 * amt * env);          // folds gather the width
    // crests lift the hem and troughs dip it, evenly: no net lift, so as the folds die away the
    // text doesn't sink back the last fraction of a pixel into place
    out[1] = y - 0.22 * Math.abs(A) * env * Math.cos(th) * 0.5;
    out[3] = S * d * d;                         // the hem's sway (see #project)
    out[2] = A * env * Math.sin(th) + out[3];
    if (this.rip && this.ripple) {
      // the catch sends a wave up the cloth from the hem
      const rt = this.ripple.t;
      out[2] += this.rip * f * d * Math.sin((Math.PI * 2 * (h - y)) / 130 - rt * 22) * smooth01(1 - (h - y) / (rt * 900 + 1));
    }
    return out;
  }

  #project(x, y, z, out, sway = 0) {
    const F = this.folding ? ClothDrop.FOLD.focal : ClothDrop.FOCAL, s = F / (F - z);
    const oy = this.folding || this.popping || this.sliding || this.rippling || this.shaking || this.voicing || this.cushioning ? this.he / 2 : this.top; // perspective from the centre
    out[0] = this.W / 2 + (x - this.W / 2) * s;
    // The hem's sway leans the cloth toward you and away, and it dies away slowly (a pendulum):
    // seen in perspective it would pull the rows up toward the top edge and let them creep back
    // down as it settles, a last sub-pixel drift of the text. So it doesn't scale the rows
    // vertically; the light (normals) and the width still show the lean.
    out[1] = oy + (y - oy) * (sway ? F / (F - (z - sway)) : s);
    return out;
  }

  // ------------------------------------------------------------ WebGL

  #initGL() {
    const gl = this.gl;
    const vs = `
      attribute vec3 aP; attribute vec3 aN; attribute vec2 aUV;
      uniform vec2 uCanvas; uniform vec2 uPad; uniform vec2 uUV;
      varying vec3 vN; varying vec2 vUV; varying vec2 vM;
      void main() {
        vec2 p = aP.xy + uPad;
        // depth: heights spread over a range the scene actually uses (±700px), so
        // layers a few px apart stay apart even with a 16-bit depth buffer
        gl_Position = vec4(p.x / uCanvas.x * 2.0 - 1.0, 1.0 - p.y / uCanvas.y * 2.0, clamp(-aP.z / 700.0, -1.0, 1.0), 1.0);
        vN = aN; vUV = aUV * uUV; vM = aUV;
      }`;
    const fs = `
      precision highp float;
      uniform sampler2D uTex; uniform float uCell; uniform float uAlpha; uniform float uLX;
      uniform sampler2D uBack; uniform float uBackOn; uniform float uSmooth; uniform float uFold;
      varying vec3 vN; varying vec2 vUV; varying vec2 vM;
      ${Dither.GLSL}
      void main() {
        // premultiplied; a folded sheet shows its back (its own picture) where it's turned over
        vec4 c = uBackOn > 0.5 && !gl_FrontFacing ? texture2D(uBack, vM) : texture2D(uTex, vUV);
        if (c.a < 0.003) discard;
        vec3 n = normalize(vN);
        if (!gl_FrontFacing) n = -n;
        vec3 L = normalize(vec3(uLX, -0.55, 1.0));
        if (uSmooth > 0.5) {
          // smooth light (the map): a soft key from the top left, a satin sheen
          // and a faint fill. Every term is measured against a flat sheet, so a
          // flat sheet is exactly its own picture (the hand-off stays exact).
          vec3 K = normalize(vec3(-0.42, -0.55, 1.0)), F2 = normalize(vec3(0.6, 0.35, 0.8));
          float key = dot(n, K) - K.z, fill = dot(n, F2) - F2.z;
          vec3 Hk = normalize(K + vec3(0.0, 0.0, 1.0));
          float sheen = pow(max(dot(n, Hk), 0.0), 18.0) - pow(Hk.z, 18.0);
          float shade = clamp(1.0 + key * 1.15 + fill * 0.25, 0.32, 1.35);
          vec3 rgbS = c.rgb * shade + vec3(max(0.0, sheen) * 0.16) * c.a;
          gl_FragColor = vec4(rgbS, c.a) * uAlpha;
          return;
        }
        float lit = dot(n, L) / L.z;              // exactly 1.0 when flat
        // small dead zone: an almost-flat cloth gets no dots, so they're gone
        // well before the hand-off to the live calendar
        float dark = clamp((1.0 - lit) * 1.7 - 0.06, 0.0, 1.0);
        float lite = clamp((lit - 1.0) * 1.5 - 0.05, 0.0, 1.0);
        // ordered dither on the fold light: shadows and sheen in stepped dots
        float b = bayer4(gl_FragCoord.xy / uCell) + 1.0 / 32.0; // centred thresholds: no dots at zero
        float qd = (floor(dark * 4.0) + step(b, fract(dark * 4.0))) / 4.0;
        float ql = (floor(lite * 3.0) + step(b, fract(lite * 3.0))) / 3.0;
        vec3 rgb = c.rgb * (1.0 - qd * uFold) + vec3(ql * 0.11) * c.a;
        gl_FragColor = vec4(rgb, c.a) * uAlpha;
      }`;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.prog = prog;
    this.loc = {
      aP: gl.getAttribLocation(prog, "aP"), aN: gl.getAttribLocation(prog, "aN"), aUV: gl.getAttribLocation(prog, "aUV"),
      uCanvas: gl.getUniformLocation(prog, "uCanvas"), uPad: gl.getUniformLocation(prog, "uPad"),
      uUV: gl.getUniformLocation(prog, "uUV"),
      uCell: gl.getUniformLocation(prog, "uCell"), uTex: gl.getUniformLocation(prog, "uTex"),
      uAlpha: gl.getUniformLocation(prog, "uAlpha"),
      uLX: gl.getUniformLocation(prog, "uLX"),
      uBack: gl.getUniformLocation(prog, "uBack"), uBackOn: gl.getUniformLocation(prog, "uBackOn"),
      uSmooth: gl.getUniformLocation(prog, "uSmooth"), uFold: gl.getUniformLocation(prog, "uFold"),
    };
    const GX = this.gu.length - 1, GY = this.gv.length - 1, n = (GX + 1) * (GY + 1);
    const idx = [];
    for (let j = 0; j < GY; j++)
      for (let i = 0; i < GX; i++) {
        const a = j * (GX + 1) + i, b = a + 1, c = a + GX + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    this.count = idx.length;
    this.idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const uv = new Float32Array(n * 2);
    for (let j = 0; j <= GY; j++)
      for (let i = 0; i <= GX; i++) uv.set([this.gu[i], this.gv[j]], (j * (GX + 1) + i) * 2);
    this.uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    this.bP = new Float32Array(n * 3); this.bN = new Float32Array(n * 3); this.b3 = new Float32Array(n * 3);
    this.pBuf = gl.createBuffer(); this.nBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferData(gl.ARRAY_BUFFER, this.bP.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.nBuf); gl.bufferData(gl.ARRAY_BUFFER, this.bN.byteLength, gl.DYNAMIC_DRAW);
    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
                          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, p, v);
    // the back side, until a fold gives one: 1 clear pixel (so unit 1 always has a texture)
    this.backTex0 = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.backTex0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
  }

  #render() {
    const gl = this.gl, PAD = this.pad, GX = this.gu.length - 1, GY = this.gv.length - 1, { gu, gv } = this;
    const { bP, bN, b3, W, he } = this;
    const D = [0, 0, 0, 0], Q = [0, 0];
    // a fold reports the sheet's footprint on the table (for its shadow)
    const fb = this.folding ? (this.fbox = [Infinity, Infinity, -Infinity, -Infinity]) : null;
    if (this.folding) this.#foldPrep();
    const simOn = this.folding && this.sim && this.fdk > 0;
    for (let j = 0; j <= GY; j++)
      for (let i = 0; i <= GX; i++) {
        const k = j * (GX + 1) + i;
        D[3] = 0;
        this.#deform(gu[i] * W, gv[j] * he, D);
        if (simOn) this.#simAdd(i, j, D);
        b3[k * 3] = D[0]; b3[k * 3 + 1] = D[1]; b3[k * 3 + 2] = D[2];
        if (fb) { if (D[0] < fb[0]) fb[0] = D[0]; if (D[1] < fb[1]) fb[1] = D[1]; if (D[0] > fb[2]) fb[2] = D[0]; if (D[1] > fb[3]) fb[3] = D[1]; }
        this.#project(D[0], D[1], D[2], Q, D[3]);
        bP[k * 3] = Q[0]; bP[k * 3 + 1] = Q[1]; bP[k * 3 + 2] = D[2];
      }
    // smooth normals from neighbours (x right, y down, z toward viewer)
    for (let j = 0; j <= GY; j++)
      for (let i = 0; i <= GX; i++) {
        const a = (j * (GX + 1) + Math.max(0, i - 1)) * 3, b = (j * (GX + 1) + Math.min(GX, i + 1)) * 3;
        const c = (Math.max(0, j - 1) * (GX + 1) + i) * 3, d = (Math.min(GY, j + 1) * (GX + 1) + i) * 3;
        const ux = b3[b] - b3[a], uy = b3[b + 1] - b3[a + 1], uz = b3[b + 2] - b3[a + 2];
        const vx = b3[d] - b3[c], vy = b3[d + 1] - b3[c + 1], vz = b3[d + 2] - b3[c + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1, o = (j * (GX + 1) + i) * 3;
        bN[o] = nx / l; bN[o + 1] = ny / l; bN[o + 2] = nz / l;
      }

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.prog);
    const attr = (buf, loc, size, data) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      if (data) gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    attr(this.pBuf, this.loc.aP, 3, bP);
    attr(this.nBuf, this.loc.aN, 3, bN);
    attr(this.uvBuf, this.loc.aUV, 2);
    gl.uniform2f(this.loc.uCanvas, this.CW, this.CH);
    // Snap the canvas to the device pixel grid (re-checked every frame: an
    // in-flow panel can move while it animates) and shift the cloth by the
    // same fraction, so it sits exactly where the live panel will.
    // (The grid is the page's own device pixels: pinch-zoomed, the cloth is drawn denser for
    // sharpness, but the live panel is still laid on this grid and then magnified.)
    const sr = this.stage.getBoundingClientRect(), dpr = Math.max(1, devicePixelRatio || 1);
    const fx = ((sr.left * dpr) % 1 + 1) % 1 / dpr, fy = ((sr.top * dpr) % 1 + 1) % 1 / dpr;
    if (fx !== this.snapX || fy !== this.snapY) {
      this.snapX = fx; this.snapY = fy;
      this.canvas.style.left = -PAD - fx + "px";
      this.canvas.style.top = -PAD - fy + "px";
    }
    // Vertically the cloth lands on the nearest whole device pixel, not the exact fraction: that's
    // where the browser lays the live panel's text (measured in GPU-rendered Chrome: a panel at
    // .156 of a pixel lines up rounded down, one at .547 rounded up), so at the swap the picture
    // and the real text coincide instead of the text settling by up to a pixel.
    gl.uniform2f(this.loc.uPad, PAD + fx, PAD + (fy * dpr >= 0.5 ? 1 / dpr : 0));
    gl.uniform2f(this.loc.uUV, ...(this.texUV || [1, 1]));
    gl.uniform1f(this.loc.uCell, ClothDrop.DITHER * this.dpr);
    gl.uniform1f(this.loc.uAlpha, this.popping || this.rippling ? this.alpha : 1);
    // light from the top-left; a swap coming in from the left mirrors it, so
    // both directions look exactly alike (mirror images)
    gl.uniform1f(this.loc.uLX, this.rippling && this.rdir < 0 ? 0.4 : -0.4);
    gl.uniform1f(this.loc.uBackOn, this.folding && this.backTex ? 1 : 0);
    gl.uniform1f(this.loc.uSmooth, this.shade === "smooth" ? 1 : 0);
    gl.uniform1f(this.loc.uFold, this.foldShade ?? 0.62);
    gl.uniform1i(this.loc.uBack, 1);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.backTex || this.backTex0);
    gl.uniform1i(this.loc.uTex, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
  }
}

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function smooth01(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }


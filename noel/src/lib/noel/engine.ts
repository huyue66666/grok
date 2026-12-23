export type Intensity = "hush" | "festival" | "carnival";

type Shape =
  | "chrysanthemum"
  | "peony"
  | "ring"
  | "double"
  | "star"
  | "heart"
  | "willow"
  | "palm";

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  hue: number;
  size: number;
  gravity: number;
  drag: number;
  spin: number;
};

type Rocket = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  hue: number;
  shape: Shape;
  life: number;
};

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobble: number;
  wobbleSpeed: number;
  rot: number;
  vr: number;
  layer: number;
  hue: number | null;
};

type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  hue: number;
};

type Mote = {
  x: number;
  y: number;
  vy: number;
  size: number;
  hue: number;
  phase: number;
};

type Star = {
  u: number;
  v: number;
  r: number;
  phase: number;
  hue: number | null;
};

type Orb = {
  u: number;
  v: number;
  r: number;
  hue: number;
  phase: number;
  speed: number;
};

type Meteor = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hue: number;
};

type Light = {
  u: number;
  v: number;
  hue: number;
  phase: number;
  r: number;
};

const HUES = [348, 8, 24, 42, 62, 128, 158, 178, 196, 214, 236, 258, 280, 304, 326, 342];

const SHAPES: Shape[] = [
  "chrysanthemum",
  "peony",
  "ring",
  "double",
  "star",
  "heart",
  "willow",
  "palm",
];

function nearestHue(h: number): number {
  let best = 0;
  let bestDist = 999;
  const hue = ((h % 360) + 360) % 360;
  for (let i = 0; i < HUES.length; i++) {
    const d = Math.min(Math.abs(hue - HUES[i]), 360 - Math.abs(hue - HUES[i]));
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

function makeSprite(hue: number): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext("2d");
  if (!g) return canvas;
  const r = size / 2;
  const rad = g.createRadialGradient(r, r, 0, r, r, r);
  rad.addColorStop(0, `hsla(${hue}, 100%, 96%, 1)`);
  rad.addColorStop(0.16, `hsla(${hue}, 100%, 68%, 0.95)`);
  rad.addColorStop(0.42, `hsla(${hue}, 100%, 58%, 0.28)`);
  rad.addColorStop(1, `hsla(${hue}, 100%, 50%, 0)`);
  g.fillStyle = rad;
  g.fillRect(0, 0, size, size);
  return canvas;
}

function rand(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export class NoelEngine {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  private t = 0;
  private mode: Intensity = "festival";
  private reduced = false;
  private quality = 1;
  private slowFrames = 0;
  private wind = 0;
  private flash = 0;
  private auto = 600;
  private meteorIn = 2000;
  private opened = false;
  private trailHue = 0;
  private prevX: number | null = null;
  private prevY = 0;
  private readonly sprites: HTMLCanvasElement[];
  private readonly sparks: Spark[] = [];
  private readonly rockets: Rocket[] = [];
  private readonly snow: Flake[] = [];
  private readonly bits: Bit[] = [];
  private readonly motes: Mote[] = [];
  private readonly stars: Star[] = [];
  private readonly orbs: Orb[] = [];
  private readonly meteors: Meteor[] = [];
  private lights: Light[] = [];
  private readonly timers: number[] = [];
  private readonly ro: ResizeObserver;
  private readonly onVis: () => void;
  private readonly motion: MediaQueryList;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas unavailable");
    this.ctx = ctx;
    this.sprites = HUES.map((hue) => makeSprite(hue));
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.motion.addEventListener("change", this.onMotion);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
        this.last = 0;
      } else if (!this.raf) {
        this.raf = requestAnimationFrame(this.loop);
      }
    };
    document.addEventListener("visibilitychange", this.onVis);
    this.resize();
    this.raf = requestAnimationFrame(this.loop);
  }

  setIntensity(mode: Intensity) {
    this.mode = mode;
    this.syncPopulations();
  }

  launchAt(x: number, y: number) {
    const hue = HUES[Math.floor(Math.random() * HUES.length)];
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    this.launch(x, Math.min(y, this.h * 0.46), hue, shape);
  }

  finale() {
    for (let i = 0; i < 9; i++) {
      this.later(() => {
        this.launch(
          this.w * (0.08 + (i / 8) * 0.84),
          this.h * (0.12 + ((i * 3) % 5) * 0.045),
          HUES[(i * 2) % HUES.length],
          SHAPES[i % SHAPES.length],
        );
      }, i * 110);
    }
    this.flash = 0.7;
  }

  wish() {
    const x = this.w * 0.5;
    const y = this.h * 0.3;
    this.explode(x, y, "heart", 338);
    this.later(() => this.explode(x - this.w * 0.12, y + 20, "ring", 42), 160);
    this.later(() => this.explode(x + this.w * 0.12, y + 10, "ring", 168), 280);
    this.later(() => this.explode(x, y - 16, "star", 280), 420);
    this.flash = 0.45;
  }

  pointer(x: number, y: number) {
    if (this.reduced) {
      this.prevX = x;
      this.prevY = y;
      return;
    }
    if (this.prevX != null) {
      const dx = x - this.prevX;
      const dy = y - this.prevY;
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(10, Math.floor(dist / 7));
      for (let i = 0; i < steps; i++) {
        const p = steps === 0 ? 0 : i / steps;
        this.pushSpark({
          x: this.prevX + dx * p,
          y: this.prevY + dy * p,
          vx: (Math.random() - 0.5) * 0.7,
          vy: -0.35 - Math.random() * 0.7,
          life: 16 + Math.random() * 12,
          max: 28,
          hue: HUES[this.trailHue++ % HUES.length],
          size: 5 + Math.random() * 3,
          gravity: -0.004,
          drag: 0.96,
          spin: 0,
        });
      }
    }
    this.prevX = x;
    this.prevY = y;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.motion.removeEventListener("change", this.onMotion);
    document.removeEventListener("visibilitychange", this.onVis);
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.length = 0;
  }

  private onMotion = (event: MediaQueryListEvent) => {
    this.reduced = event.matches;
    this.syncPopulations();
  };

  private later(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    this.timers.push(id);
  }

  private resize = () => {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    this.w = rect.width;
    this.h = rect.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, rect.width < 720 ? 1.35 : 1.6);
    this.canvas.width = Math.max(1, Math.floor(this.w * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.h * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.layoutLights();
    this.syncPopulations();
    if (!this.opened) {
      this.opened = true;
      if (!this.reduced) this.openingVolley();
    }
  };

  private openingVolley() {
    const shots: Array<[number, number, number, Shape]> = [
      [0.28, 0.22, 348, "chrysanthemum"],
      [0.72, 0.18, 190, "peony"],
      [0.5, 0.16, 42, "star"],
      [0.16, 0.28, 280, "ring"],
      [0.84, 0.26, 158, "willow"],
    ];
    shots.forEach(([ux, uy, hue, shape], i) => {
      this.later(() => {
        if (this.w < 2) return;
        this.launch(this.w * ux, this.h * uy, hue, shape);
      }, 280 + i * 260);
    });
  }

  private budget() {
    const area = Math.max(1, this.w * this.h);
    const scale = Math.min(1.25, Math.max(0.48, area / (1100 * 760))) * this.quality;
    const modeMul = this.reduced ? 0.35 : this.mode === "hush" ? 0.62 : this.mode === "carnival" ? 1.5 : 1;
    const s = scale * modeMul;
    return {
      snow: Math.floor(280 * s),
      motes: Math.floor(120 * s),
      confetti: Math.floor(78 * s),
      orbs: Math.max(12, Math.floor(16 * Math.min(1.2, s))),
      stars: Math.floor(170 * Math.min(1.35, Math.max(0.7, s))),
      auto: this.reduced ? 999999 : this.mode === "carnival" ? 480 : this.mode === "hush" ? 3400 : 1150,
      maxSparks: Math.floor((this.mode === "carnival" ? 1200 : this.mode === "hush" ? 420 : 760) * this.quality),
    };
  }

  private syncPopulations() {
    if (this.w < 2) return;
    const b = this.budget();
    this.fill(this.stars, b.stars, () => ({
      u: Math.random(),
      v: Math.random() * 0.72,
      r: Math.random() < 0.08 ? 1.8 + Math.random() : 0.4 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() < 0.42 ? HUES[Math.floor(Math.random() * HUES.length)] : null,
    }));
    this.fill(this.orbs, b.orbs, () => ({
      u: 0.08 + Math.random() * 0.84,
      v: 0.08 + Math.random() * 0.55,
      r: 110 + Math.random() * 240,
      hue: HUES[Math.floor(Math.random() * HUES.length)],
      phase: Math.random() * Math.PI * 2,
      speed: 0.15 + Math.random() * 0.25,
    }));
    this.fill(this.snow, b.snow, () => this.makeFlake(true));
    this.fill(this.motes, b.motes, () => this.makeMote(true));
    this.fill(this.bits, b.confetti, () => this.makeBit(true));
  }

  private fill<T>(list: T[], count: number, make: () => T) {
    while (list.length < count) list.push(make());
    if (list.length > count) list.length = count;
  }

  private makeFlake(anywhere: boolean): Flake {
    const layer = Math.random();
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : -10,
      r: layer > 0.86 ? 3.2 + Math.random() * 3.4 : 0.6 + layer * 2.2,
      vy: 0.35 + layer * 1.35,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.008 + Math.random() * 0.02,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.02,
      layer,
      hue: Math.random() < 0.22 ? HUES[Math.floor(Math.random() * HUES.length)] : null,
    };
  }

  private makeMote(anywhere: boolean): Mote {
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : this.h + 8,
      vy: 0.25 + Math.random() * 0.7,
      size: 3 + Math.random() * 6,
      hue: HUES[Math.floor(Math.random() * HUES.length)],
      phase: Math.random() * Math.PI * 2,
    };
  }

  private makeBit(anywhere: boolean): Bit {
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : -20,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 0.7 + Math.random() * 1.5,
      w: 4 + Math.random() * 7,
      h: 6 + Math.random() * 9,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.08,
      hue: HUES[Math.floor(Math.random() * HUES.length)],
    };
  }

  private layoutLights() {
    const rng = rand(20261225);
    const count = this.w < 720 ? 78 : 120;
    const lights: Light[] = [];
    const tiers = [
      { a: 0.02, b: 0.34, spread: 0.42 },
      { a: 0.24, b: 0.64, spread: 0.7 },
      { a: 0.48, b: 1, spread: 1 },
    ];
    for (let i = 0; i < count; i++) {
      const tier = tiers[i % tiers.length];
      const along = 0.18 + rng() * 0.78;
      const side = rng() * 2 - 1;
      lights.push({
        u: side * tier.spread * along * (0.55 + rng() * 0.45),
        v: tier.a + (tier.b - tier.a) * (0.15 + rng() * 0.8),
        hue: HUES[i % HUES.length],
        phase: rng() * Math.PI * 2,
        r: 2.4 + rng() * 2.6,
      });
    }
    this.lights = lights;
  }

  private scene() {
    const portrait = this.h > this.w * 1.02;
    const reserve = portrait ? Math.min(0.36, 268 / this.h) : Math.min(0.22, 176 / this.h);
    const ground = this.h * (1 - reserve);
    const skyFloor = this.h * (portrait ? 0.33 : 0.3);
    let treeTop = skyFloor;
    const room = ground - skyFloor;
    const maxTree = Math.min(this.w * (portrait ? 1.15 : 0.72), room);
    if (room > maxTree) treeTop = ground - maxTree;
    const treeWidth = Math.min(this.w * (portrait ? 0.9 : 0.44), (ground - treeTop) * 1.02);
    return { cx: this.w * 0.5, ground, treeTop, treeWidth };
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    if (this.w < 2) return;
    const dt = this.last ? Math.min(34, now - this.last) : 16.7;
    this.last = now;
    if (dt > 28) this.slowFrames += 1;
    else this.slowFrames = Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 24 && this.quality > 0.55) {
      this.quality *= 0.82;
      this.slowFrames = 0;
      this.syncPopulations();
    }
    const steps = dt / 16.7;
    this.t += steps;
    this.wind += (Math.sin(this.t * 0.01) * 0.42 - this.wind) * 0.02;
    this.update(steps, dt);
    this.draw();
  };

  private update(steps: number, dt: number) {
    this.auto -= dt;
    if (this.auto <= 0) {
      const b = this.budget();
      this.auto = b.auto * (0.65 + Math.random() * 0.7);
      const extra = this.mode === "carnival" && !this.reduced ? 2 : 1;
      for (let i = 0; i < extra; i++) {
        this.launch(
          this.w * (0.1 + Math.random() * 0.8),
          this.h * (0.1 + Math.random() * 0.24),
          HUES[Math.floor(Math.random() * HUES.length)],
          SHAPES[Math.floor(Math.random() * SHAPES.length)],
        );
      }
    }

    this.meteorIn -= dt;
    if (this.meteorIn <= 0 && !this.reduced) {
      this.meteorIn = 1600 + Math.random() * 2800;
      const fromLeft = Math.random() < 0.5;
      this.meteors.push({
        x: fromLeft ? -20 : this.w + 20,
        y: this.h * (0.05 + Math.random() * 0.28),
        vx: (fromLeft ? 1 : -1) * (9 + Math.random() * 6),
        vy: 2 + Math.random() * 3,
        life: 1,
        hue: HUES[Math.floor(Math.random() * HUES.length)],
      });
    }

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.x += r.vx * steps;
      r.y += r.vy * steps;
      r.life -= steps;
      if (!this.reduced) {
        this.pushSpark({
          x: r.x,
          y: r.y,
          vx: (Math.random() - 0.5) * 0.4,
          vy: Math.random() * 0.4,
          life: 14,
          max: 14,
          hue: r.hue,
          size: 5,
          gravity: 0.01,
          drag: 0.96,
          spin: 0,
        });
      }
      const arrived = Math.hypot(r.tx - r.x, r.ty - r.y) < 16 || r.life <= 0;
      if (arrived) {
        this.explode(r.x, r.y, r.shape, r.hue);
        this.rockets.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= steps;
      if (s.life <= 0) {
        const last = this.sparks.pop();
        if (last && i < this.sparks.length) this.sparks[i] = last;
        continue;
      }
      s.vx *= Math.pow(s.drag, steps);
      s.vy = s.vy * Math.pow(s.drag, steps) + s.gravity * steps;
      s.x += s.vx * steps;
      s.y += s.vy * steps;
    }

    for (const flake of this.snow) {
      flake.wobble += flake.wobbleSpeed * steps;
      flake.rot += flake.vr * steps;
      flake.x += (Math.sin(flake.wobble) * 0.45 + this.wind) * steps * (0.6 + flake.layer);
      flake.y += flake.vy * steps;
      if (flake.y > this.h + 8) {
        flake.y = -8;
        flake.x = Math.random() * this.w;
      }
      if (flake.x < -20) flake.x = this.w + 10;
      if (flake.x > this.w + 20) flake.x = -10;
    }

    for (const mote of this.motes) {
      mote.y -= mote.vy * steps;
      mote.x += Math.sin(this.t * 0.02 + mote.phase) * 0.25 * steps;
      if (mote.y < -12) {
        mote.y = this.h + 8;
        mote.x = Math.random() * this.w;
      }
    }

    for (const bit of this.bits) {
      bit.rot += bit.vr * steps;
      bit.x += (bit.vx + this.wind) * steps;
      bit.y += bit.vy * steps;
      if (bit.y > this.h + 20) {
        bit.y = -16;
        bit.x = Math.random() * this.w;
      }
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx * steps;
      m.y += m.vy * steps;
      m.life -= 0.012 * steps;
      if (m.life <= 0 || m.x < -80 || m.x > this.w + 80) this.meteors.splice(i, 1);
    }

    if (this.flash > 0) this.flash *= Math.pow(0.94, steps);
  }

  private launch(tx: number, ty: number, hue: number, shape: Shape) {
    const x = Math.min(this.w - 8, Math.max(8, tx + (Math.random() - 0.5) * 30));
    const y = this.h - 4;
    const dx = tx - x;
    const dy = ty - y;
    const dist = Math.hypot(dx, dy) || 1;
    const spd = dist / 52;
    this.rockets.push({
      x,
      y,
      vx: (dx / dist) * spd,
      vy: (dy / dist) * spd,
      tx,
      ty,
      hue,
      shape,
      life: 80,
    });
  }

  private explode(x: number, y: number, shape: Shape, hue: number) {
    const scale = 0.62 + 0.5 * Math.min(1, Math.min(this.w, this.h) / 860);
    const countBase =
      shape === "willow" ? 100 : shape === "heart" ? 86 : shape === "double" ? 78 : 72;
    const count = Math.floor(countBase * (this.reduced ? 0.45 : this.mode === "carnival" ? 1.25 : 1) * this.quality);
    for (let i = 0; i < count; i++) {
      let ang = Math.random() * Math.PI * 2;
      let spd = (1.1 + Math.random() * 3.5) * scale;
      let gravity = 0.018 * scale;
      let life = 48 + Math.random() * 28;
      let drag = 0.986;
      let spread = 28;
      if (shape === "peony") {
        spd *= 0.72;
        spread = 48;
        life += 8;
      } else if (shape === "ring" || shape === "double") {
        ang = (i / count) * Math.PI * 2 + Math.random() * 0.04;
        spd = (shape === "double" && i % 2 === 0 ? 2.1 : 3.5) * scale;
        spread = 10;
        life = 52;
      } else if (shape === "star") {
        ang = (i / count) * Math.PI * 2;
        const point = Math.cos(ang * 5);
        spd = (1.3 + (point * 0.5 + 0.5) * 3.1) * scale;
        spread = 16;
      } else if (shape === "heart") {
        const p = (i / count) * Math.PI * 2;
        const hx = 16 * Math.sin(p) ** 3;
        const hy = -(13 * Math.cos(p) - 5 * Math.cos(2 * p) - 2 * Math.cos(3 * p) - Math.cos(4 * p));
        ang = Math.atan2(hy, hx);
        spd = (Math.hypot(hx, hy) / 17) * 3.5 * scale;
        spread = 8;
      } else if (shape === "willow") {
        spd = (0.5 + Math.random() * 2.3) * scale;
        gravity = 0.032 * scale;
        life = 78 + Math.random() * 24;
        drag = 0.992;
        spread = 20;
      } else if (shape === "palm") {
        ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.15;
        spd = (2 + Math.random() * 3.3) * scale;
        gravity = 0.034 * scale;
        life = 64;
      }
      this.pushSpark({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life,
        max: life,
        hue: hue + (Math.random() - 0.5) * spread,
        size: (6 + Math.random() * 9) * (shape === "peony" ? 1.25 : 1),
        gravity,
        drag,
        spin: Math.random() * Math.PI * 2,
      });
    }
  }

  private pushSpark(spark: Spark) {
    this.sparks.push(spark);
    const max = this.budget().maxSparks;
    if (this.sparks.length > max) this.sparks.splice(0, this.sparks.length - max);
  }

  private blit(x: number, y: number, size: number, hue: number, alpha: number) {
    const sprite = this.sprites[nearestHue(hue)];
    this.ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    this.ctx.drawImage(sprite, x - size, y - size, size * 2, size * 2);
  }

  private draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    this.drawSky();
    this.drawStars();
    this.drawAurora();
    this.drawOrbs();
    this.drawMeteors();
    this.drawGarland();
    const backSnow = this.snow.filter((flake) => flake.layer < 0.72);
    const frontSnow = this.snow.filter((flake) => flake.layer >= 0.72);
    this.drawSnow(backSnow);
    this.drawTree();
    ctx.globalCompositeOperation = "lighter";
    for (const mote of this.motes) {
      const tw = 0.45 + 0.55 * Math.sin(this.t * 0.08 + mote.phase);
      this.blit(mote.x, mote.y, mote.size, mote.hue, 0.55 * tw);
    }
    for (const spark of this.sparks) {
      const a = spark.life / spark.max;
      const tw = 0.7 + 0.3 * Math.sin(spark.spin + spark.life * 0.45);
      this.blit(spark.x, spark.y, spark.size * (0.45 + a * 0.7), spark.hue, a * tw);
    }
    for (const rocket of this.rockets) this.blit(rocket.x, rocket.y, 8, rocket.hue, 1);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    this.drawBits();
    this.drawSnow(frontSnow);
    this.drawVignette();
    if (this.flash > 0.02) {
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(255, 244, 220, ${this.flash * 0.22})`;
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.globalCompositeOperation = "source-over";
    }
  }

  private drawSky() {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, "#10041c");
    g.addColorStop(0.32, "#1a0830");
    g.addColorStop(0.62, "#12081f");
    g.addColorStop(1, "#07140f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  private drawOrbs() {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = "screen";
    for (const orb of this.orbs) {
      const x = orb.u * this.w + Math.sin(this.t * orb.speed * 0.05 + orb.phase) * 36;
      const y = orb.v * this.h + Math.cos(this.t * orb.speed * 0.04 + orb.phase) * 24;
      const rad = ctx.createRadialGradient(x, y, 0, x, y, orb.r);
      rad.addColorStop(0, `hsla(${orb.hue}, 100%, 66%, 0.72)`);
      rad.addColorStop(1, `hsla(${orb.hue}, 100%, 50%, 0)`);
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(x, y, orb.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  private drawStars() {
    const ctx = this.ctx;
    for (const star of this.stars) {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.t * 0.05 + star.phase));
      const x = star.u * this.w;
      const y = star.v * this.h;
      if (star.hue == null) {
        ctx.globalAlpha = tw;
        ctx.fillStyle = "#fff8ea";
        ctx.beginPath();
        ctx.arc(x, y, star.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalCompositeOperation = "lighter";
        this.blit(x, y, star.r * 3.2, star.hue, tw);
        ctx.globalCompositeOperation = "source-over";
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawAurora() {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = "lighter";
    const bands = [
      { hue: 162, y: 0.16, amp: 0.045, speed: 0.012, alpha: 0.42 },
      { hue: 292, y: 0.22, amp: 0.06, speed: -0.009, alpha: 0.36 },
      { hue: 330, y: 0.12, amp: 0.035, speed: 0.015, alpha: 0.28 },
      { hue: 48, y: 0.3, amp: 0.04, speed: 0.008, alpha: 0.22 },
      { hue: 200, y: 0.2, amp: 0.05, speed: -0.013, alpha: 0.3 },
    ];
    for (const band of bands) {
      const y0 = this.h * band.y;
      const amp = this.h * band.amp;
      ctx.beginPath();
      const step = Math.max(8, Math.floor(this.w / 80));
      for (let x = 0; x <= this.w; x += step) {
        const y =
          y0 +
          Math.sin(x * 0.004 + this.t * band.speed + band.hue) * amp +
          Math.sin(x * 0.011 - this.t * band.speed * 1.7) * amp * 0.45;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let x = this.w; x >= 0; x -= step) {
        const y =
          y0 +
          amp * 1.8 +
          Math.sin(x * 0.004 + this.t * band.speed + band.hue) * amp * 0.3;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, y0 - amp, 0, y0 + amp * 2.4);
      grad.addColorStop(0, `hsla(${band.hue}, 100%, 70%, 0)`);
      grad.addColorStop(0.45, `hsla(${band.hue}, 100%, 64%, ${band.alpha})`);
      grad.addColorStop(1, `hsla(${(band.hue + 30) % 360}, 100%, 60%, 0)`);
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  private drawMeteors() {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = "lighter";
    for (const meteor of this.meteors) {
      const grad = ctx.createLinearGradient(
        meteor.x,
        meteor.y,
        meteor.x - meteor.vx * 6,
        meteor.y - meteor.vy * 6,
      );
      grad.addColorStop(0, `hsla(${meteor.hue}, 100%, 86%, ${meteor.life})`);
      grad.addColorStop(1, `hsla(${meteor.hue}, 100%, 60%, 0)`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(meteor.x, meteor.y);
      ctx.lineTo(meteor.x - meteor.vx * 7, meteor.y - meteor.vy * 7);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  private drawGarland() {
    const { treeTop } = this.scene();
    const y = treeTop - Math.min(46, this.h * 0.045);
    const sag = Math.min(70, this.h * 0.07);
    const ctx = this.ctx;
    const n = Math.max(16, Math.floor(this.w / 46));
    const point = (i: number) => {
      const p = i / n;
      return {
        x: p * this.w,
        y: y + Math.sin(p * Math.PI) * sag + Math.sin(this.t * 0.03 + p * 8) * 2,
      };
    };
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const pt = point(i);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = "rgba(255, 226, 180, 0.38)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i <= n; i++) {
      const pt = point(i);
      const pulse = 0.55 + 0.45 * Math.sin(this.t * 0.09 + i * 0.7);
      this.blit(pt.x, pt.y, 6.5 * pulse + 2, HUES[i % HUES.length], 0.85 * pulse);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  private drawTree() {
    const ctx = this.ctx;
    const { cx, ground, treeTop, treeWidth } = this.scene();
    const height = Math.max(40, ground - treeTop);
    const tiers = [
      { top: 0, bot: 0.4, spread: 0.46 },
      { top: 0.24, bot: 0.7, spread: 0.72 },
      { top: 0.48, bot: 1, spread: 1 },
    ];

    ctx.globalCompositeOperation = "lighter";
    const starX = cx;
    const starY = treeTop - 4;
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.translate(starX, starY);
      ctx.rotate(this.t * 0.008 + (i * Math.PI) / 6);
      const grad = ctx.createLinearGradient(0, 0, 0, -height * 0.42);
      grad.addColorStop(0, `hsla(${HUES[i % HUES.length]}, 100%, 70%, 0.28)`);
      grad.addColorStop(1, `hsla(${HUES[i % HUES.length]}, 100%, 70%, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-7, -height * 0.42);
      ctx.lineTo(7, -height * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";

    const trunkW = Math.max(10, treeWidth * 0.045);
    roundRect(ctx, cx - trunkW / 2, ground - 8, trunkW, height * 0.12, 4);
    ctx.fillStyle = "#5a3218";
    ctx.fill();

    tiers.forEach((tier, index) => {
      const top = treeTop + height * tier.top;
      const bot = treeTop + height * tier.bot;
      const half = (treeWidth / 2) * tier.spread;
      this.fir(cx, top, bot, half);
      const fill = ctx.createLinearGradient(cx, top, cx, bot);
      fill.addColorStop(0, index === 0 ? "#2fce8c" : "#16885c");
      fill.addColorStop(0.55, "#0c5a3c");
      fill.addColorStop(1, "#063526");
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.save();
      ctx.clip();
      const shade = ctx.createLinearGradient(cx - half, top, cx + half, bot);
      shade.addColorStop(0, "rgba(0, 0, 0, 0.28)");
      shade.addColorStop(0.45, "rgba(255, 255, 255, 0.05)");
      shade.addColorStop(1, "rgba(0, 0, 0, 0.2)");
      ctx.fillStyle = shade;
      ctx.fillRect(cx - half, top, half * 2, bot - top);
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(cx, top + 8);
      ctx.quadraticCurveTo(cx + half * 0.55, top + (bot - top) * 0.45, cx + half * 0.92, bot - 6);
      ctx.strokeStyle = "rgba(236, 255, 246, 0.55)";
      ctx.lineWidth = Math.max(1.5, half * 0.035);
      ctx.stroke();
    });

    ctx.globalCompositeOperation = "lighter";
    for (const light of this.lights) {
      const pulse = 0.45 + 0.55 * Math.sin(this.t * 0.07 + light.phase);
      const y = treeTop + height * light.v;
      const spread = this.spreadAt(light.v) * (treeWidth / 2);
      const x = cx + light.u * (treeWidth / 2);
      if (Math.abs(x - cx) > spread * 0.92) continue;
      this.blit(x, y, light.r * (0.75 + pulse * 0.5), light.hue, 0.55 + pulse * 0.45);
    }

    this.blit(starX, starY, 28, 42, 0.95);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    this.starPath(starX, starY, Math.max(14, treeWidth * 0.055), this.t * 0.01);
    ctx.fillStyle = "#fff6d4";
    ctx.fill();
    this.starPath(starX, starY, Math.max(7, treeWidth * 0.026), this.t * 0.01);
    ctx.fillStyle = "#ffb703";
    ctx.fill();

    for (let i = 0; i < 14; i++) {
      const ang = this.t * 0.02 + (i / 14) * Math.PI * 2;
      const rad = treeWidth * 0.09 + Math.sin(this.t * 0.05 + i) * 4;
      ctx.globalCompositeOperation = "lighter";
      this.blit(starX + Math.cos(ang) * rad, starY + Math.sin(ang) * rad * 0.62, 5, HUES[i % HUES.length], 0.9);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    this.drawGifts(cx, ground, treeWidth);
  }

  private spreadAt(v: number) {
    if (v < 0.4) return 0.46 * (v / 0.4);
    if (v < 0.7) return 0.72 * ((v - 0.24) / 0.46);
    return (v - 0.48) / 0.52;
  }

  private fir(cx: number, top: number, bot: number, half: number) {
    const ctx = this.ctx;
    const steps = 8;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    for (let i = 1; i <= steps; i++) {
      const p = i / steps;
      const y = top + (bot - top) * p;
      const wave = Math.sin(p * Math.PI * 3 + 0.6) * half * 0.045;
      ctx.lineTo(cx + half * p + wave, y);
    }
    ctx.lineTo(cx + half * 0.08, bot - (bot - top) * 0.05);
    ctx.lineTo(cx - half * 0.08, bot - (bot - top) * 0.05);
    for (let i = steps; i >= 1; i--) {
      const p = i / steps;
      const y = top + (bot - top) * p;
      const wave = Math.sin(p * Math.PI * 3 + 1.4) * half * 0.045;
      ctx.lineTo(cx - half * p - wave, y);
    }
    ctx.closePath();
  }

  private starPath(x: number, y: number, r: number, rot: number) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = rot + (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.42;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  private drawGifts(cx: number, ground: number, treeWidth: number) {
    const gifts = [
      { dx: -0.34, w: 0.16, h: 0.11, hue: 348, ribbon: 48 },
      { dx: -0.16, w: 0.13, h: 0.15, hue: 190, ribbon: 326 },
      { dx: 0.02, w: 0.18, h: 0.1, hue: 42, ribbon: 262 },
      { dx: 0.2, w: 0.12, h: 0.14, hue: 280, ribbon: 152 },
      { dx: 0.34, w: 0.11, h: 0.09, hue: 128, ribbon: 8 },
    ];
    const ctx = this.ctx;
    for (const gift of gifts) {
      const w = treeWidth * gift.w;
      const h = treeWidth * gift.h;
      const x = cx + treeWidth * gift.dx - w / 2;
      const y = ground - h + 4;
      roundRect(ctx, x, y, w, h, Math.min(8, w * 0.12));
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, `hsl(${gift.hue}, 88%, 62%)`);
      g.addColorStop(1, `hsl(${gift.hue}, 78%, 36%)`);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.fillStyle = `hsl(${gift.ribbon}, 95%, 72%)`;
      ctx.fillRect(x + w / 2 - w * 0.07, y, w * 0.14, h);
      ctx.fillRect(x, y + h * 0.4, w, h * 0.14);
      ctx.beginPath();
      ctx.ellipse(x + w * 0.36, y + 1, w * 0.16, h * 0.16, -0.4, 0, Math.PI * 2);
      ctx.ellipse(x + w * 0.64, y + 1, w * 0.16, h * 0.16, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawSnow(flakes: Flake[]) {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = "source-over";
    for (const flake of flakes) {
      const alpha = 0.35 + flake.layer * 0.6;
      if (flake.r > 3.1) {
        ctx.save();
        ctx.translate(flake.x, flake.y);
        ctx.rotate(flake.rot);
        ctx.strokeStyle = flake.hue == null
          ? `rgba(255, 252, 246, ${alpha})`
          : `hsla(${flake.hue}, 90%, 78%, ${alpha})`;
        ctx.lineWidth = Math.max(1, flake.r * 0.16);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * flake.r, Math.sin(a) * flake.r);
          ctx.moveTo(Math.cos(a) * flake.r * 0.55, Math.sin(a) * flake.r * 0.55);
          ctx.lineTo(Math.cos(a + 0.5) * flake.r * 0.8, Math.sin(a + 0.5) * flake.r * 0.8);
        }
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = flake.hue == null ? "#fffaf2" : `hsl(${flake.hue}, 80%, 82%)`;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawBits() {
    const ctx = this.ctx;
    for (const bit of this.bits) {
      ctx.save();
      ctx.translate(bit.x, bit.y);
      ctx.rotate(bit.rot);
      ctx.fillStyle = `hsl(${bit.hue}, 92%, 62%)`;
      ctx.fillRect(-bit.w / 2, -bit.h / 2, bit.w, bit.h);
      ctx.restore();
    }
  }

  private drawVignette() {
    const ctx = this.ctx;
    const top = ctx.createLinearGradient(0, 0, 0, this.h * 0.32);
    top.addColorStop(0, "rgba(6, 2, 14, 0.55)");
    top.addColorStop(1, "rgba(6, 2, 14, 0)");
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, this.w, this.h * 0.32);
    const bot = ctx.createLinearGradient(0, this.h * 0.62, 0, this.h);
    bot.addColorStop(0, "rgba(4, 6, 10, 0)");
    bot.addColorStop(1, "rgba(4, 6, 12, 0.78)");
    ctx.fillStyle = bot;
    ctx.fillRect(0, this.h * 0.62, this.w, this.h * 0.38);
  }
}

import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as PartyPopper, i as Sparkles, n as Volume2, t as VolumeX } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-CQ0q-5e8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Tiny bell tones. Stays silent until the listener turns it on. */
var Chimes = class {
	ctx = null;
	master = null;
	timer = 0;
	cursor = 0;
	lastTap = 0;
	toggle() {
		if (this.ctx) {
			this.stop();
			return false;
		}
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) return false;
		const ctx = new Ctx();
		const master = ctx.createGain();
		master.gain.value = .07;
		master.connect(ctx.destination);
		this.ctx = ctx;
		this.master = master;
		ctx.resume();
		this.playMotif();
		this.timer = window.setInterval(() => this.playMotif(), 11e3);
		return true;
	}
	tap() {
		if (!this.ctx) return;
		const now = performance.now();
		if (now - this.lastTap < 90) return;
		this.lastTap = now;
		const scale = [
			523.25,
			659.25,
			783.99,
			880,
			1046.5,
			1174.7,
			1318.5
		];
		this.bell(scale[this.cursor % scale.length], this.ctx.currentTime);
		this.cursor += 1;
	}
	flourish() {
		if (!this.ctx) return;
		const t = this.ctx.currentTime;
		[
			659.25,
			880,
			1046.5,
			1318.5,
			1568
		].forEach((f, i) => this.bell(f, t + i * .09));
	}
	stop() {
		if (this.timer) window.clearInterval(this.timer);
		this.timer = 0;
		const ctx = this.ctx;
		this.ctx = null;
		this.master = null;
		if (ctx) ctx.close();
	}
	playMotif() {
		if (!this.ctx) return;
		const notes = [
			523.25,
			659.25,
			783.99,
			1046.5,
			783.99,
			659.25,
			880,
			1174.7
		];
		const t = this.ctx.currentTime + .05;
		notes.forEach((f, i) => this.bell(f, t + i * .32));
	}
	bell(freq, time) {
		const ctx = this.ctx;
		const master = this.master;
		if (!ctx || !master) return;
		const gain = ctx.createGain();
		gain.gain.setValueAtTime(1e-4, time);
		gain.gain.exponentialRampToValueAtTime(.85, time + .018);
		gain.gain.exponentialRampToValueAtTime(1e-4, time + 1.5);
		gain.connect(master);
		for (const [mult, type] of [[1, "sine"], [2.01, "triangle"]]) {
			const osc = ctx.createOscillator();
			osc.type = type;
			osc.frequency.setValueAtTime(freq * mult, time);
			osc.connect(gain);
			osc.start(time);
			osc.stop(time + 1.55);
		}
	}
};
var HUES = [
	348,
	8,
	24,
	42,
	62,
	128,
	158,
	178,
	196,
	214,
	236,
	258,
	280,
	304,
	326,
	342
];
var SHAPES = [
	"chrysanthemum",
	"peony",
	"ring",
	"double",
	"star",
	"heart",
	"willow",
	"palm"
];
function nearestHue(h) {
	let best = 0;
	let bestDist = 999;
	const hue = (h % 360 + 360) % 360;
	for (let i = 0; i < HUES.length; i++) {
		const d = Math.min(Math.abs(hue - HUES[i]), 360 - Math.abs(hue - HUES[i]));
		if (d < bestDist) {
			bestDist = d;
			best = i;
		}
	}
	return best;
}
function makeSprite(hue) {
	const size = 128;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const g = canvas.getContext("2d");
	if (!g) return canvas;
	const r = size / 2;
	const rad = g.createRadialGradient(r, r, 0, r, r, r);
	rad.addColorStop(0, `hsla(${hue}, 100%, 96%, 1)`);
	rad.addColorStop(.16, `hsla(${hue}, 100%, 68%, 0.95)`);
	rad.addColorStop(.42, `hsla(${hue}, 100%, 58%, 0.28)`);
	rad.addColorStop(1, `hsla(${hue}, 100%, 50%, 0)`);
	g.fillStyle = rad;
	g.fillRect(0, 0, size, size);
	return canvas;
}
function rand(seed) {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = a + 0x6d2b79f5 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function roundRect(ctx, x, y, w, h, r) {
	const rr = Math.min(r, w / 2, h / 2);
	ctx.beginPath();
	ctx.moveTo(x + rr, y);
	ctx.arcTo(x + w, y, x + w, y + h, rr);
	ctx.arcTo(x + w, y + h, x, y + h, rr);
	ctx.arcTo(x, y + h, x, y, rr);
	ctx.arcTo(x, y, x + w, y, rr);
	ctx.closePath();
}
var NoelEngine = class {
	canvas;
	ctx;
	w = 0;
	h = 0;
	dpr = 1;
	raf = 0;
	last = 0;
	t = 0;
	mode = "festival";
	reduced = false;
	quality = 1;
	slowFrames = 0;
	wind = 0;
	flash = 0;
	auto = 600;
	meteorIn = 2e3;
	opened = false;
	trailHue = 0;
	prevX = null;
	prevY = 0;
	sprites;
	sparks = [];
	rockets = [];
	snow = [];
	bits = [];
	motes = [];
	stars = [];
	orbs = [];
	meteors = [];
	lights = [];
	timers = [];
	ro;
	onVis;
	motion;
	constructor(canvas) {
		this.canvas = canvas;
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
			} else if (!this.raf) this.raf = requestAnimationFrame(this.loop);
		};
		document.addEventListener("visibilitychange", this.onVis);
		this.resize();
		this.raf = requestAnimationFrame(this.loop);
	}
	setIntensity(mode) {
		this.mode = mode;
		this.syncPopulations();
	}
	launchAt(x, y) {
		const hue = HUES[Math.floor(Math.random() * HUES.length)];
		const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
		this.launch(x, Math.min(y, this.h * .46), hue, shape);
	}
	finale() {
		for (let i = 0; i < 9; i++) this.later(() => {
			this.launch(this.w * (.08 + i / 8 * .84), this.h * (.12 + i * 3 % 5 * .045), HUES[i * 2 % HUES.length], SHAPES[i % SHAPES.length]);
		}, i * 110);
		this.flash = .7;
	}
	wish() {
		const x = this.w * .5;
		const y = this.h * .3;
		this.explode(x, y, "heart", 338);
		this.later(() => this.explode(x - this.w * .12, y + 20, "ring", 42), 160);
		this.later(() => this.explode(x + this.w * .12, y + 10, "ring", 168), 280);
		this.later(() => this.explode(x, y - 16, "star", 280), 420);
		this.flash = .45;
	}
	pointer(x, y) {
		if (this.reduced) {
			this.prevX = x;
			this.prevY = y;
			return;
		}
		if (this.prevX != null) {
			const dx = x - this.prevX;
			const dy = y - this.prevY;
			const steps = Math.min(10, Math.floor(Math.hypot(dx, dy) / 7));
			for (let i = 0; i < steps; i++) {
				const p = steps === 0 ? 0 : i / steps;
				this.pushSpark({
					x: this.prevX + dx * p,
					y: this.prevY + dy * p,
					vx: (Math.random() - .5) * .7,
					vy: -.35 - Math.random() * .7,
					life: 16 + Math.random() * 12,
					max: 28,
					hue: HUES[this.trailHue++ % HUES.length],
					size: 5 + Math.random() * 3,
					gravity: -.004,
					drag: .96,
					spin: 0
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
	onMotion = (event) => {
		this.reduced = event.matches;
		this.syncPopulations();
	};
	later(fn, ms) {
		const id = window.setTimeout(fn, ms);
		this.timers.push(id);
	}
	resize = () => {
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
	openingVolley() {
		[
			[
				.28,
				.22,
				348,
				"chrysanthemum"
			],
			[
				.72,
				.18,
				190,
				"peony"
			],
			[
				.5,
				.16,
				42,
				"star"
			],
			[
				.16,
				.28,
				280,
				"ring"
			],
			[
				.84,
				.26,
				158,
				"willow"
			]
		].forEach(([ux, uy, hue, shape], i) => {
			this.later(() => {
				if (this.w < 2) return;
				this.launch(this.w * ux, this.h * uy, hue, shape);
			}, 280 + i * 260);
		});
	}
	budget() {
		const area = Math.max(1, this.w * this.h);
		const s = Math.min(1.25, Math.max(.48, area / 836e3)) * this.quality * (this.reduced ? .35 : this.mode === "hush" ? .62 : this.mode === "carnival" ? 1.5 : 1);
		return {
			snow: Math.floor(280 * s),
			motes: Math.floor(120 * s),
			confetti: Math.floor(78 * s),
			orbs: Math.max(12, Math.floor(16 * Math.min(1.2, s))),
			stars: Math.floor(170 * Math.min(1.35, Math.max(.7, s))),
			auto: this.reduced ? 999999 : this.mode === "carnival" ? 480 : this.mode === "hush" ? 3400 : 1150,
			maxSparks: Math.floor((this.mode === "carnival" ? 1200 : this.mode === "hush" ? 420 : 760) * this.quality)
		};
	}
	syncPopulations() {
		if (this.w < 2) return;
		const b = this.budget();
		this.fill(this.stars, b.stars, () => ({
			u: Math.random(),
			v: Math.random() * .72,
			r: Math.random() < .08 ? 1.8 + Math.random() : .4 + Math.random() * 1.1,
			phase: Math.random() * Math.PI * 2,
			hue: Math.random() < .42 ? HUES[Math.floor(Math.random() * HUES.length)] : null
		}));
		this.fill(this.orbs, b.orbs, () => ({
			u: .08 + Math.random() * .84,
			v: .08 + Math.random() * .55,
			r: 110 + Math.random() * 240,
			hue: HUES[Math.floor(Math.random() * HUES.length)],
			phase: Math.random() * Math.PI * 2,
			speed: .15 + Math.random() * .25
		}));
		this.fill(this.snow, b.snow, () => this.makeFlake(true));
		this.fill(this.motes, b.motes, () => this.makeMote(true));
		this.fill(this.bits, b.confetti, () => this.makeBit(true));
	}
	fill(list, count, make) {
		while (list.length < count) list.push(make());
		if (list.length > count) list.length = count;
	}
	makeFlake(anywhere) {
		const layer = Math.random();
		return {
			x: Math.random() * this.w,
			y: anywhere ? Math.random() * this.h : -10,
			r: layer > .86 ? 3.2 + Math.random() * 3.4 : .6 + layer * 2.2,
			vy: .35 + layer * 1.35,
			wobble: Math.random() * Math.PI * 2,
			wobbleSpeed: .008 + Math.random() * .02,
			rot: Math.random() * Math.PI,
			vr: (Math.random() - .5) * .02,
			layer,
			hue: Math.random() < .22 ? HUES[Math.floor(Math.random() * HUES.length)] : null
		};
	}
	makeMote(anywhere) {
		return {
			x: Math.random() * this.w,
			y: anywhere ? Math.random() * this.h : this.h + 8,
			vy: .25 + Math.random() * .7,
			size: 3 + Math.random() * 6,
			hue: HUES[Math.floor(Math.random() * HUES.length)],
			phase: Math.random() * Math.PI * 2
		};
	}
	makeBit(anywhere) {
		return {
			x: Math.random() * this.w,
			y: anywhere ? Math.random() * this.h : -20,
			vx: (Math.random() - .5) * .6,
			vy: .7 + Math.random() * 1.5,
			w: 4 + Math.random() * 7,
			h: 6 + Math.random() * 9,
			rot: Math.random() * Math.PI,
			vr: (Math.random() - .5) * .08,
			hue: HUES[Math.floor(Math.random() * HUES.length)]
		};
	}
	layoutLights() {
		const rng = rand(20261225);
		const count = this.w < 720 ? 78 : 120;
		const lights = [];
		const tiers = [
			{
				a: .02,
				b: .34,
				spread: .42
			},
			{
				a: .24,
				b: .64,
				spread: .7
			},
			{
				a: .48,
				b: 1,
				spread: 1
			}
		];
		for (let i = 0; i < count; i++) {
			const tier = tiers[i % tiers.length];
			const along = .18 + rng() * .78;
			const side = rng() * 2 - 1;
			lights.push({
				u: side * tier.spread * along * (.55 + rng() * .45),
				v: tier.a + (tier.b - tier.a) * (.15 + rng() * .8),
				hue: HUES[i % HUES.length],
				phase: rng() * Math.PI * 2,
				r: 2.4 + rng() * 2.6
			});
		}
		this.lights = lights;
	}
	scene() {
		const portrait = this.h > this.w * 1.02;
		const reserve = portrait ? Math.min(.36, 268 / this.h) : Math.min(.22, 176 / this.h);
		const ground = this.h * (1 - reserve);
		const skyFloor = this.h * (portrait ? .33 : .3);
		let treeTop = skyFloor;
		const room = ground - skyFloor;
		const maxTree = Math.min(this.w * (portrait ? 1.15 : .72), room);
		if (room > maxTree) treeTop = ground - maxTree;
		const treeWidth = Math.min(this.w * (portrait ? .9 : .44), (ground - treeTop) * 1.02);
		return {
			cx: this.w * .5,
			ground,
			treeTop,
			treeWidth
		};
	}
	loop = (now) => {
		this.raf = requestAnimationFrame(this.loop);
		if (this.w < 2) return;
		const dt = this.last ? Math.min(34, now - this.last) : 16.7;
		this.last = now;
		if (dt > 28) this.slowFrames += 1;
		else this.slowFrames = Math.max(0, this.slowFrames - 1);
		if (this.slowFrames > 24 && this.quality > .55) {
			this.quality *= .82;
			this.slowFrames = 0;
			this.syncPopulations();
		}
		const steps = dt / 16.7;
		this.t += steps;
		this.wind += (Math.sin(this.t * .01) * .42 - this.wind) * .02;
		this.update(steps, dt);
		this.draw();
	};
	update(steps, dt) {
		this.auto -= dt;
		if (this.auto <= 0) {
			const b = this.budget();
			this.auto = b.auto * (.65 + Math.random() * .7);
			const extra = this.mode === "carnival" && !this.reduced ? 2 : 1;
			for (let i = 0; i < extra; i++) this.launch(this.w * (.1 + Math.random() * .8), this.h * (.1 + Math.random() * .24), HUES[Math.floor(Math.random() * HUES.length)], SHAPES[Math.floor(Math.random() * SHAPES.length)]);
		}
		this.meteorIn -= dt;
		if (this.meteorIn <= 0 && !this.reduced) {
			this.meteorIn = 1600 + Math.random() * 2800;
			const fromLeft = Math.random() < .5;
			this.meteors.push({
				x: fromLeft ? -20 : this.w + 20,
				y: this.h * (.05 + Math.random() * .28),
				vx: (fromLeft ? 1 : -1) * (9 + Math.random() * 6),
				vy: 2 + Math.random() * 3,
				life: 1,
				hue: HUES[Math.floor(Math.random() * HUES.length)]
			});
		}
		for (let i = this.rockets.length - 1; i >= 0; i--) {
			const r = this.rockets[i];
			r.x += r.vx * steps;
			r.y += r.vy * steps;
			r.life -= steps;
			if (!this.reduced) this.pushSpark({
				x: r.x,
				y: r.y,
				vx: (Math.random() - .5) * .4,
				vy: Math.random() * .4,
				life: 14,
				max: 14,
				hue: r.hue,
				size: 5,
				gravity: .01,
				drag: .96,
				spin: 0
			});
			if (Math.hypot(r.tx - r.x, r.ty - r.y) < 16 || r.life <= 0) {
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
			flake.x += (Math.sin(flake.wobble) * .45 + this.wind) * steps * (.6 + flake.layer);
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
			mote.x += Math.sin(this.t * .02 + mote.phase) * .25 * steps;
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
			m.life -= .012 * steps;
			if (m.life <= 0 || m.x < -80 || m.x > this.w + 80) this.meteors.splice(i, 1);
		}
		if (this.flash > 0) this.flash *= Math.pow(.94, steps);
	}
	launch(tx, ty, hue, shape) {
		const x = Math.min(this.w - 8, Math.max(8, tx + (Math.random() - .5) * 30));
		const y = this.h - 4;
		const dx = tx - x;
		const dy = ty - y;
		const dist = Math.hypot(dx, dy) || 1;
		const spd = dist / 52;
		this.rockets.push({
			x,
			y,
			vx: dx / dist * spd,
			vy: dy / dist * spd,
			tx,
			ty,
			hue,
			shape,
			life: 80
		});
	}
	explode(x, y, shape, hue) {
		const scale = .62 + .5 * Math.min(1, Math.min(this.w, this.h) / 860);
		const count = Math.floor((shape === "willow" ? 100 : shape === "heart" ? 86 : shape === "double" ? 78 : 72) * (this.reduced ? .45 : this.mode === "carnival" ? 1.25 : 1) * this.quality);
		for (let i = 0; i < count; i++) {
			let ang = Math.random() * Math.PI * 2;
			let spd = (1.1 + Math.random() * 3.5) * scale;
			let gravity = .018 * scale;
			let life = 48 + Math.random() * 28;
			let drag = .986;
			let spread = 28;
			if (shape === "peony") {
				spd *= .72;
				spread = 48;
				life += 8;
			} else if (shape === "ring" || shape === "double") {
				ang = i / count * Math.PI * 2 + Math.random() * .04;
				spd = (shape === "double" && i % 2 === 0 ? 2.1 : 3.5) * scale;
				spread = 10;
				life = 52;
			} else if (shape === "star") {
				ang = i / count * Math.PI * 2;
				spd = (1.3 + (Math.cos(ang * 5) * .5 + .5) * 3.1) * scale;
				spread = 16;
			} else if (shape === "heart") {
				const p = i / count * Math.PI * 2;
				const hx = 16 * Math.sin(p) ** 3;
				const hy = -(13 * Math.cos(p) - 5 * Math.cos(2 * p) - 2 * Math.cos(3 * p) - Math.cos(4 * p));
				ang = Math.atan2(hy, hx);
				spd = Math.hypot(hx, hy) / 17 * 3.5 * scale;
				spread = 8;
			} else if (shape === "willow") {
				spd = (.5 + Math.random() * 2.3) * scale;
				gravity = .032 * scale;
				life = 78 + Math.random() * 24;
				drag = .992;
				spread = 20;
			} else if (shape === "palm") {
				ang = -Math.PI / 2 + (Math.random() - .5) * 1.15;
				spd = (2 + Math.random() * 3.3) * scale;
				gravity = .034 * scale;
				life = 64;
			}
			this.pushSpark({
				x,
				y,
				vx: Math.cos(ang) * spd,
				vy: Math.sin(ang) * spd,
				life,
				max: life,
				hue: hue + (Math.random() - .5) * spread,
				size: (6 + Math.random() * 9) * (shape === "peony" ? 1.25 : 1),
				gravity,
				drag,
				spin: Math.random() * Math.PI * 2
			});
		}
	}
	pushSpark(spark) {
		this.sparks.push(spark);
		const max = this.budget().maxSparks;
		if (this.sparks.length > max) this.sparks.splice(0, this.sparks.length - max);
	}
	blit(x, y, size, hue, alpha) {
		const sprite = this.sprites[nearestHue(hue)];
		this.ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
		this.ctx.drawImage(sprite, x - size, y - size, size * 2, size * 2);
	}
	draw() {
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
		const backSnow = this.snow.filter((flake) => flake.layer < .72);
		const frontSnow = this.snow.filter((flake) => flake.layer >= .72);
		this.drawSnow(backSnow);
		this.drawTree();
		ctx.globalCompositeOperation = "lighter";
		for (const mote of this.motes) {
			const tw = .45 + .55 * Math.sin(this.t * .08 + mote.phase);
			this.blit(mote.x, mote.y, mote.size, mote.hue, .55 * tw);
		}
		for (const spark of this.sparks) {
			const a = spark.life / spark.max;
			const tw = .7 + .3 * Math.sin(spark.spin + spark.life * .45);
			this.blit(spark.x, spark.y, spark.size * (.45 + a * .7), spark.hue, a * tw);
		}
		for (const rocket of this.rockets) this.blit(rocket.x, rocket.y, 8, rocket.hue, 1);
		ctx.globalCompositeOperation = "source-over";
		ctx.globalAlpha = 1;
		this.drawBits();
		this.drawSnow(frontSnow);
		this.drawVignette();
		if (this.flash > .02) {
			ctx.globalCompositeOperation = "lighter";
			ctx.fillStyle = `rgba(255, 244, 220, ${this.flash * .22})`;
			ctx.fillRect(0, 0, this.w, this.h);
			ctx.globalCompositeOperation = "source-over";
		}
	}
	drawSky() {
		const ctx = this.ctx;
		const g = ctx.createLinearGradient(0, 0, 0, this.h);
		g.addColorStop(0, "#10041c");
		g.addColorStop(.32, "#1a0830");
		g.addColorStop(.62, "#12081f");
		g.addColorStop(1, "#07140f");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, this.w, this.h);
	}
	drawOrbs() {
		const ctx = this.ctx;
		ctx.globalCompositeOperation = "screen";
		for (const orb of this.orbs) {
			const x = orb.u * this.w + Math.sin(this.t * orb.speed * .05 + orb.phase) * 36;
			const y = orb.v * this.h + Math.cos(this.t * orb.speed * .04 + orb.phase) * 24;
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
	drawStars() {
		const ctx = this.ctx;
		for (const star of this.stars) {
			const tw = .35 + .65 * (.5 + .5 * Math.sin(this.t * .05 + star.phase));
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
	drawAurora() {
		const ctx = this.ctx;
		ctx.globalCompositeOperation = "lighter";
		for (const band of [
			{
				hue: 162,
				y: .16,
				amp: .045,
				speed: .012,
				alpha: .42
			},
			{
				hue: 292,
				y: .22,
				amp: .06,
				speed: -.009,
				alpha: .36
			},
			{
				hue: 330,
				y: .12,
				amp: .035,
				speed: .015,
				alpha: .28
			},
			{
				hue: 48,
				y: .3,
				amp: .04,
				speed: .008,
				alpha: .22
			},
			{
				hue: 200,
				y: .2,
				amp: .05,
				speed: -.013,
				alpha: .3
			}
		]) {
			const y0 = this.h * band.y;
			const amp = this.h * band.amp;
			ctx.beginPath();
			const step = Math.max(8, Math.floor(this.w / 80));
			for (let x = 0; x <= this.w; x += step) {
				const y = y0 + Math.sin(x * .004 + this.t * band.speed + band.hue) * amp + Math.sin(x * .011 - this.t * band.speed * 1.7) * amp * .45;
				if (x === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			for (let x = this.w; x >= 0; x -= step) {
				const y = y0 + amp * 1.8 + Math.sin(x * .004 + this.t * band.speed + band.hue) * amp * .3;
				ctx.lineTo(x, y);
			}
			ctx.closePath();
			const grad = ctx.createLinearGradient(0, y0 - amp, 0, y0 + amp * 2.4);
			grad.addColorStop(0, `hsla(${band.hue}, 100%, 70%, 0)`);
			grad.addColorStop(.45, `hsla(${band.hue}, 100%, 64%, ${band.alpha})`);
			grad.addColorStop(1, `hsla(${(band.hue + 30) % 360}, 100%, 60%, 0)`);
			ctx.fillStyle = grad;
			ctx.fill();
		}
		ctx.globalCompositeOperation = "source-over";
	}
	drawMeteors() {
		const ctx = this.ctx;
		ctx.globalCompositeOperation = "lighter";
		for (const meteor of this.meteors) {
			const grad = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * 6, meteor.y - meteor.vy * 6);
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
	drawGarland() {
		const { treeTop } = this.scene();
		const y = treeTop - Math.min(46, this.h * .045);
		const sag = Math.min(70, this.h * .07);
		const ctx = this.ctx;
		const n = Math.max(16, Math.floor(this.w / 46));
		const point = (i) => {
			const p = i / n;
			return {
				x: p * this.w,
				y: y + Math.sin(p * Math.PI) * sag + Math.sin(this.t * .03 + p * 8) * 2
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
			const pulse = .55 + .45 * Math.sin(this.t * .09 + i * .7);
			this.blit(pt.x, pt.y, 6.5 * pulse + 2, HUES[i % HUES.length], .85 * pulse);
		}
		ctx.globalCompositeOperation = "source-over";
		ctx.globalAlpha = 1;
	}
	drawTree() {
		const ctx = this.ctx;
		const { cx, ground, treeTop, treeWidth } = this.scene();
		const height = Math.max(40, ground - treeTop);
		const tiers = [
			{
				top: 0,
				bot: .4,
				spread: .46
			},
			{
				top: .24,
				bot: .7,
				spread: .72
			},
			{
				top: .48,
				bot: 1,
				spread: 1
			}
		];
		ctx.globalCompositeOperation = "lighter";
		const starX = cx;
		const starY = treeTop - 4;
		for (let i = 0; i < 12; i++) {
			ctx.save();
			ctx.translate(starX, starY);
			ctx.rotate(this.t * .008 + i * Math.PI / 6);
			const grad = ctx.createLinearGradient(0, 0, 0, -height * .42);
			grad.addColorStop(0, `hsla(${HUES[i % HUES.length]}, 100%, 70%, 0.28)`);
			grad.addColorStop(1, `hsla(${HUES[i % HUES.length]}, 100%, 70%, 0)`);
			ctx.fillStyle = grad;
			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.lineTo(-7, -height * .42);
			ctx.lineTo(7, -height * .42);
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		}
		ctx.globalCompositeOperation = "source-over";
		const trunkW = Math.max(10, treeWidth * .045);
		roundRect(ctx, cx - trunkW / 2, ground - 8, trunkW, height * .12, 4);
		ctx.fillStyle = "#5a3218";
		ctx.fill();
		tiers.forEach((tier, index) => {
			const top = treeTop + height * tier.top;
			const bot = treeTop + height * tier.bot;
			const half = treeWidth / 2 * tier.spread;
			this.fir(cx, top, bot, half);
			const fill = ctx.createLinearGradient(cx, top, cx, bot);
			fill.addColorStop(0, index === 0 ? "#2fce8c" : "#16885c");
			fill.addColorStop(.55, "#0c5a3c");
			fill.addColorStop(1, "#063526");
			ctx.fillStyle = fill;
			ctx.fill();
			ctx.save();
			ctx.clip();
			const shade = ctx.createLinearGradient(cx - half, top, cx + half, bot);
			shade.addColorStop(0, "rgba(0, 0, 0, 0.28)");
			shade.addColorStop(.45, "rgba(255, 255, 255, 0.05)");
			shade.addColorStop(1, "rgba(0, 0, 0, 0.2)");
			ctx.fillStyle = shade;
			ctx.fillRect(cx - half, top, half * 2, bot - top);
			ctx.restore();
			ctx.beginPath();
			ctx.moveTo(cx, top + 8);
			ctx.quadraticCurveTo(cx + half * .55, top + (bot - top) * .45, cx + half * .92, bot - 6);
			ctx.strokeStyle = "rgba(236, 255, 246, 0.55)";
			ctx.lineWidth = Math.max(1.5, half * .035);
			ctx.stroke();
		});
		ctx.globalCompositeOperation = "lighter";
		for (const light of this.lights) {
			const pulse = .45 + .55 * Math.sin(this.t * .07 + light.phase);
			const y = treeTop + height * light.v;
			const spread = this.spreadAt(light.v) * (treeWidth / 2);
			const x = cx + light.u * (treeWidth / 2);
			if (Math.abs(x - cx) > spread * .92) continue;
			this.blit(x, y, light.r * (.75 + pulse * .5), light.hue, .55 + pulse * .45);
		}
		this.blit(starX, starY, 28, 42, .95);
		ctx.globalCompositeOperation = "source-over";
		ctx.globalAlpha = 1;
		this.starPath(starX, starY, Math.max(14, treeWidth * .055), this.t * .01);
		ctx.fillStyle = "#fff6d4";
		ctx.fill();
		this.starPath(starX, starY, Math.max(7, treeWidth * .026), this.t * .01);
		ctx.fillStyle = "#ffb703";
		ctx.fill();
		for (let i = 0; i < 14; i++) {
			const ang = this.t * .02 + i / 14 * Math.PI * 2;
			const rad = treeWidth * .09 + Math.sin(this.t * .05 + i) * 4;
			ctx.globalCompositeOperation = "lighter";
			this.blit(starX + Math.cos(ang) * rad, starY + Math.sin(ang) * rad * .62, 5, HUES[i % HUES.length], .9);
		}
		ctx.globalCompositeOperation = "source-over";
		ctx.globalAlpha = 1;
		this.drawGifts(cx, ground, treeWidth);
	}
	spreadAt(v) {
		if (v < .4) return .46 * (v / .4);
		if (v < .7) return .72 * ((v - .24) / .46);
		return (v - .48) / .52;
	}
	fir(cx, top, bot, half) {
		const ctx = this.ctx;
		const steps = 8;
		ctx.beginPath();
		ctx.moveTo(cx, top);
		for (let i = 1; i <= steps; i++) {
			const p = i / steps;
			const y = top + (bot - top) * p;
			const wave = Math.sin(p * Math.PI * 3 + .6) * half * .045;
			ctx.lineTo(cx + half * p + wave, y);
		}
		ctx.lineTo(cx + half * .08, bot - (bot - top) * .05);
		ctx.lineTo(cx - half * .08, bot - (bot - top) * .05);
		for (let i = steps; i >= 1; i--) {
			const p = i / steps;
			const y = top + (bot - top) * p;
			const wave = Math.sin(p * Math.PI * 3 + 1.4) * half * .045;
			ctx.lineTo(cx - half * p - wave, y);
		}
		ctx.closePath();
	}
	starPath(x, y, r, rot) {
		const ctx = this.ctx;
		ctx.beginPath();
		for (let i = 0; i < 10; i++) {
			const ang = rot + i * Math.PI / 5 - Math.PI / 2;
			const rad = i % 2 === 0 ? r : r * .42;
			const px = x + Math.cos(ang) * rad;
			const py = y + Math.sin(ang) * rad;
			if (i === 0) ctx.moveTo(px, py);
			else ctx.lineTo(px, py);
		}
		ctx.closePath();
	}
	drawGifts(cx, ground, treeWidth) {
		const gifts = [
			{
				dx: -.34,
				w: .16,
				h: .11,
				hue: 348,
				ribbon: 48
			},
			{
				dx: -.16,
				w: .13,
				h: .15,
				hue: 190,
				ribbon: 326
			},
			{
				dx: .02,
				w: .18,
				h: .1,
				hue: 42,
				ribbon: 262
			},
			{
				dx: .2,
				w: .12,
				h: .14,
				hue: 280,
				ribbon: 152
			},
			{
				dx: .34,
				w: .11,
				h: .09,
				hue: 128,
				ribbon: 8
			}
		];
		const ctx = this.ctx;
		for (const gift of gifts) {
			const w = treeWidth * gift.w;
			const h = treeWidth * gift.h;
			const x = cx + treeWidth * gift.dx - w / 2;
			const y = ground - h + 4;
			roundRect(ctx, x, y, w, h, Math.min(8, w * .12));
			const g = ctx.createLinearGradient(x, y, x, y + h);
			g.addColorStop(0, `hsl(${gift.hue}, 88%, 62%)`);
			g.addColorStop(1, `hsl(${gift.hue}, 78%, 36%)`);
			ctx.fillStyle = g;
			ctx.fill();
			ctx.fillStyle = `hsl(${gift.ribbon}, 95%, 72%)`;
			ctx.fillRect(x + w / 2 - w * .07, y, w * .14, h);
			ctx.fillRect(x, y + h * .4, w, h * .14);
			ctx.beginPath();
			ctx.ellipse(x + w * .36, y + 1, w * .16, h * .16, -.4, 0, Math.PI * 2);
			ctx.ellipse(x + w * .64, y + 1, w * .16, h * .16, .4, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	drawSnow(flakes) {
		const ctx = this.ctx;
		ctx.globalCompositeOperation = "source-over";
		for (const flake of flakes) {
			const alpha = .35 + flake.layer * .6;
			if (flake.r > 3.1) {
				ctx.save();
				ctx.translate(flake.x, flake.y);
				ctx.rotate(flake.rot);
				ctx.strokeStyle = flake.hue == null ? `rgba(255, 252, 246, ${alpha})` : `hsla(${flake.hue}, 90%, 78%, ${alpha})`;
				ctx.lineWidth = Math.max(1, flake.r * .16);
				ctx.beginPath();
				for (let i = 0; i < 6; i++) {
					const a = i / 6 * Math.PI * 2;
					ctx.moveTo(0, 0);
					ctx.lineTo(Math.cos(a) * flake.r, Math.sin(a) * flake.r);
					ctx.moveTo(Math.cos(a) * flake.r * .55, Math.sin(a) * flake.r * .55);
					ctx.lineTo(Math.cos(a + .5) * flake.r * .8, Math.sin(a + .5) * flake.r * .8);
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
	drawBits() {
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
	drawVignette() {
		const ctx = this.ctx;
		const top = ctx.createLinearGradient(0, 0, 0, this.h * .32);
		top.addColorStop(0, "rgba(6, 2, 14, 0.55)");
		top.addColorStop(1, "rgba(6, 2, 14, 0)");
		ctx.fillStyle = top;
		ctx.fillRect(0, 0, this.w, this.h * .32);
		const bot = ctx.createLinearGradient(0, this.h * .62, 0, this.h);
		bot.addColorStop(0, "rgba(4, 6, 10, 0)");
		bot.addColorStop(1, "rgba(4, 6, 12, 0.78)");
		ctx.fillStyle = bot;
		ctx.fillRect(0, this.h * .62, this.w, this.h * .38);
	}
};
var MODES = [
	{
		id: "hush",
		label: "星辉"
	},
	{
		id: "festival",
		label: "盛典"
	},
	{
		id: "carnival",
		label: "狂欢"
	}
];
var BLESSINGS = [
	"愿每一盏灯，都照见你想去的地方",
	"把冬天点成一场彩色的烟火",
	"心愿升空，光芒落地",
	"愿你被温柔与热闹同时拥抱",
	"今夜，所有颜色都为你亮着",
	"雪落无声，心却轰鸣",
	"礼物可以迟一点，快乐不要",
	"Merry, bright, and wildly colorful"
];
function nextMark(now) {
	const y = now.getFullYear();
	const christmas = new Date(y, 11, 25, 0, 0, 0, 0);
	const boxing = new Date(y, 11, 26, 0, 0, 0, 0);
	const newYear = new Date(y + 1, 0, 1, 0, 0, 0, 0);
	if (now >= christmas && now < boxing) return {
		label: "圣诞快乐",
		target: boxing,
		celebrate: true
	};
	if (now < christmas) return {
		label: "距离圣诞",
		target: christmas,
		celebrate: false
	};
	if (now < newYear) return {
		label: "距离新年",
		target: newYear,
		celebrate: false
	};
	return {
		label: "距离圣诞",
		target: new Date(y + 1, 11, 25, 0, 0, 0, 0),
		celebrate: false
	};
}
function parts(ms) {
	const safe = Math.max(0, ms);
	const day = Math.floor(safe / 864e5);
	const hour = Math.floor(safe % 864e5 / 36e5);
	const minute = Math.floor(safe % 36e5 / 6e4);
	const second = Math.floor(safe % 6e4 / 1e3);
	return [
		{
			n: String(day).padStart(2, "0"),
			u: "天"
		},
		{
			n: String(hour).padStart(2, "0"),
			u: "时"
		},
		{
			n: String(minute).padStart(2, "0"),
			u: "分"
		},
		{
			n: String(second).padStart(2, "0"),
			u: "秒"
		}
	];
}
function NoelStage() {
	const canvasRef = (0, import_react.useRef)(null);
	const engineRef = (0, import_react.useRef)(null);
	const chimesRef = (0, import_react.useRef)(null);
	const [mode, setMode] = (0, import_react.useState)("festival");
	const [sound, setSound] = (0, import_react.useState)(false);
	const [wishText, setWishText] = (0, import_react.useState)("");
	const [wish, setWish] = (0, import_react.useState)(null);
	const [now, setNow] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const tick = () => setNow(Date.now());
		tick();
		const clock = window.setInterval(tick, 250);
		return () => window.clearInterval(clock);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const engine = new NoelEngine(canvas);
		const chimes = new Chimes();
		engineRef.current = engine;
		chimesRef.current = chimes;
		const onKey = (event) => {
			const tag = event.target?.tagName;
			if (tag === "INPUT" || tag === "TEXTAREA") return;
			if (event.code === "Space") {
				event.preventDefault();
				engine.finale();
				chimes.flourish();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("keydown", onKey);
			engine.destroy();
			chimes.stop();
			engineRef.current = null;
			chimesRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		engineRef.current?.setIntensity(mode);
	}, [mode]);
	(0, import_react.useEffect)(() => {
		if (!wish) return;
		const id = window.setTimeout(() => setWish(null), 3600);
		return () => window.clearTimeout(id);
	}, [wish]);
	function point(event) {
		const canvas = canvasRef.current;
		if (!canvas) return null;
		const rect = canvas.getBoundingClientRect();
		return {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top
		};
	}
	function onPointerDown(event) {
		if (event.target.closest("[data-ui]")) return;
		const p = point(event);
		if (!p) return;
		engineRef.current?.launchAt(p.x, p.y);
		chimesRef.current?.tap();
	}
	function onPointerMove(event) {
		if (event.target.closest("[data-ui]")) return;
		const p = point(event);
		if (!p) return;
		engineRef.current?.pointer(p.x, p.y);
	}
	function ignite(event) {
		event.preventDefault();
		const text = wishText.trim() || BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
		setWishText("");
		setWish({
			id: Date.now(),
			text
		});
		engineRef.current?.wish();
		chimesRef.current?.flourish();
	}
	const mark = now == null ? null : nextMark(new Date(now));
	const ticks = mark ? parts(mark.target.getTime() - (now ?? 0)) : parts(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "stage",
		onPointerDown,
		onPointerMove,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref: canvasRef,
			className: "sky",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "veil",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mast",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kicker",
							children: "CHROMATIC NOEL"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "noel-display",
							children: "万彩圣诞"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "tagline",
							children: "雪、极光，和不肯熄灭的颜色"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "jewel-row",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
							]
						}),
						mark?.celebrate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "arrived",
							children: "今天是圣诞节"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "clock-label",
							children: mark ? mark.label : "距离圣诞"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ticks",
							"aria-label": mark ? `${mark.label}倒计时` : "倒计时",
							children: ticks.map((tick) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "tick-cell",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: now == null ? "--" : tick.n }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tick.u })]
							}, tick.u))
						})] })
					]
				}),
				wish ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wish-banner",
					role: "status",
					children: wish.text
				}, wish.id) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "dock",
					"data-ui": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "spectrum",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "hint",
							children: "轻点夜空放烟花 · 空格键绽放全场"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dock-card",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "dock-row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mode-switch",
										role: "radiogroup",
										"aria-label": "夜空强度",
										children: MODES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											role: "radio",
											"aria-checked": mode === item.id,
											className: mode === item.id ? "is-on" : void 0,
											onClick: () => setMode(item.id),
											children: item.label
										}, item.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "icon-btn",
										"aria-pressed": sound,
										onClick: () => setSound(chimesRef.current?.toggle() ?? false),
										children: [sound ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { size: 18 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { size: 18 }), "铃音"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "gold-btn",
										onClick: () => {
											engineRef.current?.finale();
											chimesRef.current?.flourish();
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartyPopper, { size: 18 }), "绽放"]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "wish-form",
								onSubmit: ignite,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: wishText,
									maxLength: 28,
									placeholder: "写下心愿，交给烟火",
									"aria-label": "心愿",
									onChange: (event) => setWishText(event.target.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { size: 18 }), "点燃"]
								})]
							})]
						})
					]
				})
			]
		})]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoelStage, {});
}
export { Home as component };

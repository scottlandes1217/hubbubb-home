/* Hubbubb map — the house as a Marauder's Map, as a sidebar panel.

   Rooms are Home Assistant areas inked on parchment. Every light in an area
   is a candle: tap it and the light toggles, and an off light's flame blows
   out. Motion and camera person sensors leave footprints walking around
   their room; a new room waking up shortly after another draws a trail
   between them. The Mac camera knows faces and pets by name, so in its room
   the footprints carry name banners like the real map.

   The layout is a guess at the house until /local/hubbubb-map.json (the HA
   config's www/hubbubb-map.json) says otherwise: same shape as LAYOUT below,
   any key it sets replaces the default's. The pure parts are exported for
   test/map.mjs. */
import { LitElement, css, html, svg, nothing } from "lit";

const BUILD =
  ((new Error().stack || "").match(/\/(\d+\.\d+\.\d+)\//) || [])[1] || "dev";
console.info(`hubbubb-map ${BUILD}`);

/* viewBox is 1000 x 700. rooms: one per area (x, y, w, h); lights: optional
   [x, y] per entity, otherwise spread over the room; sensors: entity -> area
   for sensors HA has no area for; camera: the face-knowing camera and where
   it watches; hide: entities never drawn. */
export const LAYOUT = {
  title: "The Landes House",
  rooms: [
    { area: "living_room", x: 60, y: 60, w: 380, h: 250 },
    { area: "kitchen", x: 440, y: 60, w: 260, h: 250 },
    { area: "office", x: 60, y: 310, w: 250, h: 190 },
    { area: "bedroom", x: 310, y: 310, w: 390, h: 190 },
    { area: "outside", label: "The Grounds", x: 60, y: 520, w: 640, h: 140 },
    { area: "heather_s_house", x: 760, y: 60, w: 200, h: 250 },
  ],
  lights: {},
  sensors: { "binary_sensor.hue_outdoor_motion_sensor_1_motion": "outside" },
  camera: { entity: "camera.jarvis_camera", area: "living_room" },
  hide: [],
};

const SENSOR_CLASSES = ["motion", "occupancy", "presence"];
const LINGER_MS = 90 * 1000; // footprints fade out this long after motion stops
const TRAIL_MS = 60 * 1000; // a room waking within this of another = someone walked over

export const areaOf = (hass, eid) => {
  const e = hass.entities && hass.entities[eid];
  if (!e) return null;
  return e.area_id || (hass.devices && hass.devices[e.device_id] || {}).area_id || null;
};

/* Lights worth a candle: real bulbs, not groups (Hue rooms, light groups)
   and not Govee segments, which only repeat their lamp. */
export const isCandle = (eid, st) =>
  eid.startsWith("light.") &&
  !/_segment_\d/.test(eid) &&
  !Array.isArray(st.attributes.entity_id) &&
  !st.attributes.is_hue_group;

/* n points spread in a grid inside the room, clear of the walls and label. */
export const spread = (n, r) => {
  if (!n) return [];
  const cols = Math.ceil(Math.sqrt((n * r.w) / r.h));
  const rows = Math.ceil(n / cols);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols, row = Math.floor(i / cols);
    pts.push([r.x + (r.w * (c + 0.5)) / cols, r.y + 34 + ((r.h - 44) * (row + 0.5)) / rows]);
  }
  return pts;
};

/* Seeded so a room's walk holds still between renders. */
const rng = (seed) => {
  let s = 0;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};

/* A walk of alternating left/right prints: [x, y, angleDeg, left]. From
   `from` to `to` if given, else a wander between random points in the room. */
export const walk = (seed, r, from, to) => {
  const rand = rng(seed);
  const pin = () => [r.x + 30 + rand() * (r.w - 60), r.y + 40 + rand() * (r.h - 60)];
  const way = from ? [from, to] : [pin(), pin(), pin()];
  const prints = [];
  let left = true;
  for (let i = 0; i < way.length - 1; i++) {
    const [ax, ay] = way[i], [bx, by] = way[i + 1];
    const len = Math.hypot(bx - ax, by - ay), steps = Math.max(2, Math.floor(len / 22));
    const ang = Math.atan2(by - ay, bx - ax);
    for (let k = 0; k < steps; k++) {
      const t = k / steps, side = left ? -5 : 5;
      prints.push([
        ax + (bx - ax) * t - Math.sin(ang) * side,
        ay + (by - ay) * t + Math.cos(ang) * side,
        (ang * 180) / Math.PI + 90,
        left,
      ]);
      left = !left;
    }
  }
  return prints;
};

/* Everything the map draws, from hass + layout at time `now`. */
export const buildScene = (hass, layout, now, memory = {}) => {
  const hide = new Set(layout.hide || []);
  const rooms = layout.rooms.map((r) => ({
    ...r,
    label: r.label || (hass.areas && hass.areas[r.area] || {}).name || r.area,
    lights: [],
    active: false,
    since: 0,
    names: [],
    pets: [],
  }));
  const byArea = Object.fromEntries(rooms.map((r) => [r.area, r]));
  const camArea = layout.camera && layout.camera.area;

  for (const [eid, st] of Object.entries(hass.states)) {
    if (hide.has(eid)) continue;
    const room = byArea[(layout.sensors || {})[eid] || areaOf(hass, eid)];
    if (!room) continue;
    if (isCandle(eid, st)) room.lights.push({ eid, on: st.state === "on", dead: st.state === "unavailable", name: st.attributes.friendly_name || eid });
    else if (eid.startsWith("binary_sensor.") && SENSOR_CLASSES.includes(st.attributes.device_class)) {
      const changed = Date.parse(st.last_changed) || 0;
      if (st.state === "on" || now - changed < LINGER_MS) {
        room.active = true;
        room.since = Math.max(room.since, st.state === "on" ? changed : 0);
        if (st.state !== "on") room.fading = true;
      }
    }
  }

  const cam = layout.camera && hass.states[layout.camera.entity];
  if (cam && byArea[camArea]) {
    const r = byArea[camArea];
    r.names = cam.attributes.people || [];
    r.pets = cam.attributes.animals || [];
    if (r.names.length || r.pets.length) Object.assign(r, { active: true, fading: false });
  }

  for (const r of rooms) {
    const fixed = r.lights.filter((l) => (layout.lights || {})[l.eid]);
    const free = r.lights.filter((l) => !(layout.lights || {})[l.eid]);
    fixed.forEach((l) => (l.at = layout.lights[l.eid]));
    spread(free.length, r).forEach((p, i) => (free[i].at = p));
  }

  /* Trails: the most recently woken room, if another had woken just before. */
  const live = rooms.filter((r) => r.active && r.since).sort((a, b) => b.since - a.since);
  const trails = [];
  if (live.length > 1 && live[0].since - live[1].since < TRAIL_MS) trails.push([live[1], live[0]]);
  else if (memory.last && live[0] && memory.last.area !== live[0].area && live[0].since - memory.last.since < TRAIL_MS) {
    const prev = byArea[memory.last.area];
    if (prev) trails.push([prev, live[0]]);
  }
  if (live[0]) memory.last = { area: live[0].area, since: live[0].since };
  return { rooms, trails };
};

const centre = (r) => [r.x + r.w / 2, r.y + r.h / 2 + 10];

const loadFont = () => {
  if (document.getElementById("hubbubb-map-font")) return;
  const l = document.createElement("link");
  l.id = "hubbubb-map-font";
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&display=swap";
  document.head.appendChild(l);
};

class HubbubbMap extends LitElement {
  static get properties() {
    return { hass: { attribute: false }, narrow: { type: Boolean }, _layout: { state: true }, _open: { state: true }, _tick: { state: true } };
  }

  constructor() {
    super();
    this._layout = LAYOUT;
    this._open = true;
    this._tick = 0;
    this._memory = {};
    this._walks = new Map();
  }

  connectedCallback() {
    super.connectedCallback();
    loadFont();
    fetch("/local/hubbubb-map.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && (this._layout = { ...LAYOUT, ...j }))
      .catch(() => {});
    this._timer = setInterval(() => (this._tick += 1), 5000); // let footprints fade
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  _walk(key, ...args) {
    if (!this._walks.has(key)) this._walks.set(key, walk(key, ...args));
    return this._walks.get(key);
  }

  _toggle(l) {
    if (l.dead) return;
    this.hass.callService("light", l.on ? "turn_off" : "turn_on", { entity_id: l.eid });
  }

  _prints(prints, cls, pet) {
    const n = prints.length;
    return prints.map(([x, y, a, left], i) => svg`
      <g class="print ${cls}" style="animation-delay:${((i * 2.4) / n).toFixed(2)}s"
         transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${left ? -1 : 1} 1)">
        ${pet
          ? svg`<circle r="2.6"/><circle cx="-3" cy="-4" r="1.2"/><circle cx="0" cy="-5" r="1.2"/><circle cx="3" cy="-4" r="1.2"/>`
          : svg`<path d="M-2.6 1 C-3.6 -4 -2 -8 0.4 -8 C2.6 -8 3 -4 2 1 Z"/><ellipse cx="0" cy="5" rx="2.2" ry="2.6"/>`}
      </g>`);
  }

  _banner(x, y, text) {
    const w = text.length * 7.2 + 22;
    return svg`<g class="banner" transform="translate(${x} ${y})">
      <path d="M${-w / 2 - 8} -9 L${-w / 2} 0 L${-w / 2 - 8} 9 L${w / 2 + 8} 9 L${w / 2} 0 L${w / 2 + 8} -9 Z"/>
      <text y="4">${text}</text></g>`;
  }

  _room(r) {
    const people = [];
    if (r.active) {
      const who = r.names.length || r.pets.length ? [...r.names.map((n) => [n, false]), ...r.pets.map((n) => [n, true])] : [["", false]];
      who.forEach(([name, pet], i) => {
        const prints = this._walk(`${r.area}:${name || "someone"}:${r.since}`, r);
        people.push(svg`<g class="${r.fading ? "fading" : ""}">${this._prints(prints, pet ? "paw" : "", pet)}
          ${name ? this._banner(prints[prints.length - 1][0], prints[prints.length - 1][1] - 18 - i * 22, name) : nothing}</g>`);
      });
    }
    return svg`
      <g class="room">
        <rect class="floor" x=${r.x} y=${r.y} width=${r.w} height=${r.h} fill="url(#boards)"/>
        <rect class="wall" x=${r.x} y=${r.y} width=${r.w} height=${r.h} pathLength="1"/>
        ${this._banner(r.x + r.w / 2, r.y + 20, r.label.toUpperCase())}
        ${people}
        ${r.lights.map((l) => this._candle(l))}
      </g>`;
  }

  _candle(l) {
    const [x, y] = l.at;
    return svg`
      <g class="candle ${l.on ? "lit" : "out"} ${l.dead ? "dead" : ""}" transform="translate(${x} ${y})"
         role="button" tabindex="0" aria-label="${l.name}, ${l.on ? "on" : "off"}"
         @click=${() => this._toggle(l)} @keydown=${(e) => (e.key === "Enter" || e.key === " ") && this._toggle(l)}>
        <title>${l.name}</title>
        <circle class="hit" r="18"/>
        <circle class="glow" cy="-12" r="16"/>
        <rect class="wax" x="-4" y="-6" width="8" height="16" rx="1.5"/>
        <path class="dish" d="M-9 10 Q0 15 9 10"/>
        <line class="wick" x1="0" y1="-6" x2="0" y2="-9"/>
        <path class="flame" d="M0 -22 C4 -16 4 -11 0 -9 C-4 -11 -4 -16 0 -22 Z"/>
        <path class="smoke" d="M0 -10 C-3 -15 3 -19 0 -24 C-3 -29 2 -32 0 -36"/>
      </g>`;
  }

  render() {
    if (!this.hass) return nothing;
    const { rooms, trails } = buildScene(this.hass, this._layout, Date.now(), this._memory);
    return html`
      <div class="top">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <button class="oath" @click=${() => (this._open = !this._open)}>
          ${this._open ? "Mischief managed" : "I solemnly swear that I am up to no good"}
        </button>
      </div>
      <div class="sheet">
        <svg class="map ${this._open ? "open" : "closed"}" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4"/>
              <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.16  0 0 0 0.22 0"/>
              <feComposite in2="SourceGraphic" operator="in"/></filter>
            <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7"/>
              <feDisplacementMap in="SourceGraphic" scale="3"/></filter>
            <pattern id="boards" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
              <line x1="0" y1="0" x2="0" y2="22" class="grain"/></pattern>
            <radialGradient id="flame-glow"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".7"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
          </defs>
          <rect width="1000" height="700" class="parchment"/>
          <rect width="1000" height="700" filter="url(#paper)" fill="#000"/>
          <g class="ink" filter="url(#ink)">
            ${rooms.map((r) => this._room(r))}
            ${trails.map(([a, b]) => svg`<g>${this._prints(this._walk(`${a.area}>${b.area}:${b.since}`, b, centre(a), centre(b)), "trail")}</g>`)}
            <g class="cartouche" transform="translate(860 470)">
              <text class="sc" y="-70">Messrs Moony, Wormtail,</text>
              <text class="sc" y="-50">Padfoot & Jarvis</text>
              <text class="it" y="-26">are proud to present</text>
              <text class="title" y="8">${this._layout.title}</text>
              <g class="compass" transform="translate(0 110)">
                <circle r="38"/><path d="M0 -50 L8 0 L0 50 L-8 0 Z M-50 0 L0 -8 L50 0 L0 8 Z"/>
                <text y="-56">N</text></g>
            </g>
          </g>
        </svg>
      </div>`;
  }

  static get styles() {
    return css`
      :host { display: flex; flex-direction: column; height: 100%; background: #2b2118; color: #3b2a1a;
        font-family: "IM Fell English", Georgia, serif; }
      .top { display: flex; align-items: center; gap: 8px; padding: 4px 12px; color: #e8d9b5; }
      .oath { margin-left: auto; font: italic 16px "IM Fell English", Georgia, serif; color: #f1e3c0;
        background: none; border: 1px solid #7a6040; border-radius: 4px; padding: 6px 14px; cursor: pointer; }
      .sheet { flex: 1; min-height: 0; display: flex; padding: 0 12px 12px; }
      .map { width: 100%; height: 100%; border-radius: 6px; box-shadow: 0 6px 30px #000a; }
      .parchment { fill: #e9d8af; }
      .grain { stroke: #6b4a2a; stroke-width: 0.5; opacity: 0.25; }
      .floor { opacity: 0.9; }
      .wall { fill: none; stroke: #3b2a1a; stroke-width: 3.5; stroke-linejoin: round;
        stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke-dashoffset 2.4s ease-in-out; }
      .closed .wall { stroke-dashoffset: 1; }
      .ink > g { transition: opacity 1.4s ease 0.6s; }
      .closed .ink > g:not(.room), .closed .floor, .closed .banner, .closed .candle, .closed .print { opacity: 0; }
      .closed .ink > g { transition-delay: 0s; }
      .floor, .banner, .candle { transition: opacity 1.2s ease 1.2s; }
      .banner path { fill: #efe0bb; stroke: #3b2a1a; stroke-width: 1.2; }
      .banner text, .cartouche text, .compass text { text-anchor: middle; fill: #3b2a1a; font-size: 12px; letter-spacing: 1px; }
      .cartouche .sc { font-family: "IM Fell English SC", Georgia, serif; font-size: 15px; }
      .cartouche .it { font-style: italic; font-size: 14px; }
      .cartouche .title { font-family: "IM Fell English SC", Georgia, serif; font-size: 24px; }
      .compass circle { fill: none; stroke: #3b2a1a; }
      .compass path { fill: #3b2a1a55; stroke: #3b2a1a; }
      .print { fill: #2a1d10; opacity: 0; animation: step 2.4s linear infinite; }
      .print.trail { fill: #5a2a10; }
      .fading .print { animation-duration: 3.6s; fill: #2a1d1088; }
      @keyframes step { 0% { opacity: 0; } 8% { opacity: 0.9; } 55% { opacity: 0.5; } 100% { opacity: 0; } }
      .candle { cursor: pointer; outline: none; }
      .candle .hit { fill: transparent; }
      .candle:focus-visible .hit { stroke: #3b2a1a; stroke-dasharray: 2 3; }
      .candle .wax { fill: #f6ecd2; stroke: #3b2a1a; stroke-width: 1.2; }
      .candle .dish, .candle .wick { fill: none; stroke: #3b2a1a; stroke-width: 1.4; }
      .candle .glow { fill: url(#flame-glow); transition: opacity 0.4s; }
      .candle .flame { fill: #f0a030; stroke: #8a3a10; stroke-width: 0.8; transform-origin: 0 -9px;
        animation: flicker 1.6s ease-in-out infinite alternate; transition: transform 0.35s ease-in, opacity 0.35s; }
      .candle .smoke { fill: none; stroke: #6b5a48; stroke-width: 1.2; opacity: 0; stroke-dasharray: 40; stroke-dashoffset: 40; }
      .candle.out .flame { transform: scale(0.1, 0.2) skewX(25deg); opacity: 0; animation: none; }
      .candle.out .glow { opacity: 0; }
      .candle.out .smoke { animation: smoke 1.6s ease-out 1; }
      .candle.dead { cursor: default; opacity: 0.35; }
      @keyframes flicker { from { transform: scale(1, 1) rotate(-3deg); } to { transform: scale(0.9, 1.1) rotate(3deg); } }
      @keyframes smoke { 0% { opacity: 0.8; stroke-dashoffset: 40; } 100% { opacity: 0; stroke-dashoffset: 0; transform: translateY(-8px); } }
      @media (prefers-reduced-motion: reduce) {
        .print { animation: none; opacity: 0.7; }
        .candle .flame { animation: none; }
        .wall { transition: none; }
      }
    `;
  }
}

if (!customElements.get("hubbubb-map")) customElements.define("hubbubb-map", HubbubbMap);

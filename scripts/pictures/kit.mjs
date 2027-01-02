// Shared drawing tools for make.mjs: numbers that never change from run to run, materials, and the
// plates, boards, trays and bowls everything sits on. Light always comes from the top left.

/** 1 draws dark stoneware, for the light Day pages. 0 draws pale stoneware, for the dark Night pages. */
let dark = 1;
export const setDark = (value) => (dark = value);

const rgb = (c) => {
  const hex = c.length < 7 ? "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c;
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
};
export const mix = (a, b, t) => {
  const to = rgb(b);
  return (
    "#" +
    rgb(a)
      .map((v, i) =>
        Math.round(v + (to[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
export const dk = (c, t = 0.18) => mix(c, "#1a0f0a", t);
export const lt = (c, t = 0.25) => mix(c, "#ffffff", t);

// Random, but the same every time for the same name
let s = 1;
export const seed = (text) => {
  s = 7;
  for (const letter of text) s = (s * 31 + letter.charCodeAt(0)) % 2147483647;
};
export const R = (a = 1, b) => {
  s = (s * 16807) % 2147483647;
  const r = s / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
};
export const pick = (list) => list[Math.floor(R(list.length))];

export const f = (n) => Math.round(n * 10) / 10;
export const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
export const inC = (r) => {
  const a = R(6.283);
  const d = Math.sqrt(R()) * r;
  return [50 + Math.cos(a) * d, 50 + Math.sin(a) * d];
};
export const C = (x, y, r, c, o = "") =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${o}/>`;
export const E = (x, y, a, b, c, o = "") =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" ${o}/>`;
export const Q = (x, y, w, h, r, c, o = "") =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" ${o}/>`;
export const P = (d, c, o = "") => `<path d="${d}" fill="${c}" ${o}/>`;
export const G = (x, y, a, k, h) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(k * 100) / 100})">${h}</g>`;

const paleness = (c) => {
  const x = rgb(c).map((v) => v / 255);
  const top = Math.max(...x);
  return [0.3 * x[0] + 0.59 * x[1] + 0.11 * x[2], top ? (top - Math.min(...x)) / top : 0];
};
/** A line. Pale curved lines are shine, so they are kept soft. */
export const L = (d, c, w, o = "") => {
  let extra = o;
  if (/q/i.test(d) && c.startsWith("#")) {
    const [light, strong] = paleness(c);
    if (c === "#fff") extra = 'opacity=".3" filter="url(#b1)"';
    else if (w >= 2.6 && light > 0.55 && strong < 0.62 && !o.includes("opacity"))
      extra += ' opacity=".22" filter="url(#b1)"';
  }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
};

/** The soft shadow under anything lying on something else */
export const SH = 'fill="#120b08" opacity=".42" filter="url(#b2)"';
export const drop = (d) => `<path d="${d}" ${SH} transform="translate(3 4)"/>`;
/** A rounded, slightly uneven shape around 50, 50 */
export const blob = (r, w = 0.06, n = 9) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283;
    const q = r * (1 + R(-w, w));
    p.push([50 + Math.cos(a) * q, 50 + Math.sin(a) * q]);
  }
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = p[i];
    const b = p[(i + 1) % n];
    const before = p[(i + n - 1) % n];
    d += i ? "" : `M${f((before[0] + a[0]) / 2)} ${f((before[1] + a[1]) / 2)}`;
    d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  }
  return d + "Z";
};

const mat = (
  id,
  {
    fr = 0.09,
    oc = 4,
    ds = 0,
    bv = 3,
    nz = 0.5,
    su = 5,
    el = 52,
    di = 1.15,
    am = 0.12,
    sp = 0.4,
    se = 20,
    sc = "#fff3e2",
    sd = 3,
  },
) =>
  `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fr}" numOctaves="${oc}" seed="${sd}" result="n"/>${ds ? `<feDisplacementMap in="SourceGraphic" in2="n" scale="${ds}" xChannelSelector="R" yChannelSelector="G" result="d"/>` : `<feOffset in="SourceGraphic" result="d"/>`}<feColorMatrix in="d" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="al"/><feGaussianBlur in="al" stdDeviation="${bv}" result="bl"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.200 0 0 0 -.6" result="na"/><feComposite in="bl" in2="na" operator="arithmetic" k1="${nz}" k2="${1 - nz}" result="h"/><feDiffuseLighting in="h" surfaceScale="${su}" diffuseConstant="${di}" lighting-color="#fff" result="li"><feDistantLight azimuth="228" elevation="${el}"/></feDiffuseLighting><feComposite in="d" in2="li" operator="arithmetic" k1="${1 - am + 0.12}" k2="${am}" result="lit"/><feSpecularLighting in="h" surfaceScale="${su}" specularConstant="${sp}" specularExponent="${se}" lighting-color="${sc}" result="spc"><feDistantLight azimuth="228" elevation="${el}"/></feSpecularLighting><feComposite in="lit" in2="spc" operator="arithmetic" k2="1" k3="1" result="both"/><feComposite in="both" in2="d" operator="in"/></filter>`;

/** Goes in front of every drawing */
export const DEFS = `<defs>${[1, 2, 3, 4, 5, 6, 7, 8].map((r) => `<filter id="b${r}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r}"/></filter>`).join("")}${mat("smooth", { fr: 0.02, oc: 1, bv: 2.2, nz: 0, su: 2.2, am: 0.46, sp: 0.34, se: 34 })}${mat("iron", { fr: 0.6, oc: 2, bv: 1.2, nz: 0.05, su: 1.1, el: 60, am: 0.4, sp: 0.16, se: 14, sc: "#dfe6ea" })}${mat("stone", { fr: 0.5, oc: 2, bv: 1.3, nz: 0.02, su: 1.2, el: 62, am: 0.44, sp: 0.12, se: 18 })}${mat("steel", { fr: "0.004 .35", oc: 2, bv: 1, nz: 0.05, su: 1.2, el: 60, am: 0.44, sp: 0.16, se: 18 })}<filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".011 .19" numOctaves="5" seed="8" result="n"/><feColorMatrix in="n" values="0 0 0 0 .08 0 0 0 0 .04 0 0 0 0 .02 1.5 0 0 0 -.6" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gg"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge></filter><radialGradient id="pl" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#f4f2ed"/><stop offset=".6" stop-color="#e3e0d9"/><stop offset="1" stop-color="#c4c0b7"/></radialGradient><radialGradient id="pw" cx=".62" cy=".66" r=".75"><stop offset="0" stop-color="#f1efe9"/><stop offset=".7" stop-color="#dedad2"/><stop offset="1" stop-color="#b9b4a9"/></radialGradient>
<radialGradient id="dl" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#55595c"/><stop offset=".55" stop-color="#393c3f"/><stop offset="1" stop-color="#222426"/></radialGradient><radialGradient id="dw" cx=".64" cy=".68" r=".8"><stop offset="0" stop-color="#46494c"/><stop offset=".7" stop-color="#303336"/><stop offset="1" stop-color="#1b1d1f"/></radialGradient><radialGradient id="md" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#120a06" stop-opacity=".38"/></radialGradient><radialGradient id="lq" cx=".66" cy=".7" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#100804" stop-opacity=".42"/></radialGradient><filter id="grade" filterUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="360" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".84"/><feComponentTransfer><feFuncR type="linear" slope="1.008" intercept="-.025"/><feFuncG type="linear" slope="1.008" intercept="-.025"/><feFuncB type="linear" slope="1.008" intercept="-.025"/></feComponentTransfer></filter></defs>`;

const M = (material, h) => `<g filter="url(#${material})">${h}</g>`;
const B = (r, h) => `<g filter="url(#b${r})">${h}</g>`;
const sh = (shape, x, y, blur, o) =>
  `<g transform="translate(${x} ${y})" opacity="${o}">${B(blur, shape)}</g>`;
const disc = (r, x = 100, y = 100) => C(x, y, r, "#000");
const glaze = () => `url(#${dark ? "dl" : "pl"})`;
const ring = (x, y, r, w, o) =>
  C(x, y, r, "none", `stroke="#000" stroke-width="${w}" opacity="${o}"`);

// Each vessel is 200 wide, and takes what goes on it
export const plate = (h) =>
  sh(disc(92), 5, 10, 8, 0.42) +
  sh(disc(91), 2, 3, 2, 0.35) +
  M("stone", C(100, 100, 92, glaze())) +
  C(
    100,
    100,
    91.4,
    "none",
    `stroke="${dark ? "#6a6f73" : "#fff"}" stroke-width=".8" opacity=".7"`,
  ) +
  C(100, 100, 71, `url(#${dark ? "dw" : "pw"})`) +
  C(
    100,
    100,
    71,
    "none",
    `stroke="${dark ? "#17191a" : "#aaa498"}" stroke-width=".8" opacity=".55"`,
  ) +
  B(3, ring(97, 96, 69, 4, dark ? 0.35 : 0.13)) +
  h;
export const oval = (h) =>
  `<g transform="translate(100 100) scale(1.06 .8) translate(-100 -100)">${plate("")}</g>` + h;
export const board = (h) =>
  sh(Q(6, 34, 188, 134, 7, "#000"), 5, 10, 7, 0.45) +
  M("smooth", M("grain", Q(6, 34, 188, 134, 7, dark ? "#4e3324" : "#6a4a35"))) +
  h;
export const slate = (h) =>
  sh(Q(8, 32, 184, 138, 3, "#000"), 5, 9, 7, 0.42) +
  M("iron", Q(8, 32, 184, 138, 3, dark ? "#3a3e41" : "#4b5053")) +
  h;
export const tray = (h) =>
  sh(Q(4, 28, 192, 146, 9, "#000"), 5, 10, 7, 0.42) +
  M("steel", Q(4, 28, 192, 146, 9, "#8b9093")) +
  Q(10, 34, 180, 134, 6, "#43484b") +
  M("steel", Q(12, 36, 176, 130, 5, "#5a6063")) +
  B(3, Q(13, 37, 174, 128, 5, "none", 'stroke="#000" stroke-width="5" opacity=".35"')) +
  h;
export const pan = (h) => {
  const handle =
    sh(Q(82, -11, 78, 22, 10, "#000"), 6, 8, 5, 0.4) +
    M("iron", Q(80, -11, 80, 22, 10, "#2c2f31")) +
    Q(138, -4.5, 15, 9, 4.5, "#0c0d0e");
  return `<g transform="translate(96 97) scale(.9) translate(-100 -100)">${
    G(100, 100, 38, 1, handle) +
    sh(disc(88), 5, 10, 8, 0.45) +
    M("iron", C(100, 100, 88, dark ? "#2e3133" : "#3b3f42")) +
    C(100, 100, 78, "#17191a") +
    M("iron", C(101, 101, 76.5, "#26292b")) +
    B(4, ring(97, 95, 75, 8, 0.5)) +
    h
  }</g>`;
};
/** A large bowl of something in one colour */
export const bowl = (c, h) =>
  sh(disc(84), 5, 10, 8, 0.42) +
  M("stone", C(100, 100, 84, glaze())) +
  C(100, 100, 76.5, dark ? "#1a1c1e" : "#aaa59a") +
  C(101, 101, 75, dark ? "#2f3235" : "#d6d2c9") +
  C(100, 101, 67.5, c) +
  C(100, 101, 67.5, "url(#lq)") +
  h;
/** A small bowl for one ingredient, 100 wide */
export const pinch = (h) =>
  sh(disc(41, 50, 50), 4, 7, 5, 0.4) +
  M("stone", C(50, 50, 41, glaze())) +
  C(50, 50, 36.5, dark ? "#17191a" : "#aca69b") +
  h +
  B(2, ring(48.5, 48, 34, 3, 0.22));

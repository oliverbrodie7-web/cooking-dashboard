// Every finished dish, drawn from above in a 200 by 200 box. DISHES at the end lists each picture
// by the same name that src/lib/pictures.ts uses.
import {
  blob,
  board,
  bowl,
  C,
  dk,
  drop,
  f,
  G,
  L,
  lt,
  many,
  oval,
  P,
  pan,
  pick,
  plate,
  R,
  SH,
  slate,
  tray,
} from "./kit.mjs";
import { citrus, D, leaf, paste, RAW, sprig } from "./ingredients.mjs";

const pt = (x, y, r) => {
  const a = R(6.283),
    d = Math.sqrt(R()) * r;
  return [x + Math.cos(a) * d, y + Math.sin(a) * d];
};
const put = (x, y, k, h, a = 0) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${k}) translate(-50 -50)">${h}</g>`;
const paper = slate;
const spoon = (x, y, a, c) =>
  G(
    x,
    y,
    a,
    1,
    `<rect x="1" y="6" width="8" height="74" rx="4" ${SH}/><rect x="-4" y="0" width="8" height="76" rx="4" fill="#c58f56"/><ellipse cx="0" cy="-10" rx="15" ry="20" fill="#d6a468"/><ellipse cx="0" cy="-10" rx="10.500" ry="15" fill="${c}"/>`,
  );
const flecks = (n, x, y, r, cs, z = 1.8) =>
  many(n, () => {
    const [p, q] = pt(x, y, r);
    return G(
      p,
      q,
      R(360),
      R(0.5, 1),
      `<rect x="${-z}" y="${-z / 2}" width="${z * 2.4}" height="${z}" rx=".7" fill="${cs[Math.floor(R(cs.length))]}"/>`,
    );
  });
const GR = ["#3f7d3a", "#5d9b3b", "#77b04c"];
const crumbs = (n, x, y, rx, ry) =>
  many(n, () => {
    const a = R(6.283),
      q = Math.sqrt(R());
    return `<rect x="${f(x + Math.cos(a) * rx * q)}" y="${f(y + Math.sin(a) * ry * q)}" width="${f(R(2.5, 5))}" height="${f(R(2, 3.4))}" rx="1" fill="${["#f0bd68", "#b3702a", "#e6a548", "#c07c2e"][Math.floor(R(4))]}" transform="rotate(${f(R(90))} ${f(x)} ${f(y)})"/>`;
  });
const nug = (x, y, r, c, a = R(360)) =>
  G(
    x,
    y,
    a,
    1,
    ((d) => `<path d="${d}" ${SH} transform="translate(2 3)"/>` + P(d, c))(
      `M${-r} ${-r * 0.2}Q${-r * 0.9} ${-r} ${-r * 0.1} ${-r * 0.9}T${r} ${-r * 0.1}Q${r * 0.95} ${r * 0.85} ${r * 0.1} ${r * 0.9}T${-r} ${-r * 0.2}Z`,
    ) +
      many(Math.round(r), () => {
        const [p, q] = pt(0, 0, r * 0.78);
        return C(p, q, R(0.8, 1.7), R() > 0.5 ? lt(c, 0.35) : dk(c, 0.28));
      }) +
      L(
        `M${-r * 0.55} ${-r * 0.35}Q${-r * 0.3} ${-r * 0.65} ${r * 0.15} ${-r * 0.6}`,
        lt(c, 0.5),
        2,
      ),
  );
const seared = (x, y, k, a, bone) => {
  const d =
    "M16 40C18 18 44 12 62 18C84 24 94 44 88 62C82 82 58 90 44 82C34 76 34 68 24 64C14 60 14 52 16 40Z";
  return put(
    x,
    y,
    k,
    drop(d) +
      P(d, "#dcae6e") +
      P(
        "M21 41C23 23 46 17 61 22.500C81 28 89 45 84 60.500C78 78 58 85 46 78C38 73 37 65 27 60C19 57 19 50 21 41Z",
        "#7a4024",
      ) +
      (bone ? L("M50 23C46 40 50 56 59 77", "#e9d3ae", 6) + L("M49 42L27 45", "#e9d3ae", 5) : "") +
      many(5, (i) =>
        L(
          `M${28 + i * 12} ${26 + (i % 2) * 3}L${40 + i * 10} ${70 - i * 2}`,
          "#4f2614",
          3.4,
          'opacity=".75"',
        ),
      ) +
      L("M29 36Q38 26 52 25", "#b9754a", 3.5) +
      many(14, () => C(R(32, 76), R(30, 70), R(0.7, 1.5), R() > 0.5 ? "#fff" : "#3a1b0f")),
    a,
  );
};
const sliced = (x, y, n, a, k = 1, core = "#cf5a50") =>
  G(
    x,
    y,
    a,
    k,
    many(n, (i) => {
      const px = (i - (n - 1) / 2) * 17,
        h = 62 - Math.abs(i - (n - 1) / 2) * 5;
      return G(
        px,
        0,
        10,
        1,
        `<rect x="-9" y="${-h / 2 + 4}" width="22" height="${h}" rx="9" ${SH}/><rect x="-11" y="${-h / 2}" width="21" height="${h}" rx="9" fill="#6b341d"/><rect x="-7.500" y="${-h / 2 + 4}" width="14.500" height="${h - 8}" rx="6" fill="#b9705a"/><rect x="-5.500" y="${-h / 2 + 9}" width="10.500" height="${h - 18}" rx="5" fill="${core}"/>` +
          L(`M-2 ${-h / 2 + 15}V${h / 2 - 18}`, lt(core, 0.32), 2),
      );
    }),
  );
const cheesy = (n, cs) =>
  many(n, () => {
    const [x, y] = pt(100, 100, 64),
      r = R(10, 19);
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * R(0.6, 0.9))}" fill="${cs[Math.floor(R(cs.length))]}" transform="rotate(${f(R(180))} ${f(x)} ${f(y)})"/>`;
  });
const pizza = (base, h) =>
  `<circle cx="105" cy="108" r="92" ${SH}/>` +
  P(
    ((d) => d)(blob(92, 0.018, 16)).replace(/-?[\d.]+/g, (v) => f(+v + 50)),
    "#d6964a",
  ) +
  C(100, 100, 84, "#e6b06a") +
  many(16, (i) => {
    const a = i * 0.393 + R(0.2);
    return C(
      100 + Math.cos(a) * 85,
      100 + Math.sin(a) * 85,
      R(2, 5),
      R() > 0.5 ? "#a8652a" : "#f0c68a",
    );
  }) +
  C(100, 100, 77, base) +
  cheesy(34, ["#f7d98e", "#f3cb72", "#fae5ae"]) +
  h +
  many(8, (i) => {
    const a = i * 0.7854 + 0.39;
    return L(
      `M100 100L${f(100 + Math.cos(a) * 90)} ${f(100 + Math.sin(a) * 90)}`,
      "#8a4a1c",
      1.3,
      'opacity=".28"',
    );
  });
const ring = (n, r0, r1, fn, off = 0) =>
  many(n, (i) => {
    const a = (i / n) * 6.283 + off + R(-0.12, 0.12),
      r = R(r0, r1);
    return fn(100 + Math.cos(a) * r, 100 + Math.sin(a) * r, i);
  });
const pep = (x, y, r = 11) =>
  `<circle cx="${f(x + 1.5)}" cy="${f(y + 2)}" r="${r}" ${SH}/>` +
  C(x, y, r, "#9c2a1e") +
  C(x, y, r - 1.8, "#c9402f") +
  many(5, () => {
    const [p, q] = pt(x, y, r * 0.65);
    return C(p, q, 1.2, "#ef9a86");
  });
const olive = (x, y) => C(x, y, 5.5, "#2e3320") + C(x, y, 2.4, "#8d5b3a"),
  mush = (x, y, a) =>
    put(
      x,
      y,
      0.26,
      `<path d="M30 52C30 22 70 22 70 52C64 57 58 55 56 55V72H44V55C42 55 36 57 30 52Z" fill="#c9a582"/><path d="M34 50C36 28 64 28 66 50C60 53 56 51 54 51V68H46V51C44 51 40 53 34 50Z" fill="#f4e8d8"/>`,
      a,
    );
const caps = (x, y, c, a) =>
    G(x, y, a, 1, L("M-10 3Q0-9 10 3", dk(c, 0.2), 5.5) + L("M-10 2Q0-10 10 2", c, 4)),
  on = (x, y) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="8.500" fill="none" stroke="#e9d3ea" stroke-width="2.600"/><circle cx="${f(x)}" cy="${f(y)}" r="4.500" fill="none" stroke="#c9a0cc" stroke-width="1.800"/>`;
const bac = (x, y, a) =>
  G(
    x,
    y,
    a,
    1,
    `<path d="M-11-4q5-4 11 0t11 0v8q-6 4-11 0t-11 0Z" fill="#a8382c"/>` +
      L("M-10-1q5-4 10 0t10 0", "#f2c4b2", 2),
  );
const dipbowl = (x, y, k, c) => put(x, y, k, paste(c));
const lemW = (x, y, a = 0, k = 0.34) => put(x, y, k, citrus("#f7cf1d", 1), a);
const herbs = (x, y, k, a) => put(x, y, k, sprig("#5f8a46"), a);
const X = {
  ribs: () =>
    board(
      put(92, 104, 1.48, D.ribs("#7c2416"), -5) +
        L("M44 84Q90 70 140 78", "#c9573a", 5, 'opacity=".8"') +
        L("M48 126Q90 116 136 124", "#c9573a", 4, 'opacity=".6"') +
        dipbowl(168, 146, 0.42, "#5a1f14"),
    ),
  brisket: () =>
    board(
      G(
        64,
        98,
        -4,
        1,
        `<rect x="-44" y="-38" width="72" height="88" rx="18" ${SH}/><rect x="-48" y="-44" width="72" height="88" rx="18" fill="#2f1710"/>` +
          many(34, () => C(R(-42, 18), R(-38, 38), R(0.9, 2), R() > 0.5 ? "#5b2f1e" : "#8a5233")),
      ) +
        many(5, (i) =>
          G(
            102 + i * 17,
            99 + i * 2,
            6,
            1,
            `<rect x="-9" y="-36" width="22" height="80" rx="8" ${SH}/><rect x="-12" y="-41" width="21" height="82" rx="8" fill="#2f1710"/><rect x="-9" y="-37" width="16" height="74" rx="6" fill="#d98a80"/><rect x="-6.500" y="-32" width="11" height="62" rx="5" fill="#9c6148"/><rect x="-9" y="-37" width="16" height="9" rx="4" fill="#f0d9b8"/>` +
              L("M-3-18V22", "#b67c62", 1.8),
          ),
        ),
    ),
  shortribs: () =>
    paper(
      [
        [56, 80, -12],
        [108, 92, 4],
        [152, 112, 14],
      ]
        .map(([x, y, a]) =>
          G(
            x,
            y,
            a,
            1,
            `<rect x="-21" y="-40" width="46" height="88" rx="11" ${SH}/><rect x="-17" y="28" width="30" height="17" rx="7" fill="#e6d8bd"/><rect x="-12" y="38" width="20" height="5" rx="2.5" fill="#c4b08c"/><rect x="-25" y="-46" width="46" height="84" rx="12" fill="#33180f"/>` +
              L("M-15-34Q-6-40 8-38", "#7c4730", 5) +
              many(26, () =>
                C(R(-20, 16), R(-38, 32), R(0.9, 2.2), R() > 0.4 ? "#6b3a25" : "#a36743"),
              ),
          ),
        )
        .join("") + put(36, 142, 0.36, RAW["dried-herbs"]()),
    ),
  lambribs: () =>
    plate(
      [
        [64, 112, 82, 0],
        [74, 134, 88, 1],
        [98, 146, 94, 2],
        [120, 92, -16, 3],
        [88, 74, -28, 4],
        [142, 112, -8, 5],
        [104, 98, -22, 6],
        [126, 126, -14, 7],
      ]
        .map(([x, y, a, n]) =>
          G(
            x,
            y,
            a,
            1,
            ((D) =>
              `<path d="${D}" ${SH} transform="translate(3 4)"/>` +
              `<ellipse cx="-1" cy="-28.500" rx="6" ry="4" fill="#d9c8a6"/><ellipse cx="-1" cy="-29" rx="3" ry="1.800" fill="#a88a63"/>` +
              P(D, ["#6a2c16", "#5c2512", "#743218"][n % 3]) +
              P(
                "M-7-22C-10-8-9 12-6 25C-2 29 4 28 6 23C9 8 7-10 3-23Q-3-26-7-22Z",
                ["#8a4020", "#7b371b", "#95481f"][n % 3],
              ) +
              P("M7-22C11-8 11 10 8 24L11 22C14 8 13-10 10-22Z", "#c79a63") +
              many(13, () =>
                C(R(-8, 8), R(-22, 25), R(0.7, 1.9), R() > 0.45 ? "#3a150a" : "#b5683a"),
              ) +
              many(3, (i) =>
                L(`M-9 ${-13 + i * 14}L10 ${-16 + i * 14}`, "#35130a", 2.2, 'opacity=".55"'),
              ) +
              L("M-4-18C-7-6-6 8-4 20", "#d08a55", 1.5, 'opacity=".6"'))(
              "M-10-25C-14-9-13 13-9 29C-3 34 7 33 11 28C15 10 14-11 10-26Q0-31-10-25Z",
            ),
          ),
        )
        .join("") +
        flecks(56, 102, 104, 58, GR) +
        lemW(154, 74, 0, 0.28),
    ),
  steakpan: () =>
    pan(
      seared(98, 100, 1.32, -8) +
        put(84, 92, 0.36, D.butter("#f6d364"), -10) +
        herbs(140, 62, 0.46, 40) +
        put(52, 136, 0.24, D.garlic()) +
        put(74, 152, 0.2, D.garlic()),
    ),
  lambsteak: () =>
    plate(seared(88, 92, 1.25, 150) + herbs(146, 122, 0.6, 24) + put(112, 156, 0.2, D.garlic())),
  philly: () =>
    board(
      G(
        98,
        100,
        -10,
        1,
        `<rect x="-82" y="-26" width="172" height="66" rx="32" ${SH}/><rect x="-86" y="-34" width="172" height="66" rx="32" fill="#d08f44"/><rect x="-80" y="-30" width="160" height="18" rx="9" fill="#e9b873"/><rect x="-76" y="-14" width="152" height="30" rx="14" fill="#6e3a22"/>` +
          many(34, () =>
            L(
              `M${f(R(-70, 64))} ${f(R(-10, 12))}q5 ${f(R(-4, 4))} 11 ${f(R(-3, 3))}`,
              ["#8a4c2e", "#5b2d1a", "#a5623c"][Math.floor(R(3))],
              5,
            ),
          ) +
          many(9, (i) =>
            L(`M${-66 + i * 16} ${f(R(-10, -4))}q6 ${f(R(8, 18))} 12 ${f(R(6, 14))}`, "#f6bd3b", 7),
          ) +
          many(8, () => L(`M${f(R(-66, 60))} ${f(R(-8, 8))}q5-5 10 0`, "#f3dfbf", 2.6)) +
          `<rect x="-80" y="15" width="160" height="13" rx="6.500" fill="#dfa45c"/>`,
      ),
    ),
  carbonara: () =>
    plate(
      put(100, 100, 1.38, D.pasta("#ecca74")) +
        ring(13, 14, 46, (x, y) => bac(x, y, R(360))) +
        C(101, 102, 14, "#e88c0b") +
        C(99, 99, 12.5, "#fbb52a") +
        C(95, 95, 3.4, "#ffe3a1") +
        many(26, () => {
          const [x, y] = pt(100, 100, 48);
          return C(x, y, R(0.8, 1.5), "#2f2a28");
        }) +
        flecks(20, 100, 100, 46, ["#fff6dc", "#f8eac2"], 2.4),
    ),
  ravioli: () =>
    plate(
      P(
        blob(54, 0.07).replace(/-?[\d.]+/g, (v) => f(+v + 50)),
        "#cc4a2c",
      ) +
        [
          [78, 78, -10],
          [114, 72, 14],
          [136, 102, -8],
          [100, 104, 6],
          [68, 114, 18],
          [108, 136, -12],
        ]
          .map(([x, y, a]) =>
            G(
              x,
              y,
              a,
              1,
              `<rect x="-14" y="-12" width="32" height="32" rx="4" ${SH}/><rect x="-16" y="-16" width="32" height="32" rx="4" fill="#efcf86" stroke="#d6ab55" stroke-width="2" stroke-dasharray="2.500 2.500"/><rect x="-9" y="-9" width="18" height="18" rx="6" fill="#f8e3b0"/>`,
            ),
          )
          .join("") +
        [
          [94, 54],
          [146, 76],
          [56, 90],
          [86, 132],
          [134, 128],
        ]
          .map(([x, y]) => pep(x, y, 9))
          .join("") +
        mush(122, 92, 20) +
        mush(82, 98, -30) +
        flecks(22, 100, 100, 50, GR, 2.6),
    ),
  schnitzel: () =>
    plate(
      (() => {
        const d =
          "M40 92C38 62 74 48 104 52C138 50 164 74 158 102C156 132 122 146 96 140C64 142 42 122 40 92Z";
        return (
          drop(d) +
          P(d, "#d48f3a") +
          crumbs(150, 99, 96, 54, 42) +
          L("M58 78Q74 62 98 62", "#f7d08a", 4, 'opacity=".8"')
        );
      })() +
        lemW(140, 140, 0, 0.4) +
        G(66, 146, 40, 1.5, leaf("#4f8f3c")) +
        G(78, 152, 80, 1.4, leaf("#6aa84f")),
    ),
  sschicken: () =>
    bowl(
      "#d4461f",
      many(6, (i) =>
        L(`M${52 + i * 18} ${f(R(56, 140))}q10-8 18 2`, "#f07a45", 4, 'opacity=".6"'),
      ) +
        [
          [68, 76],
          [104, 64],
          [136, 86],
          [84, 108],
          [122, 118],
          [64, 132],
          [100, 146],
          [144, 130],
        ]
          .map(([x, y]) => nug(x, y, 15, "#cf8a38"))
          .join("") +
        [
          [86, 82, "#d63a2b"],
          [120, 92, "#4f9a3c"],
          [62, 104, "#4f9a3c"],
          [104, 128, "#d63a2b"],
          [136, 108, "#d63a2b"],
          [88, 142, "#4f9a3c"],
        ]
          .map(([x, y, c]) =>
            G(
              x,
              y,
              R(360),
              1,
              `<rect x="-9" y="-7" width="18" height="14" rx="4" fill="${c}"/>` +
                L("M-5-3H4", lt(c, 0.45), 2),
            ),
          )
          .join("") +
        flecks(20, 100, 102, 54, ["#a5cf6a", "#7fb34a", "#e8f2cf"], 2.8),
    ),
  skirt: () =>
    board(
      sliced(92, 98, 7, -8, 1.06) +
        many(54, () => {
          const x = R(44, 142),
            y = 98 + Math.sin(x / 16) * 12 + R(-7, 7);
          return G(x, y, R(360), R(0.4, 0.8), leaf(GR[Math.floor(R(3))]));
        }) +
        put(164, 142, 0.46, RAW.chimichurri()),
    ),
  porterhouse: () =>
    board(seared(92, 100, 1.4, 6, 1) + herbs(160, 90, 0.66, 10) + put(160, 148, 0.3, D.garlic())),
  asado: () =>
    tray(
      [66, 101, 136]
        .map((y, j) =>
          G(
            100,
            y,
            R(-2.5, 2.5),
            1,
            `<rect x="-76" y="-11" width="158" height="30" rx="13" ${SH}/><rect x="-79" y="-15" width="158" height="30" rx="13" fill="#64301c"/>` +
              L(`M-68-9Q0-14 66-9`, "#a8603d", 3.5) +
              many(
                5,
                (i) =>
                  `<ellipse cx="${-60 + i * 30 + j * 4}" cy="1" rx="8" ry="6.500" fill="#f2e3c8"/><ellipse cx="${-60 + i * 30 + j * 4}" cy="1" rx="4" ry="3" fill="#b98b6c"/>`,
              ) +
              many(14, () => C(R(-72, 72), R(-11, 11), 1.3, "#33160b")),
          ),
        )
        .join("") + flecks(30, 100, 100, 70, GR, 2),
    ),
  rissoles: () =>
    plate(
      [
        [74, 72],
        [122, 66],
        [146, 106],
        [100, 110],
        [62, 122],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x + 3}" cy="${y + 4}" r="23" ${SH}/>` +
            C(x, y, 23, "#7d4526") +
            C(x - 1, y - 1, 19, "#94562f") +
            L(`M${x - 12} ${y - 6}Q${x - 5} ${y - 15} ${x + 7} ${y - 13}`, "#c88a58", 3.5) +
            many(10, () => {
              const [p, q] = pt(x, y, 17);
              return C(p, q, R(1, 2.2), ["#5b2d17", "#ee8f3a", "#e9d9b0"][Math.floor(R(3))]);
            }),
        )
        .join("") + dipbowl(122, 146, 0.38, "#5a1f14"),
    ),
  cutlets: () =>
    board(
      [
        [62, 66, 0],
        [70, 100, 6],
        [82, 136, 12],
      ]
        .map(([x, y, a]) =>
          G(
            x,
            y,
            a,
            1,
            L("M20-4L82-18", "#f5e9d6", 8) +
              `<ellipse cx="3" cy="4" rx="30" ry="21" ${SH}/><ellipse rx="30" ry="21" fill="#d48f3a"/>` +
              crumbs(56, 0, 0, 26, 18) +
              L("M-18-8Q-8-16 8-15", "#f7d08a", 3),
          ),
        )
        .join("") + lemW(160, 148, 0, 0.3),
    ),
  ham: () =>
    oval(
      put(96, 96, 1.3, D.ham("#c97b6e")) +
        put(36, 114, 0.34, citrus("#f59a23", 1)) +
        put(160, 82, 0.34, citrus("#f59a23", 1)) +
        herbs(150, 128, 0.42, 70),
    ),
  carbroc: () =>
    oval(
      [
        [40, 92, 80],
        [62, 76, 100],
        [56, 112, 74],
        [82, 98, 96],
        [78, 126, 84],
      ]
        .map(([x, y, a]) =>
          G(
            x,
            y,
            a - 90,
            1,
            `<rect x="-20" y="-4" width="44" height="15" rx="7.500" ${SH}/><rect x="-22" y="-8" width="44" height="15" rx="7.500" fill="#ee7d22"/>` +
              L("M-14-3H8", "#ffb469", 3),
          ),
        )
        .join("") +
        put(134, 92, 0.9, D.brocc(), 72) +
        put(138, 112, 0.8, D.brocc(), 100) +
        flecks(14, 76, 100, 40, ["#fff", "#f9e3a0"], 1.8),
    ),
  potatoes: () =>
    tray(
      [
        [42, 66],
        [74, 62],
        [108, 68],
        [142, 62],
        [166, 82],
        [52, 94],
        [88, 98],
        [124, 96],
        [154, 112],
        [40, 124],
        [72, 130],
        [106, 128],
        [138, 142],
        [168, 142],
      ]
        .map(([x, y]) => nug(x, y, 16, ["#e0a640", "#d2942f", "#e9b556"][Math.floor(R(3))]))
        .join("") +
        herbs(60, 112, 0.4, 60) +
        herbs(130, 80, 0.4, -40) +
        put(92, 146, 0.24, D.garlic()) +
        flecks(26, 100, 100, 68, ["#fff"], 1.5),
    ),
  carrots: () =>
    tray(
      many(7, (i) =>
        G(
          36 + i * 21.5,
          100,
          R(-9, 9),
          1,
          `<path d="M-9-48Q0-54 9-48Q8 14 0 54Q-8 14-9-48Z" ${SH} transform="translate(3 3)"/>` +
            P("M-9-48Q0-54 9-48Q8 14 0 54Q-8 14-9-48Z", "#e2701a") +
            L("M-4-40Q-5 0-2 30", "#ffae5e", 3) +
            L("M5-32L4-10M4 6L2 26", "#9c4410", 2.5) +
            L("M0-50L-2-58M0-50L3-57", "#6d8a45", 3),
        ),
      ) + flecks(40, 100, 102, 68, GR, 2.2),
    ),
  garlicbread: () =>
    board(
      G(
        98,
        100,
        -12,
        1,
        `<rect x="-80" y="-24" width="166" height="62" rx="31" ${SH}/><rect x="-84" y="-31" width="166" height="62" rx="31" fill="#cf8d3f"/><rect x="-78" y="-25" width="154" height="46" rx="23" fill="#e9bb6c"/><rect x="-70" y="-17" width="138" height="32" rx="16" fill="#f8dd94"/>` +
          many(
            6,
            (i) =>
              L(`M${-56 + i * 22}-30L${-50 + i * 22} 30`, "#a8662a", 3.5) +
              L(`M${-52 + i * 22}-25L${-46 + i * 22} 24`, "#fbe9bd", 2),
          ) +
          flecks(60, 0, 0, 26, GR, 2.4) +
          flecks(50, -40, 0, 24, GR, 2.4) +
          flecks(50, 40, 0, 24, GR, 2.4),
      ),
    ),
  poppers: () =>
    plate(
      ring(7, 48, 50, (x, y, i) => {
        const a = (i / 7) * 360;
        return G(
          x,
          y,
          a + 90,
          1,
          L("M0-26L1-33", "#4f7a2e", 4) +
            `<ellipse cx="2" cy="4" rx="12" ry="25" ${SH}/><ellipse rx="12" ry="25" fill="#d48f3a"/><path d="M-9-17Q0-32 9-17Q0-12-9-17Z" fill="#5f9638"/>` +
            crumbs(26, 0, 3, 8, 18),
        );
      }) +
        dipbowl(100, 100, 0.46, "#f8f1e0") +
        flecks(10, 100, 100, 12, GR, 1.8),
    ),
  sauce: (c) =>
    bowl(
      c,
      L("M100 102q12-10 18 4t-18 22-34-16 16-44 50 2 4 46-28 48", lt(c, 0.3), 8) +
        L("M58 74Q74 50 102 46", "#fff", 5, 'opacity=".5"') +
        spoon(146, 118, -48, lt(c, 0.1)),
    ),
  sweetsour: () =>
    X.sauce("#dd4f22") +
    [
      [70, 80],
      [118, 78],
      [84, 132],
      [126, 128],
    ]
      .map(([x, y]) =>
        G(
          x,
          y,
          R(360),
          1,
          `<path d="M-9 6L0-9L9 6Z" fill="#f7cf4a"/>` + L("M-3 3L1-4", "#fff3c0", 2),
        ),
      )
      .join(""),
  glaze: () =>
    bowl(
      "#9c3313",
      C(101, 102, 66, "#9c3313") +
        P("M40 92A62 62 0 0 1 160 88Q120 66 92 84T40 92Z", "#c65a26") +
        L("M56 78Q72 52 104 48", "#ffd9a8", 6, 'opacity=".8"') +
        L("M126 52q8 2 13 8", "#ffd9a8", 5, 'opacity=".8"') +
        G(
          136,
          138,
          -42,
          1,
          `<rect x="2" y="10" width="12" height="76" rx="6" ${SH}/><rect x="-5" y="4" width="12" height="76" rx="6" fill="#c58f56"/><rect x="-12" y="-14" width="26" height="20" rx="3" fill="#aab4ba"/><path d="M-12-14H14L18-42Q1-50-16-42Z" fill="#f1e3c9"/>` +
            many(5, (i) => L(`M${-9 + i * 5}-16L${-12 + i * 6.5}-42`, "#d8c29c", 1.6)),
        ),
    ),
  chimi: () =>
    bowl(
      "#6f8a2c",
      many(90, () => {
        const [x, y] = pt(101, 102, 62);
        return G(x, y, R(360), R(0.5, 0.95), leaf(GR[Math.floor(R(3))]));
      }) +
        flecks(40, 101, 102, 60, ["#c8321f", "#e8d9b0", "#e4583a"], 2.6) +
        L("M56 76Q72 52 100 47", "#dfe79a", 4, 'opacity=".7"') +
        spoon(148, 120, -48, "#5d7a28"),
    ),
  rocky: () =>
    paper(
      [
        [56, 72, -10],
        [110, 66, 8],
        [154, 96, -6],
        [74, 124, 6],
        [126, 134, -12],
      ].map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          `<rect x="-20" y="-18" width="48" height="46" rx="7" ${SH}/><rect x="-24" y="-24" width="48" height="46" rx="7" fill="#351a11"/><rect x="-24" y="-24" width="48" height="39" rx="7" fill="#54301f"/>` +
            [
              [-12, -12, "#f7b8c6", 7],
              [9, -10, "#fff", 7],
              [-4, 6, "#f7b8c6", 6.5],
              [14, 7, "#e5cc98", 5.5],
              [-15, 5, "#e5cc98", 5],
              [2, -18, "#c41f4b", 3.5],
              [6, 0, "#c41f4b", 3],
            ]
              .map(([p, q, c, r]) => C(p, q + 1.5, r, dk(c, 0.16)) + C(p, q, r, c))
              .join("") +
            flecks(7, 0, -3, 18, ["#f7f1e6"], 2.2),
        ),
      ) + "",
    ),
  martini: () =>
    `<circle cx="100" cy="102" r="92" fill="#3d2a20"/><circle cx="100" cy="102" r="86" fill="none" stroke="#6b4c3a" stroke-width="2"/>` +
    `<circle cx="106" cy="110" r="72" ${SH}/>` +
    C(100, 100, 72, "#e9f2f5", 'opacity=".95"') +
    C(100, 100, 67, "#2c150c") +
    C(100, 100, 64, "#c8976a") +
    C(97, 97, 54, "#dcb186") +
    L("M52 84Q62 54 94 46", "#fff", 5, 'opacity=".75"') +
    [
      [92, 94, -30],
      [110, 92, 40],
      [101, 112, 0],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          `<ellipse cx="1.500" cy="2.500" rx="7.500" ry="11" ${SH}/><ellipse rx="7.500" ry="11" fill="#4a2413"/>` +
            L("M0-8Q3 0 0 8", "#24100a", 1.8),
        ),
      )
      .join(""),
  doughbowl: () =>
    bowl(
      "#cfc4ab",
      P(
        blob(60, 0.03).replace(/-?[\d.]+/g, (v) => f(+v + 51)),
        "#f2e2c2",
      ) +
        P("M160 112A62 62 0 0 1 62 148Q128 156 160 112Z", "#dfc99f") +
        [
          [82, 78, 7],
          [116, 92, 9],
          [92, 122, 6],
          [130, 124, 5],
          [70, 104, 5],
        ]
          .map(
            ([x, y, r]) =>
              C(x, y, r, "#f9eed6") +
              L(
                `M${x - r * 0.5} ${y + r * 0.7}Q${x} ${y + r * 1.1} ${x + r * 0.6} ${y + r * 0.6}`,
                "#d9c295",
                1.6,
              ),
          )
          .join("") +
        L("M58 76Q72 54 98 50", "#fffaf0", 5),
    ),
  doughballs: () =>
    tray(
      many(70, () => C(R(20, 180), R(46, 158), R(0.7, 1.8), "#fff")) +
        [
          [60, 78],
          [130, 72],
          [72, 132],
          [142, 128],
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x + 3}" cy="${y + 4}" r="27" ${SH}/>` +
              C(x, y, 27, "#dfc99f") +
              C(x - 1.5, y - 2, 24.5, "#f2e2c2") +
              L(`M${x - 15} ${y - 7}Q${x - 9} ${y - 18} ${x + 4} ${y - 18}`, "#fffaf0", 4),
          )
          .join(""),
    ),
  psauce: () => X.sauce("#c8321f") + flecks(34, 98, 100, 54, ["#4f7d33", "#7c8a4a"], 3),
  guide: () =>
    pizza(
      "#cf3f2a",
      [
        [120, 54],
        [148, 74],
        [126, 84],
        [158, 96],
      ]
        .map(([x, y]) => pep(x, y, 10))
        .join("") +
        [
          [118, 118, 0],
          [146, 116, 80],
          [132, 142, 160],
          [112, 150, 30],
        ]
          .map(([x, y, a]) =>
            G(x, y, a, 1, L("M-7 5C-10-5 3-11 8-3", "#f2a48b", 7) + L("M7-4l4 1", "#e07a5f", 4)),
          )
          .join("") +
        [
          [54, 116],
          [82, 122],
          [62, 142],
          [86, 154],
        ]
          .map(([x, y], i) =>
            i % 2 ? mush(x, y, i * 40) : olive(x, y) + caps(x + 12, y - 6, "#4f9a3c", 20),
          )
          .join("") +
        [
          [50, 72],
          [80, 54],
          [76, 84],
          [54, 94],
        ]
          .map(([x, y], i) =>
            i % 2 ? bac(x, y, i * 50) : C(x, y, 11, "#3f7d3a") + C(x, y, 9, "#e3ecb4"),
          )
          .join("") +
        L("M100 26V174M26 100H174", "#8a4a1c", 2.5, 'opacity=".45"'),
    ),
  meat: () =>
    pizza(
      "#a8331c",
      ring(7, 48, 60, (x, y) => pep(x, y, 11)) +
        ring(
          6,
          20,
          34,
          (x, y) =>
            `<circle cx="${f(x + 1.5)}" cy="${f(y + 2)}" r="9" ${SH}/>` +
            C(x, y, 9, "#7a4226") +
            C(x - 2.5, y - 3, 3, "#ab6b45"),
          0.4,
        ) +
        ring(9, 36, 66, (x, y) => bac(x, y, R(360)), 0.9) +
        L(
          "M34 78Q60 60 84 78T134 78T168 84M32 116Q58 98 84 116T134 116T168 118",
          "#5a1f14",
          3.2,
          'opacity=".85"',
        ),
    ),
  supreme: () =>
    pizza(
      "#cf3f2a",
      ring(6, 50, 60, (x, y) => pep(x, y, 10)) +
        ring(5, 16, 30, (x, y) => pep(x, y, 9), 0.5) +
        ring(8, 34, 66, (x, y, i) => caps(x, y, i % 2 ? "#4f9a3c" : "#d63a2b", R(360)), 0.3) +
        ring(7, 26, 64, (x, y) => mush(x, y, R(360)), 0.8) +
        ring(9, 20, 66, (x, y) => olive(x, y), 1.2) +
        ring(5, 36, 60, (x, y) => on(x, y), 1.7),
    ),
};
// Common dishes that are not in the recipe book yet, so a new recipe has something close
const greenery = (n, x, y, r, k = 1.5, cs = GR) =>
  many(n, () => {
    const [p, q] = pt(x, y, r);
    return G(
      p,
      q,
      R(360),
      R(k * 0.7, k),
      `<path d="M0-9C6-4 5 5 0 9C-5 5-6-4 0-9Z" ${SH} transform="translate(.8 1.2)"/>` +
        leaf(pick(cs)),
    );
  });
const noodle = (n, x, y, r, cs) =>
  many(n, () => {
    const [p, q] = pt(x, y, r * 0.3),
      a = R(r * 0.35, r);
    return `<ellipse cx="${f(p)}" cy="${f(q)}" rx="${f(a)}" ry="${f(a * R(0.5, 0.95))}" fill="none" stroke="${pick(cs)}" stroke-width="3.2" transform="rotate(${f(R(360))} ${f(p)} ${f(q)})"/>`;
  });
Object.assign(X, {
  curry: () =>
    bowl(
      "#c0682a",
      `<path d="M52 72Q70 54 98 50" fill="none" stroke="#f0b070" stroke-width="3" stroke-linecap="round" opacity=".45"/>` +
        [
          [78, 84],
          [112, 74],
          [136, 98],
          [92, 116],
          [124, 128],
          [66, 112],
        ]
          .map(([x, y]) => nug(x, y, 14, "#b5682e"))
          .join("") +
        L("M62 96q20-16 40-2t40-4M70 132q18-10 34 0t30-4", "#f4dcb4", 3, 'opacity=".75"') +
        greenery(9, 102, 100, 42, 1.1),
    ),
  soup: () =>
    bowl(
      "#d08a34",
      L("M100 102q12-10 18 4t-18 22-34-16 16-44 50 2 4 46-28 48", "#fbeccb", 6, 'opacity=".7"') +
        greenery(6, 104, 98, 26, 1.1) +
        flecks(26, 101, 101, 56, ["#2f2a28", "#7a4a1c"], 1.5),
    ),
  salad: () =>
    bowl(
      "#55702f",
      greenery(54, 100, 101, 56, 2.4, ["#5d8a35", "#7aa544", "#4b7430", "#93b957"]) +
        [
          [74, 82],
          [124, 76],
          [136, 118],
          [92, 132],
          [66, 116],
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x + 1.5}" cy="${y + 2.5}" r="11" ${SH}/>` +
              C(x, y, 11, "#c8362b") +
              C(x, y, 8, "#dd5a4a") +
              C(x, y, 3, "#f1a08f"),
          )
          .join("") +
        [
          [98, 84],
          [112, 108],
          [82, 106],
          [110, 138],
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x + 1.5}" cy="${y + 2}" r="10" ${SH}/>` +
              C(x, y, 10, "#3c6b2f") +
              C(x, y, 8.5, "#d6e8b0") +
              C(x, y, 4.5, "#c3dc97"),
          )
          .join("") +
        [
          [94, 66],
          [126, 96],
          [70, 98],
        ]
          .map(([x, y]) =>
            G(
              x,
              y,
              R(90),
              1,
              `<rect x="-6" y="-5" width="14" height="13" rx="2" ${SH}/><rect x="-7" y="-7" width="14" height="13" rx="2" fill="#f7f3ea"/>`,
            ),
          )
          .join(""),
    ),
  burger: () =>
    board(
      G(
        92,
        101,
        0,
        1,
        greenery(18, 0, 0, 52, 2.6, ["#6f9c3e", "#83ad4b"]) +
          `<circle cx="4" cy="6" r="51" ${SH}/>` +
          C(0, 0, 51, "#4f2a18") +
          G(0, 0, 12, 1, `<rect x="-46" y="-46" width="92" height="92" rx="5" fill="#eab43c"/>`) +
          `<circle cx="3" cy="4" r="46" ${SH}/>` +
          C(0, 0, 46, "#b9742f") +
          C(-2, -2, 41, "#cf8b41") +
          C(-7, -8, 28, "#dd9f57") +
          many(44, () => {
            const [x, y] = pt(-3, -4, 35);
            return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.3" ry="1.4" fill="#f7ecd0" transform="rotate(${f(R(180))} ${f(x)} ${f(y)})"/>`;
          }),
      ) +
        [
          [160, 74],
          [168, 96],
          [158, 118],
          [170, 138],
        ]
          .map(([x, y], i) =>
            G(
              x,
              y,
              -20 + i * 17,
              1,
              `<rect x="-17" y="-3" width="38" height="11" rx="3" ${SH}/><rect x="-19" y="-6" width="38" height="11" rx="3" fill="#e0ab4a"/><rect x="-19" y="-6" width="38" height="4" rx="2" fill="#f0c76e"/>`,
            ),
          )
          .join(""),
    ),
  tacos: () =>
    slate(
      [
        [56, 98, -10],
        [100, 100, 2],
        [146, 102, 12],
      ]
        .map(([x, y, a]) =>
          G(
            x,
            y,
            a,
            1,
            `<ellipse cx="4" cy="6" rx="25" ry="52" ${SH}/><ellipse rx="25" ry="52" fill="#d9b577"/><ellipse cx="-1" rx="22" ry="49" fill="#ecd09a"/>` +
              many(7, () => {
                const [p, q] = pt(0, 0, 18);
                return C(p, q * 2.2, R(1.5, 3), "#c09050", 'opacity=".6"');
              }) +
              `<ellipse rx="13" ry="42" fill="#5b3220"/>` +
              many(26, () =>
                L(
                  `M${f(R(-9, 7))} ${f(R(-36, 34))}q4 ${f(R(-4, 4))} 8 0`,
                  pick(["#8a4c2e", "#6e3a22", "#a5623c"]),
                  4,
                ),
              ) +
              many(12, () => G(R(-9, 9), R(-36, 36), R(360), 0.9, leaf(pick(GR)))) +
              many(6, () => {
                const p = R(-8, 8),
                  q = R(-34, 34);
                return G(
                  p,
                  q,
                  R(90),
                  1,
                  `<rect x="-3.5" y="-3.5" width="7" height="7" rx="1.5" fill="#c8362b"/>`,
                );
              }) +
              L("M-6-30q10 8 2 20t6 20-4 18", "#fbf6ea", 3.2, 'opacity=".95"'),
          ),
        )
        .join("") + lemW(182, 150, 0, 0.3),
    ),
  fish: () =>
    oval(
      G(
        98,
        98,
        -8,
        1,
        ((d) => drop(d) + P(d, "#d9843f"))(
          "M-64 4C-60-22-20-32 20-28C52-26 68-10 62 6C54 26 14 32-20 28C-50 26-66 20-64 4Z",
        ) +
          P(
            "M-60 2C-54-18-18-28 18-25C48-23 62-9 57 5C50 20 12 26-20 23C-46 22-61 15-60 2Z",
            "#e99b5b",
          ) +
          many(9, (i) =>
            L(
              `M${-44 + i * 11} ${-14 - Math.sin(i / 2.6) * 7}Q${-34 + i * 11} 2 ${-46 + i * 11} 20`,
              "#f6c79b",
              2,
            ),
          ) +
          flecks(30, 0, 0, 44, ["#2f2a28", "#5a7d32"], 1.6),
      ) +
        lemW(150, 132, 0, 0.36) +
        herbs(48, 126, 0.46, 74),
    ),
  "roast-chicken": () =>
    tray(
      [
        [36, 60],
        [166, 62],
        [34, 140],
        [168, 138],
        [36, 100],
        [166, 100],
      ]
        .map(([x, y]) => nug(x, y, 13, "#d9a243"))
        .join("") +
        herbs(44, 120, 0.34, -20) +
        G(
          100,
          98,
          0,
          1,
          [-1, 1]
            .map((s) =>
              G(
                s * 40,
                -20,
                s * 24,
                1,
                ((d) => drop(d) + P(d, "#a65f28"))(
                  "M-8-20C6-24 14-6 10 12C6 24-8 24-12 10C-15-2-16-14-8-20Z",
                ),
              ),
            )
            .join("") +
            ((d) => drop(d) + P(d, "#b56a2c"))(
              "M0-48C26-48 40-34 42-12C44 8 46 26 34 40C22 52-22 52-34 40C-46 26-44 8-42-12C-40-34-26-48 0-48Z",
            ) +
            P(
              "M0-42C22-42 34-30 36-11C37 6 30 20 0 24C-30 20-37 6-36-11C-34-30-22-42 0-42Z",
              "#cd8540",
            ) +
            P("M-3-38C-20-36-29-26-30-10C-30 4-22 12-3 17Z", "#d9954e") +
            L("M0-40V22", "#9a5522", 1.8, 'opacity=".55"') +
            [-1, 1]
              .map((s) =>
                G(
                  s * 22,
                  30,
                  s * 22,
                  1,
                  L("M0 22V36", "#efe2cb", 6.5) +
                    C(-3, 37, 3.6, "#efe2cb") +
                    C(3, 37, 3.6, "#efe2cb") +
                    ((d) => drop(d) + P(d, "#b2662a"))(
                      "M0-28C14-26 19-10 15 6C12 18 6 24 0 27C-6 24-12 18-15 6C-19-10-14-26 0-28Z",
                    ) +
                    P(
                      "M-2-23C9-22 13-9 10 4C8 13 3 18-1 20C-8 14-12 6-12-5C-12-15-9-22-2-23Z",
                      "#c67d3a",
                    ),
                ),
              )
              .join("") +
            flecks(40, 0, -8, 34, GR, 1.8) +
            many(34, () => {
              const [x, y] = pt(0, -4, 36);
              return C(x, y, R(0.6, 1.6), "#8a4a1c", 'opacity=".7"');
            }),
        ) +
        lemW(152, 156, 0, 0.27),
    ),
  "stir-fry": () =>
    bowl(
      "#8a5526",
      noodle(34, 100, 101, 58, ["#e0b668", "#ecca85", "#d19f4e"]) +
        [
          [74, 78],
          [118, 72],
          [136, 104],
          [96, 124],
          [66, 116],
          [120, 136],
        ]
          .map(([x, y], i) =>
            i % 2
              ? caps(x, y, "#d63a2b", R(360)) + caps(x + 8, y + 8, "#4f9a3c", R(360))
              : nug(x, y, 12, "#9c5a30"),
          )
          .join("") +
        flecks(26, 100, 101, 52, ["#a5cf6a", "#7fb34a", "#f2e7c6"], 2.8),
    ),
  pasta: () =>
    plate(
      noodle(44, 100, 100, 52, ["#e3bd68", "#edcb7e", "#d4a850"]) +
        P(
          blob(34, 0.14, 11).replace(/-?[\d.]+/g, (v) => f(+v + 50)),
          "#b53822",
        ) +
        many(22, () => {
          const [x, y] = pt(100, 100, 28);
          return C(x, y, R(3, 6), pick(["#8c3a22", "#c9482c", "#a8432a"]));
        }) +
        flecks(34, 100, 100, 32, ["#fff6dc", "#f3e3b0"], 2.4) +
        greenery(4, 100, 98, 14, 1.7),
    ),
  sausages: () =>
    plate(
      [
        [62, -14],
        [84, -6],
        [106, -12],
        [128, -4],
      ]
        .map(([y, a]) =>
          G(
            98,
            y + 6,
            a,
            1,
            `<rect x="-44" y="-4" width="94" height="21" rx="10" ${SH}/><rect x="-47" y="-9" width="94" height="21" rx="10" fill="#7a3a20"/><rect x="-44" y="-8" width="88" height="8" rx="4" fill="#9c5230"/>` +
              many(5, (i) =>
                L(`M${-32 + i * 15}-8L${-27 + i * 15} 11`, "#4a1f10", 2.6, 'opacity=".7"'),
              ),
          ),
        )
        .join("") + herbs(150, 140, 0.4, 30),
    ),
  cake: () =>
    plate(
      G(
        100,
        100,
        0,
        1,
        `<circle cx="4" cy="6" r="54" ${SH}/>` +
          C(0, 0, 54, "#4a2617") +
          C(0, 0, 50, "#5f3320") +
          C(-3, -3, 42, "#6d3d27") +
          many(12, (i) => {
            const a = (i / 12) * 6.283;
            return (
              `<circle cx="${f(Math.cos(a) * 43 + 1)}" cy="${f(Math.sin(a) * 43 + 2)}" r="7" ${SH}/>` +
              C(Math.cos(a) * 43, Math.sin(a) * 43, 7, "#f3e7d4") +
              C(Math.cos(a) * 43 - 1.5, Math.sin(a) * 43 - 1.5, 3.5, "#fffaf0")
            );
          }) +
          [
            [-10, -8],
            [8, -12],
            [12, 6],
            [-6, 10],
            [1, -1],
          ]
            .map(([x, y]) => C(x, y, 7, "#b02345") + C(x - 2, y - 2, 2.4, "#e28ba0"))
            .join("") +
          G(22, -12, 40, 1.2, leaf("#4f8f3c")),
      ),
    ),
  pancakes: () =>
    plate(
      [
        [104, 106, 50],
        [99, 101, 49],
        [96, 96, 48],
      ]
        .map(
          ([x, y, r]) =>
            `<circle cx="${x + 3}" cy="${y + 4}" r="${r}" ${SH}/>` +
            C(x, y, r, "#e5bd78") +
            C(x, y, r - 4, "#b9722f") +
            C(x - 2, y - 2, r - 9, "#c98640"),
        )
        .join("") +
        L("M66 82Q92 62 126 80T132 118Q104 138 74 118", "#7c3a14", 7, 'opacity=".55"') +
        G(
          96,
          92,
          -12,
          1,
          `<rect x="-11" y="-9" width="25" height="20" rx="3" ${SH}/><rect x="-13" y="-12" width="25" height="20" rx="3" fill="#f2da8a"/>`,
        ) +
        [
          [128, 76],
          [136, 92],
          [122, 62],
        ]
          .map(
            ([x, y]) =>
              C(x + 1, y + 2, 6, "#1f294a") + C(x, y, 6, "#3f4f7e") + C(x - 2, y - 2, 2, "#8f9cc4"),
          )
          .join(""),
    ),
  bread: () =>
    board(
      G(
        96,
        101,
        -6,
        1,
        ((d) => drop(d) + P(d, "#a8642a"))(
          "M-74 4C-76-28-44-42 0-42S76-28 74 4C74 32 44 42 0 42S-74 32-74 4Z",
        ) +
          P("M-68 2C-68-24-40-36 0-36S68-24 68 2C50-10 24-14 0-14S-50-10-68 2Z", "#cb8b49") +
          [-42, -14, 14, 42]
            .map((x) => L(`M${x - 8}-28Q${x + 6}-2 ${x - 4} 24`, "#f0d9ac", 7))
            .join("") +
          many(40, () => {
            const [x, y] = pt(0, 0, 36);
            return C(x * 1.9, y, R(0.5, 1.3), "#fbf3df", 'opacity=".7"');
          }),
      ),
    ),
  cocktail: () =>
    slate(
      `<circle cx="106" cy="110" r="58" ${SH}/>` +
        C(100, 100, 58, "#e3ecee", 'opacity=".95"') +
        C(100, 100, 52, "#d98a2b") +
        C(100, 100, 52, "url(#lq)") +
        [
          [82, 86, 12],
          [114, 82, -16],
          [100, 114, 30],
        ]
          .map(([x, y, a]) =>
            G(
              x,
              y,
              a,
              1,
              `<rect x="-14" y="-14" width="28" height="28" rx="6" fill="#fff" opacity=".38"/><rect x="-10" y="-10" width="19" height="19" rx="4" fill="#fff" opacity=".28"/>`,
            ),
          )
          .join("") +
        put(140, 70, 0.42, citrus("#f59a23", 1)) +
        greenery(3, 70, 124, 8, 1.5),
    ),
});

export const DISHES = {
  "pork-ribs": X.ribs,
  brisket: X.brisket,
  "short-ribs": X.shortribs,
  "lamb-ribs": X.lambribs,
  "pan-steak": X.steakpan,
  "lamb-steak": X.lambsteak,
  cheesesteak: X.philly,
  carbonara: X.carbonara,
  ravioli: X.ravioli,
  schnitzel: X.schnitzel,
  "sweet-and-sour-chicken": X.sschicken,
  "sliced-steak": X.skirt,
  porterhouse: X.porterhouse,
  "asado-ribs": X.asado,
  rissoles: X.rissoles,
  "crumbed-cutlets": X.cutlets,
  "glazed-ham": X.ham,
  "carrots-and-broccolini": X.carbroc,
  "roast-potatoes": X.potatoes,
  "roast-carrots": X.carrots,
  "garlic-bread": X.garlicbread,
  poppers: X.poppers,
  "sweet-and-sour-sauce": X.sweetsour,
  glaze: X.glaze,
  chimichurri: X.chimi,
  "rocky-road": X.rocky,
  "espresso-martini": X.martini,
  "dough-rising": X.doughbowl,
  "dough-balls": X.doughballs,
  "tomato-sauce": X.psauce,
  "pizza-toppings": X.guide,
  "pizza-meat": X.meat,
  pizza: X.supreme,
  curry: X["curry"],
  soup: X["soup"],
  salad: X["salad"],
  burger: X["burger"],
  tacos: X["tacos"],
  fish: X["fish"],
  "roast-chicken": X["roast-chicken"],
  "stir-fry": X["stir-fry"],
  pasta: X["pasta"],
  sausages: X["sausages"],
  cake: X["cake"],
  pancakes: X["pancakes"],
  bread: X["bread"],
  cocktail: X["cocktail"],
};

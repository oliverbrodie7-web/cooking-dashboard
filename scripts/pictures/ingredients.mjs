// Every raw ingredient, drawn from above in a 100 by 100 box. RAW at the end lists each picture by
// the same name that src/lib/pictures.ts uses.
import {
  blob,
  C,
  dk,
  drop,
  E,
  f,
  G,
  inC,
  L,
  lt,
  many,
  mix,
  P,
  pick,
  pinch,
  Q,
  R,
  SH,
} from "./kit.mjs";

const bowl = pinch;
const powder = (c) =>
  bowl(
    P(blob(32, 0.025, 14), c) +
      P(blob(32, 0.025, 14), "url(#md)") +
      many(60, () => {
        const [x, y] = inC(29);
        return C(x, y, R(0.3, 0.75), R() > 0.5 ? lt(c, 0.4) : dk(c, 0.35));
      }),
  );
const liquid = (c) =>
  bowl(
    C(50, 50, 33.5, c) +
      C(50, 50, 33.5, "url(#lq)") +
      `<path d="M27 43A25 25 0 0 1 41 28.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`,
  );
export const paste = (c) =>
  bowl(
    C(50, 50, 33.5, c) +
      C(50, 50, 33.5, "url(#lq)") +
      `<path d="M50 50q6-5 9 2t-9 11-17-8 8-22 25 1 2 23-14 24" fill="none" stroke="${lt(c, 0.35)}" stroke-width="2.2" stroke-linecap="round" opacity=".38"/>`,
  );
export const bits = (c, n = 40, w = 7, h = 4, r = 1.5) =>
  bowl(
    C(50, 50, 33, dk(c, 0.14)) +
      many(n, () => {
        const [x, y] = inC(30),
          q = R();
        return `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${w}" height="${h}" rx="${r}" fill="${q > 0.66 ? lt(c, 0.28) : q > 0.33 ? c : dk(c, 0.1)}" transform="rotate(${f(R(180))} ${f(x)} ${f(y)})"/>`;
      }),
  );
const balls = (c, r = 7, n = 16) =>
  bowl(
    C(50, 50, 33, dk(c, 0.25)) +
      many(n, () => {
        const [x, y] = inC(27);
        return (
          C(x + 1, y + 1.4, r, dk(c, 0.22)) +
          C(x, y, r, c) +
          C(x - r * 0.3, y - r * 0.35, r * 0.35, lt(c, 0.45))
        );
      }),
  );
export const leaf = (c, k = 1) =>
  P(
    `M0 ${-9 * k}C${6 * k} ${-4 * k} ${5 * k} ${5 * k} 0 ${9 * k}C${-5 * k} ${5 * k} ${-6 * k} ${-4 * k} 0 ${-9 * k}Z`,
    c,
  ) + L(`M0 ${-6 * k}V${8 * k}`, lt(c, 0.35), 0.9);
export const herb = (c) =>
  bowl(
    C(50, 50, 32, dk(c, 0.3)) +
      many(26, () => {
        const [x, y] = inC(28);
        return G(
          x,
          y,
          R(360),
          R(0.75, 1.1),
          leaf(R() > 0.5 ? c : R() > 0.5 ? lt(c, 0.15) : dk(c, 0.12)),
        );
      }),
  );
export const sprig = (c) =>
  many(3, (i) =>
    G(
      30 + i * 20,
      50,
      -18 + i * 16,
      1,
      L("M0 42Q3 0 0-40", dk(c, 0.3), 2) +
        many(13, (j) => {
          const y = 38 - j * 6;
          return G(j % 2 ? 4 : -4, y, j % 2 ? 55 : -55, 0.6, leaf(j % 3 ? c : lt(c, 0.2)));
        }),
    ),
  );
const slab = (d, c) => drop(d) + P(d, c);
const rings = (c, n = 3) =>
  many(n, (i) => {
    const [x, y] = [
        [36, 38],
        [66, 46],
        [43, 68],
      ][i],
      r = 20;
    return (
      `<circle cx="${x + 2}" cy="${y + 3}" r="${r}" ${SH}/>` +
      C(x, y, r, c) +
      C(x, y, r - 3, lt(c, 0.72)) +
      many(
        3,
        (k) =>
          `<circle cx="${x}" cy="${y}" r="${13 - k * 4}" fill="none" stroke="${lt(c, 0.25)}" stroke-width="1.3"/>`,
      )
    );
  });
export const citrus = (c, n = 2) =>
  many(n, (i) => {
    const [x, y, r] =
      n == 1
        ? [50, 50, 34]
        : [
            [36, 40, 25],
            [66, 62, 23],
          ][i];
    return (
      `<circle cx="${x + 2}" cy="${y + 3}" r="${r}" ${SH}/>` +
      C(x, y, r, c) +
      C(x, y, r * 0.88, lt(c, 0.82)) +
      many(9, (k) => {
        const a = (k / 9) * 6.283,
          b = a + 0.56,
          q = r * 0.77;
        return P(
          `M${f(x + Math.cos((a + b) / 2) * 3)} ${f(y + Math.sin((a + b) / 2) * 3)}L${f(x + Math.cos(a) * q)} ${f(y + Math.sin(a) * q)}Q${f(x + Math.cos((a + b) / 2) * q * 1.13)} ${f(y + Math.sin((a + b) / 2) * q * 1.13)} ${f(x + Math.cos(b) * q)} ${f(y + Math.sin(b) * q)}Z`,
          lt(c, 0.18),
        );
      })
    );
  });
export const D = {
  powder,
  liquid,
  paste,
  bits,
  balls,
  herb,
  sprig,
  citrus,
  ribs: (c) =>
    many(7, (i) => L(`M${14 + i * 12} 30V12`, "#f5e9d6", 6)) +
    slab("M8 26Q50 18 92 26Q96 52 90 80Q50 88 10 80Q4 52 8 26Z", c) +
    many(6, (i) => L(`M${20 + i * 12} 27Q${22 + i * 12} 52 ${19 + i * 12} 79`, dk(c, 0.28), 3)) +
    many(7, (i) =>
      L(
        `M${12.5 + i * 12} 34Q${14 + i * 12} 52 ${12.5 + i * 12} 68`,
        lt(c, 0.2),
        3.4,
        'opacity=".7"',
      ),
    ) +
    many(16, () => C(R(14, 86), R(30, 76), R(1, 2.2), dk(c, 0.45))),
  steak: (c, bone) => {
    const d =
      "M16 40C18 18 44 12 62 18C84 24 94 44 88 62C82 82 58 90 44 82C34 76 34 68 24 64C14 60 14 52 16 40Z";
    return (
      drop(d) +
      P(d, "#f6e3cd") +
      P(
        "M22 41C24 24 46 18 61 23C80 29 88 45 83 60C77 77 58 84 46 77C38 72 37 64 27 59C20 56 20 50 22 41Z",
        c,
      ) +
      (bone ? L("M50 22C46 40 50 56 60 78", "#f6e3cd", 6) + L("M49 42L26 44", "#f6e3cd", 5) : "") +
      many(9, () => {
        const x = R(34, 74),
          y = R(30, 68);
        return L(
          `M${f(x)} ${f(y)}q${f(R(2, 6))} ${f(R(-4, 4))} ${f(R(5, 10))} ${f(R(-3, 3))}`,
          lt(c, 0.5),
          1.5,
        );
      }) +
      L("M30 36Q38 27 50 26", lt(c, 0.3), 3)
    );
  },
  brisket: (c) =>
    slab("M8 34C20 18 72 14 90 30C98 46 94 70 82 78C56 88 24 84 12 72C4 60 4 44 8 34Z", c) +
    P(
      "M8 34C20 18 72 14 90 30C92 34 93 38 93.500 42C70 28 30 30 6.500 44C6.800 40 7 37 8 34Z",
      "#f0d9b8",
    ) +
    many(40, () => C(R(18, 84), R(40, 76), R(0.8, 2), R() > 0.5 ? dk(c, 0.5) : lt(c, 0.25))),
  chicken: (c) =>
    [
      [38, 44, -24],
      [62, 58, 150],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1.05,
          `<path d="M-26 6C-30-16-6-28 14-22C34-16 36 4 26 12C10 24-22 26-26 6Z" ${SH} transform="translate(3 4)"/>` +
            P("M-26 6C-30-16-6-28 14-22C34-16 36 4 26 12C10 24-22 26-26 6Z", c) +
            P("M26 12C10 24-22 26-26 6C-14 16 10 14 26 12Z", dk(c, 0.1)) +
            L("M-16-6Q-4-17 12-15", lt(c, 0.55), 3.5),
        ),
      )
      .join(""),
  ham: (c) =>
    L("M78 76L94 92", "#f5e9d6", 9) +
    slab(
      "M10 46C8 22 32 8 54 12C78 16 92 38 86 62C80 84 52 92 32 82C16 74 11 62 10 46Z",
      dk(c, 0.05),
    ) +
    P(
      "M16 46C14 27 34 14 54 18C74 22 85 40 80 60C75 78 52 85 35 77C21 70 17 60 16 46Z",
      mix(c, "#c9702a", 0.45),
    ) +
    many(
      5,
      (i) =>
        L(`M${18 + i * 13} ${30 - i * 2}L${40 + i * 10} ${76 - i * 3}`, "#8a3d17", 1.4) +
        L(`M${20 + i * 3} ${66 - i * 11}L${70 + i * 3} ${66 - i * 9}`, "#8a3d17", 1.4),
    ) +
    many(14, () => C(R(26, 72), R(26, 70), 1.7, "#3d1d12")),
  cutlet: () =>
    [
      [30, 30],
      [46, 52],
      [62, 74],
    ]
      .map(
        ([x, y]) =>
          L(`M${x + 10} ${y - 4}L92 ${y - 18}`, "#f5e9d6", 6) +
          `<ellipse cx="${x + 2}" cy="${y + 3}" rx="19" ry="14" ${SH}/><ellipse cx="${x}" cy="${y}" rx="19" ry="14" fill="#f6e3cd"/><ellipse cx="${x - 1}" cy="${y}" rx="15.500" ry="10.500" fill="#b0453f"/>` +
          L(`M${x - 9} ${y - 3}q6-5 13-3`, "#d98a80", 2),
      )
      .join(""),
  bacon: () =>
    [24, 46, 68]
      .map((y) => {
        const d = `M6 ${y}q11-8 22 0t22 0 22 0 22 0v14q-11 8-22 0t-22 0-22 0-22 0Z`;
        return (
          drop(d) +
          P(d, "#b8423a") +
          L(`M7 ${y + 4}q11-8 22 0t22 0 22 0 21 0`, "#f4cfc0", 3) +
          L(`M7 ${y + 10}q11-8 22 0t22 0 22 0 21 0`, "#e59d8b", 2)
        );
      })
      .join(""),
  slices: (c) =>
    [
      [32, 32],
      [62, 30],
      [44, 54],
      [72, 60],
      [28, 72],
      [56, 80],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x + 2}" cy="${y + 2.5}" r="16" ${SH}/>` +
          C(x, y, 16, dk(c, 0.14)) +
          C(x, y, 14, c) +
          many(7, () => C(x + R(-9, 9), y + R(-9, 9), R(0.9, 2), lt(c, 0.5))),
      )
      .join(""),
  mince: () =>
    bowl(
      C(50, 50, 33, dk("#b9473f", 0.1)) +
        many(34, () => {
          const [x, y] = inC(28);
          return L(
            `M${f(x)} ${f(y)}q${f(R(-5, 5))} ${f(R(2, 6))} ${f(R(4, 9))} ${f(R(-2, 4))}`,
            R() > 0.5 ? "#cf6459" : "#a93a34",
            4,
          );
        }),
    ),
  prawns: () =>
    [
      [34, 36, 0],
      [66, 46, 70],
      [42, 72, 200],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          L("M-12 10C-18-8 4-20 14-6", "#f2a48b", 13) +
            L("M-13 6q6-2 9 2M-11-4q6 1 8 6M-2-11q3 5 1 9M8-10q-1 5-6 6", "#e07a5f", 1.8) +
            P("M14-6l9 2-3 8-8-4Z", "#e07a5f"),
        ),
      )
      .join(""),
  butter: (c) => {
    const d = "M10 40L62 22L92 44L40 66Z";
    return (
      `<path d="M10 40L40 66V82L10 56Z" ${SH} transform="translate(3 4)"/><path d="M40 66L92 44V60L40 82Z" ${SH} transform="translate(3 4)"/>` +
      P(d, lt(c, 0.35)) +
      P("M10 40L40 66V82L10 56Z", c) +
      P("M40 66L92 44V60L40 82Z", dk(c, 0.1)) +
      L("M30 33L60 57", "#fff", 1.8, 'opacity=".8"')
    );
  },
  cheese: (c) =>
    `<path d="M10 62L74 24L92 52V70L10 78Z" ${SH} transform="translate(3 4)"/>` +
    P("M10 62L74 24L92 52Z", lt(c, 0.35)) +
    P("M10 62L92 52V70L10 78Z", c) +
    [
      [34, 70, 4],
      [58, 64, 5],
      [78, 63, 3],
    ]
      .map(([x, y, r]) => C(x, y, r, dk(c, 0.14)))
      .join("") +
    C(66, 42, 4.5, lt(c, 0.08)) +
    C(48, 52, 3.5, lt(c, 0.08)),
  csl: (c) =>
    [
      [10, 16, -8],
      [26, 30, 6],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="rotate(${a} 50 50)"><rect x="${x + 3}" y="${y + 4}" width="56" height="52" rx="4" ${SH}/><rect x="${x}" y="${y}" width="56" height="52" rx="4" fill="${c}"/><rect x="${x + 3}" y="${y + 3}" width="50" height="46" rx="3" fill="${lt(c, 0.22)}"/></g>`,
      )
      .join(""),
  shred: (c) =>
    bowl(
      C(50, 50, 33, dk(c, 0.16)) +
        many(46, () => {
          const [x, y] = inC(28),
            a = R(3.14),
            l = R(5, 9);
          return L(
            `M${f(x - Math.cos(a) * l)} ${f(y - Math.sin(a) * l)}L${f(x + Math.cos(a) * l)} ${f(y + Math.sin(a) * l)}`,
            R() > 0.5 ? c : lt(c, 0.35),
            2.6,
          );
        }),
    ),
  egg: () =>
    [
      [36, 40, -20],
      [64, 60, 25],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          `<ellipse cx="2" cy="4" rx="18" ry="24" ${SH}/><path d="M0-25C12-25 19-6 19 6C19 18 11 25 0 25S-19 18-19 6C-19-6-12-25 0-25Z" fill="#e8b48a"/><path d="M-9-10Q-6-18 1-19" stroke="#fbe2cd" stroke-width="4" fill="none" stroke-linecap="round"/>` +
            many(8, () => C(R(-11, 11), R(-8, 16), 0.9, "#b97b4d")),
        ),
      )
      .join(""),
  yolk: () =>
    bowl(
      C(50, 50, 35, "#f6eed8") +
        [
          [38, 42],
          [62, 46],
          [47, 64],
        ]
          .map(
            ([x, y]) =>
              C(x, y, 12, "#f29c12") +
              C(x - 1, y - 1, 10.5, "#fbb52a") +
              C(x - 4, y - 4, 2.8, "#ffe3a1"),
          )
          .join(""),
    ),
  garlic: () => {
    const d =
      "M50 12C53 24 58 28 70 34C88 44 88 74 66 82C56 86 44 86 34 82C12 74 12 44 30 34C42 28 47 24 50 12Z";
    return (
      slab(d, "#f6efe2") +
      P("M70 34C88 44 88 74 66 82C60 84 55 85 50 85C66 76 72 52 70 34Z", "#e6d8c6") +
      L(
        "M50 22C40 42 38 64 46 84M50 22C60 42 62 64 54 84M48 24C30 38 24 58 32 78",
        "#d3b9ab",
        1.8,
      ) +
      L("M28 46Q22 54 24 64", "#fff", 3)
    );
  },
  onion: (c) => rings(c),
  ginger: (c) => {
    const d =
      "M14 52C12 40 26 36 34 40C36 28 50 24 56 32C60 20 76 20 78 32C92 32 94 48 84 54C88 66 74 74 66 66C60 78 44 78 42 66C30 74 14 66 14 52Z";
    return (
      slab(d, c) +
      L("M24 48q5 6 2 12M46 36q4 8 0 14M70 34q-2 8 4 12M56 60q4-4 8 0", dk(c, 0.22), 1.8) +
      L("M36 46Q46 38 54 42", lt(c, 0.45), 3)
    );
  },
  carrot: (c) =>
    [
      [20, -14],
      [48, 4],
      [76, 16],
    ]
      .map(([x, a]) =>
        G(
          x,
          50,
          a,
          1,
          L("M0-26q-8-10-6-18M0-26q0-10 1-20M0-26q8-8 8-16", "#4f8a3c", 3) +
            `<path d="M-9-26Q0-32 9-26Q8 12 0 42Q-8 12-9-26Z" ${SH} transform="translate(3 3)"/>` +
            P("M-9-26Q0-32 9-26Q8 12 0 42Q-8 12-9-26Z", c) +
            L("M-5-14h6M-1 0h5M-4 12h4", dk(c, 0.2), 1.6) +
            L("M-4-20Q-5 4-2 20", lt(c, 0.4), 1.8),
        ),
      )
      .join(""),
  potato: () =>
    [
      [32, 34, 20],
      [66, 36, -30],
      [50, 68, 5],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          `<ellipse cx="2" cy="4" rx="23" ry="16" ${SH}/><path d="M-23 0C-24-14-8-18 4-16C20-15 26-4 22 6C17 18-2 18-10 15C-20 12-22 8-23 0Z" fill="#cf9f5f"/><path d="M-14-7Q-6-12 4-11" stroke="#ebcb97" stroke-width="3" fill="none" stroke-linecap="round"/>` +
            [
              [-10, 4],
              [4, 7],
              [12, -3],
              [-2, -2],
            ]
              .map(([p, q]) => L(`M${p} ${q}q2-2 4 0`, "#9c6f37", 1.5))
              .join(""),
        ),
      )
      .join(""),
  brocc: () =>
    [
      [26, -10],
      [50, 0],
      [74, 12],
    ]
      .map(([x, a]) =>
        G(
          x,
          50,
          a,
          1,
          L("M0 42V-6M0 8L-8-6M0 2L8-8", "#7fb35a", 5) +
            [
              [-9, -14, 9],
              [8, -16, 9],
              [0, -24, 10],
              [-3, -10, 7],
            ]
              .map(([p, q, r]) => C(p, q, r, "#2f7236"))
              .join("") +
            [
              [-10, -17],
              [7, -19],
              [-1, -28],
              [3, -22],
              [-5, -12],
            ]
              .map(([p, q]) => C(p, q, 3, "#58a055"))
              .join(""),
        ),
      )
      .join(""),
  spring: () =>
    [22, 42, 62]
      .map((x, i) =>
        G(
          x + 8,
          50,
          -10 + i * 8,
          1,
          L("M0 40V4", "#f3f5e6", 7) +
            L("M0 6Q-2-16-8-42M0 6Q2-16 6-42M0 6V-38", "#5d9b3b", 5) +
            L("M-2 42q-3 4-4 6M2 42q2 4 4 6", "#d9d2b8", 1.2),
        ),
      )
      .join(""),
  pepper: (c, n = 3) =>
    [
      [30, 34, -30],
      [56, 52, -10],
      [72, 70, -36],
    ]
      .slice(0, n)
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1.05,
          `<path d="M-22-6C-10-13 12-10 27 7C12 10-12 12-22 6Z" ${SH} transform="translate(2 4)"/>` +
            P("M-22-6C-10-13 12-10 27 7C12 10-12 12-22 6Z", c) +
            L("M-15-4Q0-7 13 1", lt(c, 0.5), 2.2) +
            L("M-22 0L-32-4", "#4f7a2e", 3.6),
        ),
      )
      .join(""),
  capsicum: (c) => {
    const d =
      "M50 16C64 8 88 18 86 42C90 66 74 90 58 84C52 88 46 88 42 84C24 90 10 66 14 42C12 18 36 8 50 16Z";
    return (
      slab(d, c) +
      L(
        "M50 30C42 46 42 66 44 82M50 30C66 42 66 64 58 82M40 24C26 36 24 56 30 72",
        dk(c, 0.22),
        2,
      ) +
      L("M24 34Q28 24 38 22", lt(c, 0.5), 4) +
      P("M42 26Q50 18 58 26L53 32V40H47V32Z", "#4f8a3c")
    );
  },
  tomato: () =>
    C(53, 55, 36, "#000", 'opacity=".16"') +
    C(50, 50, 36, "#d8392b") +
    P("M84 62A36 36 0 0 1 26 76Q64 84 84 62Z", "#b32a20") +
    L("M26 38Q32 24 46 22", "#f4907f", 4) +
    many(5, (i) => G(50, 42, i * 72, 1, P("M0 0C5-4 4-14 0-18C-4-14-5-4 0 0Z", "#4f8a3c"))),
  mushroom: () =>
    [
      [32, 36, -14],
      [68, 44, 12],
      [46, 72, 0],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          `<path d="M-20 2C-20-20 20-20 20 2C14 7 8 5 6 5V18H-6V5C-8 5-14 7-20 2Z" ${SH} transform="translate(2 3)"/>` +
            P("M-20 2C-20-20 20-20 20 2C14 7 8 5 6 5V18H-6V5C-8 5-14 7-20 2Z", "#c9a582") +
            P("M-16 1C-15-14 15-14 16 1C10 4 6 2 4 2V15H-4V2C-6 2-10 4-16 1Z", "#f4e8d8") +
            L("M-9 0Q0-5 9 0", "#a98465", 1.8),
        ),
      )
      .join(""),
  zuc: () =>
    [
      [32, 34],
      [64, 32],
      [46, 58],
      [74, 66],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x + 2}" cy="${y + 3}" r="17" ${SH}/>` +
          C(x, y, 17, "#3f7d3a") +
          C(x, y, 14.5, "#e3ecb4") +
          many(6, (i) =>
            C(x + Math.cos(i * 1.047) * 7, y + Math.sin(i * 1.047) * 7, 1.7, "#b9c97a"),
          ),
      )
      .join(""),
  olive: () => balls("#4b5230", 7, 13),
  pine: (c) =>
    [
      [38, 40],
      [62, 62],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x + 2}" cy="${y + 3}" r="25" ${SH}/>` +
          C(x, y, 25, dk(c, 0.14)) +
          C(x, y, 22, c) +
          many(10, (i) =>
            L(
              `M${f(x + Math.cos(i * 0.628) * 10)} ${f(y + Math.sin(i * 0.628) * 10)}L${f(x + Math.cos(i * 0.628) * 20)} ${f(y + Math.sin(i * 0.628) * 20)}`,
              lt(c, 0.4),
              1.7,
            ),
          ) +
          C(x, y, 7, "#fff6d8"),
      )
      .join(""),
  pasta: (c) =>
    `<circle cx="53" cy="55" r="40" ${SH}/>` +
    C(50, 50, 40, dk(c, 0.16)) +
    many(15, (i) => {
      const r = 38 - i * 2.35;
      return `<ellipse cx="${f(50 + R(-1.5, 1.5))}" cy="${f(50 + R(-1.5, 1.5))}" rx="${f(r)}" ry="${f(r * R(0.84, 1))}" fill="none" stroke="${i % 3 ? c : lt(c, 0.35)}" stroke-width="2" transform="rotate(${f(R(180))} 50 50)"/>`;
    }),
  ravioli: () =>
    [
      [10, 12, -6],
      [52, 10, 5],
      [14, 52, 4],
      [54, 50, -4],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="rotate(${a} 50 50)"><rect x="${x + 2}" y="${y + 3}" width="36" height="36" rx="3" ${SH}/><rect x="${x}" y="${y}" width="36" height="36" rx="3" fill="#efcf86" stroke="#d6ab55" stroke-width="2" stroke-dasharray="2.500 2.500"/><rect x="${x + 7}" y="${y + 7}" width="22" height="22" rx="7" fill="#f8e3b0"/></g>`,
      )
      .join(""),
  bread: (c) =>
    [
      [34, -24],
      [64, -24],
    ]
      .map(([y, a]) =>
        G(
          50,
          y,
          a,
          1,
          `<rect x="-42" y="-9" width="88" height="24" rx="12" ${SH}/><rect x="-44" y="-13" width="88" height="25" rx="12.500" fill="${c}"/>` +
            L("M-36-7Q0-13 34-7", lt(c, 0.45), 3) +
            [-26, -8, 10, 28].map((x) => L(`M${x - 4}-6L${x + 5} 6`, "#f6e2bd", 4)).join(""),
        ),
      )
      .join(""),
  dough: () =>
    many(40, () => {
      const [x, y] = inC(46);
      return C(x, y, R(0.6, 1.6), "#fff");
    }) +
    `<circle cx="54" cy="56" r="32" ${SH}/>` +
    P(blob(33, 0.03), "#f2e2c2") +
    P("M81 58A32 32 0 0 1 28 74Q62 80 81 58Z", "#dfc99f") +
    L("M28 42Q34 27 50 25", "#fffaf0", 4.5),
  choc: (c) =>
    `<g transform="rotate(-14 50 50)"><rect x="15" y="19" width="76" height="70" rx="4" ${SH}/><rect x="12" y="15" width="76" height="70" rx="4" fill="${dk(c, 0.15)}"/>${many(12, (i) => `<rect x="${15 + (i % 4) * 18}" y="${18 + Math.floor(i / 4) * 22}" width="16" height="20" rx="2" fill="${lt(c, 0.1)}"/><path d="M${17 + (i % 4) * 18} ${36 + Math.floor(i / 4) * 22}V${20 + Math.floor(i / 4) * 22}H${29 + (i % 4) * 18}" fill="none" stroke="${lt(c, 0.34)}" stroke-width="1.500"/>`)}</g>`,
  marsh: () =>
    [
      [30, 32, "#f7b8c6"],
      [62, 28, "#fff"],
      [46, 54, "#f7b8c6"],
      [76, 58, "#f7b8c6"],
      [26, 74, "#fff"],
      [58, 80, "#fff"],
    ]
      .map(
        ([x, y, c]) =>
          `<rect x="${x - 12}" y="${y - 8}" width="28" height="26" rx="9" ${SH}/><rect x="${x - 14}" y="${y - 12}" width="28" height="26" rx="9" fill="${dk(c, 0.08)}"/><rect x="${x - 14}" y="${y - 12}" width="28" height="19" rx="9" fill="${c}"/>`,
      )
      .join(""),
  bisc: (c) =>
    [
      [10, 20, -10],
      [42, 14, 8],
      [28, 54, 2],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="rotate(${a} 50 50)"><rect x="${x + 2}" y="${y + 4}" width="46" height="26" rx="4" ${SH}/><rect x="${x}" y="${y}" width="46" height="26" rx="4" fill="${c}"/>${many(8, (i) => C(x + 8 + (i % 4) * 10, y + 8 + Math.floor(i / 4) * 10, 1.5, dk(c, 0.3)))}</g>`,
      )
      .join(""),
  berry: (c) =>
    bowl(
      C(50, 50, 33, dk(c, 0.35)) +
        [
          [36, 38],
          [56, 34],
          [68, 52],
          [46, 56],
          [30, 58],
          [58, 70],
          [42, 72],
        ]
          .map(
            ([x, y]) =>
              many(9, (i) =>
                C(
                  x + Math.cos(i * 0.7) * 5,
                  y + Math.sin(i * 0.7) * 5,
                  3.2,
                  i % 2 ? c : lt(c, 0.22),
                ),
              ) + C(x, y, 3.2, lt(c, 0.3)),
          )
          .join(""),
    ),
  cup: () =>
    `<circle cx="50" cy="54" r="38" ${SH}/>` +
    L("M78 38q20-6 18 12t-20 10", "#fff", 7) +
    C(46, 50, 38, "#fff") +
    C(46, 50, 31, "#4a2818") +
    C(46, 50, 28, "#b0743f") +
    C(48, 52, 20, "#c98d52", 'opacity=".7"') +
    L("M28 42Q32 30 44 27", "#ecc99a", 3),
  ice: () =>
    [
      [14, 18, -8],
      [52, 14, 10],
      [30, 52, 4],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="rotate(${a} 50 50)"><rect x="${x + 2}" y="${y + 3}" width="34" height="34" rx="7" ${SH}/><rect x="${x}" y="${y}" width="34" height="34" rx="7" fill="#d4ebf5"/><rect x="${x + 5}" y="${y + 5}" width="22" height="22" rx="5" fill="#eef9fd"/></g>`,
      )
      .join(""),
  tool: () =>
    G(
      42,
      50,
      24,
      1,
      `<ellipse cx="2" cy="-22" rx="14" ry="19" ${SH}/><rect x="-1" y="-6" width="8" height="52" rx="4" ${SH}/>` +
        `<rect x="-4" y="-8" width="8" height="54" rx="4" fill="#c58f56"/><ellipse cx="0" cy="-26" rx="14" ry="19" fill="#d6a468"/><ellipse cx="0" cy="-26" rx="9.500" ry="14" fill="#b98247"/>`,
    ) +
    G(
      74,
      50,
      14,
      1,
      L("M0 44V4", "#7d8a92", 6) +
        many(
          4,
          (i) =>
            `<ellipse cx="0" cy="-18" rx="${14 - i * 4}" ry="24" fill="none" stroke="#9fabb2" stroke-width="2"/>`,
        ),
    ),
};
const N = {
  sweet: () =>
    [
      [38, 36, -22],
      [60, 64, -14],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          ((d) => drop(d) + P(d, "#b5603a"))(
            "M-32 2C-24-12-8-14 6-12C20-12 30-4 34 2C24 12 8 14-6 12C-20 12-28 8-32 2Z",
          ) +
            L("M-20-4Q-6-10 10-8", "#dd9a72", 3) +
            L("M-8 4l5 1M8 2l6 2M-20 2l4 2", "#8c4527", 1.5),
        ),
      )
      .join(""),
  sausages: () =>
    [
      [28, -12],
      [50, -6],
      [72, -14],
    ]
      .map(([y, a]) =>
        G(
          50,
          y,
          a,
          1,
          `<rect x="-36" y="-5" width="76" height="17" rx="8.5" ${SH}/>` +
            Q(-38, -9, 76, 17, 8.5, "#b5674f") +
            Q(-38, -9, 76, 8, 4, "#c98069") +
            L("M-38-1l-5-2M38-1l5-2", "#9a5440", 3) +
            many(8, () => C(R(-32, 32), R(-4, 6), R(0.6, 1.2), "#8c4634")),
        ),
      )
      .join(""),
  drumsticks: () =>
    [
      [36, 40, -30],
      [64, 60, -30],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1.1,
          L("M14 0H36", "#efe2cb", 7) +
            C(37, -3, 4, "#efe2cb") +
            C(37, 3, 4, "#efe2cb") +
            drop("M-24 0C-24-16-4-18 10-8C18-3 20 2 14 6C2 14-24 16-24 0Z") +
            P("M-24 0C-24-16-4-18 10-8C18-3 20 2 14 6C2 14-24 16-24 0Z", "#edb694") +
            P("M14 6C2 14-24 16-24 0C-14 8 2 8 14 6Z", "#d99f7c"),
        ),
      )
      .join(""),
  fillet: (c, line) => {
    const d = "M12 58C10 40 30 24 56 24C78 24 92 36 90 48C88 62 66 74 42 76C24 78 14 72 12 58Z";
    return (
      slab(d, c) +
      many(7, (i) =>
        L(
          `M${22 + i * 10} ${36 - Math.min(i, 3) * 2}Q${30 + i * 10} 50 ${20 + i * 10} ${70 - i * 2}`,
          line,
          1.8,
        ),
      ) +
      P(
        "M12 58C14 72 24 78 42 76C66 74 88 62 90 48C92 60 70 80 44 82C24 84 12 74 12 58Z",
        dk(c, 0.25),
      )
    );
  },
  roast: () => {
    const d = "M10 50C10 28 34 18 56 20C80 22 92 36 90 54C88 74 64 84 42 82C22 80 10 70 10 50Z";
    return (
      slab(d, "#a8453e") +
      P(
        "M10 50C10 28 34 18 56 20C80 22 92 36 90 54C80 36 60 30 42 32C26 34 16 42 10 50Z",
        "#eadbc6",
      ) +
      many(4, (i) =>
        L(
          `M${26 + i * 16} ${24 - (i % 2) * 2}Q${32 + i * 16} 50 ${25 + i * 16} ${78 - (i % 3)}`,
          "#f0e7d8",
          1.8,
        ),
      ) +
      many(12, () => {
        const x = R(20, 80),
          y = R(42, 74);
        return L(`M${f(x)} ${f(y)}q4-2 7 1`, "#cf8078", 1.3);
      })
    );
  },
  diced: () =>
    many(11, (i) => {
      const [x, y] = [
        [30, 30],
        [50, 26],
        [70, 32],
        [24, 50],
        [44, 46],
        [64, 50],
        [80, 54],
        [34, 68],
        [54, 68],
        [72, 72],
        [48, 84],
      ][i];
      return G(
        x,
        y,
        R(-25, 25),
        1,
        `<rect x="-8" y="-7" width="20" height="18" rx="4" ${SH}/>` +
          Q(-10, -9, 20, 18, 4, pick(["#b04a42", "#a03c36", "#bd5b52"])) +
          L("M-6-3q5-3 9 1", "#dd9a92", 1.5),
      );
    }),
  cubes: (c) =>
    many(9, (i) => {
      const [x, y] = [
        [32, 32],
        [54, 28],
        [74, 36],
        [26, 54],
        [48, 50],
        [70, 56],
        [36, 74],
        [58, 74],
        [78, 76],
      ][i];
      return G(
        x,
        y,
        R(-20, 20),
        1,
        `<rect x="-8" y="-7" width="20" height="18" rx="2.5" ${SH}/>` +
          Q(-10, -9, 20, 18, 2.5, dk(c, 0.12)) +
          Q(-10, -9, 20, 14, 2.5, c),
      );
    }),
  mozzarella: () =>
    [
      [36, 38, 20],
      [66, 48, 18],
      [44, 70, 17],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x + 2}" cy="${y + 3}" r="${r}" ${SH}/>` +
          C(x, y, r, "#e6e1d6") +
          C(x - 1.5, y - 2, r * 0.9, "#faf8f2"),
      )
      .join(""),
  redonion: () => rings("#8d3a63"),
  cauliflower: () =>
    slab("M50 88C36 86 28 74 30 62H70C72 74 64 86 50 88Z", "#d9dfb4") +
    [
      [32, 44, 15],
      [50, 34, 17],
      [69, 44, 15],
      [40, 58, 14],
      [60, 58, 14],
      [50, 50, 14],
    ]
      .map(
        ([x, y, r]) =>
          C(x + 1, y + 2, r, "#d8d2c0") +
          C(x, y, r - 1, "#f1ede0") +
          many(5, () => {
            const a = R(6.28);
            return C(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, 3.5, "#fbf9f1");
          }),
      )
      .join(""),
  cabbage: (c) =>
    C(53, 55, 37, "#000", 'opacity=".3" filter="url(#b3)"') +
    C(50, 50, 37, dk(c, 0.1)) +
    C(50, 50, 34, lt(c, 0.15)) +
    many(6, (i) =>
      L(
        `M50 ${80 - i * 3}C${24 + i * 5} ${74 - i * 4} ${20 + i * 6} ${34 + i * 3} 50 ${20 + i * 5}C${80 - i * 6} ${34 + i * 3} ${76 - i * 5} ${74 - i * 4} 50 ${80 - i * 3}`,
        i % 2 ? lt(c, 0.55) : dk(c, 0.16),
        1.7,
      ),
    ) +
    L("M50 86V50", lt(c, 0.65), 6),
  lettuce: () =>
    many(9, (i) =>
      G(
        50,
        50,
        i * 40,
        1,
        drop("M0 2C-16-4-22-22-12-34C-4-42 6-42 13-34C22-22 15-4 0 2Z") +
          P(
            "M0 2C-16-4-22-22-12-34C-4-42 6-42 13-34C22-22 15-4 0 2Z",
            pick(["#6f9c3e", "#83ad4b", "#5d8a35"]),
          ) +
          L("M0 0V-28", "#cfe0a0", 1.8),
      ),
    ) + C(50, 50, 9, "#b9d27c"),
  cucumber: () =>
    [
      [32, 34],
      [62, 30],
      [46, 56],
      [74, 60],
      [28, 72],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x + 2}" cy="${y + 3}" r="16" ${SH}/>` +
          C(x, y, 16, "#3c6b2f") +
          C(x, y, 13.8, "#d6e8b0") +
          C(x, y, 8, "#c3dc97") +
          many(6, (i) =>
            E(
              x + Math.cos(i * 1.047) * 5,
              y + Math.sin(i * 1.047) * 5,
              1.8,
              1,
              "#eef5d6",
              `transform="rotate(${i * 60} ${f(x + Math.cos(i * 1.047) * 5)} ${f(y + Math.sin(i * 1.047) * 5)})"`,
            ),
          ),
      )
      .join(""),
  eggplant: () =>
    G(
      50,
      50,
      38,
      1,
      drop("M0-26C12-24 20-4 20 12C20 30 10 38 0 38S-20 30-20 12C-20-4-12-24 0-26Z") +
        P("M0-26C12-24 20-4 20 12C20 30 10 38 0 38S-20 30-20 12C-20-4-12-24 0-26Z", "#43284f") +
        L("M-10-6Q-14 8-11 22", "#a88bb5", 4) +
        P("M-11-20L-4-28L0-40L5-28L12-20L4-16L0-10L-4-16Z", "#5f8a46"),
    ),
  avocado: () =>
    [
      [36, 46, -18, 1],
      [66, 56, 16, 0],
    ]
      .map(([x, y, a, stone]) =>
        G(
          x,
          y,
          a,
          1,
          ((d) => drop(d) + P(d, "#3c5226"))(
            "M0-30C9-30 12-16 17-2C22 14 14 28 0 28S-22 14-17-2C-12-16-9-30 0-30Z",
          ) +
            P(
              "M0-26C7-26 9-14 14-1C18 13 11 24.500 0 24.500S-18 13-14-1C-9-14-7-26 0-26Z",
              "#b7c661",
            ) +
            P("M0-22C5-22 7-12 11 0C14 12 9 21 0 21S-14 12-11 0C-7-12-5-22 0-22Z", "#e2dd8f") +
            (stone
              ? C(0, 8, 8.5, "#6e4526") + C(-2.5, 5.5, 2.5, "#a06f45")
              : C(0, 8, 8, "#cdc878")),
        ),
      )
      .join(""),
  corn: () =>
    G(
      50,
      52,
      40,
      1,
      `<ellipse cx="3" cy="2" rx="15" ry="36" ${SH}/>` +
        P("M-16 36C-24 10-20-10-10-18C-14 8-8 24 0 38Z", "#7fa04b") +
        E(0, -2, 14, 35, "#e2ab2a") +
        many(13, (i) =>
          many(5, (j) => {
            const x = (j - 2) * 5.4,
              y = -31 + i * 4.9;
            return Math.abs(x) < 13 * Math.sqrt(Math.max(0, 1 - ((y + 2) / 35) ** 2))
              ? E(x, y, 2.5, 2.2, pick(["#f6cd4f", "#f0c03c", "#fadb74"]))
              : "";
          }),
        ) +
        P("M16 36C24 10 20-10 10-18C14 8 8 24 0 38Z", "#8fb158"),
    ),
  peas: () => balls("#74a53f", 5.5, 26),
  greenbeans: () =>
    many(7, (i) =>
      G(
        50,
        24 + i * 9,
        -14 + R(-9, 9),
        1,
        L(
          `M-34 3Q0 ${f(R(-7, -2))} 34 3`,
          "#000",
          6,
          'opacity=".28" filter="url(#b2)" transform="translate(2 3)"',
        ) + L("M-34 0Q0-6 34 0", pick(["#4f7f33", "#5f9340", "#456f2c"]), 6),
      ),
    ),
  beans: (c) =>
    bowl(
      C(50, 50, 33, dk(c, 0.35)) +
        many(24, () => {
          const [x, y] = inC(27);
          return G(
            x,
            y,
            R(360),
            1,
            `<path d="M-7 1C-7-6 7-6 7 1C6 6 3 3 0 3S-6 6-7 1Z" fill="${pick([c, lt(c, 0.15), dk(c, 0.12)])}"/>` +
              L("M-3.500-2q3-2 6 0", lt(c, 0.6), 1.1),
          );
        }),
    ),
  pumpkin: () =>
    slab(
      "M14 40C20 20 40 12 62 16C80 20 90 34 88 50C66 42 36 46 18 62C12 56 12 48 14 40Z",
      "#3f5b3a",
    ) +
    P("M18 62C36 46 66 42 88 50C86 68 70 82 50 82C34 82 22 74 18 62Z", "#e0832a") +
    P("M30 64C44 54 64 52 78 57C74 68 62 74 50 74C41 74 34 70 30 64Z", "#eda04a") +
    many(9, () => G(R(40, 68), R(58, 69), R(-30, 30), 1, E(0, 0, 3.2, 1.9, "#f3e3bd"))),
  beetroot: () =>
    L("M50 78L52 94", "#6f1d3c", 2.5) +
    [
      [-16, 40],
      [0, 46],
      [14, 41],
    ]
      .map(([a, l]) =>
        G(
          50,
          28,
          a,
          1,
          L(`M0 0V${-l * 0.4}`, "#8d2a50", 3) + G(0, -l * 0.4, 0, 1.1, leaf("#54803c")),
        ),
      )
      .join("") +
    `<circle cx="53" cy="57" r="27" ${SH}/>` +
    C(50, 53, 27, "#6f1d3c") +
    C(47, 50, 21, "#85264a") +
    L("M34 42Q40 32 52 31", "#e2a3ba", 3),
  celery: () =>
    [28, 50, 72]
      .map((x, i) =>
        G(
          x,
          52,
          -8 + i * 8,
          1,
          L("M0 38V-16", "#000", 13, 'opacity=".28" filter="url(#b2)" transform="translate(2 3)"') +
            L("M0 38V-16", "#a5c36d", 13) +
            L("M-3 38V-14M3 38V-14", "#c6dc97", 1.8) +
            G(-4, -26, -30, 1.1, leaf("#6d9a43")) +
            G(5, -28, 25, 1.1, leaf("#7fab50")) +
            G(0, -34, 0, 1, leaf("#5d8a38")),
        ),
      )
      .join(""),
  asparagus: () =>
    many(5, (i) =>
      G(
        18 + i * 16,
        50,
        -4 + i * 2,
        1,
        L("M0 40V-18", "#000", 7, 'opacity=".28" filter="url(#b2)" transform="translate(2 3)"') +
          L("M0 40V-18", pick(["#7c9f4c", "#6d9142"]), 7) +
          P("M-5-14C-7-26-2-36 0-40C2-36 7-26 5-14Z", "#5a6e46") +
          L("M-2-18L0-28M2-18L0-26", "#8f8aa0", 1.2) +
          L("M-3 4l3-4 3 4M-3 22l3-4 3 4", "#55753a", 1.3),
      ),
    ),
  rice: () => bits("#f1ece0", 90, 6, 2.2, 1.1),
  grains: (c) => bits(c, 90, 3, 2.6, 1.3),
  lentils: () => balls("#9a6b3c", 3.4, 60),
  penne: () =>
    many(12, (i) => {
      const [x, y] = [
        [30, 28],
        [54, 24],
        [74, 34],
        [24, 48],
        [46, 44],
        [66, 52],
        [82, 58],
        [30, 68],
        [52, 66],
        [72, 74],
        [42, 82],
        [60, 86],
      ][i];
      return G(
        x,
        y,
        R(180),
        1,
        `<rect x="-10" y="-3" width="25" height="10" rx="3" ${SH}/>` +
          P("M-12-5H9L13 5H-8Z", "#e3bb63") +
          L("M-9-2H9M-8 2H10", "#f2d893", 1.2) +
          E(11, 0, 1.8, 4.5, "#a97f33", 'transform="rotate(-20 11 0)"'),
      );
    }),
  noodles: () =>
    `<circle cx="53" cy="55" r="38" ${SH}/>` +
    C(50, 50, 38, "#cdb98d") +
    many(18, (i) => {
      const r = 36 - i * 1.9;
      return E(
        50 + R(-3, 3),
        50 + R(-3, 3),
        r,
        r * R(0.7, 1),
        "none",
        `stroke="${i % 3 ? "#eddcb4" : "#f8efd6"}" stroke-width="2.400" transform="rotate(${f(R(180))} 50 50)"`,
      );
    }),
  tortillas: () =>
    [
      [57, 58],
      [52, 52],
      [47, 46],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x + 2}" cy="${y + 3}" r="35" ${SH}/>` +
          C(x, y, 35, "#d9bb80") +
          C(x, y, 33.5, "#ecd6a4") +
          many(15, () => {
            const a = R(6.283),
              q = R(30);
            return E(
              x + Math.cos(a) * q,
              y + Math.sin(a) * q,
              R(1.5, 4),
              R(1, 2.6),
              pick(["#b98646", "#cda060"]),
              'opacity=".7"',
            );
          }),
      )
      .join(""),
  bun: () =>
    `<circle cx="54" cy="56" r="36" ${SH}/>` +
    C(50, 50, 36, "#b9742f") +
    C(48.5, 48, 32, "#cf8b41") +
    C(45, 43, 22, "#dd9f57") +
    many(28, () => {
      const [x, y] = inC(27);
      return G(x, y - 2, R(360), 1, E(0, 0, 2.1, 1.2, "#f7ecd0"));
    }),
  loaf: () => {
    const d = "M10 56C8 38 28 26 52 26C78 26 94 38 90 56C88 72 72 78 50 78S12 72 10 56Z";
    return (
      slab(d, "#b97634") +
      P("M16 52C18 38 34 31 52 31C72 31 86 38 86 50C76 40 64 37 50 37S26 42 16 52Z", "#d99d58") +
      [30, 46, 62, 77]
        .map((x) => L(`M${x - 5} 38Q${x + 3} 50 ${x - 1} 64`, "#f0d9ac", 4.5))
        .join("")
    );
  },
  pastry: () =>
    [
      [6, 8],
      [0, 0],
    ]
      .map(
        ([x, y]) =>
          `<rect x="${18 + x}" y="${18 + y}" width="62" height="62" rx="3" ${SH}/>` +
          Q(14 + x, 14 + y, 62, 62, 3, "#ead6a5") +
          Q(16 + x, 16 + y, 58, 58, 2, "#f4e6c3"),
      )
      .join("") + L("M15 76q30 4 60 0", "#d8bd82", 1.5),
  sticks: () =>
    [
      [34, -16],
      [50, -6],
      [66, -20],
    ]
      .map(([y, a]) =>
        G(
          50,
          y,
          a,
          1,
          `<rect x="-34" y="-3" width="74" height="13" rx="5" ${SH}/>` +
            Q(-36, -7, 74, 13, 5, "#7d4320") +
            Q(-36, -7, 74, 5, 2.5, "#9a5a30") +
            L("M-36-1H38", "#4f2710", 1.6),
        ),
      )
      .join(""),
  staranise: () =>
    [
      [34, 38, 1],
      [66, 62, 1.1],
    ]
      .map(([x, y, k]) =>
        G(
          x,
          y,
          R(40),
          k,
          many(8, (i) =>
            G(
              0,
              0,
              i * 45,
              1,
              `<path d="M0-3C-7-10-5-20 0-25C5-20 7-10 0-3Z" ${SH} transform="translate(2 3)"/>` +
                P("M0-3C-7-10-5-20 0-25C5-20 7-10 0-3Z", "#6a3519") +
                E(0, -13, 2, 4.5, "#c08a4e"),
            ),
          ),
        ),
      )
      .join(""),
  bay: () =>
    [
      [32, 54, -24],
      [52, 46, 4],
      [72, 56, 26],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          3.3,
          drop("M0-9C6-4 5 5 0 9C-5 5-6-4 0-9Z").replace("translate(3 4)", "translate(.7 1)") +
            leaf("#6f8452"),
        ),
      )
      .join(""),
  apple: () =>
    C(53, 57, 32, "#000", 'opacity=".34" filter="url(#b3)"') +
    P(
      "M50 26C62 16 86 24 84 50C82 72 64 88 50 82C36 88 18 72 16 50C14 24 38 16 50 26Z",
      "#b8322b",
    ) +
    P("M50 26C62 16 86 24 84 50C82 72 64 88 50 82C70 74 76 44 50 26Z", "#982420") +
    L("M26 42Q28 30 38 28", "#f0a79c", 3.5) +
    L("M50 28Q50 18 55 12", "#5a3a20", 3) +
    G(63, 16, 60, 1.1, leaf("#5d8a3c")),
  pear: () => {
    const d =
      "M50 16C60 16 61 28 65 38C72 48 82 56 78 70C74 84 60 88 50 88S26 84 22 70C18 56 28 48 35 38C39 28 40 16 50 16Z";
    return (
      slab(d, "#b3b548") +
      L("M32 58Q32 48 39 40", "#f0efb4", 4) +
      L("M50 18Q50 10 54 6", "#5a3a20", 3)
    );
  },
  banana: () =>
    [
      [0, 0],
      [8, 13],
    ]
      .map(([x, y]) => {
        const d = "M16 30C20 58 46 74 80 64L84 70C50 88 10 66 10 30Z";
        return `<g transform="translate(${x} ${y - 6})">${drop(d) + P(d, "#e5c23c") + P("M16 30C20 58 46 74 80 64L81 66C48 78 16 60 13 30Z", "#f2d966") + P("M10 30L16 30L15 23L11 24Z", "#6a5320")}</g>`;
      })
      .join(""),
  strawberries: () =>
    [
      [32, 38, -14],
      [64, 36, 16],
      [48, 68, 4],
    ]
      .map(([x, y, a]) =>
        G(
          x,
          y,
          a,
          1,
          ((d) => drop(d) + P(d, "#c42a2f"))(
            "M0 20C-14 10-19-4-12-11C-6-16 6-16 12-11C19-4 14 10 0 20Z",
          ) +
            many(10, () => E(R(-9, 9), R(-7, 10), 0.9, 1.4, "#f3d27a")) +
            many(5, (i) => G(0, -12, i * 36 - 72, 0.6, leaf("#5d8a3c"))),
        ),
      )
      .join(""),
  blueberries: () => balls("#3f4f7e", 7, 20),
  mango: () => {
    const d = "M12 54C12 32 36 18 58 20C80 22 92 38 86 56C80 74 58 84 38 80C20 76 12 68 12 54Z";
    return (
      slab(d, "#e0912f") +
      P("M12 54C12 32 36 18 58 20C44 28 30 46 32 78C18 74 12 66 12 54Z", "#c9552e") +
      L("M58 30Q72 32 77 44", "#fbe3a6", 4)
    );
  },
  driedfruit: () => balls("#6b2f22", 4.6, 34),
  almonds: () =>
    bowl(
      C(50, 50, 33, "#7c4f2a") +
        many(20, () => {
          const [x, y] = inC(26);
          return G(
            x,
            y,
            R(360),
            1,
            P("M0-8C5-4 5 4 0 7C-5 4-5-4 0-8Z", pick(["#b0743f", "#c08650", "#9d6433"])) +
              L("M0-5V5", "#8a552a", 0.8),
          );
        }),
    ),
  nuts: () => balls("#c9995c", 6, 22),
  glass: () =>
    `<circle cx="53" cy="56" r="36" ${SH}/>` +
    C(50, 50, 36, "#dfe8ea") +
    C(50, 50, 31, "#5d1830") +
    C(50, 50, 31, "url(#lq)") +
    L("M30 42Q34 31 45 28", "#fff", 3),
};

const white = "#fbf8f0";
export const RAW = {
  // Meat and fish
  "raw-ribs": () => D.ribs("#8f3a2c"),
  "raw-brisket": () => D.brisket("#7a2e22"),
  "raw-porterhouse": () => D.steak("#b23a34", 1),
  "raw-steak": () => D.steak("#b23a34"),
  "raw-roast": N.roast,
  "diced-meat": N.diced,
  "raw-chicken": () => D.chicken("#f0b998"),
  drumsticks: N.drumsticks,
  ham: () => D.ham("#e0858a"),
  cutlets: D.cutlet,
  bacon: D.bacon,
  pepperoni: () => D.slices("#c0392b"),
  chorizo: () => D.slices("#b3432c"),
  sausages: N.sausages,
  mince: () => D.mince(),
  meatballs: () => balls("#9a5636", 10, 9),
  prawns: D.prawns,
  salmon: () => N.fillet("#e8825c", "#f6b79c"),
  fish: () => N.fillet("#e9e2d6", "#cfc4b2"),
  // Liquids
  water: () => liquid("#bfe0ee"),
  oil: () => liquid("#d9b53c"),
  "melted-fat": () => liquid("#e9d9ad"),
  vinegar: () => liquid("#e6d79a"),
  "dark-vinegar": () => liquid("#4a1f1a"),
  stock: () => liquid("#b9772f"),
  "soy-sauce": () => liquid("#2e1710"),
  "lemon-juice": () => liquid("#f3dd6a"),
  "orange-juice": () => liquid("#f0a032"),
  "apple-juice": () => liquid("#c98a35"),
  honey: () => liquid("#e0981a"),
  syrup: () => liquid("#8f461c"),
  milk: () => liquid("#fbf6ea"),
  cream: () => liquid("#f8efdb"),
  "clear-spirit": () => liquid("#dceef5"),
  "dark-spirit": () => liquid("#a5602a"),
  "coffee-liqueur": () => liquid("#4a2416"),
  "red-wine": N.glass,
  "white-wine": () => liquid("#ecdf9e"),
  vanilla: () => liquid("#4b2714"),
  // Sauces and pastes
  "bbq-sauce": () => paste("#5a1f14"),
  "tomato-sauce": () => paste("#cf3f2a"),
  "tomato-paste": () => paste("#b92b1c"),
  "sweet-sauce": () => paste("#d8482a"),
  "chilli-sauce": () => paste("#b82f1b"),
  mustard: () => paste("#dfa21f"),
  "white-sauce": () => paste("#f8f1e0"),
  pesto: () => paste("#5f7d2f"),
  "curry-paste": () => paste("#b9571f"),
  "nut-paste": () => paste("#c39057"),
  jam: () => paste("#8e1f35"),
  chimichurri: () => herb("#5f8f3d"),
  // Dairy and eggs
  butter: () => D.butter("#f6d364"),
  cheese: () => D.cheese("#f4c64e"),
  "cheese-slices": () => D.csl("#f3cf72"),
  "grated-cheese": () => D.shred("#f3cf72"),
  feta: () => N.cubes("#faf7ef"),
  mozzarella: N.mozzarella,
  tofu: () => N.cubes("#f1e6cd"),
  eggs: D.egg,
  "egg-yolks": D.yolk,
  // Spices and dry things
  salt: () => powder(white),
  pepper: () => powder("#2f2a28"),
  "white-powder": () => powder("#f7efdf"),
  "white-sugar": () => powder("#fdfcf9"),
  "brown-sugar": () => powder("#a8693a"),
  paprika: () => powder("#b93f1d"),
  "chilli-powder": () => powder("#9f2a17"),
  "chilli-flakes": () => bits("#b5261b", 46, 4, 2.5, 1),
  "garlic-powder": () => powder("#ead9ae"),
  "onion-powder": () => powder("#d9b380"),
  "brown-spice": () => powder("#9a6031"),
  "yellow-spice": () => powder("#d39a1e"),
  sumac: () => powder("#8e2f4a"),
  rub: () => powder("#a4532b"),
  cocoa: () => powder("#4d2a1a"),
  seeds: () => bits("#e8d8b0", 90, 3.4, 2, 1),
  "dark-seeds": () => bits("#8a6434", 70, 4.2, 1.8, 0.9),
  cloves: () => bits("#4a2b1c", 30, 7, 2.5, 1),
  "cinnamon-sticks": N.sticks,
  "star-anise": N.staranise,
  "bay-leaves": N.bay,
  "dried-herbs": () => bits("#7c8a4a", 60, 5, 2, 1),
  yeast: () => bits("#cfae7c", 60, 3, 2, 1),
  breadcrumbs: () => bits("#dca35a", 60, 4, 3, 1),
  "wood-pellets": () => bits("#b98b5a", 34, 11, 4.5, 2),
  // Vegetables and herbs
  garlic: D.garlic,
  ginger: () => D.ginger("#dcb56a"),
  onion: () => D.onion("#c98f4f"),
  "red-onion": N.redonion,
  "spring-onions": D.spring,
  carrots: () => D.carrot("#ee7d22"),
  potatoes: D.potato,
  "sweet-potato": () => N.sweet(),
  broccoli: D.brocc,
  cauliflower: N.cauliflower,
  cabbage: () => N.cabbage("#8fb25a"),
  "red-cabbage": () => N.cabbage("#6b2d5c"),
  lettuce: N.lettuce,
  capsicum: () => D.capsicum("#d63a2b"),
  "green-chilli": () => D.pepper("#5f9638"),
  "red-chilli": () => D.pepper("#c22f23"),
  mushrooms: D.mushroom,
  zucchini: D.zuc,
  cucumber: N.cucumber,
  eggplant: N.eggplant,
  tomatoes: D.tomato,
  avocado: N.avocado,
  corn: N.corn,
  peas: N.peas,
  "green-beans": N.greenbeans,
  beans: () => N.beans("#7b3326"),
  chickpeas: () => balls("#dcb777", 5.5, 26),
  lentils: N.lentils,
  pumpkin: N.pumpkin,
  beetroot: N.beetroot,
  celery: N.celery,
  asparagus: N.asparagus,
  olives: D.olive,
  "leafy-herbs": () => herb("#4f8f3c"),
  greens: () => herb("#3f7434"),
  "woody-herbs": () => sprig("#5f8a46"),
  // Bread, pasta and grains
  spaghetti: () => D.pasta("#ecca74"),
  penne: N.penne,
  ravioli: D.ravioli,
  noodles: N.noodles,
  rice: N.rice,
  grains: () => N.grains("#dcc084"),
  tortillas: N.tortillas,
  rolls: () => D.bread("#d0954c"),
  bun: N.bun,
  bread: N.loaf,
  dough: D.dough,
  pastry: N.pastry,
  // Fruit, nuts and sweet things
  lemon: () => citrus("#f7cf1d"),
  lime: () => citrus("#8fbe3a"),
  orange: () => citrus("#f59a23"),
  apple: N.apple,
  pear: N.pear,
  banana: N.banana,
  strawberries: N.strawberries,
  blueberries: N.blueberries,
  raspberries: () => D.berry("#c41f4b"),
  mango: N.mango,
  pineapple: () => D.pine("#f5c731"),
  "dried-fruit": N.driedfruit,
  macadamias: () => balls("#e5cc98", 7.5, 15),
  almonds: N.almonds,
  nuts: N.nuts,
  coconut: () => D.shred("#f7f1e6"),
  chocolate: () => D.choc("#3c1f16"),
  "milk-chocolate": () => D.choc("#8a5433"),
  "white-chocolate": () => D.choc("#ecdcb4"),
  marshmallows: D.marsh,
  biscuits: () => D.bisc("#d8a45c"),
  espresso: D.cup,
  ice: D.ice,
  // For a whisk, a board and so on
  tools: D.tool,
  // For anything without a drawing. The site fills it with the ingredient's own colour.
  "empty-bowl": () => pinch(""),
};

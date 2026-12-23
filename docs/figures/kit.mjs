// 図を描く道具。どれも SVG の断片（文字列）を返す。色・文字の大きさ・余白の決まりは、ここだけに書く。
// 文字が枠からはみ出したら、その場で止める（出来た図を目で探さなくて済むように）

/** 色。題材ごとに palette() で差し替える。main 4 段・accent 1 つで足りるように図を組む */
export const C = {
  ink: "#2A2338",
  sub: "#6B6478",
  faint: "#BDB6C8",
  rule: "#E4DFD5",
  /** 図の地。撮った絵の背景も、この色に寄せる */
  paper: "#F6F4EF",
  card: "#FFFFFF",
  // 主役の 1 系統。薄い順
  mainSoft: "#E9E2F5",
  mainLight: "#CDBBEA",
  mainMid: "#8F70C8",
  main: "#47297F",
  /** いちばん見せたい線や点。文字にする時は accentText */
  accent: "#E3A72F",
  accentText: "#96690A",
  /** 外から来るもの */
  other: "#2F8C86",
  otherSoft: "#DCEDEA",
  /** 困っている所・悪い例 */
  warn: "#E38B7A",
  warnText: "#B4523F",
};
/** 題材の色に替える。替えたい色だけを渡す */
export const palette = (colors) => {
  for (const k of Object.keys(colors)) if (!(k in C)) throw new Error(`無い色の名前: ${k}`);
  Object.assign(C, colors);
};

/** 文字の幅の見込み。半角は、少し広めに見る。本当の幅は raster.mjs が測る */
export const widthOf = (s, size) => [...s].reduce((w, c) => w + (c.charCodeAt(0) >= 0x2000 ? 1 : /[mwMW@%]/.test(c) ? 0.95 : /[A-Z]/.test(c) ? 0.7 : /[iljtfr.,:;|!'() ]/.test(c) ? 0.4 : 0.6), 0) * size;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 文字。o: size・anchor・bold・fill・max（これより広ければ止める） */
export function text(x, y, s, o = {}) {
  const size = o.size ?? 13;
  if (o.max !== undefined && widthOf(s, size) > o.max) throw new Error(`文字が枠からはみ出す（${Math.round(widthOf(s, size))} > ${o.max}）: ${s}`);
  return `<text x="${r(x)}" y="${r(y)}" text-anchor="${o.anchor ?? "start"}" dominant-baseline="central" font-size="${size}"${o.bold ? ' font-weight="700"' : ""} fill="${o.fill ?? C.ink}">${esc(s)}</text>`;
}
/** 説明の文。行を並べる */
export const note = (x, y, lines, o = {}) => lines.map((l, i) => text(x, y + i * 19, l, { size: 12.5, fill: C.sub, ...o })).join("");

/** 番号の付いた見出し。x は左の端 */
export function head(x, y, n, title, max) {
  if (n === null) return text(x, y, title, { bold: true, size: 15, max });
  return `<circle cx="${x + 11}" cy="${y}" r="11" fill="${C.main}"/>` + text(x + 11, y + 0.5, String(n), { anchor: "middle", bold: true, size: 12, fill: "#fff" }) + text(x + 30, y, title, { bold: true, size: 15, max: max && max - 30 });
}

/** 白い札 */
export const panel = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 14}" fill="${o.fill ?? C.card}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="1.5"` : ""}${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;

/** 見出しと説明の入った札。文字は左に揃える */
export function box(x, y, w, h, title, lines = [], o = {}) {
  const pad = o.pad ?? 18;
  const top = y + h / 2 - (lines.length * 19) / 2;
  if ((lines.length + 1) * 19 + 10 > h) throw new Error(`行が札に入らない: ${title}`);
  return panel(x, y, w, h, o) + text(x + pad, top, title, { bold: true, size: 15, fill: o.ink, max: w - pad - 8 }) + lines.map((l, i) => text(x + pad, top + 21 + i * 19, l, { size: 12.5, fill: o.sub ?? C.sub, max: w - pad - 8 })).join("");
}

/** 矢印。角は丸く、先は塗った三角。halo を付けると、ほかの線をまたぐ所を、地の色で抜く */
export function arrow(pts, color = C.faint, o = {}) {
  const w = o.width ?? 2;
  const [ax, ay] = pts[pts.length - 2];
  const [bx, by] = pts[pts.length - 1];
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const [ux, uy] = [(bx - ax) / len, (by - ay) / len];
  const size = 4 + w * 2.4;
  const base = [bx - ux * size, by - uy * size];
  const way = [...pts.slice(0, -1), base];
  let d = `M${r(way[0][0])} ${r(way[0][1])}`;
  for (let i = 1; i < way.length - 1; i++) {
    const [p, q, s] = [way[i - 1], way[i], way[i + 1]];
    const c1 = Math.hypot(q[0] - p[0], q[1] - p[1]), c2 = Math.hypot(s[0] - q[0], s[1] - q[1]);
    const k = Math.min(10, c1 / 2, c2 / 2);
    d += `L${r(q[0] - ((q[0] - p[0]) / c1) * k)} ${r(q[1] - ((q[1] - p[1]) / c1) * k)}Q${r(q[0])} ${r(q[1])} ${r(q[0] + ((s[0] - q[0]) / c2) * k)} ${r(q[1] + ((s[1] - q[1]) / c2) * k)}`;
  }
  d += `L${r(base[0])} ${r(base[1])}`;
  const side = size * 0.62;
  return (
    (o.halo ? `<path d="${d}" fill="none" stroke="${C.paper}" stroke-width="${w + 6}"/>` : "") +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${o.dashed ? ' stroke-dasharray="2 6"' : ""}/>` +
    `<path d="M${r(bx)} ${r(by)}L${r(base[0] - uy * side)} ${r(base[1] + ux * side)}L${r(base[0] + uy * side)} ${r(base[1] - ux * side)}Z" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="round"/>`
  );
}

export const line = (a, b, color = C.faint, width = 1.5, dash = "") =>
  `<line x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(b[0])}" y2="${r(b[1])}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
export const dot = (p, radius, fill, stroke = "") => `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="${r(radius)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ""}/>`;
export const poly = (pts, o = {}) =>
  `<path d="M${pts.map((p) => `${r(p[0])} ${r(p[1])}`).join("L")}${o.closed ? "Z" : ""}" fill="${o.fill ?? "none"}"${o.opacity !== undefined && o.opacity < 1 ? ` fill-opacity="${o.opacity}"` : ""}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${r(o.width ?? 2)}" stroke-linejoin="round" stroke-linecap="round"` : ""}${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;

/** 引き出し線の付いた名札。at が指す所、to が文字の端。max は文字の幅の上限 */
export function callout(at, to, title, sub = "", o = {}) {
  const anchor = o.anchor ?? "start";
  const dx = anchor === "start" ? 10 : anchor === "end" ? -10 : 0;
  const c = o.line ?? C.ink;
  return (
    line(to, at, c, 1.2) + dot(at, 3.5, c) +
    text(to[0] + dx, to[1] - (sub ? 9 : 0), title, { anchor, bold: true, size: 14, fill: o.ink, max: o.max }) +
    (sub ? text(to[0] + dx, to[1] + 11, sub, { anchor, size: 12.5, fill: o.sub ?? C.sub, max: o.max }) : "")
  );
}

/** 図 1 枚（SVG）。alt は、読み上げと、絵が出ない時の説明 */
export function figure(w, h, title, alt, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'Noto Sans JP','Hiragino Sans','Yu Gothic UI',Meiryo,sans-serif" role="img">
<title>${esc(title)}</title>
<desc>${esc(alt)}</desc>
<rect width="${w}" height="${h}" rx="16" fill="${C.paper}"/>
${body}
</svg>
`;
}

export function r(v) {
  if (!Number.isFinite(v)) throw new Error("数でない値を描こうとした");
  return Math.round(v * 10) / 10;
}

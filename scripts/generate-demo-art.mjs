// নমুনা পণ্য ও ব্যানারের মৌলিক SVG ইলাস্ট্রেশন তৈরি করে public/demo ফোল্ডারে রাখে।
// চালাতে: node scripts/generate-demo-art.mjs
import { mkdirSync, writeFileSync } from "fs";

const OUT = new URL("../public/demo/", import.meta.url);
mkdirSync(OUT, { recursive: true });

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
const shadow = (cx = 300, cy = 520, rx = 170) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="18" fill="#000" opacity=".08"/>`;

// ---------- আঁকার ফাংশন (৬০০×৬০০ ক্যানভাসে) ----------
const draw = {
  headphones: (c) => `
    <path d="M170 330 V270 a130 130 0 0 1 260 0 V330" fill="none" stroke="${shade(c, -0.12)}" stroke-width="30" stroke-linecap="round"/>
    <path d="M170 330 V270 a130 130 0 0 1 260 0 V330" fill="none" stroke="${c}" stroke-width="18" stroke-linecap="round"/>
    <rect x="130" y="300" width="90" height="160" rx="40" fill="${c}"/><rect x="190" y="320" width="40" height="120" rx="18" fill="${shade(c, -0.18)}"/>
    <rect x="380" y="300" width="90" height="160" rx="40" fill="${c}"/><rect x="370" y="320" width="40" height="120" rx="18" fill="${shade(c, -0.18)}"/>
    <rect x="146" y="330" width="10" height="70" rx="5" fill="#fff" opacity=".35"/><rect x="396" y="330" width="10" height="70" rx="5" fill="#fff" opacity=".35"/>`,
  earbuds: (c) => `
    <rect x="190" y="290" width="220" height="190" rx="70" fill="${c}"/><path d="M190 360 h220" stroke="${shade(c, -0.15)}" stroke-width="4"/>
    <circle cx="300" cy="420" r="8" fill="#7BD88F"/>
    <g transform="translate(205 150) rotate(-15)"><circle cx="40" cy="40" r="40" fill="${c}"/><rect x="28" y="60" width="26" height="90" rx="13" fill="${c}"/><circle cx="40" cy="40" r="20" fill="${shade(c, -0.25)}"/></g>
    <g transform="translate(320 140) rotate(15)"><circle cx="40" cy="40" r="40" fill="${c}"/><rect x="28" y="60" width="26" height="90" rx="13" fill="${c}"/><circle cx="40" cy="40" r="20" fill="${shade(c, -0.25)}"/></g>`,
  smartwatch: (c) => `
    <rect x="245" y="90" width="110" height="160" rx="30" fill="${c}"/><rect x="245" y="350" width="110" height="170" rx="30" fill="${c}"/>
    <rect x="200" y="180" width="200" height="240" rx="56" fill="#22272B"/><rect x="218" y="198" width="164" height="204" rx="44" fill="#0F1417"/>
    <rect x="400" y="250" width="16" height="50" rx="8" fill="#22272B"/>
    <text x="300" y="300" text-anchor="middle" font-family="Arial" font-weight="700" font-size="52" fill="#fff">10:09</text>
    <rect x="250" y="325" width="100" height="10" rx="5" fill="#7BD88F"/><rect x="250" y="345" width="62" height="10" rx="5" fill="#5BC0EB"/>`,
  speaker: (c) => `
    <rect x="200" y="140" width="200" height="340" rx="90" fill="${c}"/><rect x="200" y="140" width="200" height="340" rx="90" fill="url(#g)" opacity=".25"/>
    ${Array.from({ length: 7 }, (_, r) => Array.from({ length: 5 }, (_, k) => `<circle cx="${245 + k * 28}" cy="${200 + r * 30}" r="6" fill="${shade(c, -0.25)}"/>`).join("")).join("")}
    <rect x="250" y="420" width="100" height="18" rx="9" fill="${shade(c, -0.25)}"/><circle cx="300" cy="429" r="5" fill="#fff"/>`,
  powerbank: (c) => `
    <rect x="190" y="160" width="220" height="320" rx="36" fill="${c}"/><rect x="210" y="180" width="180" height="280" rx="24" fill="${shade(c, 0.06)}"/>
    ${[0, 1, 2, 3].map((i) => `<circle cx="${255 + i * 30}" cy="420" r="8" fill="${i < 3 ? "#7BD88F" : "#d1d5db"}"/>`).join("")}
    <rect x="270" y="150" width="60" height="14" rx="5" fill="#333"/>
    <path d="M305 250 l-35 60 h30 l-10 55 l45 -70 h-32 z" fill="#FFD166"/>`,
  tshirt: (c) => `
    <path d="M220 120 Q300 160 380 120 L480 170 L440 260 L400 240 V480 H200 V240 L160 260 L120 170 Z" fill="${c}"/>
    <path d="M220 120 Q300 175 380 120" fill="none" stroke="${shade(c, -0.18)}" stroke-width="10"/>
    <path d="M200 240 V480 H215 V250 Z" fill="#000" opacity=".06"/>`,
  shirt: (c) => `
    <path d="M225 115 L300 150 L375 115 L470 165 L500 420 L455 430 L420 250 V490 H180 V250 L145 430 L100 420 L130 165 Z" fill="${c}"/>
    <path d="M225 115 L262 190 L300 150 L338 190 L375 115" fill="${shade(c, 0.08)}" stroke="${shade(c, -0.15)}" stroke-width="5"/>
    <path d="M300 150 V490" stroke="${shade(c, -0.15)}" stroke-width="4"/>
    ${[230, 290, 350, 410].map((y) => `<circle cx="314" cy="${y}" r="6" fill="${shade(c, -0.25)}"/>`).join("")}
    <rect x="215" y="270" width="56" height="44" rx="6" fill="none" stroke="${shade(c, -0.15)}" stroke-width="4"/>`,
  panjabi: (c) => `
    <path d="M235 95 L300 120 L365 95 L455 140 L490 360 L448 368 L415 220 V540 H185 V220 L152 368 L110 360 L145 140 Z" fill="${c}"/>
    <path d="M270 100 Q300 125 330 100 L325 85 Q300 98 275 85 Z" fill="${shade(c, -0.15)}"/>
    <rect x="290" y="115" width="20" height="160" rx="6" fill="${shade(c, 0.1)}" stroke="${shade(c, -0.2)}" stroke-width="3"/>
    ${[145, 185, 225].map((y) => `<circle cx="300" cy="${y}" r="6" fill="#C9A227"/>`).join("")}
    <path d="M185 500 H415" stroke="${shade(c, -0.15)}" stroke-width="5" stroke-dasharray="10 8"/>`,
  sneaker: (c) => `
    <path d="M95 380 C95 320 140 300 175 270 L250 215 C275 200 300 215 305 240 C330 265 380 285 440 300 C500 315 515 345 510 385 Z" fill="${c}"/>
    <path d="M90 380 H515 C520 410 505 430 480 430 H120 C95 430 85 410 90 380 Z" fill="#fff" stroke="#e5e7eb" stroke-width="4"/>
    <path d="M90 405 H515" stroke="${shade(c, -0.1)}" stroke-width="6"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${235 + i * 22} ${245 + i * 8} l40 22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`).join("")}
    <path d="M175 270 C200 320 260 345 330 330" fill="none" stroke="${shade(c, -0.18)}" stroke-width="6"/>`,
  handbag: (c) => `
    <path d="M220 230 V200 a80 80 0 0 1 160 0 V230" fill="none" stroke="${shade(c, -0.2)}" stroke-width="22" stroke-linecap="round"/>
    <path d="M150 240 H450 L480 470 Q482 490 460 490 H140 Q118 490 120 470 Z" fill="${c}"/>
    <path d="M150 240 H450 L440 320 Q300 360 160 320 Z" fill="${shade(c, -0.1)}"/>
    <rect x="280" y="315" width="40" height="34" rx="6" fill="#C9A227"/>`,
  backpack: (c) => `
    <path d="M250 150 a50 50 0 0 1 100 0" fill="none" stroke="${shade(c, -0.2)}" stroke-width="18"/>
    <rect x="170" y="150" width="260" height="350" rx="90" fill="${c}"/>
    <rect x="215" y="330" width="170" height="130" rx="34" fill="${shade(c, -0.12)}"/>
    <path d="M215 370 H385" stroke="${shade(c, -0.25)}" stroke-width="5"/><rect x="285" y="355" width="30" height="10" rx="5" fill="#ddd"/>
    <path d="M220 200 Q300 230 380 200" fill="none" stroke="${shade(c, -0.18)}" stroke-width="5"/>`,
  sunglasses: (c) => `
    <path d="M110 250 Q300 220 490 250" fill="none" stroke="#2b2b2b" stroke-width="14"/>
    <path d="M115 250 Q110 370 200 370 Q285 370 280 255 Z" fill="${c}"/><path d="M485 250 Q490 370 400 370 Q315 370 320 255 Z" fill="${c}"/>
    <path d="M280 260 Q300 240 320 260" fill="none" stroke="#2b2b2b" stroke-width="12"/>
    <path d="M150 275 Q170 270 175 300" stroke="#fff" stroke-width="10" opacity=".35" fill="none" stroke-linecap="round"/>
    <path d="M355 275 Q375 270 380 300" stroke="#fff" stroke-width="10" opacity=".35" fill="none" stroke-linecap="round"/>`,
  perfume: (c) => `
    <rect x="270" y="120" width="60" height="50" rx="8" fill="#C9A227"/><rect x="285" y="165" width="30" height="35" fill="#B48A1E"/>
    <rect x="190" y="200" width="220" height="290" rx="40" fill="${c}" opacity=".9"/>
    <rect x="210" y="220" width="40" height="240" rx="20" fill="#fff" opacity=".3"/>
    <rect x="245" y="300" width="110" height="80" rx="8" fill="#fff" opacity=".85"/>
    <text x="300" y="350" text-anchor="middle" font-family="Georgia" font-size="28" fill="#333">KH</text>`,
  serum: (c) => `
    <rect x="272" y="95" width="56" height="90" rx="26" fill="#2b2b2b"/><rect x="262" y="175" width="76" height="40" rx="8" fill="#C9A227"/>
    <rect x="215" y="210" width="170" height="280" rx="34" fill="${c}"/>
    <rect x="232" y="225" width="26" height="240" rx="13" fill="#fff" opacity=".25"/>
    <rect x="240" y="300" width="120" height="110" rx="8" fill="#FBF6EE"/>
    <text x="300" y="350" text-anchor="middle" font-family="Arial" font-weight="700" font-size="30" fill="#333">C</text>
    <rect x="262" y="370" width="76" height="8" rx="4" fill="#bbb"/>`,
  cream: (c) => `
    <rect x="160" y="210" width="280" height="80" rx="20" fill="${shade(c, -0.15)}"/>
    <path d="M170 285 H430 V440 Q430 480 390 480 H210 Q170 480 170 440 Z" fill="${c}"/>
    <rect x="215" y="330" width="170" height="90" rx="12" fill="#fff" opacity=".8"/>
    <text x="300" y="385" text-anchor="middle" font-family="Georgia" font-size="30" fill="#555">Cream</text>`,
  lamp: (c) => `
    <path d="M200 120 H400 L450 290 H150 Z" fill="${c}"/><path d="M200 120 H260 L230 290 H150 Z" fill="#fff" opacity=".2"/>
    <rect x="292" y="290" width="16" height="170" fill="#8B6B4A"/>
    <ellipse cx="300" cy="480" rx="110" ry="26" fill="#6B4F35"/>
    <ellipse cx="300" cy="300" rx="120" ry="14" fill="#FFE8A3" opacity=".7"/>`,
  mug: (c) => `
    <path d="M410 270 a60 60 0 0 1 0 120" fill="none" stroke="${c}" stroke-width="28"/>
    <rect x="170" y="220" width="250" height="260" rx="34" fill="${c}"/>
    <rect x="195" y="240" width="22" height="210" rx="11" fill="#fff" opacity=".25"/>
    <path d="M250 190 q-20 -30 0 -60 q20 -30 0 -60 M300 190 q-20 -30 0 -60 q20 -30 0 -60" fill="none" stroke="#bbb" stroke-width="8" stroke-linecap="round" opacity=".6"/>
    <path d="M260 340 c0 -30 40 -30 40 0 c0 -30 40 -30 40 0 c0 30 -40 55 -40 60 c0 -5 -40 -30 -40 -60z" fill="#fff" opacity=".8"/>`,
  plant: (c) => `
    <path d="M300 300 C250 200 180 190 150 140 C220 130 290 190 300 300 Z" fill="#3E7B57"/>
    <path d="M300 300 C340 190 420 170 460 130 C450 220 360 260 300 300 Z" fill="#4C9A6B"/>
    <path d="M300 300 C300 200 290 130 300 80 C330 140 330 220 300 300 Z" fill="#2F6B4A"/>
    <path d="M200 300 H400 L375 490 H225 Z" fill="${c}"/><rect x="190" y="290" width="220" height="34" rx="10" fill="${shade(c, -0.12)}"/>`,
  cushion: (c) => `
    <path d="M140 160 Q300 130 460 160 Q490 300 460 440 Q300 470 140 440 Q110 300 140 160 Z" fill="${c}"/>
    <path d="M165 185 Q300 160 435 185 Q460 300 435 415 Q300 440 165 415 Q140 300 165 185 Z" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="12 10" opacity=".7"/>
    <path d="M300 230 l25 50 55 8 -40 38 10 55 -50 -26 -50 26 10 -55 -40 -38 55 -8z" fill="#fff" opacity=".55"/>`,
  football: (c) => `
    <circle cx="300" cy="300" r="190" fill="#fff" stroke="#ddd" stroke-width="6"/>
    <path d="M300 230 l66 48 -25 78 h-82 l-25 -78z" fill="${c}"/>
    <path d="M300 110 l40 35 -15 45 h-50 l-15 -45z M490 300 l-35 30 -45 -15 v-50 l45 -15z M110 300 l35 -30 45 15 v50 l-45 15z M190 455 l15 -45 50 0 15 45 -40 30z M410 455 l-15 -45 -50 0 -15 45 40 30z" fill="${c}"/>`,
  dumbbell: (c) => `
    <rect x="180" y="285" width="240" height="30" rx="12" fill="#9CA3AF"/>
    <rect x="120" y="190" width="70" height="220" rx="18" fill="${c}"/><rect x="80" y="225" width="50" height="150" rx="14" fill="${shade(c, -0.12)}"/>
    <rect x="410" y="190" width="70" height="220" rx="18" fill="${c}"/><rect x="470" y="225" width="50" height="150" rx="14" fill="${shade(c, -0.12)}"/>`,
  yogamat: (c) => `
    <path d="M180 420 L430 270 L520 330 L270 480 Z" fill="${shade(c, 0.1)}"/>
    <circle cx="200" cy="330" r="110" fill="${c}"/><circle cx="200" cy="330" r="80" fill="${shade(c, -0.1)}"/>
    <circle cx="200" cy="330" r="50" fill="${c}"/><circle cx="200" cy="330" r="22" fill="${shade(c, -0.15)}"/>
    <path d="M200 220 L450 210" stroke="${c}" stroke-width="0"/>`,
  blocks: () => `
    <rect x="150" y="340" width="150" height="130" rx="12" fill="#EF6F6C"/><rect x="300" y="340" width="150" height="130" rx="12" fill="#5BC0EB"/>
    <rect x="225" y="210" width="150" height="130" rx="12" fill="#FDE74C"/>
    ${[[185, 340], [255, 340], [335, 340], [405, 340], [260, 210], [330, 210]].map(([x, y]) => `<rect x="${x - 22}" y="${y - 22}" width="44" height="24" rx="8" fill="#000" opacity=".12"/>`).join("")}
    <text x="225" y="425" text-anchor="middle" font-family="Arial" font-weight="700" font-size="56" fill="#fff">K</text>
    <text x="375" y="425" text-anchor="middle" font-family="Arial" font-weight="700" font-size="56" fill="#fff">H</text>`,
  teddy: (c) => `
    <circle cx="210" cy="150" r="50" fill="${c}"/><circle cx="390" cy="150" r="50" fill="${c}"/>
    <circle cx="210" cy="150" r="25" fill="${shade(c, 0.15)}"/><circle cx="390" cy="150" r="25" fill="${shade(c, 0.15)}"/>
    <ellipse cx="300" cy="400" rx="140" ry="110" fill="${c}"/><circle cx="300" cy="220" r="110" fill="${c}"/>
    <ellipse cx="300" cy="255" rx="50" ry="38" fill="${shade(c, 0.18)}"/><circle cx="300" cy="240" r="12" fill="#3a2a1e"/>
    <circle cx="260" cy="200" r="11" fill="#3a2a1e"/><circle cx="340" cy="200" r="11" fill="#3a2a1e"/>
    <ellipse cx="300" cy="410" rx="70" ry="60" fill="${shade(c, 0.15)}"/>
    <path d="M250 300 q50 30 100 0 l-15 30 h-70z" fill="#EF6F6C"/>`,
  book: (c) => `
    <path d="M160 140 H420 a20 20 0 0 1 20 20 V480 H180 a20 20 0 0 1 -20 -20 Z" fill="${c}"/>
    <path d="M180 480 H440 V500 H180 a20 20 0 0 1 0 -20 Z" fill="#F5F0E6"/>
    <rect x="160" y="140" width="34" height="340" fill="${shade(c, -0.15)}"/>
    <rect x="240" y="210" width="150" height="14" rx="7" fill="#fff" opacity=".9"/><rect x="255" y="240" width="120" height="10" rx="5" fill="#fff" opacity=".6"/>
    <circle cx="315" cy="350" r="45" fill="#fff" opacity=".18"/>`,
  notebook: (c) => `
    <rect x="180" y="120" width="250" height="360" rx="18" fill="${c}"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="180" cy="${150 + i * 38}" r="10" fill="none" stroke="#9CA3AF" stroke-width="6"/>`).join("")}
    <rect x="385" y="120" width="22" height="360" fill="${shade(c, -0.15)}"/>
    <rect x="235" y="190" width="120" height="70" rx="8" fill="#fff" opacity=".85"/>
    <rect x="250" y="210" width="90" height="8" rx="4" fill="#aaa"/><rect x="250" y="232" width="60" height="8" rx="4" fill="#ccc"/>`,
  petbowl: (c) => `
    <ellipse cx="300" cy="300" rx="180" ry="40" fill="${shade(c, -0.15)}"/>
    <path d="M120 300 H480 L440 440 Q436 460 410 460 H190 Q164 460 160 440 Z" fill="${c}"/>
    ${[[230, 290], [270, 282], [310, 292], [350, 284], [390, 292], [255, 300], [330, 302]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#A86B3C"/>`).join("")}
    <path d="M280 380 a12 12 0 1 1 1 0 M320 380 a12 12 0 1 1 1 0" fill="#fff" opacity=".6"/>
    <circle cx="275" cy="390" r="10" fill="#fff" opacity=".6"/><circle cx="325" cy="390" r="10" fill="#fff" opacity=".6"/><ellipse cx="300" cy="415" rx="22" ry="17" fill="#fff" opacity=".6"/>`,
  petball: (c) => `
    <path d="M150 400 C200 300 250 250 330 230" fill="none" stroke="#C9A227" stroke-width="22" stroke-linecap="round"/>
    <circle cx="380" cy="260" r="120" fill="${c}"/>
    <path d="M270 210 Q380 300 490 220 M280 330 Q380 240 480 320" fill="none" stroke="#fff" stroke-width="12" opacity=".8"/>
    <circle cx="150" cy="410" r="30" fill="#C9A227"/>`,
};

function product(file, kind, color, bg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<radialGradient id="bg" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${shade(bg, 0.04)}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs>
<rect width="600" height="600" fill="url(#bg)"/>${shadow()}${draw[kind](color)}</svg>`;
  writeFileSync(new URL(file, OUT), svg);
}

// স্বচ্ছ ব্যাকগ্রাউন্ডের ছবি (প্রচার ব্যানারের জন্য)
function cutout(file, kind, color) {
  writeFileSync(new URL(file, OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs>${shadow()}${draw[kind](color)}</svg>`);
}

export const ART = [
  ["headphones-black.svg", "headphones", "#2F3337", "#EEF0EE"],
  ["headphones-green.svg", "headphones", "#4C7A5F", "#EAF0E6"],
  ["earbuds.svg", "earbuds", "#F4F4F2", "#E6EEF5"],
  ["smartwatch-black.svg", "smartwatch", "#2F3337", "#EFEAF6"],
  ["smartwatch-green.svg", "smartwatch", "#3E6B54", "#EAF0E6"],
  ["speaker.svg", "speaker", "#3E6B54", "#F6EBDD"],
  ["powerbank.svg", "powerbank", "#2F3337", "#E6EEF5"],
  ["tshirt-green.svg", "tshirt", "#4C7A5F", "#F6EBDD"],
  ["tshirt-white.svg", "tshirt", "#F7F7F5", "#E6EEF5"],
  ["tshirt-navy.svg", "tshirt", "#24365C", "#EAF0E6"],
  ["shirt-olive.svg", "shirt", "#6B7B4F", "#F3EFE6"],
  ["shirt-blue.svg", "shirt", "#9DB8D6", "#F6EBDD"],
  ["panjabi-cream.svg", "panjabi", "#EFE3C8", "#E9F0E8"],
  ["panjabi-maroon.svg", "panjabi", "#7A2E3A", "#F6EBDD"],
  ["sneaker-white.svg", "sneaker", "#ECECEA", "#E6EEF5"],
  ["sneaker-green.svg", "sneaker", "#3E6B54", "#F3EFE6"],
  ["handbag-green.svg", "handbag", "#2F5D46", "#F7E6EA"],
  ["handbag-tan.svg", "handbag", "#B07A4A", "#EAF0E6"],
  ["backpack.svg", "backpack", "#4C5E45", "#EFEAF6"],
  ["sunglasses.svg", "sunglasses", "#3B3F45", "#FBF0DC"],
  ["perfume.svg", "perfume", "#D9A6B8", "#F3EFE6"],
  ["serum.svg", "serum", "#A8642E", "#FBF0DC"],
  ["cream.svg", "cream", "#F2D8C9", "#E9F3EF"],
  ["lamp.svg", "lamp", "#E8D9B5", "#EAF0E6"],
  ["mug.svg", "mug", "#3E6B54", "#F6EBDD"],
  ["plant.svg", "plant", "#D98E6A", "#E6EEF5"],
  ["cushion.svg", "cushion", "#C9A27A", "#EFEAF6"],
  ["football.svg", "football", "#2F3337", "#EAF0E6"],
  ["dumbbell.svg", "dumbbell", "#3E6B54", "#F3EFE6"],
  ["yogamat.svg", "yogamat", "#8FB9A8", "#F7E6EA"],
  ["blocks.svg", "blocks", "", "#E6EEF5"],
  ["teddy.svg", "teddy", "#B98A5E", "#FBF0DC"],
  ["book.svg", "book", "#2F5D46", "#F6EBDD"],
  ["book-kids.svg", "book", "#EF8A5B", "#E6EEF5"],
  ["notebook.svg", "notebook", "#7A5C3E", "#EAF0E6"],
  ["petbowl.svg", "petbowl", "#5BA4C8", "#FBF0DC"],
  ["petball.svg", "petball", "#EF6F6C", "#E9F3EF"],
];

for (const [f, k, c, bg] of ART) product(f, k, c, bg);
cutout("promo-handbag.svg", "handbag", "#2F5D46");
cutout("promo-lamp.svg", "lamp", "#E8D9B5");
cutout("promo-watch.svg", "smartwatch", "#3E6B54");

// ---------- বড় ব্যানার ----------
const place = (kind, color, x, y, s, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-300 -300)">${draw[kind](color)}</g>`;
const leaf = (x, y, s, rot, fill) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C-90 -120 -60 -300 0 -380 C60 -300 90 -120 0 0 Z" fill="${fill}"/><path d="M0 0 V-370" stroke="#fff" stroke-opacity=".25" stroke-width="5"/>${[60, 120, 180, 240, 300].map((d) => `<path d="M0 -${d} L-${40 - d / 12} -${d + 40} M0 -${d} L${40 - d / 12} -${d + 40}" stroke="#fff" stroke-opacity=".18" stroke-width="4"/>`).join("")}</g>`;
const bag = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-60 -170 v-20 a60 60 0 0 1 120 0 v20" fill="none" stroke="#133A2C" stroke-width="14" stroke-linecap="round"/>
  <path d="M-130 -170 H130 L115 60 Q113 80 93 80 H-93 Q-113 80 -115 60 Z" fill="#F8F5EE"/><path d="M-130 -170 H-90 L-100 80 H-93 Q-113 80 -115 60 Z" fill="#000" opacity=".05"/>
  <text x="0" y="-55" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="46" fill="#133A2C">KH</text>
  <text x="0" y="-12" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="30" letter-spacing="4" fill="#133A2C">POINT</text>
  <path d="M0 50 c0 -28 12 -48 38 -58 c-2 32 -16 50 -38 58z" fill="#4C8B5F"/></g>`;
const gift = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-80" y="-60" width="160" height="130" rx="10" fill="#C9A27A"/><rect x="-90" y="-90" width="180" height="40" rx="8" fill="#B88D62"/>
  <rect x="-12" y="-90" width="24" height="160" fill="#133A2C"/><path d="M0 -90 c-50 -50 -80 -10 -40 0 M0 -90 c50 -50 80 -10 40 0" fill="none" stroke="#133A2C" stroke-width="12"/></g>`;

function hero(file, w, h, comp) {
  writeFileSync(new URL(file, OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="hbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3EEE4"/><stop offset="1" stop-color="#E7DFCF"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#hbg)"/>${comp}</svg>`);
}

hero("hero-banner.svg", 1600, 650, `
  <rect x="820" y="470" width="680" height="200" rx="16" fill="#D9CFBC"/>
  <rect x="820" y="470" width="680" height="20" fill="#CFC3AD"/>
  ${leaf(1460, 520, 1.25, 25, "#2F5D46")}${leaf(1330, 500, 1.05, -8, "#3E7B57")}${leaf(940, 520, 0.95, -35, "#4C8B5F")}
  ${place("plant", "#D98E6A", 1395, 412, 0.4)}
  ${bag(1150, 400, 1.15)}
  ${place("headphones", "#2F3337", 880, 420, 0.45, -8)}
  ${place("sneaker", "#ECECEA", 1035, 530, 0.4)}
  ${place("perfume", "#D9A6B8", 1255, 512, 0.3)}
  ${place("smartwatch", "#3E6B54", 1335, 535, 0.28, 12)}
  ${gift(1460, 562, 0.55)}
  <circle cx="1530" cy="90" r="160" fill="#fff" opacity=".18"/>`);

hero("hero-banner-mobile.svg", 800, 420, `
  <rect x="0" y="330" width="800" height="90" fill="#D9CFBC"/><rect x="0" y="330" width="800" height="12" fill="#CFC3AD"/>
  ${leaf(740, 380, 0.85, 22, "#2F5D46")}${leaf(70, 390, 0.75, -25, "#4C8B5F")}
  ${bag(420, 285, 0.85)}
  ${place("headphones", "#2F3337", 215, 285, 0.38, -8)}
  ${place("sneaker", "#ECECEA", 300, 355, 0.32)}
  ${place("smartwatch", "#3E6B54", 600, 335, 0.24, 12)}
  ${place("plant", "#D98E6A", 690, 270, 0.3)}
`);

console.log("ছবি তৈরি হয়েছে:", ART.length + 5);

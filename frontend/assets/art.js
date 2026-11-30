/* NeuraVox — tile illustrations. Original vector art, no copied logos or emblems.
   To use a real photo or an official specimen image instead, drop a file named <service-id>.jpg
   into assets/img/ (for example assets/img/ration.jpg). It is picked up automatically. */
(function () {
  const S = (inner) => `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
  const paper = "#fff8ec", ink = "#1b1030", soft = "rgba(27,16,48,.18)";
  const doc = (x, y, w, h, extra) => `<g transform="translate(${x} ${y}) rotate(-4 ${w / 2} ${h / 2})"><rect width="${w}" height="${h}" rx="10" fill="${paper}" stroke="rgba(0,0,0,.12)"/>${extra}</g>`;
  const lines = (x, y, n, w, g) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * (g || 12)}" width="${i % 3 === 2 ? w * .6 : w}" height="5" rx="2.5" fill="${soft}"/>`).join("");
  const stamp = (x, y, t) => `<g transform="translate(${x} ${y}) rotate(-14)"><rect x="-34" y="-11" width="68" height="22" rx="4" fill="none" stroke="#d4283c" stroke-width="2" opacity=".85"/><text x="0" y="5" font-family="sans-serif" font-size="11" font-weight="800" text-anchor="middle" fill="#d4283c" opacity=".85" letter-spacing="1.5">${t}</text></g>`;

  window.ART = {
    fire: S(`<rect x="0" y="150" width="320" height="50" fill="rgba(0,0,0,.28)"/>
      <rect x="150" y="48" width="120" height="110" rx="6" fill="#2a1438"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${164 + c * 34}" y="${62 + r * 30}" width="20" height="18" rx="3" fill="${(r + c) % 2 ? "#ffd23d" : "#4a2a5e"}"/>`).join("")).join("")}
      <path d="M178 156c-18-10-26-30-10-52 4 14 14 16 16 10 2-16-4-30 8-48 4 22 28 34 22 62-2 14-10 24-18 28 6-14-2-24-10-30 0 14-6 22-8 30z" fill="#ff7a1f"/>
      <path d="M186 156c-10-8-12-20-4-34 4 8 8 8 10 4 4 10 12 14 8 28-2 6-6 8-8 8 2-8-2-12-6-16 0 6-2 8 0 10z" fill="#ffd23d"/>
      <path d="M92 156c-12-8-16-22-6-38 3 9 9 10 11 6 2-9 0-18 6-28 3 13 17 20 13 38-2 9-8 15-14 18 3-9-1-15-6-19 0 8-2 13-4 23z" fill="#ff4b2b"/>
      <circle cx="244" cy="40" r="26" fill="rgba(255,255,255,.22)"/><circle cx="270" cy="26" r="18" fill="rgba(255,255,255,.16)"/>`),
    accident: S(`<rect x="0" y="140" width="320" height="60" fill="rgba(0,0,0,.3)"/><rect x="0" y="168" width="320" height="5" fill="rgba(255,255,255,.35)"/>
      <g transform="rotate(-8 100 130)"><rect x="40" y="104" width="116" height="38" rx="12" fill="#fff8ec"/><rect x="62" y="88" width="62" height="24" rx="9" fill="#e9dcc8"/><circle cx="68" cy="144" r="13" fill="${ink}"/><circle cx="130" cy="144" r="13" fill="${ink}"/></g>
      <g transform="rotate(10 230 130)"><rect x="176" y="100" width="110" height="42" rx="12" fill="#3d5bff"/><rect x="196" y="84" width="60" height="24" rx="9" fill="#9fb0ff"/><circle cx="202" cy="144" r="13" fill="${ink}"/><circle cx="264" cy="144" r="13" fill="${ink}"/></g>
      <path d="M160 96l8-22 8 14 12-18 2 22 18-8-12 18 16 2-18 10" fill="#ffd23d" stroke="#ff7a1f" stroke-width="3" stroke-linejoin="round"/>`),
    police: S(`<path d="M160 22l70 26v50c0 36-28 62-70 80-42-18-70-44-70-80V48z" fill="#fff8ec" opacity=".95"/><path d="M160 36l56 20v42c0 28-22 50-56 66-34-16-56-38-56-66V56z" fill="#3d5bff"/>
      <path d="M160 70l9 18 20 3-14 14 3 20-18-10-18 10 3-20-14-14 20-3z" fill="#ffd23d"/>
      <g opacity=".9"><rect x="248" y="40" width="46" height="26" rx="8" fill="#ff2e3d"/><rect x="26" y="40" width="46" height="26" rx="8" fill="#2c7bff"/><path d="M240 30l-14-14M256 28v-18M272 30l14-14M80 30l14-14M64 28v-18M48 30L34 16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`),
    wire: S(`<rect x="0" y="164" width="320" height="36" fill="rgba(0,0,0,.3)"/><rect x="62" y="18" width="12" height="150" fill="#2a1438"/><rect x="40" y="34" width="56" height="8" rx="3" fill="#2a1438"/>
      <path d="M44 38C20 60 40 90 70 100" stroke="${paper}" stroke-width="3" fill="none"/>
      <path d="M92 38c40 4 70 34 100 76s60 46 90 40" stroke="${paper}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M200 120l12-24 6 16 14-22-2 26 16-6-14 16" stroke="#ffd23d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="214" cy="122" r="22" fill="#ffd23d" opacity=".28"/>
      <path d="M126 164c14-8 28-8 42 0" stroke="#2c7bff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>`),
    gas: S(`<rect x="0" y="168" width="320" height="32" fill="rgba(0,0,0,.28)"/><rect x="104" y="64" width="70" height="104" rx="26" fill="#d4283c"/><rect x="124" y="46" width="30" height="24" rx="6" fill="#2a1438"/><rect x="132" y="34" width="14" height="14" rx="3" fill="${paper}"/><rect x="104" y="100" width="70" height="8" fill="rgba(255,255,255,.4)"/>
      <g fill="rgba(255,255,255,.55)"><circle cx="210" cy="64" r="18"/><circle cx="232" cy="52" r="24"/><circle cx="260" cy="62" r="18"/><circle cx="238" cy="80" r="16"/></g>
      <path d="M156 40c20-6 30 0 40 4" stroke="#c3ff3d" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M60 80q10-10 20 0t20 0" stroke="${paper}" stroke-width="3" fill="none" opacity=".6"/>`),
    powercut: S(`<rect x="0" y="168" width="320" height="32" fill="rgba(0,0,0,.3)"/><rect x="152" y="20" width="14" height="152" fill="#2a1438"/><rect x="108" y="40" width="102" height="8" rx="3" fill="#2a1438"/>
      <rect x="116" y="70" width="86" height="64" rx="10" fill="${paper}"/><rect x="126" y="80" width="66" height="14" rx="4" fill="${soft}"/>${[0, 1, 2].map(i => `<circle cx="${135 + i * 24}" cy="112" r="7" fill="${i === 1 ? "#ff7a1f" : ink}"/>`).join("")}
      <path d="M236 64l-22 38h18l-8 34 28-44h-18l10-28z" fill="#ffd23d"/><path d="M40 60h40M40 78h28" stroke="${paper}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`),
    streetlight: S(`<rect x="0" y="168" width="320" height="32" fill="rgba(0,0,0,.3)"/><path d="M150 168V54c0-14 8-22 22-22h40" stroke="#2a1438" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M200 40h30l8 12h-46z" fill="#2a1438"/><path d="M204 54h30l40 114H170z" fill="#ffd23d" opacity=".26"/><ellipse cx="219" cy="56" rx="16" ry="6" fill="#fff4b8"/>
      <g fill="#fff8ec" opacity=".7"><circle cx="40" cy="30" r="2"/><circle cx="90" cy="52" r="2"/><circle cx="270" cy="30" r="2"/><circle cx="60" cy="90" r="2"/></g>
      <path d="M70 168V86c0-8 4-12 12-12h14" stroke="#2a1438" stroke-width="7" fill="none" opacity=".6"/><path d="M92 78h16l4 7H88z" fill="#2a1438" opacity=".6"/>`),
    pothole: S(`<path d="M0 200V96l130-40h60L320 96v104z" fill="#3a2f4a"/><path d="M158 60l-4 140M186 60l12 140" stroke="#ffd23d" stroke-width="4" stroke-dasharray="14 12" opacity=".9"/>
      <ellipse cx="170" cy="150" rx="70" ry="22" fill="#15101f"/><ellipse cx="170" cy="146" rx="56" ry="15" fill="#0a0712"/><path d="M104 152l-18 4M236 150l22 6M140 128l-8-12M204 128l10-10" stroke="#15101f" stroke-width="4" stroke-linecap="round"/>
      <g transform="translate(268 60)"><path d="M0 40L20 0l20 40z" fill="#ff7a1f"/><path d="M8 28h24M13 16h14" stroke="#fff" stroke-width="4"/><rect x="18" y="40" width="4" height="22" fill="#fff"/></g>`),
    water: S(`<rect x="0" y="168" width="320" height="32" fill="rgba(0,0,0,.25)"/><path d="M70 60h96a22 22 0 0 1 22 22v8h-26v-4a6 6 0 0 0-6-6H70z" fill="${paper}"/><rect x="48" y="52" width="30" height="34" rx="6" fill="${paper}"/><rect x="108" y="40" width="14" height="22" rx="4" fill="#cfe0ff"/><rect x="92" y="34" width="46" height="9" rx="4" fill="#cfe0ff"/>
      <path d="M176 96c0 0 14 18 14 30a14 14 0 0 1-28 0c0-12 14-30 14-30z" fill="#16d6e8"/><path d="M176 148c0 0 8 10 8 17a8 8 0 0 1-16 0c0-7 8-17 8-17z" fill="#2c7bff" opacity=".85"/>
      <path d="M40 176q22-14 44 0t44 0t44 0t44 0t44 0" stroke="#16d6e8" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`),
    sewage: S(`<path d="M0 200V130h320v70z" fill="#3a2f4a"/><ellipse cx="160" cy="132" rx="84" ry="20" fill="#15101f"/><ellipse cx="160" cy="128" rx="70" ry="14" fill="#2a1438"/>
      <path d="M70 134q18-34 36-8t36-14 36 10 36-12 36 14q16 12 8 24H60q-10-8 10-14z" fill="#0fa88a" opacity=".92"/><circle cx="120" cy="112" r="7" fill="#7be8c0" opacity=".8"/><circle cx="196" cy="104" r="5" fill="#7be8c0" opacity=".8"/><circle cx="160" cy="96" r="9" fill="#7be8c0" opacity=".6"/>
      <path d="M130 70q6-14 0-28M160 64q6-14 0-28M190 70q6-14 0-28" stroke="rgba(255,255,255,.5)" stroke-width="4" fill="none" stroke-linecap="round"/>`),
    garbage: S(`<rect x="0" y="170" width="320" height="30" fill="rgba(0,0,0,.28)"/>
      <g><rect x="70" y="74" width="74" height="96" rx="8" fill="#2c7bff"/><rect x="62" y="62" width="90" height="16" rx="6" fill="#1f5fd0"/><path d="M88 94v62M107 94v62M126 94v62" stroke="rgba(255,255,255,.35)" stroke-width="4"/></g>
      <g><rect x="170" y="90" width="70" height="80" rx="8" fill="#1fb36a"/><rect x="162" y="78" width="86" height="16" rx="6" fill="#168a52"/></g>
      <path d="M96 56c6-14 22-14 26-2 10-4 18 6 12 16" fill="#fff8ec" opacity=".9"/><circle cx="262" cy="150" r="22" fill="#3a2f4a"/><path d="M252 132l10-10 10 10" stroke="#3a2f4a" stroke-width="5" fill="none"/>
      <circle cx="40" cy="156" r="9" fill="#ffd23d"/><rect x="44" y="144" width="18" height="10" rx="3" fill="#ff7a1f" transform="rotate(-20 44 144)"/>`),
    declaration: S(`${doc(62, 24, 150, 150, `<rect x="0" y="0" width="150" height="30" rx="10" fill="#00a88f"/><text x="12" y="20" font-family="sans-serif" font-size="12" font-weight="800" fill="#fff">ARRIVAL DECLARATION</text>${lines(14, 44, 6, 120, 14)}<rect x="14" y="132" width="58" height="9" rx="3" fill="${soft}"/>${stamp(104, 112, "SPECIMEN")}`)}
      <g transform="translate(236 44) rotate(8)"><rect width="76" height="104" rx="8" fill="#1d4fd8"/><circle cx="38" cy="42" r="18" fill="none" stroke="#ffd23d" stroke-width="3"/><path d="M30 42h16M38 34v16" stroke="#ffd23d" stroke-width="3"/><rect x="14" y="76" width="48" height="6" rx="3" fill="#ffd23d" opacity=".8"/><rect x="22" y="88" width="32" height="5" rx="2.5" fill="#ffd23d" opacity=".6"/></g>
      <path d="M196 170l40-18-14 24-8-8z" fill="${paper}"/>`),
    ration: S(`${doc(60, 40, 200, 124, `<rect width="200" height="26" rx="10" fill="#2ba36a"/><text x="12" y="18" font-family="sans-serif" font-size="11" font-weight="800" fill="#fff">HOUSEHOLD CARD · SAMPLE</text><rect x="14" y="40" width="54" height="64" rx="6" fill="#d9ccb4"/><circle cx="41" cy="62" r="12" fill="#a8977a"/><path d="M20 102c4-16 40-16 44 0z" fill="#a8977a"/>${lines(82, 44, 5, 104, 13)}${stamp(158, 104, "SPECIMEN")}`)}
      <g transform="translate(266 70) rotate(10)"><rect width="56" height="72" rx="8" fill="#ffc21a"/><path d="M14 22h28M14 36h28M14 50h18" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity=".6"/></g>`),
    pension: S(`${doc(60, 20, 150, 158, `<rect width="150" height="28" rx="10" fill="#6a4bff"/><text x="12" y="19" font-family="sans-serif" font-size="11" font-weight="800" fill="#fff">PENSION FORM · SAMPLE</text><circle cx="40" cy="62" r="16" fill="#cfc4ff"/><circle cx="40" cy="58" r="7" fill="#7a63d8"/><path d="M26 76c6-12 22-12 28 0z" fill="#7a63d8"/>${lines(64, 50, 4, 74, 13)}${lines(14, 98, 4, 120, 13)}${stamp(104, 136, "SPECIMEN")}`)}
      <g transform="translate(230 52)"><circle cx="30" cy="22" r="14" fill="${paper}"/><path d="M6 100c0-30 14-50 24-50s24 20 24 50z" fill="#00c2a8"/><path d="M52 62l22 38" stroke="${paper}" stroke-width="6" stroke-linecap="round"/></g>`),
    birth: S(`${doc(62, 24, 190, 150, `<rect x="8" y="8" width="174" height="134" rx="8" fill="none" stroke="#c99a1a" stroke-width="3"/><text x="95" y="38" font-family="serif" font-size="15" font-weight="700" text-anchor="middle" fill="${ink}">CERTIFICATE OF BIRTH</text><text x="95" y="52" font-family="sans-serif" font-size="8" text-anchor="middle" fill="#7a6a58" letter-spacing="2">SAMPLE LAYOUT</text>${lines(28, 66, 4, 134, 14)}<circle cx="146" cy="116" r="16" fill="#ffc21a"/><circle cx="146" cy="116" r="10" fill="none" stroke="#c99a1a" stroke-width="2"/><path d="M138 128l-6 18 14-8 14 8-6-18" fill="#d4283c"/>`)}
      <g transform="translate(268 60)"><circle cx="24" cy="24" r="18" fill="#ffd9c2"/><circle cx="18" cy="22" r="2.4" fill="${ink}"/><circle cx="30" cy="22" r="2.4" fill="${ink}"/><path d="M18 32q6 5 12 0" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M4 90c0-24 10-38 20-38s20 14 20 38z" fill="#ff8ab0"/></g>`)
  };
})();

/* NeuraVox — service catalogue and the speech-to-fields parser.
   Change APP_NAME to rename the whole app. */
window.APP_NAME = "NeuraVox";

/* ---------- small parsing helpers ---------- */
(function () {
  const clean = s => s.replace(/\s+/g, " ").replace(/^(the|a|an)\s+/i, "").replace(/[\s,.;]+$/, "").trim();
  const ENG = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, fifteen:15, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };
  const NUMW = Object.assign({ ek:1, do:2, teen:3, char:4, paanch:5 }, ENG);
  function wordsToNum(t) {
    // finds runs like "eight hundred fifty" (850) or "five thousand" (5000) anywhere; returns the largest run
    const ws = t.toLowerCase().replace(/[-,.?!]/g, " ").split(/\s+/); let best = null, total = 0, cur = 0, seen = false;
    const end = () => { if (seen) { const v = total + cur; if (best === null || v > best) best = v; } total = 0; cur = 0; seen = false; };
    for (const w of ws) {
      if (w in ENG) { cur += ENG[w]; seen = true; }
      else if (w === "hundred" || w === "sau") { if (!seen) { end(); continue; } cur = (cur || 1) * 100; }
      else if (w === "thousand" || w === "hazaar" || w === "hazar") { if (!seen) { end(); continue; } total += (cur || 1) * 1000; cur = 0; }
      else if (w === "and" && seen) { /* keep run */ }
      else end();
    }
    end(); return best;
  }
  const W = {
    clean, wordsToNum,
    loc(t) {
      const cm = t.match(/\b(?:on|at|in)\s+(?:the\s+)?([^,.;!?]{3,40}?)\s+(near|opposite|beside|behind|outside)\s+(?:the\s+)?([^,.;!?]{3,40}?)(?=\s+(?:and|but|since|for|from|where|there|it|is|are|was|has|have|because)\b|[,.;!?]|$)/i);
      if (cm && !/^(a|an)\s/i.test(cm[1])) return clean(cm[1]) + ", " + cm[2].toLowerCase() + " " + clean(cm[3]);
      const preps = ["near", "opposite", "beside", "behind", "outside", "around", "in front of", "at", "on", "in"];
      for (const p of preps) {
        const re = new RegExp("\\b" + p + "\\s+(?:the\\s+)?([^,.;!?]{3,60}?)(?=\\s+(?:and|but|since|for|from|where|there|it|is|are|was|has|have|because)\\b|[,.;!?]|$)", "i");
        const m = t.match(re);
        if (m && !/^(the )?(morning|evening|night|rain|fire|flight|time|fact|case|moment)/i.test(m[1]) && !/^(a|an) (building|house|flat|car|bike|bus|truck)$/i.test(m[1])) return clean(m[1]);
      }
      const hin = [...t.matchAll(/([^,.;!?]{3,50}?)\s+(?:ke paas|ke pass|ke saamne|ke samne|ke bagal mein|mein|me)\b/gi)].map(m => clean(m[1])).filter(s => !/^(mere|mera|meri|my)\b/i.test(s));
      if (hin.length) return hin[hin.length - 1];
      const dev = t.match(/([^\s,.।]+(?:\s+[^\s,.।]+){0,3})\s+(?:के पास|के सामने)/);
      if (dev) return clean(dev[1]);
      return null;
    },
    since(t) {
      let m = t.match(/(?:since|for the last|for the past|for|from)\s+((?:last\s+)?(?:\d+|one|two|three|four|five|a few|few|several|many|a|an)?\s*(?:minutes?|hours?|days?|weeks?|months?|years?|night|morning|yesterday|evening|today)[^,.;!?]*)/i);
      if (m) return m[1].split(/\s+(?:and|but|because|so|since)\b/i)[0].replace(/[\s,.;]+$/, "").trim();
      m = t.match(/(\d+|ek|do|teen|char|paanch)\s+(din|ghante|hafte|mahine|saal)\s+se/i);
      if (m) return m[1] + " " + m[2];
      m = t.match(/(kal|parso|subah|raat)\s+se/i);
      return m ? m[0] : null;
    },
    num(t, nouns) {
      const re = new RegExp("(\\d+|one|two|three|four|five|six|seven|eight|ek|do|teen|char|paanch)\\s+(?:\\w+\\s+)?(?:" + nouns + ")", "i");
      const m = t.match(re); if (!m) return null;
      const v = m[1].toLowerCase(); return /^\d+$/.test(v) ? v : String(NUMW[v] ?? v);
    },
    pick(t, map) { for (const k in map) if (map[k].test(t)) return k; return null; },
    amount(t) {
      let m = t.match(/(?:₹|rs\.?\s*|rupees?\s*)\s*(\d[\d,]*)/i) || t.match(/(\d[\d,]*)\s*(?:rs|rupees?|rupaye|₹)/i) || t.match(/\b(\d[\d,]{1,8})\b/);
      if (m) return parseInt(m[1].replace(/,/g, ""), 10);
      const w = wordsToNum(t); return w;
    },
    name(t) {
      let m = t.match(/(?:[Mm]y name is|[Ii] am|[Ii]'m|[Tt]his is|[Mm]era naam|[Nn]aam)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/);
      return m ? clean(m[1]) : null;
    },
    after(t, re) { const m = t.match(re); return m ? clean(m[1]) : null; }
  };
  window.KEHDO_W = W;
})();

/* ---------- categories ---------- */
window.CATS = {
  emergency: { label: "Emergency", pal: ["#ff2e3d", "#ff9a1f", "#2a0716", "#ff5a2a"] },
  area:      { label: "Around your home", pal: ["#16c7c0", "#2c7bff", "#06182e", "#0fa88a"] },
  forms:     { label: "Fill a form by voice", pal: ["#c3ff3d", "#00c2a8", "#06241f", "#2ee89c"] },
  extra:     { label: "Extras", pal: ["#ffc21a", "#ff5a8a", "#2d0a22", "#ff8a2a"] },
  mine:      { label: "My reports", pal: ["#a78bff", "#ff6bd6", "#150b33", "#5f7bff"] }
};

/* ---------- icons (24x24 stroke paths) ---------- */
window.ICONS = {
  flame: "M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 2 1.5 2.5 2 2.5 0-3-1-5 1-8.5z",
  car: "M5 16l1.5-5A2 2 0 0 1 8.4 9.5h7.2a2 2 0 0 1 1.9 1.5L19 16M4 16h16v3h-2v-1.5H6V19H4zM8 13h.01M16 13h.01",
  shield: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z",
  bolt: "M13 2L5 14h6l-1 8 8-12h-6z",
  gas: "M7 18a4 4 0 0 1-.5-7.9A5.5 5.5 0 0 1 17 8.5 4 4 0 0 1 17 18zM9 21h6",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
  road: "M7 3L4 21M17 3l3 18M12 4v3M12 11v3M12 18v3",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  file: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  plane: "M3 13l18-8-6 15-3-6zM12 14l9-9",
  id: "M3 6h18v12H3zM14 10h4M14 14h4M8 12a2 2 0 1 0 .01 0M5.5 17c.6-2.4 4.4-2.4 5 0",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  baby: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21c0-3.5 3-6 7-6s7 2.5 7 6M10 8h.01M14 8h.01",
  rupee: "M7 5h10M7 9h10M7 5c5 0 7 2 7 4s-2 4-7 4l7 6",
  book: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11",
  wrench: "M14.7 6.3a4 4 0 0 0 5 5L21 12.6 12.6 21 3 11.4 11.4 3zM9 12l3 3",
  store: "M4 9l1-5h14l1 5M4 9v11h16V9M4 9a3 3 0 0 0 5.3 1.8A3 3 0 0 0 14.7 10.8 3 3 0 0 0 20 9M10 20v-5h4v5",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z",
  check: "M5 12l5 5L20 7",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  arrow: "M5 12h14M13 6l6 6-6 6",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
  sound: "M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11",
  mute: "M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6",
  send: "M4 12l16-8-5 16-3-7z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  refresh: "M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"
};

/* ---------- services ---------- */
const W = window.KEHDO_W;
const Y = { Yes: /\b(yes|yeah|trapped|stuck|inside|hai|haan|fasa|fase|ho gaya)\b/i, No: /\b(no one|nobody|none|no|nahi|koi nahi)\b/i };

window.SERVICES = [
  /* ---------------- EMERGENCY ---------------- */
  { id: "fire", cat: "emergency", title: "Report a fire", blurb: "Fire or smoke. Fire & rescue are alerted first.", icon: "flame", colors: ["#ff2e3d", "#ff9a1f"], danger: true, dept: "Fire & Rescue", pre: "FR",
    call: [{ label: "Call 112", num: "112" }, { label: "Fire 101", num: "101" }],
    safety: "Get everyone out and stay out. Do not use lifts. Keep low under smoke. Call 112 or 101 now: this app does not replace an emergency call.",
    kw: /fire|aag|आग|burn|smoke|dhuan|धुआं|flames/i,
    sample: "Fire in a building near Anna Nagar bus stop, two people are trapped on the second floor.",
    fields: [
      { k: "loc", label: "Location", q: "Where is the fire? Say the area or a landmark.", req: true, ex: W.loc },
      { k: "type", label: "What is burning", q: "What is burning: a building, a vehicle, a gas cylinder, or something else?", req: true, ex: t => W.pick(t, { "Building": /building|house|flat|shop|godown|factory|ghar|dukaan/i, "Vehicle": /vehicle|car|bike|bus|truck|gaadi/i, "Gas cylinder": /cylinder|gas/i, "Electrical": /electric|short ?circuit|wire|transformer/i, "Grass / forest": /grass|forest|jungle|field/i }) },
      { k: "trapped", label: "People trapped / hurt", q: "Is anyone trapped or hurt?", req: true, ex: t => (W.num(t, "people|persons|trapped|injured|log") ? W.num(t, "people|persons|trapped|injured|log") + " trapped" : W.pick(t, { "Yes, someone is trapped": /trapped|stuck|inside|fasa|fase/i, "No one reported": /no one|nobody|nahi|koi nahi/i })) }
    ] },
  { id: "accident", cat: "emergency", title: "Report an accident", blurb: "Road accident or injury. Ambulance and traffic police.", icon: "car", colors: ["#ff3d6e", "#ff8a1f"], danger: true, dept: "Ambulance & Traffic Police", pre: "AC",
    call: [{ label: "Call 112", num: "112" }, { label: "Ambulance 108", num: "108" }],
    safety: "Keep yourself safe from traffic. Do not move an injured person unless there is fire or immediate danger. Call 112 or 108 now.",
    kw: /accident|crash|collid|collision|takkar|टक्कर|hit and run|knocked/i,
    sample: "Bike and a bus collided near Tambaram flyover, two people are injured and one is not moving.",
    fields: [
      { k: "loc", label: "Location", q: "Where did it happen?", req: true, ex: W.loc },
      { k: "inj", label: "People injured", q: "How many people are injured?", req: true, ex: t => W.num(t, "people|persons|injured|hurt|log|ghayal") || W.pick(t, { "None": /no one hurt|nobody hurt|no injur/i }) },
      { k: "veh", label: "Vehicles involved", q: "What vehicles are involved?", req: false, ex: t => { const v = [...new Set((t.match(/\b(bike|motorcycle|scooter|car|bus|truck|lorry|auto|cycle|van)\b/gi) || []).map(s => s.toLowerCase()))]; return v.length ? v.join(", ") : null; } },
      { k: "cond", label: "Condition", q: "Is anyone unconscious, bleeding or not moving?", req: false, ex: t => W.pick(t, { "Unconscious / not moving": /not moving|unconscious|unresponsive|behosh/i, "Bleeding": /bleed|blood|khoon/i }) }
    ] },
  { id: "police", cat: "emergency", title: "Call for police", blurb: "Crime, threat or harassment happening now.", icon: "shield", colors: ["#3d5bff", "#8a4bff"], danger: true, dept: "Police Control Room", pre: "PL",
    call: [{ label: "Call 112", num: "112" }, { label: "Police 100", num: "100" }],
    safety: "If you are in danger, move somewhere safe and call 112 or 100 right now. Do not confront anyone.",
    kw: /police|thief|theft|robbery|crime|fight|chor|चोर|harass|threat|stolen|attack/i,
    sample: "Two men are fighting outside the tea shop opposite Velachery station, one has a knife.",
    fields: [
      { k: "loc", label: "Location", q: "Where are you? Say the area or a landmark.", req: true, ex: W.loc },
      { k: "what", label: "What is happening", q: "What is happening?", req: true, ex: t => W.pick(t, { "Fight / assault": /fight|attack|assault|beat|maar/i, "Theft / robbery": /theft|robbery|stolen|chor|snatch/i, "Harassment / threat": /harass|threat|stalk|eve ?teas/i, "Weapon seen": /knife|gun|weapon/i }) || (t.length > 25 ? t.slice(0, 90) : null) },
      { k: "now", label: "Happening now?", q: "Is it happening right now?", req: true, ex: t => W.pick(t, { "Yes, right now": /right now|now|currently|abhi|ongoing|are fighting|is fighting/i, "Already happened": /earlier|ago|yesterday|happened|hua tha/i }) }
    ] },
  { id: "wire", cat: "emergency", title: "Fallen live wire", blurb: "Wire down or sparking. Sent to the electricity head office.", icon: "bolt", colors: ["#ffc21a", "#ff4b2b"], danger: true, dept: "Electricity Board · Head Office", pre: "EB",
    call: [{ label: "Call 112", num: "112" }],
    safety: "Stay at least 10 metres away from the wire and anything touching it, especially water. Do not touch it, even with a stick. Warn others and call 112 if anyone is hurt.",
    kw: /wire|taar|तार|shock|sparking|sparks|current|electrocut|transformer/i,
    sample: "Mere ghar ke saamne bijli ka taar gir gaya hai aur baarish ho rahi hai, Anna Nagar bus stop ke paas.",
    fields: [
      { k: "loc", label: "Location", q: "Where is the wire? Say the area or a landmark.", req: true, ex: W.loc },
      { k: "cond", label: "Conditions", q: "Is it raining, or is there water near the wire?", req: true, ex: t => W.pick(t, { "Raining, risk of shock": /rain|baarish|बारिश|wet|water|paani/i, "Dry": /\bdry\b|no rain/i }) },
      { k: "state", label: "Wire state", q: "Is it sparking, or lying on the road?", req: false, ex: t => W.pick(t, { "Sparking": /spark/i, "On the road": /road|ground|street|gir gaya|fallen|down|गिर/i, "Hanging low": /hanging|low|latak/i }) },
      { k: "hurt", label: "Anyone hurt", q: "Is anyone hurt?", req: false, ex: t => W.pick(t, { "Yes": /\b(hurt|injured|shocked|ghayal)\b/i, "No": /no one hurt|nobody hurt|no injur/i }) }
    ] },
  { id: "gas", cat: "emergency", title: "Gas leak", blurb: "Smell of gas or a hissing cylinder.", icon: "gas", colors: ["#c3ff3d", "#ff9a1f"], danger: true, dept: "Fire & Rescue · Gas distributor", pre: "GS",
    call: [{ label: "Call 112", num: "112" }, { label: "Fire 101", num: "101" }],
    safety: "Do not switch any light or appliance on or off. Do not light a flame. Open doors and windows, turn the regulator off if you can, and leave. Call 112 or 101 from outside.",
    kw: /gas|cylinder|leak.*smell|smell.*gas|hissing/i,
    sample: "There is a strong smell of gas in my kitchen at Gandhi Nagar second street, since ten minutes.",
    fields: [
      { k: "loc", label: "Location", q: "Where is the leak?", req: true, ex: W.loc },
      { k: "where", label: "Where exactly", q: "Is it inside a home, a shop, or on the street?", req: true, ex: t => W.pick(t, { "Inside a home": /kitchen|home|house|flat|ghar|room/i, "Shop / restaurant": /shop|restaurant|hotel|dukaan/i, "On the street": /street|road|pipeline|sadak/i }) },
      { k: "since", label: "Since when", q: "Since when?", req: false, ex: W.since }
    ] },

  /* ---------------- AROUND YOUR HOME ---------------- */
  { id: "powercut", cat: "area", title: "Power cut or fault", blurb: "Describe what you see. We work out the likely fault.", icon: "plug", colors: ["#2c7bff", "#16c7c0"], dept: "Electricity Board", pre: "EB",
    kw: /power ?cut|no (power|electricity|current)|bijli.*(gayi|nahi|gaya)|dim|buzz|voltage|phase|fluctuat|light gayi/i,
    sample: "Light is dim and one phase is missing near Gandhi Nagar transformer, there is a buzzing sound, since two hours.",
    fields: [
      { k: "loc", label: "Location", q: "Where is the problem? Say the area or a landmark.", req: true, ex: W.loc },
      { k: "sym", label: "What you see", q: "What do you see or hear? For example dim lights, a buzzing sound, or sparking.", req: true, ex: t => { const s = []; if (/dim|low voltage/i.test(t)) s.push("dim lights"); if (/buzz/i.test(t)) s.push("buzzing"); if (/spark/i.test(t)) s.push("sparking"); if (/phase/i.test(t)) s.push("one phase missing"); if (/no (power|electricity|current)|power ?cut|gone|bijli gayi/i.test(t)) s.push("no power"); if (/fluctuat|flicker/i.test(t)) s.push("flickering"); return s.length ? s.join(", ") : null; } },
      { k: "since", label: "Since when", q: "Since when?", req: true, ex: W.since }
    ],
    derive: f => { const s = (f.sym || "").toLowerCase(); let g = null; if (/sparking/.test(s)) g = "Possible loose or burnt connection at the pole or transformer. Treat as unsafe and keep away."; else if (/one phase/.test(s)) g = "Likely a single-phase fault at the pole or transformer. Neutral or fuse problem possible."; else if (/dim|flicker/.test(s)) g = "Likely a voltage or neutral problem upstream of your home."; else if (/no power/.test(s)) g = "Likely a feeder trip or fuse. Check whether neighbours also have no power."; return g ? [["Likely cause (advisory)", g]] : []; } },
  { id: "streetlight", cat: "area", title: "Streetlight not working", blurb: "One ticket per pole, so none get closed together.", icon: "bulb", colors: ["#ffd23d", "#ff8a1f"], dept: "Municipal Corporation · Street lighting", pre: "SL",
    kw: /street ?light|lamp ?post|batti|light.*(not working|off|dead)|dark (road|street)/i,
    sample: "Four streetlights are off on 3rd Cross Street near the temple, since last week.",
    fields: [
      { k: "loc", label: "Location", q: "Where? Say the street and a landmark.", req: true, ex: W.loc },
      { k: "n", label: "How many lights", q: "How many lights are off?", req: true, ex: t => W.num(t, "street ?lights?|lights?|lamps?|poles?|batti") },
      { k: "since", label: "Since when", q: "Since when?", req: false, ex: W.since }
    ],
    derive: f => (+f.n > 1 ? [["Tickets created", f.n + " separate tickets, one per pole"]] : []) },
  { id: "pothole", cat: "area", title: "Pothole or broken road", blurb: "Road damage, with size and location.", icon: "road", colors: ["#9aa4b8", "#2c7bff"], dept: "Municipal Corporation · Roads", pre: "RD",
    kw: /pothole|road.*(broken|damage|cave)|gaddha|गड्ढा|sinkhole/i,
    sample: "There is a big pothole on Main Road opposite the school gate, it has been there for two weeks and bikes are slipping.",
    fields: [
      { k: "loc", label: "Location", q: "Where is it?", req: true, ex: W.loc },
      { k: "size", label: "Size", q: "How big is it: small, medium or large?", req: false, ex: t => W.pick(t, { "Large": /big|large|huge|deep|bada/i, "Medium": /medium/i, "Small": /small|chhota/i }) },
      { k: "since", label: "Since when", q: "Since when?", req: false, ex: W.since },
      { k: "risk", label: "Risk", q: "Is it dangerous for vehicles?", req: false, ex: t => W.pick(t, { "Vehicles slipping": /slipp|skid|fall|accident/i }) }
    ] },
  { id: "water", cat: "area", title: "Water supply or leak", blurb: "No water, a burst pipe or dirty water.", icon: "drop", colors: ["#2c7bff", "#16d6e8"], dept: "Metro Water Board", pre: "WT",
    kw: /water|paani|पानी|tap|pipe|leak|supply|tanker/i,
    sample: "There is no water supply in Lakshmi Nagar for three days and the tanker has not come.",
    fields: [
      { k: "loc", label: "Location", q: "Where?", req: true, ex: W.loc },
      { k: "issue", label: "Problem", q: "Is it no water, a leak, or dirty water?", req: true, ex: t => W.pick(t, { "No supply": /no water|no supply|not coming|nahi aa|supply stopped/i, "Pipe leak / burst": /leak|burst|pipe/i, "Dirty water": /dirty|muddy|smell|gandaa|contaminated/i }) },
      { k: "since", label: "Since when", q: "Since when?", req: false, ex: W.since }
    ] },
  { id: "sewage", cat: "area", title: "Sewage overflow", blurb: "Overflowing drain. Group it with neighbours.", icon: "drop", colors: ["#0fa88a", "#c3ff3d"], dept: "Metro Water Board · Sewerage", pre: "SW",
    kw: /sewage|sewer|drain|gutter|overflow|naali|नाली|manhole/i,
    sample: "The sewer is overflowing on Gandhi Road near the market, it has been like this for a month and around ten houses are affected.",
    fields: [
      { k: "loc", label: "Location", q: "Where is it overflowing?", req: true, ex: W.loc },
      { k: "since", label: "Since when", q: "Since when?", req: true, ex: W.since },
      { k: "hh", label: "Households affected", q: "About how many houses are affected?", req: false, ex: t => W.num(t, "houses|homes|households|families|ghar") || W.after(t, /around\s+(\w+)\s+(?:houses|homes|households)/i) }
    ] },
  { id: "garbage", cat: "area", title: "Garbage not collected", blurb: "Uncollected waste or an overflowing bin.", icon: "trash", colors: ["#7bd88f", "#00a8a0"], dept: "Municipal Corporation · Solid Waste", pre: "GB",
    kw: /garbage|trash|waste|kachra|कचरा|dustbin|bin overflow/i,
    sample: "Garbage has not been collected in Ashok Nagar 5th Street for four days and the bin is overflowing.",
    fields: [
      { k: "loc", label: "Location", q: "Where?", req: true, ex: W.loc },
      { k: "since", label: "Since when", q: "Since when was it last collected?", req: true, ex: W.since }
    ] },

  /* ---------------- FORMS BY VOICE ---------------- */
  { id: "declaration", cat: "extra", title: "Customs declaration", blurb: "Fill an arrival declaration by speaking. Sample form.", icon: "plane", colors: ["#c3ff3d", "#00c2a8"], dept: "Sample form · not filed anywhere", pre: "DC",
    kw: /declar|customs|airport|arriv(ing|al)|baggage/i,
    sample: "I am arriving from Dubai with one laptop and some gifts worth about five thousand rupees. Nothing restricted.",
    fields: [
      { k: "from", label: "Arriving from", q: "Which country are you arriving from?", req: true, ex: t => W.after(t, /from\s+([A-Z][A-Za-z ]{2,20}?)(?=\s+(?:with|and|carrying|on)\b|[,.]|$)/) },
      { k: "items", label: "Items carried", q: "What items are you carrying?", req: true, ex: t => W.after(t, /(?:with|carrying|have)\s+(.+?)(?=\s+and\s+(?:some\s+)?gifts|[.,]|$)/i) },
      { k: "val", label: "Gifts value", q: "What is the approximate value of any gifts?", req: false, ex: t => { const a = W.amount(t.replace(/\b1 laptop\b/i, "")); return a ? "About ₹" + a.toLocaleString("en-IN") : null; } },
      { k: "restricted", label: "Restricted items", q: "Are you carrying any restricted items?", req: true, ex: t => W.pick(t, { "None declared": /nothing restricted|no restricted|nothing to declare|none/i, "Yes, declared": /restricted (items|goods)? (yes|declared)/i }) }
    ] },
  { id: "ration", cat: "forms", title: "Ration card correction", blurb: "Fix a name, address or member detail.", icon: "id", colors: ["#2ee89c", "#2c7bff"], dept: "Civil Supplies Office · sample", pre: "RC",
    kw: /ration/i,
    sample: "I am Meena Devi. Please correct my son's name on the ration card, it says Rahul but it should be Rohan.",
    fields: [
      { k: "name", label: "Card holder", q: "What is the card holder's name?", req: true, ex: W.name },
      { k: "what", label: "What to correct", q: "What needs to be corrected: a name, address or a member?", req: true, ex: t => W.pick(t, { "Name": /name|naam/i, "Address": /address|pata/i, "Add / remove member": /member|add|remove/i }) },
      { k: "right", label: "Correct detail", q: "What is the correct detail?", req: true, ex: t => W.after(t, /(?:should be|correct is|should say)\s+([^.,]+)/i) }
    ] },
  { id: "pension", cat: "forms", title: "Old-age pension application", blurb: "Apply without a middleman.", icon: "user", colors: ["#00c2a8", "#8a4bff"], dept: "Social Welfare Dept · sample", pre: "PN",
    kw: /pension/i,
    sample: "My name is Lakshmi Ammal, I am seventy two years old and I live in Pallavaram. I have my Aadhaar and ration card.",
    fields: [
      { k: "name", label: "Applicant name", q: "What is your name?", req: true, ex: W.name },
      { k: "age", label: "Age", q: "How old are you?", req: true, ex: t => { const m = t.match(/(\d{2})\s*(?:years|yrs|saal|vayasu)?/); if (m && +m[1] >= 50 && +m[1] <= 110) return m[1]; const w = W.wordsToNum(t.replace(/.*?(\b(?:sixty|seventy|eighty|ninety)\b)/i, "$1")); return w && w >= 50 && w <= 110 ? String(w) : null; } },
      { k: "area", label: "Area you live in", q: "Where do you live?", req: true, ex: t => W.after(t, /(?:live in|living in|from|stay in)\s+([A-Z][A-Za-z ]{2,25}?)(?=[.,]|\s+(?:i|and)\b|$)/) },
      { k: "docs", label: "Documents ready", q: "Which documents do you have: Aadhaar, ration card, bank passbook?", req: false, ex: t => { const d = []; if (/aadhaar|aadhar/i.test(t)) d.push("Aadhaar"); if (/ration/i.test(t)) d.push("Ration card"); if (/passbook|bank/i.test(t)) d.push("Bank passbook"); return d.length ? d.join(", ") : null; } }
    ] },
  { id: "birth", cat: "forms", title: "Birth certificate request", blurb: "Request a copy and get the checklist.", icon: "baby", colors: ["#ffc21a", "#2ee89c"], dept: "Registrar of Births · sample", pre: "BC",
    kw: /birth cert|born|janm|janam/i,
    sample: "I need a birth certificate for my daughter Anaya, born on twelfth March 2024 at Apollo Hospital, Chennai.",
    fields: [
      { k: "child", label: "Child's name", q: "What is the child's name?", req: true, ex: t => W.after(t, /(?:daughter|son|child|baby)\s+([A-Z][a-z]+)/) },
      { k: "dob", label: "Date of birth", q: "What is the date of birth?", req: true, ex: t => W.after(t, /born on\s+(.+?)(?=\s+at\b|[.,]|$)/i) },
      { k: "place", label: "Place of birth", q: "Where was the child born?", req: true, ex: t => W.after(t, /\bat\s+([A-Z][A-Za-z ,]{3,40}?)(?:\.|$)/) }
    ] }
];

/* Mock data shown in the demo only */
window.MOCK_ALERTS = [
  { amt: 200, from: "Ravi", time: "10:12" },
  { amt: 1200, from: "Meena", time: "10:40" },
  { amt: 350, from: "Imran", time: "11:05" },
  { amt: 500, from: "Customer", time: "11:30" }
];
window.MOCK_TECHS = [
  { name: "Arun Kumar", dist: "1.8 km", fee: 300, keeps: 85, eta: "Tomorrow 9–11" },
  { name: "Selvam", dist: "3.2 km", fee: 350, keeps: 90, eta: "Tomorrow 10–12" },
  { name: "Fathima Refrigeration", dist: "4.6 km", fee: 400, keeps: 80, eta: "Tomorrow 8–10" }
];

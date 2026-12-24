// How the reveal page behaves. You rarely need to touch this: the coupons, names and dates are in coupons.js.
const $ = x => document.getElementById(x);
$("card").addEventListener("animationend", e => { if (e.animationName === "arrive") $("card").classList.remove("arrive"); });   // the entrance plays once and never again
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const show = (id, now) => {                    // the current screen eases out, then the next one settles in line by line
  const go = () => document.querySelectorAll(".step").forEach(s => { s.classList.remove("leave"); s.classList.toggle("on", s.id === id); });
  const cur = document.querySelector(".step.on");
  if (now || calm || !cur || cur.id === id) return go();
  cur.classList.add("leave"); setTimeout(go, 200);
};
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const pretty = s => new Date(s + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const raw = new URLSearchParams(location.search).get("c") || location.hash.replace("#", "");
const id = String(raw || "").padStart(2, "0");
const card = CARDS[id];

// Gold dust drifting up behind the card.
if (!calm) for (let i = 0; i < 16; i++) {
  const m = document.createElement("span"), z = 2 + Math.random() * 3;
  m.className = "mote"; m.style.cssText = `left:${Math.random() * 100}%;width:${z}px;height:${z}px;--o:${(.18 + Math.random() * .4).toFixed(2)};--sx:${(Math.random() * 60 - 30).toFixed(0)}px;animation-duration:${(11 + Math.random() * 12).toFixed(1)}s;animation-delay:${(-Math.random() * 20).toFixed(1)}s`;
  $("sky").appendChild(m);
}

// Confetti: gold foil, red hearts. Pieces tumble, catch the light and fall.
let bits = [], raf = 0;
function burst(n = 90) {
  if (calm) return;
  const cv = $("fx"), dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const r = $("card").getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height * .36;
  const golds = ["#D4AF4C", "#F3DE9A", "#B8902F", "#E9CF7F"];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.5, v = 5 + Math.random() * 11, heart = i % 5 === 0;
    bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, rot: Math.random() * 6.3, vr: (Math.random() - .5) * .3, flip: Math.random() * 6.3, vf: .12 + Math.random() * .2,
      s: heart ? 9 + Math.random() * 7 : 5 + Math.random() * 6, c: heart ? "#C2323A" : golds[i % 4], heart, life: 0, max: 150 + Math.random() * 70 });
  }
  if (raf) return;
  const ctx = cv.getContext("2d"); let last = performance.now();
  const tick = t => {
    const k = Math.min((t - last) / 16.7, 2.5); last = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    bits = bits.filter(b => b.life < b.max && b.y < H + 40);
    for (const b of bits) {
      b.life += k; b.vy += .22 * k; b.vx *= Math.pow(.985, k); b.vy *= Math.pow(.99, k); b.x += b.vx * k; b.y += b.vy * k; b.rot += b.vr * k; b.flip += b.vf * k;
      ctx.save(); ctx.globalAlpha = Math.min(1, (b.max - b.life) / 35); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.fillStyle = b.c;
      if (b.heart) { const z = b.s / 16; ctx.scale(z, z); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-12, -3, -6, -12, 0, -5); ctx.bezierCurveTo(6, -12, 12, -3, 0, 6); ctx.fill(); }
      else { ctx.scale(1, Math.cos(b.flip)); ctx.fillRect(-b.s / 2, -b.s * .32, b.s, b.s * .64); if (Math.cos(b.flip) > .85) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(-b.s / 2, -b.s * .32, b.s, b.s * .2); } }
      ctx.restore();
    }
    raf = bits.length ? requestAnimationFrame(tick) : (ctx.clearRect(0, 0, W, H), 0);
  };
  raf = requestAnimationFrame(tick);
}

if (new URLSearchParams(location.search).get("reset")) {   // for testing: add &reset=1 to a card link to forget this phone's history for it
  try { localStorage.removeItem(ROUND + "-" + id); } catch (e) {}
}
if (!card) {
  show("s-error");
} else if (iso(new Date()) > LAST_DAY) {
  $("error-line").textContent = "This coupon expired on " + LAST_DAY_TEXT + ". Ask nicely and I might honor it anyway.";
  show("s-error");
} else {
  const [cat, name, deal] = card;
  const deck = DECKS[cat] || DECKS.in;
  if (deck.theme === "day") { document.body.classList.add("out"); document.querySelector('meta[name="theme-color"]').content = "#F9F7F3"; }
  $("category").textContent = deck.title;
  document.querySelectorAll(".last-day").forEach(e => e.textContent = LAST_DAY_TEXT);
  document.querySelectorAll(".name").forEach(e => e.textContent = name);
  document.querySelectorAll(".deal").forEach(e => e.textContent = deal);
  $("date").min = iso(new Date()); $("date").max = LAST_DAY;

  // Cashing in opens her Messages app with the text already written. No recipient is stored here: she picks him and taps send.
  const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  const smsLink = text => (isApple ? "sms:&body=" : "sms:?body=") + encodeURIComponent(text);
  const emailIt = (subject, text) => {          // sends you an email through the form service; rejects if it could not
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 9000);
    return fetch(EMAIL_URL, {
      method: "POST", signal: stop.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: EMAIL_KEY, subject, coupon: name, card: id, message: text }),
    }).then(r => r.json().catch(() => ({})).then(j => { clearTimeout(timer); if (!r.ok || j.success === false) throw new Error(j.message || "HTTP " + r.status); }));
  };
  const TOLD = FROM_NAME + " has been told. No take-backs.";
  const done = (line, text, state) => {         // state: "sending" | "told" | "text" | "again"
    $("done-line").textContent = line;
    $("b-text").href = smsLink(text);
    $("b-text").style.display = state === "text" ? "block" : "none";
    $("status").textContent = { sending: "Telling " + FROM_NAME + "...", told: TOLD, again: FROM_NAME + " has already been told about this one. No take-backs.",
      text: "That didn't go through. Tap the button to text it to me instead." }[state];
    show("s-done");
  };
  const finish = (line, text) => {
    const save = told => set(ROUND + "-" + id, JSON.stringify({ line, text, told }));
    if (!EMAIL_KEY) {                           // no email set up: open Messages with the text written
      save(true); done(line, text, "told"); $("b-text").style.display = "block";
      location.href = smsLink(text);
      return;
    }
    save(false); done(line, text, "sending"); setTimeout(() => burst(120), 1150);
    emailIt("Mystery coupon cashed in: " + name, text)
      .then(() => { save(true); done(line, text, "told"); })
      .catch(e => { done(line, text, "text"); if (new URLSearchParams(location.search).get("debug")) $("status").textContent += " [" + (e && e.name) + ": " + (e && e.message) + "]"; });
  };

  const already = get(ROUND + "-" + id);
  if (already) {                              // she tapped a card she has already cashed in
    let saved = null;
    try { saved = JSON.parse(already); } catch (e) {}
    const text = (saved && saved.text) || ("I'm cashing in my mystery coupon: " + name + ".");
    done((saved && saved.line) || already, text, saved && saved.told === false ? "text" : "again");
  }

  $("b-reveal").addEventListener("click", () => {
    const c = $("card");                        // the card turns over: front away, reveal toward her, with a flash of gold
    if (calm) return show("s-reveal", true);
    c.classList.remove("arrive"); c.classList.add("turn-out");
    setTimeout(() => { show("s-reveal", true); c.classList.remove("turn-out"); c.classList.add("turn-in"); setTimeout(() => burst(110), 260); }, 400);
    setTimeout(() => c.classList.remove("turn-in"), 2100);
  });
  let savedSent = false;
  $("b-save").addEventListener("click", () => {
    show("s-saved");
    if (EMAIL_KEY && !savedSent) {              // a quiet heads-up: she looked, and is holding on to it
      savedSent = true;
      emailIt("Mystery coupon saved for later: " + name, "She revealed " + name + " and is saving it for later.").catch(() => { savedSent = false; });
    }
  });
  $("b-cash").addEventListener("click", () => show("s-how"));
  $("b-pick").addEventListener("click", () => show("s-date"));
  $("b-back").addEventListener("click", () => show("s-how"));
  $("b-him").addEventListener("click", () =>
    finish("I'm on it. I'll take care of the details.", "I'm cashing in my mystery coupon: " + name + ". You handle the details."));
  $("b-confirm").addEventListener("click", () => {
    const d = $("date").value;
    if (!d || d < $("date").min || d > LAST_DAY) { $("date-note").textContent = "Pick a day between today and " + LAST_DAY_TEXT + "."; return; }
    finish("It's a date: " + pretty(d) + ".", "I'm cashing in my mystery coupon: " + name + ". I pick " + pretty(d) + ".");
  });
}

// How the reveal page behaves. You rarely need to touch this: the coupons, names and dates are in coupons.js.
const $ = x => document.getElementById(x);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const pretty = s => new Date(s + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const short = s => new Date(s + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

// ---------- moving between screens ----------
let current = "s-front", before = "s-front";
const show = (id, now) => {                    // the current screen eases out, then the next one surfaces line by line
  const go = () => {
    document.querySelectorAll(".step").forEach(s => { s.classList.remove("leave"); s.classList.toggle("on", s.id === id); });
    document.querySelector(".inner").scrollTop = 0;
  };
  if (id !== current) { before = current; current = id; }
  const cur = document.querySelector(".step.on");
  if (now || calm || !cur || cur.id === id) return go();
  cur.classList.add("leave"); setTimeout(go, 350);
};
const flare = () => { const c = $("card"); c.classList.remove("flare"); void c.offsetWidth; c.classList.add("flare"); };   // one flare of the lamp

// ---------- what this phone remembers ----------
// Per coupon: "seen" once it has been revealed, and a record once it has been cashed in. Nothing leaves the phone.
const usedKey = n => ROUND + "-" + n, seenKey = n => ROUND + "-seen-" + n;
const record = n => { try { return JSON.parse(get(usedKey(n))); } catch (e) { return null; } };
const extras = n => (CARDS[n] && CARDS[n][3]) || {};

// ---------- the small drawings that can end a handwritten note ----------
const DRAWINGS = {
  smirk: { stroke: true, paths: ["M5.8 8.6l2.4 4.8", "M12.4 6.8l2.4 4.8", "M23.4 7.2c-.7 8-5.8 13.400-15 15.400"] },
  heart: { stroke: false, paths: ["M14 23.5C8 18.8 3.8 15 3.8 10.400 3.800 7.300 6.100 5 9 5c2 0 3.800 1.100 5 2.900C15.200 6.100 17 5 19 5c2.900 0 5.200 2.300 5.200 5.400 0 4.600-4.200 8.400-10.200 13.100z"] }
};
function drawing(kind) {
  const d = DRAWINGS[kind]; if (!d) return null;
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 28 28"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", kind);
  d.paths.forEach(p => {
    const path = document.createElementNS(NS, "path"); path.setAttribute("d", p);
    if (d.stroke) { path.setAttribute("fill", "none"); path.setAttribute("stroke", "currentColor"); path.setAttribute("stroke-width", "2.1"); path.setAttribute("stroke-linecap", "round"); }
    else path.setAttribute("fill", "var(--earth)");
    svg.appendChild(path);
  });
  return svg;
}

// ---------- the collection: every coupon and where it stands on this phone ----------
const WORDS = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
function buildList() {
  const box = $("decks"); box.textContent = "";
  let waiting = 0, secret = false;
  Object.keys(DECKS).forEach(key => {
    const ids = Object.keys(CARDS).filter(n => CARDS[n][0] === key).sort();
    if (!ids.length) return;
    const tiles = document.createElement("div"); tiles.className = "tiles";
    let left = 0;
    ids.forEach(n => {
      const rec = record(n), seen = get(seenKey(n)), unl = extras(n).unlimited;
      const tile = document.createElement("div"), top = document.createElement("b"), sub = document.createElement("span");
      if (unl && (seen || rec)) { tile.className = "tile unl"; top.textContent = CARDS[n][1]; sub.textContent = "Unlimited"; }
      else if (rec) { tile.className = "tile used"; top.textContent = CARDS[n][1]; sub.textContent = rec.at ? "Used " + short(rec.at) : "Used"; }
      else if (seen) { tile.className = "tile saved"; top.textContent = CARDS[n][1]; sub.textContent = "Saved"; }
      else { tile.className = "tile sealed"; top.textContent = "No. " + n; sub.textContent = "Sealed"; }
      if (unl && !seen && !rec) secret = true;
      if (unl || !rec) left++;
      tile.append(top, sub); tiles.appendChild(tile);
    });
    waiting += left;
    const deck = document.createElement("div"), head = document.createElement("div"), title = document.createElement("b"), count = document.createElement("span");
    head.className = "deck-head"; title.textContent = DECKS[key].title; count.className = "caps"; count.textContent = left + " left";
    head.append(title, count); deck.append(head, tiles); box.appendChild(deck);
  });
  $("list-title").textContent = waiting === 0 ? "All cashed in" : (WORDS[waiting] || waiting) + " still waiting";
  $("list-hint").style.display = secret ? "" : "none";     // the rumor stays until she finds the one that never runs out
}
const openList = () => { buildList(); show("s-list"); };
document.querySelectorAll("[data-list]").forEach(b => b.addEventListener("click", openList));
$("b-list-back").addEventListener("click", () => show(before));

// ---------- which card is this? ----------
const raw = params.get("c") || location.hash.replace("#", "");
const id = String(raw || "").padStart(2, "0");
const card = CARDS[id];
document.querySelectorAll(".last-day").forEach(e => e.textContent = LAST_DAY_TEXT);

// For testing: &reset=1 forgets this card on this phone; &reset=all forgets every card.
if (params.get("reset") === "all") { try { Object.keys(localStorage).filter(k => k.indexOf(ROUND + "-") === 0).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
else if (params.get("reset")) { try { localStorage.removeItem(usedKey(id)); localStorage.removeItem(seenKey(id)); } catch (e) {} }

if (!raw) {                                    // the bare address, with no card: show the collection
  $("b-list-back").style.display = "none";
  buildList(); show("s-list", true);
} else if (!card) {
  show("s-error", true);
} else if (iso(new Date()) > LAST_DAY && !extras(id).unlimited) {
  $("error-line").textContent = "This coupon expired on " + LAST_DAY_TEXT + ". Ask nicely and I might honor it anyway.";
  show("s-error", true);
} else {
  const [cat, name, deal] = card, extra = extras(id), unlimited = !!extra.unlimited;
  const deck = DECKS[cat] || DECKS.in;
  if (deck.theme === "day") { document.body.classList.add("out"); document.querySelector('meta[name="theme-color"]').content = "#E2DDD3"; }
  const hour = new Date().getHours();
  document.querySelector(".greeting").textContent = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  $("category").textContent = deck.title;
  $("number").textContent = "No. " + id + " of " + String(Object.keys(CARDS).length).padStart(2, "0");
  document.querySelectorAll(".name").forEach(e => e.textContent = name);
  document.querySelectorAll(".deal").forEach(e => e.textContent = deal);
  if (extra.note) {                            // the last word and the drawing stay together, so the drawing never sits alone on a line
    const d = drawing(extra.mark), cut = extra.note.lastIndexOf(" "), tail = document.createElement("span");
    tail.style.whiteSpace = "nowrap"; tail.textContent = extra.note.slice(cut + 1);
    if (d) tail.appendChild(d);
    $("note").append(extra.note.slice(0, cut + 1), tail);
  }
  if (unlimited) $("exp").classList.add("unl");
  $("date").min = iso(new Date()); $("date").max = unlimited && iso(new Date()) > LAST_DAY ? "" : LAST_DAY;

  // If the email cannot be sent, she can text it instead. No recipient is stored here: she picks who gets it.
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
  const TOLD = FROM_NAME + (unlimited ? " has been told. This one never runs out." : " has been told. No take-backs.");
  const done = (line, text, state) => {         // state: "sending" | "told" | "text" | "again"
    $("done-line").textContent = line;
    $("b-text").href = smsLink(text);
    $("b-text").style.display = state === "text" ? "block" : "none";
    $("status").textContent = { sending: "Telling " + FROM_NAME + "...", told: TOLD, again: FROM_NAME + " has already been told about this one. No take-backs.",
      text: "That didn't go through. Tap the button to text it to me instead." }[state];
    show("s-done");
  };
  const finish = (line, text) => {
    const times = ((record(id) || {}).count || 0) + 1;
    const save = told => set(usedKey(id), JSON.stringify({ line, text, told, at: iso(new Date()), count: times }));
    if (!EMAIL_KEY) {                           // no email set up: open Messages with the text written
      save(true); done(line, text, "told"); $("b-text").style.display = "block";
      location.href = smsLink(text);
      return;
    }
    save(false); done(line, text, "sending"); setTimeout(flare, 900);
    emailIt("Mystery coupon cashed in: " + name, text)
      .then(() => { save(true); done(line, text, "told"); })
      .catch(e => { done(line, text, "text"); if (params.get("debug")) $("status").textContent += " [" + (e && e.name) + ": " + (e && e.message) + "]"; });
  };

  const already = record(id);
  if (already && !unlimited) {                  // she tapped a card she has already cashed in. An unlimited one starts fresh every time.
    const text = already.text || ("I'm cashing in my mystery coupon: " + name + ".");
    done(already.line || "", text, already.told === false ? "text" : "again");
  }

  // Press and hold to reveal: the ring closes while her thumb is down. Letting go early resets it.
  const hold = $("b-reveal"), HOLD_MS = 1500;
  let timer = 0, revealed = false;
  const reveal = () => {
    if (revealed) return; revealed = true;
    hold.classList.remove("holding");
    set(seenKey(id), "1");
    flare(); show("s-reveal");
  };
  const press = e => {
    if (revealed || e.button > 0) return;
    e.preventDefault();
    if (calm) return reveal();
    hold.classList.add("holding"); $("hold-label").textContent = "Keep holding";
    clearTimeout(timer); timer = setTimeout(reveal, HOLD_MS);
  };
  const release = () => {
    if (revealed || !hold.classList.contains("holding")) return;
    clearTimeout(timer); hold.classList.remove("holding");
    $("hold-label").textContent = "Hold a little longer";
  };
  hold.addEventListener("pointerdown", press);
  ["pointerup", "pointerleave", "pointercancel"].forEach(t => hold.addEventListener(t, release));
  hold.addEventListener("contextmenu", e => e.preventDefault());
  hold.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } });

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
    const d = $("date").value, last = $("date").max;
    if (!d || d < $("date").min || (last && d > last)) { $("date-note").textContent = "Pick a day between today and " + LAST_DAY_TEXT + "."; return; }
    finish("It's a date: " + pretty(d) + ".", "I'm cashing in my mystery coupon: " + name + ". I pick " + pretty(d) + ".");
  });
}

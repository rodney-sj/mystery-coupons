# Mystery Coupons

A gift made of 12 3D-printed coupons. Each coupon has an NFC card inside. Tapping one with a phone opens this web page,
which reveals what the coupon is for and lets her cash it in.

Live page: https://rodney-sj.github.io/mystery-coupons/?c=01 (change `01` to any card number)

## How it works

1. Each NFC card stores one link, for example `https://rodney-sj.github.io/mystery-coupons/?c=07`.
   The only thing that differs between cards is the number at the end.
2. The page reads that number, looks it up in `coupons.js`, and shows the matching coupon.
3. She presses and holds the ring to reveal the coupon, then chooses to cash it in or save it for later.
4. If she cashes it in, she either picks a date or leaves the details to me.
5. The page emails me what she chose, and her phone remembers that the coupon has been used.
6. **See your coupons** shows all twelve and where each stands: sealed, saved, used, or unlimited.

Because the cards only hold a number, **everything on the page can change without rewriting a card.**

## The files

| File | What it is | How often you'll touch it |
| --- | --- | --- |
| `coupons.js` | The coupons, the decks, the expiry date, the name in the fine print, the email settings | Every time you change what a card does |
| `index.html` | The screens and the wording on them ("Would you like to cash in this coupon?") | When you want to reword a screen |
| `style.css` | Colours, fonts, layout, animations | When you want to change the look |
| `app.js` | The behaviour: reveal, cash-in flow, email, confetti | Rarely |
| `fonts/` | The three typefaces (title serif, small caps sans, handwriting), served from this site | Never |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are | Never |

## Common changes

All of these are edits to `coupons.js`. You can make them on github.com: open the file, click the pencil, edit, commit.
The live page updates about a minute after a commit to `main`.

### Change what a coupon reveals

Edit the name and the promise on that card's line:

```js
"03": ["in",  "Movie Night, Your Pick",  "Your movie, my snacks, zero groaning."],
```

The first item is the deck (`"in"` or `"out"`), the second is the name, the third is the line under it.

### Add a handwritten note, or make a coupon unlimited

A coupon line can end with an optional fourth item holding extras:

```js
"01": ["in", "Back Massage", "Thirty minutes... or more, LOL.", { note: "I've been looking forward to this one", mark: "smirk", unlimited: true }],
```

- `note`: a short handwritten line shown under the promise. Leave it off for no note.
- `mark`: a small drawing at the end of the note, either `"smirk"` or `"heart"`.
- `unlimited: true`: the coupon never expires and can be cashed in again and again. On the reveal, the expiry date
  is struck through and replaced with "No expiry. Unlimited."

### Start a fresh round with the same cards

To reuse the 12 printed coupons for a new set of activities:

1. Rewrite the names and promises in `CARDS`.
2. Change `ROUND` to a new word, for example `"r2"`. This makes every phone forget which coupons were seen and cashed in.
3. Move `LAST_DAY` and `LAST_DAY_TEXT` if the new round has a new expiry.

No card needs rewriting.

### Add a coupon

1. Add a line to `CARDS` with a new two-digit number, for example `"13"`.
2. Write `https://rodney-sj.github.io/mystery-coupons/?c=13` to a new NFC card.

### Rename a deck or add one

`DECKS` holds the title shown on the unrevealed card and which page theme it uses:

```js
const DECKS = {
  in:  { title: "A Night In", theme: "night" },
  out: { title: "A Day Out",  theme: "day"   }
};
```

Add a line such as `trip: { title: "A Weekend Away", theme: "day" }` and use `"trip"` as the deck on its cards.
There are two themes: `"night"` (dark page) and `"day"` (light page).

### Other settings in `coupons.js`

- `LAST_DAY` and `LAST_DAY_TEXT`: the expiry date, once for the logic and once as it is written on screen. Change both.
- `FROM_NAME`: the name in "Steven has been told. No take-backs."
- `EMAIL_KEY`: the access key for the email service. Set it to `""` to turn emails off; cashing in then opens her
  Messages app with the text already written.

### Change the look

The design is "lamplight": matte black, cement white, silk gold as thin lines, one earth tone, and a single soft
glow. Colours for both themes are the variables at the top of `style.css` (`:root` is the night theme, `body.out` is
the day theme). The fonts are declared at the top of `style.css` and stored in `fonts/`.

## The cards

Write each link to its card with the NFC Tools app: Write, Add a record, URL/URI, paste the link, Write.
Do not lock the cards, so they can be rewritten if the address ever changes.

| Card | Deck | Link |
| --- | --- | --- |
| 01 to 06 | A Night In (black coupons) | `https://rodney-sj.github.io/mystery-coupons/?c=01` through `?c=06` |
| 07 to 12 | A Day Out (white coupons) | `https://rodney-sj.github.io/mystery-coupons/?c=07` through `?c=12` |

The cards would only need rewriting if the repository is renamed, the GitHub username changes, or the page moves to
another address.

## Testing

- Open any card link in a browser to see what that card shows.
- Add `&reset=1` to make that phone forget that card: `?c=08&reset=1`. Use `&reset=all` to forget every card at once.
  Never write either version to a card.
- Open the address with no card number to see the collection: `https://rodney-sj.github.io/mystery-coupons/`.
- On a computer, press and hold the ring with the mouse. With the keyboard, focus it and press Enter.
- Add `&debug=1` to see the error text if an email fails to send.
- **Cash it in** and **Save it for later** send real emails. Revealing alone sends nothing.
- "Cashed in" is remembered per phone and per browser. Testing on one phone does not affect another.
- If a change does not show up, refresh the page once. The browser may be holding the previous version.

## Emails

Notifications go through [SplitForms](https://splitforms.com), a form-to-email service. The page posts the coupon
name and her choice; SplitForms emails it to the address on that account. Two emails exist:

- `Mystery coupon cashed in: <name>` when she cashes one in, with her date or "You handle the details."
- `Mystery coupon saved for later: <name>` when she reveals one and saves it.

If an email cannot be sent, the page offers a **Text it to me** button that opens Messages with the text written.

## Hosting

GitHub Pages serves the `main` branch of this repository. There is no build step: what is in the repository is what
is served. Pages on a free account requires the repository to be public, so:

- Nothing private belongs in these files. No phone numbers, no addresses, no last names.
- The email access key is designed to be public and is safe here.
- The page asks search engines not to index it.

## Privacy and safety

What the page does on her phone:

- **Runs only this repository's own code.** There are no outside scripts, no analytics, no ads, no trackers and no
  cookies. A content security policy in `index.html` makes the browser refuse any script that is not one of these files.
- **Makes one kind of outside connection:** the email to SplitForms when she cashes in or saves a coupon. It carries
  the coupon name, the card number and her choice (the date, or "you handle it"). No name, phone number or location.
- **Stores a small note per coupon** in that browser's local storage: that it has been revealed, and when it was cashed
  in. This is what keeps a used coupon used and fills in the collection. It never leaves the phone, so the collection
  on her phone only reflects what was done on her phone.
- **Asks for no permissions:** no location, camera, contacts or notifications.
- **Never fills in a recipient.** The text-message fallback opens Messages with the text written; she picks who gets it.

Things to keep in mind:

- The repository and the page are public. Anyone with a card link can open it and see that coupon.
- Anyone with a link could also press the buttons, which would send me an email. The worst case is junk email, and
  the fix is a new SplitForms key in `coupons.js`.
- If you add a feature that talks to a new service, its address has to be added to the `connect-src` list in the
  content security policy in `index.html`, or the browser will block it. That is the policy doing its job.

## The printed parts

The coupon faceplates, trays and the box are 3D-print files kept outside this repository. Each coupon is a tray and a
faceplate with an NTAG215 card (85.6 x 54 mm) between them. A Night In is black with white lettering; A Day Out is
white with black lettering.

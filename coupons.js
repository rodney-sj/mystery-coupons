// ============================================================================
//  THE PART YOU EDIT.  Everything about the coupons themselves lives here.
//  Change it, commit, push, and the live page updates in about a minute.
//  The NFC cards never need rewriting: each card only stores its number.
// ============================================================================

// Last day the coupons can be cashed in (YYYY-MM-DD). After this the page says the coupon has expired.
const LAST_DAY = "2027-12-31";
const LAST_DAY_TEXT = "December 31, 2027";

// Whose name appears in the fine print ("Steven has been told. No take-backs.").
const FROM_NAME = "Steven";

// Where the notification emails go. This is the form service's public access key, safe to keep in a public repo.
// Leave EMAIL_KEY empty ("") to turn emails off: cashing in then opens her Messages app with the text written.
const EMAIL_URL = "https://splitforms.com/api/submit";
const EMAIL_KEY = "3e2a3bec477246ae9f122b8dd4cd1c45";

// The two decks. "title" is the big line on the unrevealed card. "theme" is "night" (dark page) or "day" (light page).
const DECKS = {
  in:  { title: "A Night In", theme: "night" },
  out: { title: "A Day Out",  theme: "day"   }
};

// The coupons.  "card number": [deck, name, the promise, extras]
// The card number is what the NFC card carries (?c=01). Keep numbers two digits. To add a coupon, add a line with a
// new number and write https://rodney-sj.github.io/mystery-coupons/?c=NN to a new card.
//
// The extras are optional. Leave them off for a plain coupon.
//   note:      a short handwritten line under the promise
//   mark:      a small drawing at the end of the note: "smirk" or "heart"
//   unlimited: true means it never expires and can be cashed in again and again
const CARDS = {
  "01": ["in",  "Back Massage",            "Thirty minutes... or more, LOL.",                                  { note: "I've been looking forward to this one", mark: "smirk", unlimited: true }],
  "02": ["in",  "Add to Cart",             "We sit down together, shop, and something of yours gets bought."],
  "03": ["in",  "Movie Night, Your Pick",  "Your movie, my snacks, zero groaning."],
  "04": ["in",  "Game Night for Two",      "Cards or a board game. Loser does the dishes.",                    { note: "I'm not letting you win, LOL." }],
  "05": ["in",  "Dinner at Home, I Cook",  "Table set, kids in bed, you don't lift a finger.",                 { note: "Yeah, so that means you stay out the kitchen." }],
  "06": ["in",  "Puzzle and a Playlist",   "Your music, a puzzle, and something to sip.",                      { note: "You find the edges, I'll find us some wine." }],
  "07": ["out", "Date Night",              "I plan all of it, including the sitter.",                          { note: "Dress up. I can't wait to see what you look like", mark: "smirk" }],
  "08": ["out", "Lunch Date on a Workday", "I step away from work and take you out. Your pick.",               { note: "Best meeting on my calendar", mark: "heart" }],
  "09": ["out", "Spa Day",                 "I book it and I cover it.",                                        { note: "You earned it. So enjoy." }],
  "10": ["out", "Target Date",             "Coffee first, then we wander with no list."],
  "11": ["out", "Afternoon Out",           "A few hours out, planned by me. You just get in the car.",         { note: "Don't worry about where, just be ready to roll." }],
  "12": ["out", "Beauty Haul on Me",       "We go, you pick, I pay.",                                          { note: "Sephora, here we come. LOL." }]
};

// Change this word to make every phone forget which coupons it has seen and cashed in (a fresh round with the same cards).
const ROUND = "r1";

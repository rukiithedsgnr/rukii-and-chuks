// ===== A Chapter Called Us — edit your details here =====

// Wedding date and time for the countdown, e.g. '2027-04-24T14:00:00+01:00'. Leave '' to show [00].
const WEDDING_DATE = '';

// The date guests scratch to reveal on the homepage, written how you want it to read,
// e.g. 'SATURDAY, 24 APRIL 2027'. Leave '' to show [WEDDING DATE].
const DATE_TEXT = '';

// Two snapshots beside the welcome note under the countdown (shown in black and white),
// e.g. ['photos/note-1.jpg', 'photos/note-2.jpg']. Leave '' for a placeholder.
const NOTE_PHOTOS = ['', ''];

// Your logo (SVG), shown under the featured photo, e.g. 'logo.svg'. Leave '' to hide.
const LOGO = 'logo.svg';

// Shared photo album (Google Photos, iCloud, Google Drive…). Paste the share link between the quotes.
const ALBUM_URL = 'https://photos.app.goo.gl/5jNDY212jbhGDnFq6';

// Background music (royalty-free). Leave '' to turn music off.
const SONG = 'music/our-song.mp3';

// Song requests go to the "Song Requests" Google Form (responses in its Google Sheet).
const SONG_FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSfqVdaj68yYXNYhmQYj0l3Y2Aes4PGsrljJS5dcbX7cx7RSMg/formResponse',
  name: 'entry.1928048113',
  song: 'entry.114224093'
};

// RSVPs go to the RSVP Google Form. Leave action '' until the form is connected.
const RSVP_FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSd4-kuMjW9jacblEgCxP2k6FpkJEpQdJ26zxMxvHpjzJMM12w/formResponse',
  name: 'entry.634822540',
  email: 'entry.260587607',
  guests: 'entry.295424969',
  note: 'entry.1135184760',
  code: 'entry.1209332645'
};

// Quiz — answer: 'A' = Rukii, 'B' = Chuks
const QUIZ = [
  { text: 'Who said "I love you" first?', answer: 'B', story: '' },
  { text: 'Who is always running late?', answer: 'A', story: '' },
  { text: 'Who cooks better?', answer: 'A', story: '' },
  { text: 'Who will cry first at the altar?', answer: 'B', story: 'He\'s a lover boy.' }
];

// ===== Our Story page (story.html) =====
// Each chapter: year, title, text. Replace the [bracketed] parts with your own words.
const STORY = [
  { year: '2023', title: 'A birthday on X', text: 'It started on X (Twitter), on Rukii\'s 22nd birthday — a conversation that turned into a friendship. We talked every single day. [Add what happened — who messaged first, what was said?]' },
  { year: '2024', title: 'Friends became more', text: 'In October 2024, after more than a year of friendship, we started dating — still miles apart, Rukii in Port Harcourt and Chuks in Lagos. [Add how it happened.]' },
  { year: '2025', title: 'We finally met', text: '[Where and how you met in person for the first time, and what that day felt like.]' },
  { year: '2026', title: 'The proposal', text: '[How Chuks proposed — the place, the moment, the yes.]' },
  { year: '2027', title: 'A new chapter', text: 'And now, we\'re getting married. [A line about what comes next.]' }
];

// Questions answered by both of you. Fill in each answer.
const QA = [
  { q: 'What was your first impression of each other?', rukii: '[Rukii\'s answer]', chuks: '[Chuks\'s answer]' },
  { q: 'When did you know this was the one?', rukii: '[Rukii\'s answer]', chuks: '[Chuks\'s answer]' },
  { q: 'How did you make long distance work?', rukii: '[Rukii\'s answer]', chuks: '[Chuks\'s answer]' },
  { q: 'What\'s your favourite thing about each other?', rukii: '[Rukii\'s answer]', chuks: '[Chuks\'s answer]' },
  { q: 'What are you most looking forward to in marriage?', rukii: '[Rukii\'s answer]', chuks: '[Chuks\'s answer]' }
];

// Chapter IV · By the Numbers — [number, label]. Replace the [bracketed] ones.
const NUMBERS = [
  ['1', 'birthday post on X that started a friendship, in 2023'],
  ['1+', 'year as friends before we started dating'],
  ['2', 'years of dating, since October 2024'],
  ['~450', 'kilometres between Port Harcourt and Lagos'],
  ['5', 'flights and road trips to see each other'],
  ['1,000+', 'days of talking — every single day since 2023'],
  ['1,500+', 'hours on video calls (a modest guess)'],
  ['1', 'yes — and forever to go']
];

// Photos — [caption, file]. Put photos in the "photos" folder, e.g. ['Where it began', 'photos/01.jpg'].
// The first 6 also appear on the home page.
// Optional third item: which part to keep when the tile crops it, e.g. '50% 12%' keeps the top.
// A video works too: give its .mp4 path (a poster image with the same name + '-poster.jpg' is used as its cover).
const GALLERY = [
  ['Just us', 'photos/just-us.jpg'], ['Two Blessings, one story', 'photos/two-blessings.jpg'],
  ['The proposal — under the blossoms', 'photos/the-proposal.jpg'], ['The moment he asked', 'videos/the-proposal.mp4'],
  ['Our Introduction', 'photos/our-introduction.jpg', '50% 60%'], ['Movie date', 'videos/movie-date.mp4', '50% 19%'],
  ['Sunday best', 'photos/sunday-best.jpg'], ['Lunch dates & lazy smiles', 'photos/lunch-date.jpg'],
  ['Road trips, side by side', 'photos/road-trips.jpg'], ['Held together by grace', 'photos/held-by-grace.jpg'],
  ['[Where it began]', ''], ['[The yes]', ''], ['[Forever starts here]', '']
];

const WISHES = [
  ['[A wish or piece of advice from a guest.]', '[Guest name]'],
  ['[A wish or piece of advice from a guest.]', '[Guest name]'],
  ['[A wish or piece of advice from a guest.]', '[Guest name]']
];

// ===== Registry (registry.html) =====
// Your thank-you voice note for gifters, e.g. 'voice/thank-you.m4a'. Leave '' to show "coming soon".
const THANK_YOU_AUDIO = '';

// How guests pay for a gift. Shown when they tap "I'll get this".
const PAYMENT = {
  bank: 'PocketApp',
  accountName: 'BLESSING OGHENERUKEVWE BUBU',
  accountNumber: '9315044460',
  whatsapp: '' // number guests send their payment receipt to, with country code, e.g. '2348012345678'
};

// Each gift: name, price, photo ('photos/sofa.jpg' or ''), link (a store page to buy it, or '' to show bank details),
// gifted: set to true only after you have confirmed the payment — it then shows as "Gifted".
const GIFTS = [
  { name: '[Sofa set]', price: '₦[price]', photo: '', link: '', gifted: false },
  { name: '[Refrigerator]', price: '₦[price]', photo: '', link: '', gifted: false },
  { name: '[Washing machine]', price: '₦[price]', photo: '', link: '', gifted: false },
  { name: '[Dining set]', price: '₦[price]', photo: '', link: '', gifted: false },
  { name: '[Cookware set]', price: '₦[price]', photo: '', link: '', gifted: false },
  { name: '[Bedding set]', price: '₦[price]', photo: '', link: '', gifted: false }
];

// The illustrated dream between the envelope and the site.
// Set on to false to go straight from the envelope to the site.
const DREAM = {
  on: true,
  // how long each scene stays, in seconds (bigger = slower)
  secondsPerScene: 4.2,
  // [title, line under it], one for each of the six scenes
  scenes: [
    ['Rukii & Chuks', 'A Chapter Called Us'],
    ['It began on X', 'one conversation, in 2023'],
    ['Friends became more', 'and the story started writing itself'],
    ['The distance', 'a love that travelled every kilometre'],
    ['And now, forever', 'we would love you there with us'],
    ['Rukii & Chuks', '#AChapterCalledUs']
  ],
  signs: [['More than friends', 'October 2024'], ['Port Harcourt', 'to Lagos']],
  book: ['The next chapter', 'begins in Port Harcourt', 'date to be announced']
};

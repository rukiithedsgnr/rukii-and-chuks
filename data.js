// ===== A Chapter Called Us — edit your details here =====

// Wedding date and time for the countdown, e.g. '2027-04-24T14:00:00+01:00'. Leave '' to show [00].
const WEDDING_DATE = '';

// Save the Date — three photos shown in black and white, e.g. ['photos/std1.jpg', 'photos/std2.jpg', 'photos/std3.jpg']
const SAVE_THE_DATE_PHOTOS = ['', '', ''];

// Landscape photo under the Save the Date, e.g. 'photos/frame.jpg'. Leave '' to show the empty frame.
const FRAME_PHOTO = '';

// Shared photo album (Google Photos, iCloud, Google Drive…). Paste the share link between the quotes.
const ALBUM_URL = '';

const ACCOUNT_NUMBER = '[Account number]';

// Quiz — answer: 'A' = Rukii, 'B' = Chuks
const QUIZ = [
  { text: 'Who said "I love you" first?', answer: 'B', story: '' },
  { text: 'Who is always running late?', answer: 'A', story: '' },
  { text: 'Who cooks better?', answer: 'A', story: '' },
  { text: 'Who will cry first at the altar?', answer: 'B', story: 'He\'s a lover boy.' }
];

const PARTY = [
  ['[Name]', 'Maid of Honour'], ['[Name]', 'Best Man'], ['[Name]', 'Bridesmaid'], ['[Name]', 'Groomsman'],
  ['[Name]', 'Bridesmaid'], ['[Name]', 'Groomsman'], ['[Name]', 'Flower Girl'], ['[Name]', 'Ring Bearer']
];

// Photos — [caption, file]. Put photos in the "photos" folder, e.g. ['Where it began', 'photos/01.jpg'].
// The first 4 also appear on the home page.
const GALLERY = [
  ['[Where it began]', ''], ['[Our first trip]', ''], ['[The proposal]', ''], ['[Family meets family]', ''],
  ['[Sunday best]', ''], ['[Just us]', ''], ['[The yes]', ''], ['[Forever starts here]', ''],
  ['[Caption]', ''], ['[Caption]', ''], ['[Caption]', ''], ['[Caption]', '']
];

const WISHES = [
  ['[A wish or piece of advice from a guest.]', '[Guest name]'],
  ['[A wish or piece of advice from a guest.]', '[Guest name]'],
  ['[A wish or piece of advice from a guest.]', '[Guest name]']
];

// Wish list — group: true lets several guests chip in. photo: 'photos/sofa.jpg' or ''.
const GIFTS = [
  { name: '[Sofa set]', price: '₦[price]', group: true, photo: '' },
  { name: '[Refrigerator]', price: '₦[price]', photo: '' },
  { name: '[Washing machine]', price: '₦[price]', photo: '' },
  { name: '[Dining set]', price: 'Any amount', group: true, photo: '' },
  { name: '[Cookware set]', price: '₦[price]', photo: '' },
  { name: '[Bedding set]', price: '₦[price]', photo: '' }
];

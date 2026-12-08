// Site behaviour. Your details live in data.js.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SERIF = "font-family:'Instrument Serif',serif;";

// Contents
const TOC = [
  ['#story', 'Prologue', 'Once upon a time'], ['#events', 'I', 'The Ceremonies'], ['#gallery', 'II', 'Illustrations'],
  ['#quiz', 'III', 'The Characters'], ['#party', 'IV', 'The Supporting Cast'], ['#attire', 'V', 'The Wardrobe'],
  ['#travel', 'VI', 'The Journey'], ['#songs', 'VII', 'The Soundtrack'], ['#wishes', 'VIII', 'Notes in the Margins'],
  ['#gifts', 'IX', 'The Next Chapter'], ['#rsvp', 'Epilogue', 'Will you be in our story?']
];
if ($('tocList')) {
  $('tocList').innerHTML = TOC.map(([h, n, t], i) => `<li><a href="${h}" style="display:flex;align-items:baseline;gap:16px;text-decoration:none;color:#4A1521;padding:10px 0;min-height:44px">
<span style="width:84px;flex-shrink:0;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#8A3A48">${n}</span>
<span style="${SERIF}font-size:28px;font-style:italic;line-height:1.2">${t}</span>
<span aria-hidden="true" style="flex-grow:1;border-bottom:1px dotted #C98A8F;transform:translateY(-6px)"></span>
<span aria-hidden="true" style="${SERIF}font-size:22px;color:#8A3A48">${i + 1}</span></a></li>`).join('');
}

// Countdown
function tickCountdown() {
  const t = Date.parse(WEDDING_DATE);
  if (!t || !$('cd-days')) return;
  const s = Math.max(0, Math.floor((t - Date.now()) / 1000));
  $('cd-days').textContent = Math.floor(s / 86400);
  $('cd-hours').textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, '0');
  $('cd-minutes').textContent = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
}
tickCountdown(); setInterval(tickCountdown, 30000);

// Save the Date photos (black and white)
if ($('stdPhotos')) {
  $('stdPhotos').innerHTML = SAVE_THE_DATE_PHOTOS.map((src, i) => `<div style="aspect-ratio:1 / 1;background:#F6D6D6;display:flex;align-items:center;justify-content:center;overflow:hidden">${src
    ? `<img src="${esc(src)}" alt="Rukii and Chuks, photo ${i + 1}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;filter:grayscale(1)">`
    : `<span style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#7A2C3A">[Photo ${i + 1}]</span>`}</div>`).join('');
}

// Shared album
if (ALBUM_URL && $('albumLink')) { $('albumLink').href = ALBUM_URL; $('albumLink').hidden = false; }

// RSVP
if ($('replyList')) {
  const pill = 'min-height:44px;padding:12px 22px;font-size:13px;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;border:1px solid #FFFFFF;';
  let reply = 'yes';
  const renderReplies = () => {
    $('replyList').innerHTML = [['yes', 'Joyfully accepts'], ['no', 'Regretfully declines']].map(([id, l]) =>
      `<button type="button" data-r="${id}" aria-pressed="${reply === id}" style="${pill}${reply === id ? 'background:#FCEEEE;color:#4A1521;' : 'background:transparent;color:#FFFFFF;'}">${l}</button>`).join('');
    $('replyList').querySelectorAll('button').forEach((b) => b.onclick = () => { reply = b.dataset.r; renderReplies(); });
  };
  renderReplies();
  $('sendRsvp').onclick = () => { $('rsvpForm').hidden = true; $('rsvpDone').hidden = false; };
}
if ($('sendSong')) $('sendSong').onclick = () => { $('songForm').hidden = true; $('songDone').hidden = false; };

// Quiz
if ($('quizList')) {
  const qbtn = 'min-height:44px;padding:10px 18px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer;border:1px solid #6E1F2E;';
  const guesses = {};
  const renderQuiz = () => {
    let score = 0;
    $('quizList').innerHTML = QUIZ.map((q, i) => {
      const pick = guesses[i];
      const right = pick && pick === q.answer;
      if (right) score++;
      const st = (s) => qbtn + (pick === s ? 'background:#6E1F2E;color:#FFFFFF;' : 'background:transparent;color:#6E1F2E;');
      const who = q.answer === 'A' ? 'Rukii' : 'Chuks';
      const verdict = !pick ? '' : `<p style="margin:0;flex-basis:100%;font-size:14px;color:#8A3A48">${right ? 'You got it! It\'s ' + who + '.' : 'Not quite — it\'s ' + who + '.'}${q.story ? ' ' + esc(q.story) : ''}</p>`;
      return `<div style="border:1px solid #F0D2D4;background:#FFFFFF;padding:20px 24px;display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between">
<p style="margin:0;flex:1 1 260px;${SERIF}font-size:26px;line-height:1.2">${esc(q.text)}</p>
<div style="display:flex;gap:8px"><button type="button" data-q="${i}" data-s="A" style="${st('A')}">Rukii</button><button type="button" data-q="${i}" data-s="B" style="${st('B')}">Chuks</button></div>${verdict}</div>`;
    }).join('');
    $('score').textContent = score;
    $('quizList').querySelectorAll('button').forEach((b) => b.onclick = () => { guesses[b.dataset.q] = b.dataset.s; renderQuiz(); });
  };
  renderQuiz();
}

// Supporting cast
if ($('partyList')) {
  $('partyList').innerHTML = PARTY.map(([n, r]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center">
<div role="img" aria-label="${esc(n)}" style="width:100%;max-width:200px;aspect-ratio:1;border-radius:50%;background:#FBE8E6;border:2px solid #FFFFFF;box-shadow:0 0 0 1px #C98A8F"></div>
<p style="margin:0;${SERIF}font-size:26px;color:#4A1521">${esc(n)}</p>
<p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#7A2C3A">${esc(r)}</p></div>`).join('');
}

// Gallery (home shows the first 4; gallery.html shows all)
if ($('galleryList')) {
  const limit = Number($('galleryList').dataset.limit) || GALLERY.length;
  const tiles = ['#8A3A48', '#7A2C3A', '#9A4A58'];
  $('galleryList').innerHTML = GALLERY.slice(0, limit).map(([cap, src], i) => {
    const inner = src
      ? `<button type="button" data-src="${esc(src)}" data-cap="${esc(cap)}" aria-label="Open photo: ${esc(cap)}" style="all:unset;cursor:zoom-in;width:100%;height:100%;display:block"><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></button>`
      : `<span style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#F6D6D6">[Photo]</span>`;
    return `<figure style="margin:0;display:flex;flex-direction:column;gap:10px">
<div style="aspect-ratio:${i % 3 === 0 ? '3 / 4' : '1'};background:${tiles[i % 3]};display:flex;align-items:center;justify-content:center;overflow:hidden">${inner}</div>
<figcaption style="${SERIF}font-size:22px;font-style:italic;color:#FFFFFF">${esc(cap)}</figcaption></figure>`;
  }).join('');
  if ($('lightbox')) {
    const open = (src, cap) => { $('lbImg').src = src; $('lbImg').alt = cap; $('lbCap').textContent = cap; $('lightbox').hidden = false; $('lbClose').focus(); };
    const close = () => { $('lightbox').hidden = true; $('lbImg').src = ''; };
    $('galleryList').querySelectorAll('button[data-src]').forEach((b) => b.onclick = () => open(b.dataset.src, b.dataset.cap));
    $('lbClose').onclick = close;
    $('lightbox').onclick = (e) => { if (e.target === $('lightbox')) close(); };
    $('lightbox').onkeydown = (e) => { if (e.key === 'Escape') close(); };
  }
}

// Notes in the margins
if ($('wishesList')) {
  $('wishesList').innerHTML = WISHES.map(([t, f]) => `<figure style="margin:0;background:#FFFFFF;padding:28px;display:flex;flex-direction:column;gap:12px">
<blockquote style="margin:0;${SERIF}font-size:24px;font-style:italic;line-height:1.3;color:#4A1521">“${esc(t)}”</blockquote>
<figcaption style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#7A2C3A">— ${esc(f)}</figcaption></figure>`).join('');
}

// Wish list
if ($('giftsList')) {
  const gbtn = 'margin-top:auto;min-height:44px;padding:12px 18px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1px solid #6E1F2E;';
  const claimed = {};
  const renderGifts = () => {
    $('giftsList').innerHTML = GIFTS.map((g, i) => {
      const done = !!claimed[i];
      const tag = g.group ? 'Group gift' : (done ? 'Reserved' : 'Available');
      const bar = g.group ? `<div style="display:flex;flex-direction:column;gap:6px"><div style="height:6px;background:#F6DDDD"><div style="height:6px;background:#9C2F45;width:${done ? 15 : 0}%"></div></div><p style="margin:0;font-size:13px;color:#5E3038">${done ? 'Thank you for chipping in' : 'Be the first to chip in'}</p></div>` : '';
      const label = done ? (g.group ? 'Thank you ♡' : 'Reserved — thank you') : (g.group ? 'Chip in' : 'I\'ll get this');
      const pic = g.photo ? `<img src="${esc(g.photo)}" alt="${esc(g.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block">` : `<span style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#8A3A48">[Product photo]</span>`;
      return `<article style="background:#FFFFFF;border:1px solid #F0D2D4;display:flex;flex-direction:column">
<div style="aspect-ratio:4 / 3;background:#FBE8E6;display:flex;align-items:center;justify-content:center;overflow:hidden">${pic}</div>
<div style="padding:24px;display:flex;flex-direction:column;gap:10px;flex-grow:1">
<div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline"><h3 style="margin:0;${SERIF}font-weight:400;font-size:28px;line-height:1.1;color:#4A1521">${esc(g.name)}</h3><span style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#8A3A48;white-space:nowrap">${tag}</span></div>
<p style="margin:0;${SERIF}font-size:26px;color:#9C2F45">${esc(g.price)}</p>${bar}
<button type="button" data-g="${i}" style="${gbtn}${done ? 'background:transparent;color:#6E1F2E;' : 'background:#6E1F2E;color:#FFFFFF;'}">${label}</button></div></article>`;
    }).join('');
    $('giftsList').querySelectorAll('button').forEach((b) => b.onclick = () => { claimed[b.dataset.g] = !claimed[b.dataset.g]; renderGifts(); });
  };
  renderGifts();
}

// Copy account number
if ($('copyBtn')) {
  $('copyBtn').onclick = async () => {
    try { await navigator.clipboard.writeText(ACCOUNT_NUMBER); } catch (e) {}
    $('copyBtn').textContent = 'Copied ✓';
    setTimeout(() => { $('copyBtn').textContent = 'Copy'; }, 2500);
  };
}

// Music: "Open our story" welcome screen + floating play/pause button on every page
(() => {
  if (!SONG) return;
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  const audio = new Audio(SONG);
  audio.loop = true; audio.preload = 'auto'; audio.volume = 0.6;
  const t = parseFloat(store.get('songTime'));
  if (t) audio.addEventListener('loadedmetadata', () => { audio.currentTime = t % (audio.duration || Infinity); }, { once: true });
  const btn = document.createElement('button');
  btn.id = 'musicBtn'; btn.type = 'button';
  btn.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>';
  document.body.appendChild(btn);
  const paint = () => {
    const on = !audio.paused;
    btn.classList.toggle('playing', on);
    btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    btn.setAttribute('aria-pressed', on);
  };
  const play = () => audio.play().then(() => store.set('songOn', '1')).catch(() => {}).finally(paint);
  btn.onclick = () => { if (audio.paused) play(); else { audio.pause(); store.set('songOn', '0'); paint(); } };
  audio.addEventListener('play', paint); audio.addEventListener('pause', paint);
  setInterval(() => { if (!audio.paused) store.set('songTime', audio.currentTime); }, 1000);
  window.addEventListener('pagehide', () => store.set('songTime', audio.currentTime));
  paint();
  const welcome = $('welcome');
  if (welcome && !store.get('opened')) {
    welcome.hidden = false;
    document.body.style.overflow = 'hidden';
    $('openStory').focus();
    $('openStory').onclick = () => {
      store.set('opened', '1');
      play();
      welcome.classList.add('closing');
      document.body.style.overflow = '';
      setTimeout(() => { welcome.hidden = true; }, 700);
    };
  } else if (store.get('songOn') === '1') {
    play(); // continues on the next page where browsers allow; otherwise the button shows paused
  }
})();

// Keep "Rukii & Chuks" on one line, as wide as the screen allows
(() => {
  const els = document.querySelectorAll('[data-fit]');
  if (!els.length) return;
  const fit = () => els.forEach((el) => {
    const box = el.parentElement.getBoundingClientRect().width;
    if (!box) return;
    const target = Math.min(box, window.innerWidth - 32) * 0.94;
    el.style.fontSize = '100px';
    const r = document.createRange(); r.selectNodeContents(el);
    const w = r.getBoundingClientRect().width;
    if (w) el.style.fontSize = Math.min(240, Math.floor(100 * target / w)) + 'px';
  });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  const w = document.getElementById('welcome');
  if (w) new MutationObserver(fit).observe(w, { attributes: true, attributeFilter: ['hidden'] });
})();

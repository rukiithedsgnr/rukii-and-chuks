// Site behaviour. Your details live in data.js.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SERIF = "font-family:'Instrument Serif',serif;";

// Contents
const TOC = [
  ['#story', 'Prologue', 'Once upon a time'], ['#events', 'I', 'The Ceremonies'], ['#gallery', 'II', 'Illustrations'],
  ['#quiz', 'III', 'The Characters'], ['#numbers', 'IV', 'By the Numbers'], ['#attire', 'V', 'The Wardrobe'],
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

// Featured photo + logo
if ($('notePhotos')) {
  const looks = [
    'width:78%;align-self:flex-start;transform:rotate(-3deg)',
    'width:66%;align-self:flex-end;transform:rotate(2.5deg);margin-top:-28px;margin-right:6%'
  ];
  $('notePhotos').innerHTML = NOTE_PHOTOS.slice(0, 2).map((src, i) => `<figure class="lace" style="margin:0;${looks[i]}">
<div style="aspect-ratio:4 / 3;background:#F6D6D6;display:flex;align-items:center;justify-content:center;overflow:hidden">${src
  ? `<img src="${esc(src)}" alt="Rukii and Chuks" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;filter:grayscale(1)">`
  : `<span style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#7A2C3A">[Photo ${i + 1}]</span>`}</div></figure>`).join('');
}
if ($('logoSlot') && LOGO) { $('logoSlot').innerHTML = `<img src="${esc(LOGO)}" alt="Rukii and Chuks" style="width:min(220px,50vw);height:auto;display:block">`; $('logoSlot').hidden = false; }

// Shared album
if (ALBUM_URL && $('albumLink')) { $('albumLink').href = ALBUM_URL; $('albumLink').hidden = false; }

// RSVP (attending guests only) -> Google Form
if ($('sendRsvp')) {
  $('sendRsvp').onclick = async () => {
    const name = $('rsvpName').value.trim();
    $('rsvpError').hidden = true;
    const email = $('rsvpContact').value.trim();
    if (!name) { $('rsvpError').textContent = 'Please add your full name.'; $('rsvpError').hidden = false; $('rsvpName').focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('rsvpError').textContent = 'Please add a valid email — your access code will be sent there.'; $('rsvpError').hidden = false; $('rsvpContact').focus(); return; }
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const rnd = new Uint32Array(4); (window.crypto || window.msCrypto).getRandomValues(rnd);
    const code = 'RC-' + Array.from(rnd, (n) => chars[n % chars.length]).join('');
    $('sendRsvp').disabled = true; $('sendRsvp').textContent = 'Sending…';
    try {
      if (RSVP_FORM.action) {
        const body = new URLSearchParams({
          [RSVP_FORM.name]: name,
          [RSVP_FORM.email]: email,
          [RSVP_FORM.guests]: $('rsvpGuests').value,
          [RSVP_FORM.note]: $('rsvpNote').value.trim(),
          [RSVP_FORM.code]: code
        });
        await fetch(RSVP_FORM.action, { method: 'POST', mode: 'no-cors', body });
      }
      $('rsvpForm').hidden = true; $('rsvpDone').hidden = false;
    } catch (e) {
      $('rsvpError').textContent = 'That didn\'t send — please check your connection and try again.'; $('rsvpError').hidden = false;
    }
    $('sendRsvp').disabled = false; $('sendRsvp').textContent = 'Joyfully accept';
  };
}

// Song requests -> Google Form
if ($('sendSong')) {
  $('sendSong').onclick = async () => {
    const song = $('songTitle').value.trim();
    const name = $('songName').value.trim();
    $('songError').hidden = true;
    if (!song) { $('songError').textContent = 'Please add a song and artist.'; $('songError').hidden = false; $('songTitle').focus(); return; }
    $('sendSong').disabled = true; $('sendSong').textContent = 'Sending…';
    try {
      const body = new URLSearchParams({ [SONG_FORM.name]: name, [SONG_FORM.song]: song });
      await fetch(SONG_FORM.action, { method: 'POST', mode: 'no-cors', body });
      $('songForm').hidden = true; $('songDone').hidden = false;
      $('songTitle').value = '';
    } catch (e) {
      $('songError').textContent = 'That didn\'t send — please check your connection and try again.'; $('songError').hidden = false;
    }
    $('sendSong').disabled = false; $('sendSong').textContent = 'Request';
  };
  $('songAgain').onclick = () => { $('songDone').hidden = true; $('songForm').hidden = false; $('songTitle').focus(); };
}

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

// By the Numbers
if ($('numbersList')) {
  $('numbersList').innerHTML = NUMBERS.map(([n, label]) => `<div style="background:#FFFFFF;padding:36px 28px;display:flex;flex-direction:column;gap:8px">
<p style="margin:0;${SERIF}font-size:72px;line-height:1;color:#4A1521">${esc(n)}</p>
<p style="margin:0;font-size:15px;line-height:1.5;color:#5E3038">${esc(label)}</p></div>`).join('');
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

// Wish list — a gift shows as Gifted only when you set gifted: true in data.js (after confirming payment)
const payLines = () => `<div style="background:#FCEEEE;padding:18px 20px;display:flex;flex-direction:column;gap:4px">
<p style="margin:0;font-size:13px;color:#5E3038">${esc(PAYMENT.bank)} · ${esc(PAYMENT.accountName)}</p>
<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center"><p style="margin:0;${SERIF}font-size:30px;letter-spacing:0.06em">${esc(PAYMENT.accountNumber)}</p>
<button class="copyBtn" type="button" style="background:#6E1F2E;color:#FFFFFF;border:0;padding:10px 18px;min-height:44px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer">Copy</button></div></div>`;
const waHref = (item) => PAYMENT.whatsapp
  ? `https://wa.me/${PAYMENT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hi Rukii & Chuks! I just sent a gift' + (item ? ' for the ' + item : '') + '. Here is my receipt:')}`
  : '#';
const proofLink = (item) => `<a href="${waHref(item)}" target="_blank" rel="noopener" style="align-self:flex-start;text-decoration:none;background:#6E1F2E;color:#FFFFFF;padding:14px 22px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase">Send your receipt on WhatsApp →</a>`;
const wireCopy = (root) => root.querySelectorAll('.copyBtn').forEach((b) => b.onclick = async () => {
  try { await navigator.clipboard.writeText(PAYMENT.accountNumber); } catch (e) {}
  b.textContent = 'Copied ✓'; setTimeout(() => { b.textContent = 'Copy'; }, 2500);
});
if ($('giftsList')) {
  const gbtn = 'margin-top:auto;min-height:44px;padding:12px 18px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;border:1px solid #6E1F2E;';
  $('giftsList').innerHTML = GIFTS.map((g, i) => {
    const pic = g.photo ? `<img src="${esc(g.photo)}" alt="${esc(g.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block${g.gifted ? ';opacity:0.55' : ''}">` : `<span style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#8A3A48">[Product photo]</span>`;
    const action = g.gifted
      ? `<p style="${gbtn}margin-top:auto;display:flex;align-items:center;justify-content:center;background:transparent;color:#6E1F2E;margin-bottom:0">Gifted ♡ Thank you</p>`
      : `<button type="button" data-g="${i}" style="${gbtn}cursor:pointer;background:#6E1F2E;color:#FFFFFF">I'll get this</button>`;
    return `<article style="background:#FFFFFF;border:1px solid #F0D2D4;display:flex;flex-direction:column">
<div style="aspect-ratio:4 / 3;background:#FBE8E6;display:flex;align-items:center;justify-content:center;overflow:hidden">${pic}</div>
<div style="padding:24px;display:flex;flex-direction:column;gap:10px;flex-grow:1">
<div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline"><h3 style="margin:0;${SERIF}font-weight:400;font-size:28px;line-height:1.1;color:#4A1521">${esc(g.name)}</h3><span style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#8A3A48;white-space:nowrap">${g.gifted ? 'Gifted' : 'Available'}</span></div>
<p style="margin:0;${SERIF}font-size:26px;color:#9C2F45">${esc(g.price)}</p>
${action}</div></article>`;
  }).join('');
  const modal = $('giftModal');
  const close = () => { modal.hidden = true; };
  $('giftsList').querySelectorAll('button[data-g]').forEach((b) => b.onclick = () => {
    const g = GIFTS[b.dataset.g];
    $('gmTitle').textContent = g.name;
    $('gmPrice').textContent = g.price;
    $('gmBody').innerHTML = g.link
      ? `<p style="margin:0;font-size:15px;color:#5E3038">Buy it directly from the store, or send the amount to us and we'll get it — then send us your receipt on WhatsApp.</p>
<a href="${esc(g.link)}" target="_blank" rel="noopener" style="align-self:flex-start;text-decoration:none;background:#FCEEEE;color:#4A1521;padding:14px 22px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase">Go to the store →</a>${payLines()}${proofLink(g.name)}`
      : `<p style="margin:0;font-size:15px;color:#5E3038">Send the amount to the account below, then send us your receipt on WhatsApp.</p>${payLines()}${proofLink(g.name)}`;
    wireCopy(modal);
    modal.hidden = false; $('gmClose').focus();
  });
  $('gmClose').onclick = close;
  modal.onclick = (e) => { if (e.target === modal) close(); };
  modal.onkeydown = (e) => { if (e.key === 'Escape') close(); };
}

// Cash gift block
document.querySelectorAll('.payBankLine').forEach((el) => { el.textContent = PAYMENT.bank + ' · ' + PAYMENT.accountName; });
document.querySelectorAll('.payNumber').forEach((el) => { el.textContent = PAYMENT.accountNumber; });
document.querySelectorAll('.proofLink').forEach((el) => {
  el.href = waHref(''); el.target = '_blank'; el.rel = 'noopener'; el.textContent = 'Send your receipt on WhatsApp →';
});
wireCopy(document);

// Our Story page
if ($('storyChapters')) {
  $('storyChapters').innerHTML = STORY.map((c, i) => `<article style="display:flex;flex-wrap:wrap;gap:16px 48px">
<div style="flex:0 0 160px"><p style="margin:0;${SERIF}font-size:64px;line-height:1;color:#4A1521">${esc(c.year)}</p>
<p style="margin:8px 0 0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#8A3A48">Page ${i + 1}</p></div>
<div style="flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:12px;border-top:1px solid #6E1F2E;padding-top:16px">
<h2 style="margin:0;${SERIF}font-weight:400;font-size:40px;line-height:1.05;font-style:italic;color:#4A1521">${esc(c.title)}</h2>
<p style="margin:0;font-size:17px;line-height:1.7;color:#5E3038">${esc(c.text)}</p></div></article>`).join('');
}
if ($('qaList')) {
  $('qaList').innerHTML = QA.map((x) => `<article style="background:#FFFFFF;padding:32px;display:flex;flex-direction:column;gap:20px">
<h3 style="margin:0;${SERIF}font-weight:400;font-size:30px;line-height:1.15;color:#4A1521">${esc(x.q)}</h3>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px">
${[['Rukii', x.rukii], ['Chuks', x.chuks]].map(([who, txt]) => `<div style="border-top:1px solid #C98A8F;padding-top:12px;display:flex;flex-direction:column;gap:10px">
<p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#8A3A48">${who}</p>
<p style="margin:0;font-size:16px;line-height:1.65;color:#5E3038">${esc(txt)}</p></div>`).join('')}
</div></article>`).join('');
}

// Music: "Open our story" welcome screen + floating play/pause button on every page
(() => {
  if (!SONG) return;
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  const audio = new Audio(SONG);
  audio.loop = true; audio.preload = 'auto'; audio.volume = 0.6;
  window.bgMusic = audio;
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
    const target = el.dataset.fit === 'edge' ? box * 0.985 : Math.min(box, window.innerWidth - 32) * 0.94;
    el.style.fontSize = '100px';
    const r = document.createRange(); r.selectNodeContents(el);
    const w = r.getBoundingClientRect().width;
    if (w) el.style.fontSize = Math.min(el.dataset.fit === 'edge' ? 400 : 240, Math.floor(100 * target / w)) + 'px';
  });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  const w = document.getElementById('welcome');
  if (w) new MutationObserver(fit).observe(w, { attributes: true, attributeFilter: ['hidden'] });
})();


// ---------- Motion: things drift, slide and type into view as guests scroll ----------
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  // Welcome note: photos slide in from each side
  document.querySelectorAll('#notePhotos figure').forEach((f, i) => f.classList.add(i % 2 ? 'slideR' : 'slideL'));

  // Heading types itself out, letter by letter
  document.querySelectorAll('.typeMe').forEach((el) => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = '<span aria-hidden="true">' + [...text].map((ch, i) =>
      `<span class="ch" style="transition-delay:${i * 45}ms">${ch === ' ' ? ' ' : ch.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('') + '</span>';
    el.classList.add('typed');
    el.dataset.after = text.length * 45;
  });

  // Letter paragraphs appear word by word, after the heading has typed
  const note = document.getElementById('welcomeNote');
  if (note) {
    const typed = note.querySelector('.typeMe');
    let start = typed ? Number(typed.dataset.after) + 200 : 0;
    note.querySelectorAll('h2 ~ p').forEach((p) => {
      const words = p.textContent.split(/(\s+)/);
      let n = 0;
      p.innerHTML = words.map((w) => /^\s+$/.test(w) ? w : `<span class="wd" style="transition-delay:${start + (n++) * 35}ms">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('');
      p.classList.add('words');
      start += n * 35 + 150;
    });
  }

  // Everything else rises gently into view, a little staggered
  const groups = [
    'section h2:not(.typeMe)', 'section > div > p:first-child', '#top h1', '#top p', '#top a',
    '#tocList li', '#events article', '#numbersList > div', '#galleryList figure', '#quizList > div',
    '#wishesList figure', '#giftsList article', '#attire div[style*="height: 180px"]', '#travel h3',
    '#storyChapters article', '#qaList article', '#gifts a', '#rsvpForm', '#songs > div > div'
  ];
  const seen = new Set();
  groups.forEach((sel) => document.querySelectorAll(sel).forEach((el, i) => {
    if (seen.has(el) || el.closest('#welcome') || el.closest('#welcomeNote') || el.closest('.words') || el.dataset.fit !== undefined) return;
    seen.add(el);
    el.classList.add('rv');
    el.style.transitionDelay = Math.min(i % 6, 5) * 90 + 'ms';
  }));

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    // the photo column triggers both sliding photos together
    if (e.target.id === 'notePhotos') e.target.querySelectorAll('.slideL, .slideR').forEach((f) => f.classList.add('in'));
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  const start = () => {
    document.querySelectorAll('.rv, .typed, .words').forEach((el) => io.observe(el));
    const photos = document.getElementById('notePhotos');
    if (photos) io.observe(photos);
  };
  // Wait until the "Open our story" cover is gone, so nothing animates unseen behind it
  const cover = document.getElementById('welcome');
  if (cover && !cover.hidden && document.getElementById('openStory')) {
    document.getElementById('openStory').addEventListener('click', () => setTimeout(start, 650));
  } else {
    start();
  }
})();


// ---------- Personal invitations: ?to=Name ----------
(() => {
  let name = '';
  try {
    const p = new URLSearchParams(location.search).get('to');
    if (p) { name = p.trim().slice(0, 60); sessionStorage.setItem('guest', name); }
    else name = sessionStorage.getItem('guest') || '';
  } catch (e) {}
  if (!name) return;
  if ($('inviteDear')) { $('inviteDear').textContent = 'Dear ' + name + ','; $('inviteDear').hidden = false; }
  if ($('rsvpName') && !$('rsvpName').value) $('rsvpName').value = name;
})();

// ---------- Voice notes (Q&A and thank-you) ----------
(() => {
  let current = null, currentBtn = null, restore = null;
  const stop = () => {
    if (current) { current.pause(); current = null; }
    if (currentBtn) currentBtn.classList.remove('playing');
    currentBtn = null;
    if (window.bgMusic && restore !== null) { window.bgMusic.volume = restore; restore = null; }
  };
  const play = (src, btn) => {
    if (currentBtn === btn) { stop(); return; }
    stop();
    current = new Audio(src); currentBtn = btn;
    if (window.bgMusic) { restore = window.bgMusic.volume; window.bgMusic.volume = 0.12; }
    btn.classList.add('playing');
    current.onended = stop;
    current.play().catch(stop);
  };
  document.querySelectorAll('[data-voice]').forEach((b) => b.addEventListener('click', () => play(b.dataset.voice, b)));
  if ($('thanksPlay')) {
    if (THANK_YOU_AUDIO) $('thanksPlay').addEventListener('click', () => play(THANK_YOU_AUDIO, $('thanksPlay')));
    else { $('thanksPlay').disabled = true; $('thanksSub').textContent = 'Our thank-you voice note is coming soon.'; }
  }
})();

// ---------- Page turns between pages + reading ribbon ----------
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const titles = { 'index.html': 'A Chapter Called Us', '': 'A Chapter Called Us', 'story.html': 'Prologue · Our Story', 'gallery.html': 'Chapter II · Illustrations', 'wishlist.html': 'Chapter IX · Our Wish List' };
  const sheet = document.createElement('div');
  sheet.className = 'pageTurn'; sheet.setAttribute('aria-hidden', 'true');
  sheet.innerHTML = '<div class="leaf"><p class="leafTitle"></p></div>';
  document.body.appendChild(sheet);
  const leaf = sheet.firstChild, title = leaf.firstChild;
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { sessionStorage.removeItem(k); } catch (e) {} } };

  // arriving: the page we came "through" turns away
  const arriving = store.get('turn');
  if (arriving) {
    store.del('turn');
    title.textContent = arriving;
    leaf.classList.add('cover');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.classList.remove('turning');
      leaf.classList.remove('cover'); leaf.classList.add('away');
    }));
  }
  // leaving: a page swings over, then we go
  if (!reduce) document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    const file = url.pathname.split('/').pop();
    if (!(file in titles)) return;
    e.preventDefault();
    title.textContent = titles[file];
    leaf.classList.remove('away'); leaf.classList.add('incoming');
    store.set('turn', titles[file]);
    setTimeout(() => { location.href = url.href; }, 620);
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { leaf.className = 'leaf'; document.documentElement.classList.remove('turning'); } });

  // reading ribbon
  const ribbon = document.createElement('div');
  ribbon.className = 'ribbon'; ribbon.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ribbon);
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    ribbon.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

// ---------- Falling petals: burgundy, baby pink and blush, drifting gently down ----------
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const colours = ['#6E1F2E', '#8A2A3C', '#F4C2C9', '#F8D3D8', '#F6D6D6', '#EBA9B4', '#FFFFFF'];
  const layer = document.createElement('div');
  layer.className = 'petals'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const make = (opts = {}) => {
    const p = document.createElement('span');
    p.className = 'petal';
    const set = (k, v) => p.style.setProperty(k, v);
    set('--x', rnd(-5, 100) + 'vw');
    set('--s', rnd(9, 17) + 'px');
    set('--c', colours[Math.floor(Math.random() * colours.length)]);
    set('--o', rnd(0.55, 0.95).toFixed(2));
    set('--d', (opts.fast ? rnd(5, 8) : rnd(11, 19)).toFixed(1) + 's');
    set('--delay', (opts.delay || 0).toFixed(2) + 's');
    set('--drift', rnd(-18, 18) + 'vw');
    set('--sw', rnd(2.2, 4).toFixed(1) + 's');
    set('--r0', rnd(-40, 20) + 'deg'); set('--r1', rnd(20, 80) + 'deg');
    p.innerHTML = '<i></i>';
    p.addEventListener('animationend', (e) => {
      if (e.target !== p) return;
      p.remove();
      if (opts.ambient && ambientOn) make({ ambient: true });
    });
    layer.appendChild(p);
  };
  // a light, continuous fall
  let ambientOn = false;
  const startAmbient = () => {
    if (ambientOn) return;
    ambientOn = true;
    const count = window.innerWidth < 600 ? 9 : 16;
    for (let i = 0; i < count; i++) make({ ambient: true, delay: rnd(0, 14) });
  };
  // a fuller shower, for moments worth celebrating
  window.petalShower = (n = 40) => { for (let i = 0; i < n; i++) make({ fast: true, delay: rnd(0, 2.5) }); };

  const cover = document.getElementById('welcome');
  if (cover && !cover.hidden && document.getElementById('openStory')) {
    document.getElementById('openStory').addEventListener('click', () => setTimeout(() => { startAmbient(); window.petalShower(24); }, 500));
  } else startAmbient();

  // celebrate an RSVP
  const done = document.getElementById('rsvpDone');
  if (done) new MutationObserver(() => { if (!done.hidden) window.petalShower(60); }).observe(done, { attributes: true, attributeFilter: ['hidden'] });
})();

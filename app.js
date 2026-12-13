// Site behaviour. Your details live in data.js.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SERIF = "font-family:'Instrument Serif',serif;";

// Contents
const TOC = [
  ['#story', 'Prologue', 'Once upon a time'], ['#events', 'I', 'The Ceremonies'], ['#gallery', 'II', 'Illustrations'],
  ['#quiz', 'III', 'The Characters'], ['#numbers', 'IV', 'The Distance'], ['#attire', 'V', 'The Wardrobe'],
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
    const isVid = /\.(mp4|webm|mov)$/i.test(src || '');
    const poster = isVid ? src.replace(/\.[^.]+$/, '-poster.jpg') : '';
    const inner = src && isVid
      ? `<button type="button" data-src="${esc(src)}" data-cap="${esc(cap)}" data-video="1" aria-label="Play video: ${esc(cap)}" style="all:unset;cursor:pointer;width:100%;height:100%;display:block;position:relative"><video src="${esc(src)}" poster="${esc(poster)}" muted loop playsinline autoplay preload="metadata" aria-hidden="true" style="width:100%;height:100%;object-fit:cover;display:block"></video><span class="playBadge" aria-hidden="true"></span></button>`
      : src
      ? `<button type="button" data-src="${esc(src)}" data-cap="${esc(cap)}" aria-label="Open photo: ${esc(cap)}" style="all:unset;cursor:zoom-in;width:100%;height:100%;display:block"><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></button>`
      : `<span style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#F6D6D6">[Photo]</span>`;
    return `<figure style="margin:0;display:flex;flex-direction:column;gap:10px">
<div style="aspect-ratio:${i % 3 === 0 ? '3 / 4' : '1'};background:${tiles[i % 3]};display:flex;align-items:center;justify-content:center;overflow:hidden">${inner}</div>
<figcaption style="${SERIF}font-size:22px;font-style:italic;color:#FFFFFF">${esc(cap)}</figcaption></figure>`;
  }).join('');
  if ($('lightbox')) {
    const vid = $('lbVid');
    let musicWas = null;
    const open = (src, cap, isVid) => {
      $('lbCap').textContent = cap;
      $('lbImg').hidden = !!isVid;
      if (vid) vid.hidden = !isVid;
      if (isVid && vid) {
        vid.src = src; vid.poster = src.replace(/\.[^.]+$/, '-poster.jpg');
        if (window.bgMusic && !window.bgMusic.paused) { musicWas = window.bgMusic.volume; window.bgMusic.volume = 0.08; }
        vid.play().catch(() => {});
      } else { $('lbImg').src = src; $('lbImg').alt = cap; }
      $('lightbox').hidden = false; $('lbClose').focus();
    };
    const close = () => {
      $('lightbox').hidden = true; $('lbImg').src = '';
      if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); }
      if (musicWas !== null && window.bgMusic) { window.bgMusic.volume = musicWas; musicWas = null; }
    };
    $('galleryList').querySelectorAll('button[data-src]').forEach((b) => b.onclick = () => open(b.dataset.src, b.dataset.cap, b.dataset.video === '1'));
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

// Registry — a gift shows as Gifted only when you set gifted: true in data.js (after confirming payment)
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
    const env = $('env'), seal = $('envSeal'), logo = $('coverLogo');
    if (logo && typeof LOGO !== 'undefined' && LOGO) logo.innerHTML = `<img src="${LOGO}" alt="">`;
    seal.focus();
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    seal.onclick = () => {
      if (env.classList.contains('open')) return;
      store.set('opened', '1');
      env.classList.add('open');
      play();
      // envelope opens -> our logo appears -> the story begins
      setTimeout(() => welcome.classList.add('logo'), still ? 0 : 950);
      setTimeout(() => {
        welcome.classList.add('closing');
        document.body.style.overflow = '';
        window.dispatchEvent(new Event('storyopen'));
        setTimeout(() => { welcome.hidden = true; }, 700);
      }, still ? 1200 : 3300);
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

  // "Rukii & Chuks" writes itself in ink, then fills in
  const ink = document.querySelector('#top h1');
  if (ink) { ink.style.color = 'transparent'; ink.classList.add('inkName'); }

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
    if (ink) setTimeout(() => ink.classList.add('go'), 250);
    document.querySelectorAll('.rv, .typed, .words').forEach((el) => io.observe(el));
    const photos = document.getElementById('notePhotos');
    if (photos) io.observe(photos);
  };
  // Wait until the "Open our story" cover is gone, so nothing animates unseen behind it
  const cover = document.getElementById('welcome');
  if (cover && !cover.hidden) {
    window.addEventListener('storyopen', () => setTimeout(start, 350), { once: true });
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
  if ($('envTo')) $('envTo').textContent = 'For ' + name;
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
  const titles = { 'index.html': 'A Chapter Called Us', '': 'A Chapter Called Us', 'story.html': 'Prologue · Our Story', 'gallery.html': 'Chapter II · Illustrations', 'registry.html': 'Chapter IX · Our Registry' };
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
  const colours = ['#F8D3D8', '#F4C2C9', '#F9E1E4', '#F6D6D6', '#EBA9B4', '#FFFFFF', '#E39AA8', '#F8D3D8', '#8A2A3C'];
  const layer = document.createElement('div');
  layer.className = 'petals'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const make = (opts = {}) => {
    const p = document.createElement('span');
    p.className = 'petal';
    const set = (k, v) => p.style.setProperty(k, v);
    set('--x', rnd(-5, 100) + 'vw');
    set('--s', rnd(11, 19) + 'px');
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
  if (cover && !cover.hidden) {
    window.addEventListener('storyopen', () => setTimeout(() => { startAmbient(); window.petalShower(24); }, 200), { once: true });
  } else startAmbient();

  // celebrate an RSVP
  const done = document.getElementById('rsvpDone');
  if (done) new MutationObserver(() => { if (!done.hidden) window.petalShower(60); }).observe(done, { attributes: true, attributeFilter: ['hidden'] });
})();


// ---------- Scratch to reveal the wedding date ----------
(() => {
  const wrap = document.getElementById('heroDate');
  if (!wrap) return;
  const txt = wrap.querySelector('.scratchText');
  if (typeof DATE_TEXT !== 'undefined' && DATE_TEXT) txt.textContent = DATE_TEXT;
  const KEY = 'dateRevealed:' + txt.textContent;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  let canvas = null, done = false;
  const build = () => {
    if (done) return;
    if (canvas) canvas.remove();
    const r = wrap.getBoundingClientRect();
    if (!r.width) return;
    const padX = 10, padY = 4, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = r.width + padX * 2, h = r.height + padY * 2;
    canvas = document.createElement('canvas');
    canvas.width = w * dpr; canvas.height = h * dpr;
    Object.assign(canvas.style, { left: -padX + 'px', top: -padY + 'px', width: w + 'px', height: h + 'px' });
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#C98A8F'); g.addColorStop(0.35, '#F3CBCE'); g.addColorStop(0.55, '#FBE8E6'); g.addColorStop(0.8, '#E2A9AE'); g.addColorStop(1, '#B97378');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 90; i++) {
      ctx.fillStyle = `rgba(255,255,255,${(Math.random() * 0.5 + 0.2).toFixed(2)})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
    }
    ctx.fillStyle = '#6E1F2E';
    ctx.font = `600 ${Math.max(10, Math.min(13, h * 0.3))}px "DM Sans", sans-serif`;
    try { ctx.letterSpacing = '3px'; } catch (e) {}
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✦  SCRATCH TO REVEAL  ✦', w / 2, h / 2 + 1);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(26, h * 0.9);
    let last = null, moves = 0;
    const at = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const cleared = () => {
      const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let clear = 0, n = 0;
      for (let i = 3; i < d.length; i += 64) { n++; if (d[i] < 40) clear++; }
      return clear / n;
    };
    const reveal = () => {
      if (done) return;
      done = true;
      canvas.style.opacity = '0';
      setTimeout(() => canvas && canvas.remove(), 750);
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      if (window.petalShower) window.petalShower(30);
    };
    canvas.addEventListener('pointerdown', (e) => { last = at(e); canvas.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.arc(last[0], last[1], ctx.lineWidth / 2, 0, 7); ctx.fill(); });
    canvas.addEventListener('pointermove', (e) => {
      if (!last) return;
      const p = at(e);
      ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      last = p;
      if (++moves % 6 === 0 && cleared() > 0.5) reveal();
    });
    const up = () => { last = null; if (!done && cleared() > 0.5) reveal(); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.tabIndex = 0;
    canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
    wrap.appendChild(canvas);
  };
  build();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 200); });
})();


// ---------- Journey map: Lagos to Port Harcourt, drawn as guests scroll ----------
(() => {
  const box = document.getElementById('routeMap');
  if (!box) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  let layout = null, parts = null;
  const svgEl = (tag, attrs, parent) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); if (parent) parent.appendChild(el); return el; };
  const text = (parent, x, y, str, attrs) => { const t = svgEl('text', Object.assign({ x, y }, attrs), parent); t.textContent = str; return t; };
  const SERIF = "'Instrument Serif', serif", SANS = "'DM Sans', sans-serif";

  const build = () => {
    const narrow = box.clientWidth < 640;
    if (layout === (narrow ? 'n' : 'w')) return;
    layout = narrow ? 'n' : 'w';
    box.innerHTML = '';
    const W = narrow
      ? { vb: '0 0 400 720', pts: [[70, 70], [100, 190], [60, 310], [100, 430], [60, 550], [80, 660]], city: 28, sub: 11, yr: 12, ttl: 21,
          lagos: [36, 6, 'start'], ph: [36, 6, 'start'], km: [190, 372, 'start'], lab: () => [30, 0, 'start'], heart: [36, 44, 'start'] }
      : { vb: '0 0 1000 440', pts: [[90, 250], [255, 115], [425, 325], [595, 115], [765, 325], [880, 225]], city: 32, sub: 12, yr: 13, ttl: 22,
          lagos: [0, 50, 'middle'], ph: [0, -26, 'middle'], km: [425, 72, 'middle'], lab: (i) => (i % 2 ? [0, 44, 'middle'] : [0, -50, 'middle']), heart: [0, -94, 'middle'] };
    const P = W.pts;
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
    }
    const svg = svgEl('svg', { viewBox: W.vb, 'aria-hidden': 'true' }, box);
    const defs = svgEl('defs', {}, svg);
    const mask = svgEl('mask', { id: 'routeReveal', maskUnits: 'userSpaceOnUse' }, defs);
    const base = svgEl('path', { d, fill: 'none', stroke: '#E2A9AE', 'stroke-width': 3, 'stroke-dasharray': '1 11', 'stroke-linecap': 'round' }, svg);
    const len = base.getTotalLength();
    const reveal = svgEl('path', { d, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 14, 'stroke-dasharray': `${len} ${len}`, 'stroke-dashoffset': len }, mask);
    svgEl('path', { d, fill: 'none', stroke: '#6E1F2E', 'stroke-width': 3.5, 'stroke-dasharray': '1 11', 'stroke-linecap': 'round', mask: 'url(#routeReveal)' }, svg);
    const tAt = ([x, y]) => { let best = 0, bd = 1e9; for (let l = 0; l <= len; l += 2) { const q = base.getPointAtLength(l), dd = (q.x - x) ** 2 + (q.y - y) ** 2; if (dd < bd) { bd = dd; best = l; } } return best / len; };

    // the two cities
    [['lagos', 'Lagos', 'Chuks', P[0]], ['ph', 'Port Harcourt', 'Rukii', P[P.length - 1]]].forEach(([k, name, who, [x, y]]) => {
      const [dx, dy, anchor] = W[k];
      svgEl('circle', { cx: x, cy: y, r: 11, fill: '#FFFFFF', stroke: '#6E1F2E', 'stroke-width': 2 }, svg);
      svgEl('circle', { cx: x, cy: y, r: 4.5, fill: '#6E1F2E' }, svg);
      const nameY = y + dy, subY = dy < 0 ? nameY - W.city - 4 : (narrow ? nameY - W.city + 2 : nameY + W.sub + 10);
      text(svg, x + dx, nameY, name, { 'text-anchor': anchor, 'font-family': SERIF, 'font-size': W.city, fill: '#4A1521' });
      text(svg, x + dx, subY, who.toUpperCase(), { 'text-anchor': anchor, 'font-family': SANS, 'font-size': W.sub, 'letter-spacing': 3, fill: '#8A3A48' });
    });
    text(svg, W.km[0], W.km[1], '~450 km apart', { 'text-anchor': W.km[2], 'font-family': SERIF, 'font-style': 'italic', 'font-size': W.ttl, fill: '#9C2F45' });

    // milestones from the Our Story chapters, one on each bend
    const stops = (typeof STORY !== 'undefined' ? STORY : []).slice(0, 4);
    const ms = stops.map((c, i) => {
      const [px, py] = P[i + 1], [dx, dy, anchor] = W.lab(i);
      const g = svgEl('g', { class: 'ms' }, svg);
      svgEl('circle', { cx: px, cy: py, r: 6, fill: '#9C2F45', stroke: '#FFFFFF', 'stroke-width': 2 }, g);
      const yy = narrow ? py - 6 : py + dy;
      text(g, px + dx, yy, c.year, { 'text-anchor': anchor, 'font-family': SANS, 'font-size': W.yr, 'letter-spacing': 3, fill: '#8A3A48' });
      text(g, px + dx, yy + W.ttl + 2, c.title, { 'text-anchor': anchor, 'font-family': SERIF, 'font-style': 'italic', 'font-size': W.ttl, fill: '#4A1521' });
      return { t: Math.max(0, tAt(P[i + 1]) - 0.01), g };
    });

    // the heart at the end of the line
    const [hx, hy] = P[P.length - 1], [hdx, hdy, hanchor] = W.heart;
    const last = (typeof STORY !== 'undefined' && STORY[4]) ? STORY[4] : { year: '2027', title: 'A new chapter' };
    const heart = svgEl('g', { class: 'ms' }, svg);
    const label = text(heart, hx + hdx + (hanchor === 'middle' ? 12 : 26), hy + hdy, `${last.year} · ${last.title}`, { 'text-anchor': hanchor, 'font-family': SERIF, 'font-style': 'italic', 'font-size': W.ttl, fill: '#9C2F45' });
    const hxPos = hanchor === 'middle' ? hx + hdx - label.getComputedTextLength() / 2 - 4 : hx + hdx + 8;
    svgEl('path', { transform: `translate(${hxPos} ${hy + hdy - 7})`, d: 'M0 9 C-6 4 -9 1 -9 -3 C-9 -6 -7 -8 -4.5 -8 C-2.6 -8 -1 -6.8 0 -5.4 C1 -6.8 2.6 -8 4.5 -8 C7 -8 9 -6 9 -3 C9 1 6 4 0 9 Z', fill: '#9C2F45' }, heart);
    ms.push({ t: 0.99, g: heart });

    // the paper plane that carries the story
    const plane = svgEl('g', {}, svg);
    svgEl('path', { d: 'M16 0 L-11 -11 L-5 0 L-11 11 Z', fill: '#6E1F2E', stroke: '#FFFFFF', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, plane);
    svgEl('path', { d: 'M16 0 L-5 0', stroke: '#F6D6D6', 'stroke-width': 1.2 }, plane);
    parts = { len, reveal, plane, base, ms };
    paint();
  };

  const paint = () => {
    if (!parts) return;
    let p = 1;
    if (!reduce) {
      const r = box.getBoundingClientRect(), vh = window.innerHeight;
      p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25)));
    }
    const { len, reveal, plane, base, ms } = parts;
    reveal.setAttribute('stroke-dashoffset', len * (1 - p));
    const at = Math.max(0.5, len * p), a = base.getPointAtLength(at), b = base.getPointAtLength(Math.min(len, at + 1)), c = base.getPointAtLength(Math.max(0, at - 1));
    const ang = Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI;
    plane.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})`);
    plane.style.opacity = p >= 0.995 ? 0 : 1;
    ms.forEach((m) => m.g.classList.toggle('on', p >= m.t));
  };

  build();
  let ticking = false;
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; paint(); }); } }, { passive: true });
  window.addEventListener('resize', () => { build(); paint(); });
})();


// ---------- Cherry blossoms: one drawing, used by the hero branches, the growing branch and the countdown tree ----------
function sakura(x, y, r, rot, o) {
  o = o || {};
  const fill = o.fill || '#F8D3D8', line = o.line || '#6E1F2E', heart = o.heart || '#9C2F45', w = o.w || 0.9;
  const p = `M0 0 C ${-r * .58} ${-r * .18}, ${-r * .66} ${-r * .86}, ${-r * .24} ${-r}, L 0 ${-r * .8} L ${r * .24} ${-r} C ${r * .66} ${-r * .86}, ${r * .58} ${-r * .18}, 0 0 Z`;
  let s = `<g class="${o.cls || 'sk'}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rot || 0).toFixed(0)})"><g class="skIn">`;
  for (let i = 0; i < 5; i++) s += `<path d="${p}" transform="rotate(${i * 72})" fill="${fill}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (i * 51.4 + 10) * Math.PI / 180, l = r * (0.34 + (i % 2) * 0.08);
    s += `<line x1="0" y1="0" x2="${(Math.cos(a) * l).toFixed(1)}" y2="${(Math.sin(a) * l).toFixed(1)}" stroke="${heart}" stroke-width="${w * .7}"/><circle cx="${(Math.cos(a) * l).toFixed(1)}" cy="${(Math.sin(a) * l).toFixed(1)}" r="${(r * .06 + .5).toFixed(1)}" fill="${heart}"/>`;
  }
  s += `<circle r="${(r * .14).toFixed(1)}" fill="${heart}"/></g></g>`;
  return s;
}
function sakuraBud(x, y, r, rot, o) {
  o = o || {};
  return `<g class="${o.cls || 'sk'}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rot || 0).toFixed(0)})"><g class="skIn"><path d="M0 0 C ${-r * .7} ${-r * .5}, ${-r * .45} ${-r * 1.5}, 0 ${-r * 1.7} C ${r * .45} ${-r * 1.5}, ${r * .7} ${-r * .5}, 0 0 Z" fill="${o.fill || '#F4C2C9'}" stroke="${o.line || '#6E1F2E'}" stroke-width="${o.w || .9}"/><path d="M0 0 L ${-r * .45} ${-r * .55} M0 0 L ${r * .45} ${-r * .55}" stroke="${o.line || '#6E1F2E'}" stroke-width="${(o.w || .9) * .9}" stroke-linecap="round"/></g></g>`;
}


// ---------- Hero: engraved blossom branches reaching in from the top corners ----------
(() => {
  const hero = document.getElementById('top');
  if (!hero) return;
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stems = [
    ['M -20 34 C 90 40, 170 70, 250 96 S 400 142, 482 178', 2.4],
    ['M 118 52 C 140 30, 165 18, 192 14', 1.5],
    ['M 205 82 C 228 112, 246 150, 254 188', 1.5],
    ['M 318 120 C 336 100, 352 86, 370 74', 1.4],
    ['M 402 150 C 416 168, 424 190, 430 212', 1.3],
    ['M 58 37 C 64 55, 67 72, 70 92', 1.2],
    ['M 150 60 C 160 74, 166 84, 168 98', 1]
  ];
  const flowers = [[192, 14, 19, 8], [254, 190, 17, -20], [370, 74, 18, 30], [430, 214, 14, 12], [482, 178, 16, -8], [70, 94, 14, 40], [298, 112, 12, 0], [168, 100, 11, 22]];
  const buds = [[120, 48, 6, -60], [236, 124, 5, -150], [352, 88, 5, 40], [446, 166, 5, 110], [30, 34, 5, -95]];
  const build = (mirror) => {
    let s = `<svg viewBox="-20 -10 520 250" aria-hidden="true">`;
    stems.forEach(([d, w], i) => { s += `<path class="stem" d="${d}" fill="none" stroke="#6E1F2E" stroke-width="${w}" stroke-linecap="round" style="--i:${i}"/>`; });
    // engraved hatch on the main branch
    buds.forEach(([x, y, r, rot], i) => { s += sakuraBud(x, y, r, rot, { cls: 'sk', w: .8 }).replace('class="sk"', `class="sk" style="--k:${i + 2}"`); });
    flowers.forEach(([x, y, r, rot], i) => { s += sakura(x, y, r, rot + (mirror ? 17 : 0), { fill: i % 3 === 1 ? '#FBE8E6' : '#F8D3D8', w: .9 }).replace('class="sk"', `class="sk" style="--k:${i}"`); });
    return s + '</svg>';
  };
  ['L', 'R'].forEach((side) => {
    const el = document.createElement('div');
    el.className = 'heroBranch heroBranch' + side;
    el.innerHTML = build(side === 'R');
    hero.prepend(el);
  });
  hero.classList.add('hasBranches');
  const bloom = () => hero.classList.add('bloom');
  const cover = document.getElementById('welcome');
  if (still) bloom();
  else if (cover && !cover.hidden) window.addEventListener('storyopen', () => setTimeout(bloom, 300), { once: true });
  else setTimeout(bloom, 300);
})();


// ---------- A branch that grows down the page as guests read, a blossom opening at each chapter ----------
(() => {
  const start = document.getElementById('top'), end = document.getElementById('rsvp');
  if (!start || !end) return;
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chapters = ['welcomeNote', 'contents', 'story', 'events', 'gallery', 'quiz', 'numbers', 'attire', 'travel', 'songs', 'wishes', 'gifts', 'rsvp'].map((id) => document.getElementById(id)).filter(Boolean);
  const box = document.createElement('div');
  box.className = 'growBranch'; box.setAttribute('aria-hidden', 'true');
  document.body.appendChild(box);
  let parts = null;
  const NS = 'http://www.w3.org/2000/svg';
  const build = () => {
    const sy = window.scrollY;
    const top = start.getBoundingClientRect().bottom + sy, bottom = end.getBoundingClientRect().top + sy + 140;
    const H = Math.max(400, bottom - top), narrow = window.innerWidth < 700;
    const x0 = narrow ? 13 : 30, amp = narrow ? 7 : 14, W = narrow ? 44 : 90;
    Object.assign(box.style, { top: top + 'px', height: H + 'px', width: W + 'px' });
    const pts = [];
    for (let y = 0, i = 0; y <= H; y += 220, i++) pts.push([x0 + (i % 2 ? amp : -amp * .4), y]);
    pts.push([x0, H]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
    }
    box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path class="gbStem" d="${d}" fill="none" stroke="#C98A8F" stroke-width="${narrow ? 1.4 : 2}" stroke-linecap="round"/><g class="gbBits"></g></svg>`;
    const path = box.querySelector('.gbStem'), len = path.getTotalLength();
    // y -> length lookup
    const table = [];
    for (let l = 0; l <= len; l += 6) table.push([path.getPointAtLength(l).y, l]);
    const lenAt = (y) => { for (const [ty, l] of table) if (ty >= y) return l; return len; };
    path.style.strokeDasharray = `${len} ${len}`;
    let bits = '';
    const marks = [];
    chapters.forEach((sec, i) => {
      const y = sec.getBoundingClientRect().top + sy - top + (narrow ? 34 : 56);
      if (y < 0 || y > H) return;
      const l = lenAt(y), q = path.getPointAtLength(l), side = narrow ? 1 : (i % 2 ? 1 : -1), r = narrow ? 8 : 12;
      const tx = q.x + side * (narrow ? 8 : 16), ty = q.y + (narrow ? 4 : 8);
      bits += `<g class="gbMark" data-l="${l.toFixed(0)}"><path d="M ${q.x.toFixed(1)} ${q.y.toFixed(1)} Q ${(q.x + side * 6).toFixed(1)} ${(q.y + 2).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}" stroke="#C98A8F" stroke-width="1" fill="none"/>${sakura(tx, ty, r, i * 23, { fill: i % 2 ? '#FBE8E6' : '#F8D3D8', line: '#B9737B', heart: '#9C2F45', w: .8, cls: 'sk' })}</g>`;
      // a bud a little further down
      const lb = Math.min(len, l + 110), b = path.getPointAtLength(lb);
      bits += `<g class="gbMark" data-l="${lb.toFixed(0)}">${sakuraBud(b.x - side * 4, b.y, narrow ? 3.5 : 5, side * 120, { fill: '#F4C2C9', line: '#B9737B', w: .7, cls: 'sk' })}</g>`;
    });
    box.querySelector('.gbBits').innerHTML = bits;
    parts = { path, len, lenAt, top, H, marks: [...box.querySelectorAll('.gbMark')].map((g) => [g, +g.dataset.l]) };
    paint();
  };
  const paint = () => {
    if (!parts) return;
    const { path, len, lenAt, top, marks } = parts;
    const reach = still ? len : lenAt(window.scrollY + window.innerHeight * 0.72 - top);
    path.style.strokeDashoffset = Math.max(0, len - reach);
    marks.forEach(([g, l]) => g.classList.toggle('on', reach >= l));
  };
  let tick = false;
  window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; paint(); }); } }, { passive: true });
  let rt; const rebuild = () => { clearTimeout(rt); rt = setTimeout(build, 250); };
  window.addEventListener('resize', rebuild);
  window.addEventListener('load', rebuild);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
  if (window.ResizeObserver) new ResizeObserver(rebuild).observe(document.body);
  build();
})();


// ---------- Countdown tree: bare branches that fill with blossoms as the wedding draws near ----------
(() => {
  const box = document.getElementById('bloomTree');
  if (!box) return;
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const lines = [], slots = [];
  const grow = (x, y, ang, len, w, depth) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    const bend = (rand() - .5) * len * .35;
    const cx = (x + x2) / 2 + Math.cos(ang + Math.PI / 2) * bend, cy = (y + y2) / 2 + Math.sin(ang + Math.PI / 2) * bend;
    lines.push(`<path d="M ${x.toFixed(1)} ${y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#F3D9D3" stroke-width="${w.toFixed(1)}" fill="none" stroke-linecap="round"/>`);
    if (depth === 0) { slots.push([x2, y2]); return; }
    if (depth <= 2) slots.push([(x + x2) / 2 + (rand() - .5) * 6, (y + y2) / 2 + (rand() - .5) * 6]);
    const n = depth > 3 ? 2 : (rand() > .35 ? 3 : 2);
    for (let i = 0; i < n; i++) {
      const spread = n === 2 ? (i ? .42 : -.42) : (i - 1) * .55;
      grow(x2, y2, ang + spread + (rand() - .5) * .3, len * (.7 + rand() * .12), w * .66, depth - 1);
    }
  };
  grow(150, 252, -Math.PI / 2 + .03, 62, 7, 5);
  // the order blossoms appear in: shuffle, so the tree fills evenly
  const order = slots.map((s, i) => [rand(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  const START = new Date('2026-12-11T19:00:00+01:00').getTime(); // the night he asked
  const end = (typeof WEDDING_DATE !== 'undefined' && WEDDING_DATE) ? new Date(WEDDING_DATE).getTime() : NaN;
  let frac = isNaN(end) ? 0.14 : (Date.now() - START) / (end - START);
  frac = Math.max(0.06, Math.min(1, frac));
  const open = Math.round(slots.length * frac);
  let fl = '';
  order.forEach((idx, k) => {
    const [x, y] = slots[idx];
    if (k < open) fl += sakura(x, y, 7 + rand() * 3, rand() * 72, { fill: k % 3 ? '#F8D3D8' : '#FFFFFF', line: '#4A1521', heart: '#9C2F45', w: .7 }).replace('class="sk"', `class="sk" style="--k:${k}"`);
    else fl += sakuraBud(x, y, 2.6, rand() * 360, { fill: '#C98A8F', line: '#F3D9D3', w: .5 }).replace('class="sk"', `class="sk bud" style="--k:${k}"`);
  });
  box.innerHTML = `<svg viewBox="40 20 220 240" aria-hidden="true">${lines.join('')}<path d="M 112 252 Q 150 246 188 252" stroke="#F3D9D3" stroke-width="1.2" fill="none"/>${fl}</svg>`;
  const cap = document.getElementById('bloomCap');
  if (cap) cap.textContent = frac >= 1 ? 'In full bloom — today we say I do.' : 'Our tree blooms a little more each day until we say I do.';
  if (still) { box.classList.add('bloom'); return; }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { box.classList.add('bloom'); io.disconnect(); } }, { threshold: .35 });
  io.observe(box);
})();

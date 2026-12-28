const $ = (id) => document.getElementById(id);
const films = [...document.querySelectorAll('.film')];
const viewer = $('viewer');
const stage = $('stage');
let film = 0, slide = 1, player = null, ytReady = null, playing = false;

const title = (f) => f.querySelector('.film-title').textContent;
const still = (f, n) => `img/${f.dataset.slug}-${n}.webp`;
const slideCount = () => Number(films[film].dataset.stills);

function stopTrailer() {
  if (player && player.destroy) player.destroy();
  player = null;
  playing = false;
  stage.replaceChildren();
}

function setTrailerButton(playing) {
  $('trailer').innerHTML = playing
    ? '<span aria-hidden="true">&larr;</span> Back to Stills'
    : '<svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14"><path d="M0 0l12 7-12 7z"/></svg>Play Trailer';
}

// Slides are numbered from 1 to match the image file names.
function showSlide(n) {
  const f = films[film], total = slideCount();
  slide = ((n - 1 + total) % total) + 1;
  stopTrailer();
  setTrailerButton(false);
  const img = new Image();
  img.src = still(f, slide);
  img.alt = `Still ${slide} from ${title(f)}`;
  stage.append(img);
  $('count').textContent = `Still ${slide} of ${total}`;
  const strip = $('thumbs');
  [...strip.querySelectorAll('button')].forEach((b, i) => {
    if (i + 1 !== slide) return b.removeAttribute('aria-current');
    b.setAttribute('aria-current', 'true');
    strip.scrollLeft = b.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + b.clientWidth / 2;
  });
}

// YouTube is only contacted after someone presses play.
function loadYouTube() {
  ytReady ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = resolve;
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { ytReady = null; reject(); };
    document.head.append(s);
  });
  return ytReady;
}

async function playTrailer() {
  const at = films[film];
  stopTrailer();
  playing = true;
  setTrailerButton(true);
  $('count').textContent = 'Loading trailer…';
  try { await loadYouTube(); } catch {
    if (playing && films[film] === at) { showSlide(slide); $('count').textContent = 'Trailer unavailable'; }
    return;
  }
  if (!playing || !viewer.open || films[film] !== at || player) return; // moved on while loading
  $('count').textContent = 'Trailer';
  let started = 0;
  // YouTube turns captions on by itself for some trailers. Start with them off;
  // after the first few seconds, the player's own CC button is left alone.
  const captionsOff = (p) => {
    if (started && Date.now() - started > 3000) return;
    if (p.getOptions().includes('captions')) p.setOption('captions', 'track', {});
  };
  const box = document.createElement('div');
  stage.replaceChildren(box);
  player = new YT.Player(box, {
    host: 'https://www.youtube-nocookie.com',
    videoId: at.dataset.yt,
    playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
    events: {
      onReady: (e) => { e.target.getIframe().title = `${title(at)} trailer`; },
      // When it ends, return to the stills before suggested videos take over.
      onStateChange: (e) => {
        if (e.data === YT.PlayerState.PLAYING) { started ||= Date.now(); captionsOff(e.target); }
        if (e.data === YT.PlayerState.ENDED) { showSlide(slide); $('trailer').focus(); }
      },
      onApiChange: (e) => captionsOff(e.target),
    },
  });
}

function showFilm(i) {
  film = (i + films.length) % films.length;
  const f = films[film];
  $('viewer-title').textContent = title(f);
  $('viewer-credits').innerHTML = f.querySelector('.credits').innerHTML;
  $('thumbs').replaceChildren(...Array.from({ length: slideCount() }, (_, n) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Still ${n + 1}`);
    b.innerHTML = `<img src="${still(f, n + 1)}" alt="">`;
    b.addEventListener('click', () => showSlide(n + 1));
    li.append(b);
    return li;
  }));
  showSlide(1);
  history.replaceState(null, '', `#${f.dataset.slug}`);
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;
  $('viewer-title').focus();
}

films.forEach((f, i) => f.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); showFilm(i); }));
// From the trailer, arrows return to the still that was showing.
const step = (d) => showSlide(playing ? slide : slide + d);
$('trailer').addEventListener('click', () => (playing ? showSlide(slide) : playTrailer()));
$('prev').addEventListener('click', () => step(-1));
$('next').addEventListener('click', () => step(1));
$('prev-film').addEventListener('click', () => showFilm(film - 1));
$('next-film').addEventListener('click', () => showFilm(film + 1));
$('close').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => {
  stopTrailer();
  history.replaceState(null, '', location.pathname + location.search);
  films[film].querySelector('a').focus();
});
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
});
let startX = null;
stage.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
stage.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
});

// A link such as /#unhinged opens that film directly.
function openFromHash() {
  const i = films.findIndex((f) => `#${f.dataset.slug}` === location.hash);
  if (i >= 0) showFilm(i);
}
window.addEventListener('hashchange', openFromHash);
openFromHash();

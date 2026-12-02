const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Line reveals: any element containing .line gets .is-in when it enters view.
(() => {
  const targets = document.querySelectorAll('.hero, .work__title, .contact__title');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  targets.forEach((t) => io.observe(t));
})();

// Hero adjective: cycles through the deck, sliding out and back in.
(() => {
  const el = document.getElementById('adj');
  if (!el || reducedMotion) return;

  const deck = [
    'Innovative', 'Audacious', 'Funky', 'Extravagant', 'Soulful', 'Marvelous', 'Exceptional',
    'Unique', 'Remarkable', 'Efficient', 'Outstanding', 'Phenomenal', 'Stupendous', 'Delightful',
    'Scalable', 'Fabulous', 'Magnificent', 'Fun', 'Eclectic', 'Exquisite', 'Smooth'];
  let i = 0;

  el.style.transition = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease';

  const swap = () => {
    el.style.transform = 'translateY(-60%)';
    el.style.opacity = '0';
    setTimeout(() => {
      i = (i + 1) % deck.length;
      el.textContent = deck[i];
      el.style.transition = 'none';
      el.style.transform = 'translateY(60%)';
      void el.offsetHeight;
      el.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease';
      el.style.transform = 'translateY(0)';
      el.style.opacity = '1';
    }, 320);
  };

  setTimeout(() => setInterval(swap, 2800), 2200);
})();

// Hero binary field. Not noise.
(() => {
  const bin = document.getElementById('bin');
  if (!bin) return;
  const b = '01000001011011000111011101100001011110010111001100100000011000100110010101101100011010010110010101110110011001010010000001101001011011100010000001111001011011110111010101110010001000000110001101100001011100000110000101100011011010010111010001111001001000000111010001101111001000000110100101101110011101100110010101101110011101000010110000100000011000110111001001100101011000010111010001100101001011000010000001100001011011100110010000100000011001000110010101110110011001010110110001101111011100000010111000100000010011000110100101110110011001010010000001110111011010010111010001101000011011110111010101110100001000000110110001101001011011010110100101110100011100110010000100100000';
  let s = '';
  while (s.length < 2600) s += b;
  bin.textContent = s.slice(0, 2600);
})();

// Nav: transparent at the very top, solid black bar once the page has scrolled.
(() => {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const update = () => nav.classList.toggle('nav--solid', window.scrollY > 24);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// About paragraph: words light up one by one as the section scrolls through.
(() => {
  const p = document.getElementById('aboutReveal');
  if (!p) return;

  const words = p.textContent.trim().split(/\s+/);
  p.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  const spans = p.querySelectorAll('.w');

  const update = () => {
    const r = p.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.9;
    const end = vh * 0.3;
    const progress = Math.min(1, Math.max(0, (start - r.top) / (r.height + start - end)));
    const lit = Math.round(progress * spans.length);
    spans.forEach((s, i) => s.classList.toggle('on', i < lit));
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// Teaser cards: censor mosaic and VHS static, drawn here so the markup stays clean.
(() => {
  const mosaic = document.getElementById('censorMosaic');
  if (mosaic) {
    const colors = ['#122348', '#1B2F5E', '#F9B248', '#FC3A52', '#62CDFF', '#F5EDDF', '#3FA34D'];
    let cells = '';
    for (let n = 0; n < 160; n++) {
      const x = n % 16;
      const y = Math.floor(n / 16);
      const d = Math.hypot(x - 7.5, y - 4.5);
      const c = d < 2.5 ? colors[2 + ((x * 7 + y * 3) % 3)]
        : d < 4.5 ? colors[(x * 5 + y * 11) % colors.length]
        : colors[(x + y) % 2];
      cells += `<i style="background:${c}"></i>`;
    }
    mosaic.innerHTML = cells;
  }

  const canvas = document.getElementById('vhsStatic');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const frame = ctx.createImageData(canvas.width, canvas.height);
  const draw = () => {
    for (let i = 0; i < frame.data.length; i += 4) {
      const v = Math.random() * 255;
      frame.data[i] = frame.data[i + 1] = frame.data[i + 2] = v;
      frame.data[i + 3] = 255;
    }
    ctx.putImageData(frame, 0, 0);
  };
  draw();
  if (reducedMotion) return;

  // Only flicker while the card is on screen.
  let timer = null;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !timer) timer = setInterval(draw, 90);
    else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
  }).observe(canvas);
})();

// Blurred teaser name: "Click to reveal" never reveals anything.
(() => {
  const peek = document.querySelector('.peek');
  if (!peek) return;
  const toast = peek.querySelector('.peek__toast');
  const lines = [
    'Cut it out, nosy.',
    'Nosy! I love that for you.',
    'Stubborn AND curious? Sheesh.',
    'Are you my number one fan? Say less.',
    'You’re really excited about this, huh?',
    'Hands off the curtain, sweetie.',
    'Ooh, persistent. Save it for the encore.',
    ['Stop it, that tickles', 'assets/giggle.svg'],
  ];
  let n = 0;
  let timer = null;
  peek.addEventListener('click', () => {
    const [text, icon] = [].concat(lines[n % lines.length]);
    toast.textContent = text;
    if (icon) {
      const img = document.createElement('img');
      img.src = icon;
      img.alt = '';
      img.className = 'peek__icon';
      toast.append(' ', img);
    }
    n++;
    peek.classList.add('is-scolded');
    clearTimeout(timer);
    timer = setTimeout(() => peek.classList.remove('is-scolded'), 3000);
  });
})();

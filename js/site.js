// Map (Experience page): show what was done in the chosen country
if (document.querySelector('.geo')) {
const places = JSON.parse(document.getElementById('places').textContent);
const byId = id => document.getElementById(id);
function show(code) {
  const place = places[code];
  byId('when').textContent = place.when;
  byId('country').textContent = place.name;
  byId('did').replaceChildren(...place.did.map(({ a, b }) => {
    const p = document.createElement('p'), title = document.createElement('b'), text = document.createElement('span');
    p.className = 'did'; title.textContent = a; text.textContent = b;
    p.append(title, document.createElement('br'), text);
    return p;
  }));
  document.querySelectorAll('[data-line]').forEach(l => l.classList.toggle('on', l.dataset.line === code));
  document.querySelectorAll('button[data-go]').forEach(b => {
    b.classList.toggle('on', b.dataset.go === code);
    b.setAttribute('aria-pressed', b.dataset.go === code);
  });
}
let current = 'bf';
const pick = code => { if (code && current !== code) show(current = code); };
let touched = -1000; // time of the last tap on the map
const afterTap = () => performance.now() - touched < 700;
document.querySelectorAll('[data-go]').forEach(el => {
  const onMap = !!el.closest('.geo');
  ['mouseenter', 'focus', 'click'].forEach(type => el.addEventListener(type, () => {
    if (!(onMap && afterTap())) pick(el.dataset.go);
  }));
});
// Cities are close together on small screens: a tap picks the nearest one
const map = document.querySelector('.geo'), pins = [...map.querySelectorAll('button')];
map.addEventListener('pointerup', e => {
  if (e.pointerType === 'mouse') return;
  touched = performance.now();
  const near = pins.map(pin => {
    const r = pin.getBoundingClientRect();
    return { code: pin.dataset.go, d: Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY) };
  }).sort((a, b) => a.d - b.d)[0];
  pick(near.d <= 28 ? near.code : e.target.dataset.go);
});
}

// Papers (Research page): filter by theme
const papers = [...document.querySelectorAll('.paper')];
const buttons = [...document.querySelectorAll('.f')];
buttons.forEach(button => button.addEventListener('click', () => {
  const theme = button.dataset.theme;
  buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
  papers.forEach(p => { p.hidden = theme !== 'All' && p.dataset.theme !== theme; p.classList.remove('last'); });
  document.querySelectorAll('.group').forEach(group => {
    const shown = [...group.querySelectorAll('.paper')].filter(p => !p.hidden);
    group.hidden = !shown.length;
    shown.at(-1)?.classList.add('last');
  });
}));

const $ = id => document.getElementById(id);
const shop = $('shop'), shelfEl = $('shelf'), bubble = $('bubble'), person = $('person'), stamp = $('stamp'), sign = $('sign');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* index.html?sales=40 opens the shop as if 40 things were already sold. */
const startAt = Math.max(0, parseInt(new URLSearchParams(location.search).get('sales')) || 0);
let best = 0;
try { best = +localStorage.getItem('wrong-tool-shop-best') || 0; } catch {}

let g = null;          // the current game
let phase = 'closed';  // closed, walk, ask, sold, oops, paused
const setPhase = p => { phase = p; shop.dataset.phase = p; };

/* ---- shelf ---- */
function setSlots(count) {
  while (g.shelf.length < count) {
    const el = document.createElement('button');
    el.className = 'slot empty';
    const i = g.shelf.length;
    el.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); choose(i); });
    el.addEventListener('keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(i); } });
    shelfEl.append(el);
    g.shelf.push(null); g.slots.push(el); g.age.push(0); g.locked.push(0);
  }
}
function stock(i, item, isNew = true) {
  const el = g.slots[i];
  g.shelf[i] = item; g.age[i] = g.clock++;
  el.className = 'slot in';
  el.setAttribute('aria-label', `${item.name}: ${[item.colour, item.shape, ...item.extras].map(t => WANTS[t].say).join(', ')}`);
  el.innerHTML = drawItem(item) + (isNew ? '<span class="new">New</span>' : '');
}
const freshItem = () => newStock(g.shelf, g.recent, g.d.fancy);
function restock() {
  setSlots(g.d.shelf);
  g.slots.forEach(el => el.querySelector('.new')?.remove());
  // Clear out the oldest item now and then.
  if (g.sold && g.sold !== g.lastClear && g.sold % g.d.clear === 0) {
    g.lastClear = g.sold;
    const old = g.shelf.map((it, i) => i).filter(i => g.shelf[i]).sort((a, b) => g.age[a] - g.age[b])[0];
    if (old !== undefined) { g.recent = [g.shelf[old].id, ...g.recent].slice(0, 8); g.shelf[old] = null; }
  }
  g.shelf.forEach((it, i) => { if (!it) stock(i, freshItem(), g.sales > 0); });
}
/* Late in the game an item changes while you're choosing. There is always still a right answer. */
function swapOne() {
  const right = i => isWrongEnough(g.shelf[i], g.request.wants);
  const rightCount = g.shelf.filter((_, i) => right(i)).length;
  const options = g.shelf.map((_, i) => i).filter(i => rightCount > 1 || !right(i));
  const i = pickOne(options), game = g;
  g.locked[i] = performance.now() + 650; // so a tap on the old item can't sell the new one
  g.slots[i].className = 'slot out';
  Sound.swap();
  setTimeout(() => { if (g === game && phase === 'ask') stock(i, freshItem()); else if (g === game) g.slots[i].className = 'slot'; }, 260);
}

/* ---- customers ---- */
const mood = m => { const c = person.firstElementChild; if (c) c.dataset.mood = m; };
const walk = (from, to, ms) => person.animate([{ transform: `translateX(${from}%)` }, { transform: `translateX(${to}%)` }], { duration: ms, easing: from ? 'ease-out' : 'ease-in', fill: 'forwards' }).finished;
const OPENERS = ['I want something', 'Do you sell something', 'I need something', 'Got anything', 'Find me something'];
const showWords = html => { bubble.innerHTML = html; bubble.className = 'show'; };
const wantText = w => w.text.replace(/\b(NOT|NO)\b/, '<b>$1</b>');

const SKIES = [ // the day slowly turns to night as you sell
  [0, '#a9dbe2', '#7fb7c1', '#7fb7c1'], [15, '#f5dfa0', '#d3b06c', '#d3b06c'], [30, '#f0aa8c', '#b86f69', '#ffe39a'],
  [50, '#7d6f9f', '#4f4775', '#ffe39a'], [75, '#2e3a63', '#1b2445', '#ffe39a'],
];
function paintSky() {
  const [, sky, far, win] = SKIES.filter(s => s[0] <= g.sold).pop();
  shop.style.setProperty('--sky', sky); shop.style.setProperty('--far', far); shop.style.setProperty('--window', win);
}

async function nextCustomer() {
  const game = g;
  setPhase('walk');
  g.d = difficulty(g.sold);
  paintSky();
  restock();
  bubble.className = stamp.className = '';
  $('time').className = ''; $('time').firstElementChild.style.transform = '';
  const firstNot = !g.seenNot && g.d.nots > 0;
  g.request = makeRequest(g.shelf, g.d, { firstNot, previous: g.request?.key });
  person.innerHTML = drawCustomer();
  Sound.door();
  await walk(-110, 0, 300);
  if (g !== game) return;

  const wants = g.request.wants;
  bubble.dataset.wants = wants.length;
  showWords(`<p>${pickOne(OPENERS)}</p><ul>${wants.map(w => `<li>${drawIcon(w)}<span>${wantText(w)}</span></li>`).join('')}</ul>`);
  g.limit = g.d.secs;
  if (firstNot) { // give people a moment to work the first one out
    g.seenNot = true; g.limit += 5;
    say(`Give them something ${WANTS[wants[0].trait].say}!`, true);
  }
  g.left = g.limit;
  g.swapAt = Math.random() < g.d.swaps ? g.limit * (.55 + Math.random() * .2) : -1;
  g.lastTick = 3;
  g.last = performance.now();
  setPhase('ask');
}
const say = (text, good) => { stamp.textContent = text; stamp.className = good ? 'show good' : 'show'; };

function frame(now) {
  if (g && phase === 'ask') {
    g.left -= Math.min(.25, (now - g.last) / 1000);
    const part = Math.max(0, g.left / g.limit);
    $('time').firstElementChild.style.transform = `scaleX(${part})`;
    if (part < .35 && !$('time').className) { $('time').className = 'low'; mood('cross'); }
    if (part < .35 && Math.ceil(g.left * 2) < g.lastTick) { g.lastTick = Math.ceil(g.left * 2); Sound.tick(); }
    if (g.left <= g.swapAt) { g.swapAt = -1; swapOne(); }
    if (g.left <= 0) mistake(-1);
  }
  if (g) g.last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function choose(i) {
  if (phase !== 'ask' || !g.shelf[i] || g.locked[i] > performance.now()) return;
  if (isWrongEnough(g.shelf[i], g.request.wants)) sell(i); else mistake(i);
}

function handOver(i) {
  const a = g.slots[i].querySelector('.item').getBoundingClientRect(), b = person.getBoundingClientRect();
  const fly = document.createRange().createContextualFragment(drawItem(g.shelf[i])).firstElementChild;
  fly.classList.add('flying');
  Object.assign(fly.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(fly);
  const dx = b.left + b.width * .5 - a.left - a.width / 2, dy = b.bottom - 34 - a.top - a.height / 2;
  fly.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(.8)` }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
  return fly;
}
async function leave(fly) {
  const out = [walk(0, -125, 260)];
  if (fly) out.push(fly.animate([{ translate: '0' }, { translate: '-240px' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished);
  await Promise.all(out);
  fly?.remove();
}

async function sell(i) {
  const game = g, item = g.shelf[i];
  setPhase('sold');
  const { price, tip } = priceOf(g.request.wants, g.left / g.limit);
  const fly = handOver(i);
  g.shelf[i] = null; g.slots[i].className = 'slot empty';
  g.recent = [item.id, ...g.recent].slice(0, 8);
  g.sold++; g.sales++; g.money += price + tip;
  $('money').textContent = g.money;
  $('money').parentElement.classList.remove('up'); void shop.offsetWidth; $('money').parentElement.classList.add('up');
  $('paid').innerHTML = `+$${price}${tip ? ` <small>+$${tip} tip</small>` : ''}`;
  $('paid').className = ''; void shop.offsetWidth; $('paid').className = 'show';
  stamp.className = '';
  Sound.sale();
  mood('baffled');
  delete bubble.dataset.wants;
  showWords(`<p class="quip">${quipFor(item)}</p>`);
  // The chat gets shorter as the shop gets busier.
  await wait(Math.max(620, 1150 - g.sold * 9));
  await leave(fly);
  if (g === game) nextCustomer();
}

async function mistake(i) {
  const game = g, wants = g.request.wants;
  setPhase('oops');
  g.strikes++;
  drawStrikes();
  Sound.oops();
  navigator.vibrate?.(120);
  g.slots.forEach((el, k) => { if (g.shelf[k] && isWrongEnough(g.shelf[k], wants)) el.classList.add('right'); });
  if (i >= 0) {
    const item = g.shelf[i];
    g.slots[i].classList.add('wrong');
    [...bubble.querySelectorAll('li')].forEach((li, k) => li.classList.add(pleases(item, wants[k]) ? 'got' : 'fine'));
    bubble.querySelector('p').textContent = 'You had it! Something';
    mood('happy');
    say('Too helpful!');
  } else {
    mood('cross');
    say('Too slow!');
  }
  await wait(2100);
  if (g !== game) return;
  if (i >= 0) { g.slots[i].classList.remove('wrong'); g.shelf[i] = null; g.slots[i].className = 'slot empty'; }
  g.slots.forEach(el => el.classList.remove('right'));
  bubble.className = stamp.className = '';
  await leave();
  if (g !== game) return;
  if (g.strikes >= STRIKES_ALLOWED) closeShop(); else nextCustomer();
}
function drawStrikes() {
  $('strikes').innerHTML = Array.from({ length: STRIKES_ALLOWED }, (_, k) => `<i class="${k < g.strikes ? 'on' : ''}">X</i>`).join('');
  $('strikes').setAttribute('aria-label', `${g.strikes} of ${STRIKES_ALLOWED} mistakes`);
}

/* ---- opening and closing ---- */
function openShop() {
  Sound.wake();
  shelfEl.innerHTML = '';
  g = { shelf: [], slots: [], age: [], locked: [], recent: [], clock: 0, sold: startAt, sales: 0, lastClear: startAt, money: 0, strikes: 0, d: difficulty(startAt), last: performance.now() };
  $('money').textContent = 0;
  drawStrikes();
  sign.className = 'sign';
  nextCustomer();
}
function showSign(html, action) {
  sign.innerHTML = `<div class="card">${html}</div>`;
  sign.className = 'sign show';
  sign.querySelector('.big').addEventListener('click', action);
}
function closeShop() {
  setPhase('closed');
  Sound.shut();
  const record = !startAt && g.money > best;
  if (record) { best = g.money; try { localStorage.setItem('wrong-tool-shop-best', best); } catch {} }
  showSign(`<h2>Shop shut</h2><p>${STRIKES_ALLOWED} mistakes and the boss locks the door.</p><div class="total">$${g.money}</div>
    <p>${g.sales} wrong ${g.sales === 1 ? 'thing' : 'things'} sold. ${record ? 'That is your best day ever!' : best ? `Best day: $${best}.` : ''}</p>
    <button class="big">Open again</button><a href="stock.html">See everything we sell</a>`, openShop);
}
function welcome() {
  const brick = ITEMS.find(i => i.id === 'brick'), cheese = ITEMS.find(i => i.id === 'cheese');
  showSign(`<h1>Wrong Tool Shop</h1><p>Never sell people what they ask for. Not even a little bit.</p>
    <div class="demo"><div class="ask">I want something ${drawIcon({ trait: 'red' })} red</div>
    <div class="pair"><div>${drawItem(brick)}<span><em>No!</em>It's red</span></div><div>${drawItem(cheese)}<span><em>Yes!</em>Not red at all</span></div></div></div>
    <button class="big">Open the shop</button>${best ? `<p>Best day: $${best}</p>` : ''}`, openShop);
}

/* If you leave the page, the customer waits for you. */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || phase !== 'ask') return;
  setPhase('paused');
  showSign('<h2>Back in 5 minutes</h2><p>The customer is waiting for you.</p><button class="big">Carry on</button>', () => {
    sign.className = 'sign'; Sound.wake(); g.last = performance.now(); setPhase('ask');
  });
});

function drawMute() {
  $('mute').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/>${Sound.muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6M20 6q4 6 0 12"/>'}</svg>`;
  $('mute').setAttribute('aria-label', Sound.muted ? 'Turn sound on' : 'Turn sound off');
}
$('mute').addEventListener('click', () => { Sound.toggle(); Sound.wake(); drawMute(); });
drawMute();
$('strikes').innerHTML = '<i>X</i>'.repeat(STRIKES_ALLOWED);
welcome();

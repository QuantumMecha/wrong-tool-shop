const $ = id => document.getElementById(id);
const shop = $('shop'), shelfEl = $('shelf'), street = $('street'), stamp = $('stamp'), sign = $('sign');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* index.html?sales=40 opens the shop as if 40 things were already sold. */
const startAt = Math.max(0, parseInt(new URLSearchParams(location.search).get('sales')) || 0);
let best = 0;
try { best = +localStorage.getItem('wrong-tool-shop-best') || 0; } catch {}

let g = null;          // the current game
let phase = 'closed';  // closed, open, paused, over
const setPhase = p => { phase = p; shop.dataset.phase = p; };
const asking = () => g.spots.map(s => s.who).filter(c => c?.state === 'ask');
const requests = () => asking().map(c => c.wants);

/* ---- shelf ---- */
function setSlots(count) {
  while (g.shelf.length < count) {
    const el = document.createElement('button'), i = g.shelf.length;
    el.className = 'slot';
    el.addEventListener('pointerdown', e => grab(e, i));
    el.addEventListener('click', e => { if (!e.detail) tapItem(i); }); // keyboard only
    shelfEl.append(el);
    g.shelf.push(null); g.slots.push(el); g.age.push(0); g.locked.push(0); g.back.push(0); g.backFrom.push(1);
  }
}
function stock(i, item, isNew = true) {
  const el = g.slots[i];
  g.shelf[i] = item; g.age[i] = g.clock++;
  el.className = 'slot in';
  el.setAttribute('aria-label', `${item.name}: ${[item.colour, item.shape, ...item.extras].map(t => WANTS[t].say).join(', ')}`);
  el.innerHTML = drawItem(item) + (isNew ? '<span class="new">New</span>' : '');
  if (isNew) setTimeout(() => el.querySelector('.new')?.remove(), 2500);
}
const freshItem = () => newStock(g.shelf, g.recent, g.d.fancy, requests());

/* A sold item leaves a gap with a clock on it until the delivery comes. */
function emptySlot(i, secs) {
  const el = g.slots[i];
  g.shelf[i] = null; g.back[i] = g.backFrom[i] = secs;
  if (g.pick === i) unpick();
  el.className = 'slot empty';
  el.innerHTML = '<svg class="clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40"/><circle class="left" cx="50" cy="50" r="40" pathLength="1" transform="rotate(-90 50 50)"/><text x="50" y="52"></text></svg>';
  drawClock(i);
}
function drawClock(i) {
  const el = g.slots[i], num = el.querySelector('text'), secs = Math.max(1, Math.ceil(g.back[i]));
  el.querySelector('.left').style.strokeDashoffset = 1 - Math.max(0, g.back[i] / g.backFrom[i]);
  if (num.textContent !== `${secs}`) { num.textContent = secs; el.setAttribute('aria-label', `Empty, back in ${secs}`); }
}
/* Every few sales the oldest item is swapped for something new, but never one somebody needs. */
function swapOldest() {
  const wants = requests(), now = canServe(wants, g.shelf.filter(Boolean));
  const i = g.shelf.map((_, k) => k)
    .filter(k => g.shelf[k] && k !== g.pick && canServe(wants, g.shelf.filter((it, j) => it && j !== k)) === now)
    .sort((x, y) => g.age[x] - g.age[y])[0];
  if (i === undefined) return;
  const game = g;
  g.lastSwap = g.sold;
  g.recent = [g.shelf[i].id, ...g.recent].slice(0, 8);
  g.locked[i] = performance.now() + 600; // so a tap on the old item can't sell the new one
  g.shelf[i] = freshItem();
  g.slots[i].className = 'slot out';
  Sound.swap();
  setTimeout(() => { if (g === game) stock(i, g.shelf[i]); }, 260);
}

/* ---- shoppers ---- */
const OPENERS = ['I want something', 'Do you sell something', 'I need something', 'Got anything', 'Find me something'];
const wantText = w => (g.d.crowd > 1 ? w.text.replace(/^that /, '') : w.text).replace(/\b(NOT|NO)\b/, '<b>$1</b>');
const mood = (c, m) => { c.spot.person.firstElementChild.dataset.mood = m; };
const say = (text, good) => { stamp.textContent = text; stamp.className = ''; void shop.offsetWidth; stamp.className = good ? 'show good' : 'show'; clearTimeout(say.t); say.t = setTimeout(() => { stamp.className = ''; }, 3600); };

function setSpots(count) {
  while (g.spots.length < count) {
    const el = document.createElement('button'), i = g.spots.length;
    el.className = 'spot';
    el.innerHTML = '<div class="bubble"></div><div class="person"></div><div class="paid"></div><div class="tag"></div><div class="time"><i></i></div>';
    el.addEventListener('click', () => tapShopper(i));
    street.append(el);
    g.spots.push({ el, who: null, bubble: el.children[0], person: el.children[1], paid: el.children[2], tag: el.children[3], bar: el.children[4].firstElementChild });
  }
  street.dataset.spots = count;
}
const walk = (spot, there, ms) => {
  const box = spot.el.getBoundingClientRect(), all = street.getBoundingClientRect();
  const right = g.spots.length > 1 && spot === g.spots[g.spots.length - 1];
  const far = { transform: `translateX(${right ? all.right - box.left : all.left - box.right}px)` }, here = { transform: 'none' };
  return spot.person.animate(there ? [here, far] : [far, here], { duration: ms, easing: there ? 'ease-in' : 'ease-out', fill: 'forwards' }).finished;
};

const SKIES = [ // the day slowly turns to night as you sell
  [0, '#a9dbe2', '#7fb7c1', '#7fb7c1'], [7, '#f5dfa0', '#d3b06c', '#d3b06c'], [13, '#f0aa8c', '#b86f69', '#ffe39a'],
  [20, '#7d6f9f', '#4f4775', '#ffe39a'], [32, '#2e3a63', '#1b2445', '#ffe39a'],
];
/* After every sale: how hard is it now? */
function levelUp() {
  g.d = difficulty(g.sold);
  const [, sky, far, win] = SKIES.filter(s => s[0] <= g.sold).pop();
  shop.style.setProperty('--sky', sky); shop.style.setProperty('--far', far); shop.style.setProperty('--window', win);
  const had = g.shelf.length;
  setSlots(g.d.shelf);
  setSpots(g.d.crowd);
  for (let i = had; i < g.shelf.length; i++) stock(i, freshItem(), g.sales > 0);
}

/* A new shopper comes in, if there is room and we have something wrong enough to sell them. */
async function welcomeIn() {
  const spot = g.spots.find(s => !s.who);
  if (!spot) return;
  const firstNot = !g.seenNot && g.d.nots > 0;
  const r = makeRequest(g.shelf, g.d, { firstNot, previous: g.lastKey, waiting: requests() });
  if (!r) { g.next = .3; return; }
  const game = g, c = spot.who = { spot, wants: r.wants, state: 'ask', limit: g.d.secs, left: g.d.secs, tick: 9, slow: .35 };
  g.lastKey = r.key;
  g.next = g.d.gap;
  if (firstNot) { // give people a moment to work the first one out
    const first = r.wants[0];
    g.seenNot = true; c.left = c.limit += 5;
    say(`${first.text}? Give them something ${WANTS[first.trait].say}!`, true);
  } else if (g.d.crowd > 1 && !g.seenTwo && asking().length > 1) {
    g.seenTwo = true; g.hold = 2.5;
    say('Tap an item, then a shopper', true);
  }
  spot.person.innerHTML = drawCustomer();
  spot.el.className = 'spot';
  spot.bubble.className = 'bubble';
  Sound.door();
  await walk(spot, false, 280);
  if (g !== game || c.state !== 'ask') return;
  spot.bubble.dataset.wants = c.wants.length;
  spot.bubble.innerHTML = `<p>${pickOne(OPENERS)}</p><ul>${c.wants.map(w => `<li>${drawIcon(w)}<span>${wantText(w)}</span></li>`).join('')}</ul>`;
  spot.bubble.className = 'bubble show';
  spot.el.className = 'spot asking';
  spot.el.setAttribute('aria-label', `Shopper wants something ${c.wants.map(w => w.text).join(', ')}`);
}
async function sayBye(c, ms, fly) {
  const game = g, { spot } = c;
  await wait(ms);
  if (g !== game) { fly?.remove(); return; }
  spot.bubble.className = 'bubble'; spot.tag.className = 'tag';
  const out = walk(spot, true, 260);
  if (fly) {
    const right = g.spots.length > 1 && spot === g.spots[g.spots.length - 1], all = street.getBoundingClientRect(), box = spot.el.getBoundingClientRect();
    fly.animate([{ translate: '0' }, { translate: `${right ? all.right - box.left : all.left - box.right}px` }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
  }
  await out;
  fly?.remove();
  if (g !== game) return;
  spot.person.innerHTML = ''; spot.el.className = 'spot'; spot.who = null;
}

/* ---- the clocks ---- */
function frame(now) {
  if (g && phase === 'open') tick(Math.min(.25, (now - g.last) / 1000));
  if (g) g.last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function tick(dt) {
  const here = g.shelf.filter(Boolean), crowd = asking();
  // Nothing in stock suits this shopper: their clock stops and the van hurries up.
  for (const c of crowd) {
    const stuck = !here.some(i => isWrongEnough(i, c.wants));
    if (c.stuck && !stuck) c.left = Math.max(c.left, Math.min(c.limit, 2.5));
    c.stuck = stuck;
  }
  const rush = crowd.some(c => c.stuck) ? 3 : 1;
  g.shelf.forEach((it, i) => {
    if (it) return;
    g.back[i] -= dt * rush;
    if (g.back[i] <= 0) { stock(i, freshItem()); Sound.restock(); } else drawClock(i);
  });
  if (g.sold - g.lastSwap >= g.d.clear) swapOldest();

  g.next -= dt;
  if (!crowd.length) g.next = Math.min(g.next, .4); // never leave the shop empty for long
  if (g.next <= 0) welcomeIn();

  // Everyone's clock stops for a moment after a mistake.
  g.hold -= dt;
  if (g.hold > 0) return;
  for (const c of crowd) {
    if (c.stuck || !c.spot.el.classList.contains('asking')) continue;
    c.left -= dt;
    const part = Math.max(0, c.left / c.limit);
    c.spot.bar.style.transform = `scaleX(${part})`;
    if (part < c.slow) {
      if (!c.spot.el.classList.contains('low')) { c.spot.el.classList.add('low'); mood(c, 'cross'); }
      if (Math.ceil(c.left * 2) < c.tick) { c.tick = Math.ceil(c.left * 2); Sound.tick(); }
    }
    if (c.left <= 0) { mistake(c); if (g.hold > 0) return; }
  }
}

/* ---- choosing: drag an item to a shopper, or tap one and then the other ---- */
function unpick() {
  g.pick = -1; g.pickSpot = -1;
  shop.querySelectorAll('.picked').forEach(el => el.classList.remove('picked'));
  delete shop.dataset.picking;
}
const canTake = i => phase === 'open' && g.shelf[i] && g.locked[i] <= performance.now();
const canBuy = s => phase === 'open' && g.spots[s]?.who?.state === 'ask' && g.spots[s].el.classList.contains('asking');

function tapItem(i) {
  if (!canTake(i)) return;
  if (g.d.crowd === 1) { if (canBuy(0)) give(i, 0); return; } // only one person it could be for
  if (canBuy(g.pickSpot)) return give(i, g.pickSpot);
  const again = g.pick === i;
  unpick();
  if (again) return;
  g.pick = i; g.slots[i].classList.add('picked'); shop.dataset.picking = 'item';
  Sound.pick();
}
function tapShopper(s) {
  if (!canBuy(s) || g.d.crowd === 1) return;
  if (g.pick >= 0 && canTake(g.pick)) return give(g.pick, s);
  const again = g.pickSpot === s;
  unpick();
  if (again) return;
  g.pickSpot = s; g.spots[s].el.classList.add('picked'); shop.dataset.picking = 'shopper';
  Sound.pick();
}
function grab(e, i) {
  if (e.button || !canTake(i)) return;
  e.preventDefault();
  const el = g.slots[i], game = g, item = g.shelf[i], x0 = e.clientX, y0 = e.clientY;
  let copy = null, over = -1;
  el.setPointerCapture(e.pointerId);
  const spotAt = (x, y) => y > street.getBoundingClientRect().bottom ? -1 : g.spots.findIndex(s => { const b = s.el.getBoundingClientRect(); return x >= b.left && x < b.right; });
  const aim = s => { if (s === over) return; g.spots[over]?.el.classList.remove('over'); over = s; if (canBuy(s)) g.spots[s].el.classList.add('over'); };
  const move = ev => {
    if (ev.pointerId !== e.pointerId || g !== game) return;
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!copy && Math.hypot(dx, dy) > 10) {
      unpick();
      g.pick = i; shop.dataset.picking = 'item';
      copy = lift(i); el.classList.add('held');
    }
    if (copy) { copy.style.transform = `translate(${dx}px, ${dy - 24}px)`; aim(spotAt(ev.clientX, ev.clientY)); }
  };
  const end = ev => {
    if (ev.pointerId !== e.pointerId) return;
    el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end);
    el.classList.remove('held');
    if (g !== game) { copy?.remove(); return; }
    const target = ev.type === 'pointerup' ? over : -1, dropped = copy?.getBoundingClientRect();
    aim(-1);
    copy?.remove();
    if (!copy) { if (ev.type === 'pointerup' && g.shelf[i] === item) tapItem(i); return; }
    unpick();
    if (canBuy(target) && g.shelf[i] === item) give(i, target, dropped);
  };
  el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
function lift(i, from) {
  const a = from || g.slots[i].querySelector('.item').getBoundingClientRect();
  const fly = document.createRange().createContextualFragment(drawItem(g.shelf[i])).firstElementChild;
  fly.classList.add('flying');
  Object.assign(fly.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(fly);
  return fly;
}

function give(i, s, from) {
  const c = g.spots[s].who, item = g.shelf[i], fly = lift(i, from);
  const a = fly.getBoundingClientRect(), b = c.spot.person.getBoundingClientRect();
  const size = Math.min(.8, b.width * .62 / a.width);
  fly.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.bottom - a.height * size * .45 - a.top - a.height / 2}px) scale(${size})` }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
  unpick();
  stamp.className = '';
  g.recent = [item.id, ...g.recent].slice(0, 8);
  if (isWrongEnough(item, c.wants)) sell(c, item, fly); else mistake(c, item, fly);
  emptySlot(i, g.d.restock);
}
function sell(c, item, fly) {
  const { price, tip } = priceOf(c.wants, c.left / c.limit), { el, paid, bubble } = c.spot;
  c.state = 'sold';
  g.sold++; g.sales++; g.money += price + tip;
  $('money').textContent = g.money;
  $('money').parentElement.classList.remove('up'); paid.className = 'paid'; void shop.offsetWidth; $('money').parentElement.classList.add('up');
  paid.innerHTML = `+$${price + tip}`;
  paid.className = 'paid show';
  el.className = 'spot';
  Sound.sale();
  mood(c, 'baffled');
  delete bubble.dataset.wants;
  bubble.innerHTML = `<p class="quip">${quipFor(item)}</p>`;
  levelUp();
  // The chat gets shorter as the shop gets busier.
  sayBye(c, Math.max(700, 1150 - g.sold * 20), fly);
}
async function mistake(c, item, fly) {
  const game = g, { el, bubble, tag } = c.spot;
  c.state = 'oops';
  if (g.pickSpot === g.spots.indexOf(c.spot)) unpick();
  g.strikes++;
  g.hold = 1.3;
  drawStrikes();
  Sound.oops();
  navigator.vibrate?.(120);
  el.className = 'spot';
  if (item) [...bubble.querySelectorAll('li')].forEach((li, k) => li.classList.add(pleases(item, c.wants[k]) ? 'got' : 'fine'));
  mood(c, item ? 'happy' : 'cross');
  tag.textContent = item ? 'Too helpful!' : 'Too slow!';
  tag.className = 'tag show';
  const over = g.strikes >= STRIKES_ALLOWED;
  if (over) { unpick(); setPhase('over'); }
  await sayBye(c, over ? 1700 : 1500, fly);
  if (over && g === game) closeShop();
}
function drawStrikes() {
  $('strikes').innerHTML = Array.from({ length: STRIKES_ALLOWED }, (_, k) => `<i class="${k < g.strikes ? 'on' : ''}">X</i>`).join('');
  $('strikes').setAttribute('aria-label', `${g.strikes} of ${STRIKES_ALLOWED} mistakes`);
}

/* ---- opening and closing ---- */
function openShop() {
  Sound.wake();
  shelfEl.innerHTML = '';
  street.querySelectorAll('.spot').forEach(el => el.remove());
  document.querySelectorAll('.flying').forEach(el => el.remove());
  g = { shelf: [], slots: [], age: [], locked: [], back: [], backFrom: [], recent: [], spots: [], clock: 0, sold: startAt, sales: 0, lastSwap: startAt, money: 0, strikes: 0, next: 0, hold: 0, pick: -1, pickSpot: -1, last: performance.now() };
  delete shop.dataset.picking; stamp.className = '';
  $('money').textContent = 0;
  drawStrikes();
  sign.className = 'sign';
  levelUp();
  setPhase('open');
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

/* If you leave the page, the shoppers wait for you. */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || phase !== 'open') return;
  setPhase('paused');
  showSign('<h2>Back in 5 minutes</h2><p>The shoppers are waiting for you.</p><button class="big">Carry on</button>', () => {
    sign.className = 'sign'; Sound.wake(); g.last = performance.now(); setPhase('open');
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

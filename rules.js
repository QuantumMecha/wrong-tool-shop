/* The rules of the shop. No drawing in here, so test/check.js can run it. */

const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const has = (item, trait) => item.colour === trait || item.shape === trait || item.extras.includes(trait);
/* Does this item give the customer something they asked for? (That's bad.) */
const pleases = (item, want) => has(item, want.trait) !== want.not;
const isWrongEnough = (item, wants) => !wants.some(w => pleases(item, w));

const rand = n => Math.floor(Math.random() * n);
const pickOne = list => list[rand(list.length)];
const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function difficulty(sales) {
  const last = HARDER[HARDER.length - 1];
  if (sales >= last.sales) return { ...last, sales };
  const i = HARDER.findIndex(r => r.sales > sales) - 1;
  const a = HARDER[i], b = HARDER[i + 1], t = (sales - a.sales) / (b.sales - a.sales);
  const mix = k => a[k] + (b[k] - a[k]) * t;
  const from0 = k => a[k] && mix(k); // stays at 0 until its row is reached
  return { sales, gap: mix('gap'), secs: mix('secs'), restock: mix('restock'), asks: mix('asks'), right: mix('right'), riddles: from0('riddles'), nots: from0('nots'), crowd: a.crowd, shelf: a.shelf, clear: a.clear, fancy: a.fancy };
}

/* How many of these shoppers could be served at the same time, with one item each? */
function canServe(requests, items) {
  const taken = new Map();
  const place = (c, seen) => items.some(i => {
    if (seen.has(i) || !isWrongEnough(i, requests[c])) return false;
    seen.add(i);
    if (taken.has(i) && !place(taken.get(i), seen)) return false;
    taken.set(i, c);
    return true;
  });
  return requests.filter((_, c) => place(c, new Set())).length;
}

/* Choose a new item to stock: not on the shelf, not just sold, and leaning
   towards colours and shapes the shelf is short of. If a waiting shopper has
   nothing left to buy, the new item is one that suits them. */
function newStock(shelf, recent, fancy, waiting = []) {
  const here = shelf.filter(Boolean);
  let pool = ITEMS.filter(i => i.extras.length <= fancy && !here.includes(i) && !recent.includes(i.id));
  if (!pool.length) pool = ITEMS.filter(i => !here.includes(i));
  const now = canServe(waiting, here);
  if (now < waiting.length) {
    const suits = i => canServe(waiting, [...here, i]) > now;
    const helpful = pool.some(suits) ? pool.filter(suits) : ITEMS.filter(i => !here.includes(i) && suits(i));
    if (helpful.length) pool = helpful;
  }
  const crowd = i => here.filter(h => h.colour === i.colour).length * 2 + here.filter(h => h.shape === i.shape).length + (i.extras.length < fancy - 1 ? 1 : 0);
  return pool.map(i => ({ i, s: crowd(i) + Math.random() * 3 })).sort((x, y) => x.s - y.s)[0].i;
}

/* A new shopper's wants. There must be enough on the shelf to serve them AND
   everyone already waiting, or this gives back null and they wait outside. */
function makeRequest(shelf, d, { firstNot = false, previous = '', waiting = [] } = {}) {
  const items = shelf.filter(Boolean);
  const already = canServe(waiting, items);
  const target = Math.max(1, Math.round(items.length * d.right));
  const open = Object.keys(WANTS).filter(t => WANTS[t].kind !== 'extra' || EXTRAS_START[t] <= d.sales);
  const count = firstNot ? 1 : Math.max(1, Math.floor(d.asks) + (Math.random() < d.asks % 1 ? 1 : 0));
  const useNot = firstNot || Math.random() < d.nots;
  let best = null;

  for (let tries = 0; tries < 160; tries++) {
    // If the shelf can't take a long request, quietly try shorter ones.
    const n = Math.max(1, count - Math.floor(tries / 60));
    const wants = [];
    const used = { colour: 0, shape: 0, extra: 0 };
    const most = { colour: n >= 4 ? 2 : 1, shape: n >= 5 ? 2 : 1, extra: 9 };
    for (const t of shuffled(open)) {
      const k = WANTS[t].kind;
      if (used[k] >= most[k]) continue;
      used[k]++;
      wants.push({ trait: t, not: false });
      if (wants.length === n) break;
    }
    if (useNot && (firstNot || n > 1)) wants[rand(n)].not = true;

    const right = items.filter(i => isWrongEnough(i, wants)).length;
    if (right < 1 || right === items.length) continue;
    // Every want has to rule something out, or it's just noise.
    if (!wants.every(w => items.some(i => pleases(i, w)))) continue;
    const key = wants.map(w => w.trait + w.not).sort().join();
    if (key === previous) continue;
    if (canServe([...waiting, wants], items) <= already) continue;
    const score = Math.abs(right - target) + (count - n) * .5;
    if (!best || score < best.score) best = { score, wants, key, right };
    if (score === 0) break;
  }
  if (!best) return null;

  const order = { colour: 0, shape: 1, extra: 2 };
  best.wants.sort((a, b) => order[WANTS[a.trait].kind] - order[WANTS[b.trait].kind]);
  for (const w of best.wants) {
    const info = WANTS[w.trait];
    w.riddle = !w.not && Math.random() < d.riddles;
    w.text = w.not ? info.not : w.riddle ? pickOne(info.riddles) : info.say;
  }
  return best;
}

function priceOf(wants, timeLeft) {
  const price = wants.reduce((sum, w) => sum + PAY.perWant + (w.not ? PAY.perNot : 0) + (w.riddle ? PAY.perRiddle : 0), 0);
  return { price, tip: Math.round(price * PAY.tip * timeLeft) };
}

let lastQuips = [];
function quipFor(item) {
  const roll = Math.random();
  const traits = [item.colour, item.shape, ...item.extras].flatMap(t => QUIPS[t]);
  const list = roll < .45 ? item.uses : roll < .7 ? traits : QUIPS.any;
  const fresh = list.filter(q => !lastQuips.includes(q));
  const quip = pickOne(fresh.length ? fresh : QUIPS.any);
  lastQuips = [quip, ...lastQuips].slice(0, 12);
  return quip;
}

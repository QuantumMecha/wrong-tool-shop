// Run with: node test/check.js
// Checks the stock list, then plays thousands of pretend sales to check it stays fair.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['items.js', 'rules.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
vm.runInThisContext(src + ';globalThis.G={ITEMS,WANTS,STRIKES_ALLOWED,difficulty,newStock,makeRequest,isWrongEnough,canServe,has}');
const { ITEMS, WANTS, STRIKES_ALLOWED, difficulty, newStock, makeRequest, isWrongEnough, canServe, has } = G;

let bad = 0;
const fail = m => { bad++; if (bad < 20) console.log('PROBLEM:', m); };
if (new Set(ITEMS.map(i => i.id)).size !== ITEMS.length) fail('two items share an id');
for (const i of ITEMS) {
  if (WANTS[i.colour]?.kind !== 'colour') fail(`${i.name}: colour`);
  if (WANTS[i.shape]?.kind !== 'shape') fail(`${i.name}: shape`);
  for (const e of i.extras) if (WANTS[e]?.kind !== 'extra') fail(`${i.name}: ${e}`);
  if (i.uses.length !== 2) fail(`${i.name}: needs 2 uses`);
}
console.log(`${ITEMS.length} items.`, Object.keys(WANTS).map(t => `${t} ${ITEMS.filter(i => has(i, t)).length}`).join(', '));

/* A pretend player who takes `think` seconds per sale. A careful one saves
   items other shoppers need, a hasty one grabs the first that works. */
function play(think, careful, maxSales, rows) {
  let sales = 0, strikes = 0, t = 0, busy = think, gap = 0, lastClear = 0, blocked = 0;
  let shelf = [], back = [], recent = [], crowd = [];
  const waiting = () => crowd.map(c => c.wants);
  while (strikes < STRIKES_ALLOWED && sales < maxSales && t < 3000) {
    const d = difficulty(sales), dt = .1;
    t += dt; busy -= dt; gap -= dt;
    while (shelf.length < d.shelf) { shelf.push(null); back.push(0); }
    // Same as the game: a shopper with nothing to buy stops their clock and hurries the restock.
    const suited = c => shelf.some(i => i && isWrongEnough(i, c.wants)), rush = crowd.every(suited) ? 1 : 3;
    shelf.forEach((it, i) => { if (!it && (back[i] -= dt * rush) <= 0) shelf[i] = newStock(shelf, recent, d.fancy, waiting()); });
    if (crowd.length < d.crowd && (gap <= 0 || !crowd.length)) {
      const r = makeRequest(shelf, d, { waiting: waiting() });
      if (r) { crowd.push({ wants: r.wants, left: d.secs }); gap = d.gap; blocked = 0; } else if ((blocked += dt) > 15) { fail(`nobody could come in for 15 seconds at ${sales}`); blocked = 0; }
    }
    crowd.forEach(c => { if (suited(c)) c.left -= dt; });
    const free = shelf.filter(Boolean);
    const o = rows && (rows[Math.floor(sales / 5) * 5] ??= { n: 0, crowd: 0, free: 0, stuck: 0, seen: 0 });
    if (o) { o.n++; o.crowd += crowd.length; o.free += free.length; o.seen += crowd.length; o.stuck += crowd.length - canServe(waiting(), free); }
    const gone = crowd.filter(c => c.left <= 0);
    if (gone.length) { strikes += gone.length; crowd = crowd.filter(c => c.left > 0); }
    if (busy <= 0 && crowd.length) {
      const c = [...crowd].sort((a, b) => a.left - b.left).find(c => free.some(i => isWrongEnough(i, c.wants)));
      if (!c) continue;
      const others = crowd.filter(x => x !== c).map(x => x.wants), good = free.filter(i => isWrongEnough(i, c.wants));
      const item = careful ? good.map(i => [canServe(others, free.filter(x => x !== i)), i]).sort((a, b) => b[0] - a[0])[0][1] : good[Math.floor(Math.random() * good.length)];
      const at = shelf.indexOf(item);
      shelf[at] = null; back[at] = d.restock; recent = [item.id, ...recent].slice(0, 8);
      crowd = crowd.filter(x => x !== c); sales++; busy = think;
    }
  }
  return sales;
}
const rows = {};
for (let i = 0; i < 60; i++) play(2, false, 90, rows);
console.table(Object.fromEntries(Object.entries(rows).map(([k, o]) => [k + ' sales', { shoppers: +(o.crowd / o.n).toFixed(1), itemsOnShelf: +(o.free / o.n).toFixed(1), waits: +difficulty(+k).secs.toFixed(1), 'nothing to buy yet %': +(o.stuck / o.seen * 100).toFixed(1) }])));
const mid = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const think of [4, 3.5, 3, 2.5, 2, 1.5]) console.log(`${think} seconds per sale: careful player sells ${mid(Array.from({ length: 60 }, () => play(think, true, 200)))}, hasty player ${mid(Array.from({ length: 60 }, () => play(think, false, 200)))}`);
console.log(bad ? `${bad} problems` : 'All good.');
process.exit(bad ? 1 : 0);

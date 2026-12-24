// Run with: node test/check.js   Checks the stock list and that every request can be answered.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['items.js', 'rules.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
vm.runInThisContext(src + ';globalThis.G={ITEMS,WANTS,EXTRAS_START,difficulty,newStock,makeRequest,isWrongEnough,has}');
const { ITEMS, WANTS, difficulty, newStock, makeRequest, isWrongEnough, has } = G;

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

const rows = {};
for (let run = 0; run < 400; run++) {
  let shelf = [], recent = [];
  for (let s = 0; s < 160; s++) {
    const d = difficulty(s);
    while (shelf.length < d.shelf || shelf.includes(null)) {
      const at = shelf.includes(null) ? shelf.indexOf(null) : shelf.length;
      shelf[at] = null; shelf[at] = newStock(shelf, recent, d.fancy);
    }
    if (new Set(shelf).size !== shelf.length) fail('same item twice on the shelf');
    const r = makeRequest(shelf, d);
    const right = shelf.filter(i => isWrongEnough(i, r.wants));
    if (!right.length) fail(`no right answer at ${s}`);
    const key = Math.floor(s / 10) * 10, o = rows[key] ??= { n: 0, asks: 0, right: 0, one: 0, not: 0 };
    o.n++; o.asks += r.wants.length; o.right += right.length; o.one += right.length === 1; o.not += r.wants.some(w => w.not);
    if (right.length) { const sold = right[0]; shelf[shelf.indexOf(sold)] = null; recent = [sold.id, ...recent].slice(0, 8); }
  }
}
console.table(Object.fromEntries(Object.entries(rows).map(([k, o]) => [k + ' sales', { shelf: difficulty(+k).shelf, secs: +difficulty(+k).secs.toFixed(1), asks: +(o.asks / o.n).toFixed(2), rightAnswers: +(o.right / o.n).toFixed(2), 'only one %': Math.round(o.one / o.n * 100), 'has NOT %': Math.round(o.not / o.n * 100) }])));
console.log(bad ? `${bad} problems` : 'All good: every request had a right answer.');
process.exit(bad ? 1 : 0);

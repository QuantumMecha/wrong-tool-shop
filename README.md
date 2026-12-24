# Wrong Tool Shop

A quick 2D browser game, best on a phone. Customers ask for something, and you must give them an item that matches **none** of what they asked for. Up to three shoppers wait at once, each with their own clock, and sold items take a while to come back. Drag an item to a shopper, or tap the item and then the shopper. Three mistakes and the shop shuts.

- Play: open `index.html`. No build step, no installs.
- See every item, request and the difficulty table: open `stock.html`.
- Change items, requests, quips, pay or difficulty: edit `items.js`.
- Start partway through, for testing: `index.html?sales=40`.
- Check your edits: `node test/check.js` (plays pretend games to check it stays fair).

A new item needs an entry in `ITEMS` (items.js) and a drawing with the same id in `DRAW` (art.js).
After a change to a live copy, bump the `?v=` numbers in the two HTML files.

# A.A.I. Research Intelligence

Live at https://devanaire02.github.io/aai-research-intelligence/. The "All tools" button in every tool opens this page.

One page that opens every A.A.I. Research Intelligence tool, with two views:

- **How they connect** (the seal, opens first): one petal for each tool; gold lines run to the tools it works with.
- **When each one matters** (the landscape, `#life`): the stages of a money life; the land rises under the tools that matter then.

No build step. Open `index.html`, or publish the folder.

- **Add a tool:** add it to the list in `js/tools.js` (name, address, question, description, stages) and, if it works with another tool, a line in `LINKS`. Both views make room.
- `js/seal.js`, `js/landscape.js`: the two views. `js/app.js`: header, switching, keys (1 and 2 switch views).
- **Check:** run `node tests/check.mjs 1/3`, `2/3` and `3/3` side by side, then `node tests/check.mjs speed`.

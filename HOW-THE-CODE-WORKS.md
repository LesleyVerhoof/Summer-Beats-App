# How the code works – a beginner's guide

This is the Summer Beats app (version 4). It works the same as v3; the only difference is
that every file now has notes in it that explain what the code does. Notes in code are
called **comments**. The browser ignores them; they are only there for people.

- In HTML a comment looks like `<!-- note -->`
- In CSS and JavaScript a comment looks like `/* note */` or `// note`

---

## 1. The three languages

A website is made from three languages that each have their own job:

| Language | Job | Compare it to… | File |
|---|---|---|---|
| **HTML** | *What* is on the page (text, buttons, images) | the walls and furniture of a house | `index.html` |
| **CSS** | *How* it looks (colours, sizes, spacing) | the paint and decoration | `css/styles.css` |
| **JavaScript** | *What happens* when you click or type | the electricity: lights and switches | `js/*.js` |

---

## 2. The files in this folder

```
Summer Beats App v4/
├── index.html              ← the browser opens this first
├── manifest.webmanifest    ← name + icon for "Add to Home Screen" on a phone
├── css/styles.css          ← all the styling
├── js/data.js              ← ALL content: texts, prices, line-up, photo names
├── js/icons.js             ← the little icons (as SVG code)
├── js/app.js               ← the logic: screens, clicks, basket, map, chatbot
├── images/                 ← photos, the map, the QR code
├── README.md               ← how to open and edit the app
└── HOW-THE-CODE-WORKS.md   ← this guide
```

**Tip:** start reading in this order: `index.html` → `js/data.js` → `css/styles.css` →
`js/app.js`. The last one is the biggest; read the long comment at the top first.

---

## 3. What happens when you open the app

1. The browser opens `index.html`. That page is almost empty: it only has a phone frame
   (`<main id="device">`) and loads the CSS and the three JavaScript files.
2. `data.js` runs and puts all festival content in one big object: `window.FESTIVAL`.
3. `icons.js` runs and makes `window.ICONS`.
4. `app.js` runs. At the very bottom, `start()` checks the address bar (for example
   `#/explore`) and draws the first screen.

---

## 4. The big idea: state → screen → click → state

The app keeps everything the user did in one object called **`S`** (short for *state*):
favourites, the basket, orders, which tab is open, the map position, …

Every screen is a function that turns that state into HTML text:

```js
SCREENS.home = () => {
  return { html: `<h1>Hi ${S.userName}!</h1> …` };
};
```

The function `render()` puts that HTML inside the phone. When you click something:

1. the click listener finds out *what* you clicked,
2. an action changes the state (for example: add Dua Lipa to `S.favs`),
3. `save()` stores it in the browser,
4. `rerender()` draws the screen again with the new state.

That's the whole app, over and over again.

---

## 5. How clicks work: `data-go` and `data-act`

Buttons in the HTML get a small label that tells the app what to do:

```html
<button data-go="explore">Explore</button>              <!-- open a screen -->
<button data-act="fav" data-id="zhu">♥</button>        <!-- do an action -->
```

- `data-go="explore"` → the app calls `go("explore")` and shows `SCREENS.explore`.
- `data-act="fav"` → the app runs `ACT.fav("zhu")` from the list `ACT` in `app.js`.
- `data-id` / `data-p` / `data-v` give extra information (which artist, which truck…).

There is only **one** click listener for the whole app (search for
`device.addEventListener("click"` in `app.js`). This trick is called *event delegation*.

---

## 6. Saving things: localStorage

Your favourites, basket and orders stay after a refresh because they are saved in the
browser with `localStorage` (see `store` at the top of `app.js`). Every key starts with
`sb_`, like `sb_favs`.

To start fresh: press **F12** in the browser → **Console** → type `localStorage.clear()`
→ Enter → refresh.

---

## 7. Where to find what in `app.js`

Search with **Ctrl + F** in VS Code:

| Search for | What it is |
|---|---|
| `const S = {` | the state (everything the user can change) |
| `function render(` | draws a screen inside the phone |
| `SCREENS.home` | the homepage (also `.lineup`, `.map`, `.explore`, `.agenda`, `.stand`, `.order`, `.status`, `.ticket`, `.buy`, `.account`, `.jules`) |
| `function mapApply(` | moves the map and draws the route line |
| `function agendaItems(` | builds the agenda and walking times |
| `function julesAnswer(` | the chatbot's rules |
| `JULES POP-UP` | the round Jules button + chat pop-up on every page |
| `function sheetDrag(` | dragging the list on the map up and down |
| `const ACT = {` | every click action |
| `setInterval(` | the fake live wait times (every 25 s) |

---

## 8. Try it yourself (small exercises)

1. **Change a text** – in `js/data.js`, change `upNext: "Up next: Pick Your Vibe"` and
   refresh.
2. **Change a colour** – in `css/styles.css`, at the top in `:root`, change
   `--pink:#F9A8C9` to another colour. Everything pink changes at once.
3. **Change the clock** – in `js/data.js`, set `demoNow: { day: "sat", time: "22:00" }`.
   The red time line and "Up next" move with it.
4. **Change a wait time** – change `wait: 14` of Taco Loco to `wait: 1` and see it jump to
   the top of Explore.
5. **Look inside** – press **F12** in the browser, click the arrow icon (top left of the
   panel) and click anything in the app. You'll see its HTML and CSS.

If the app suddenly shows nothing after an edit: press **F12** → **Console**. The red
message tells you the file and line number. Usually a comma or a quote is missing.

---

## 9. Words you'll meet

| Word | Meaning |
|---|---|
| **variable** | a name for a value (`const`, `let`) |
| **function** | a reusable block of code that does one job |
| **object** `{ }` | a group of named values: `{ name: "ZHU", genre: "House" }` |
| **array** `[ ]` | a list: `["House", "Pop", "R&B"]` |
| **template literal** | text in backticks with `${…}` for values |
| **event** | something that happens: a click, typing, scrolling |
| **render** | drawing the screen |
| **state** | everything the app remembers right now |
| **class** (HTML/CSS) | a label on an element that CSS uses to style it |
| **SVG** | an image made of code (used for the icons and the route line) |

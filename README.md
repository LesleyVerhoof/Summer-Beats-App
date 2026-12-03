# Summer Beats · Festival Buddy app (v4 – with explanations)

New to code? Read **HOW-THE-CODE-WORKS.md** first.

A clickable, scrollable festival app made with plain **HTML, CSS and JavaScript**.
It copies the design from the Figma page **"Prototype – clickable v3"** and uses the Summer Beats festival data.

## Open the app
1. Open this folder in **Visual Studio Code** (File → Open Folder…).
2. Easiest: install the extension **Live Server**, right-click `index.html` → **Open with Live Server**.
   Or just double-click `index.html` to open it in your browser.
3. On a computer the app shows inside a phone frame. On a phone it fills the screen.
   Tip: in Chrome press F12 → the phone icon (device toolbar) to test it at phone size.

> The fonts (Gajraj One and Inter) load from Google Fonts, so you need internet for the right fonts.

## Change texts, prices, line-up or photos
Everything you see is in **`js/data.js`**. Change it, save, refresh the browser.

| What | Where in `js/data.js` |
|---|---|
| App name, dates, doors, location | `app` |
| Greeting (`{name}` = the name from Edit profile), ticket, profile photo | `user` |
| Artists & DJs (day, stage, time, genre, photo) | `lineup` |
| Activities (order = order in the app, photo) | `activities` |
| Spots on the map for the route line | `mapSpots` (pixels on `festival-map.png`) |
| Food trucks, menus, prices, veg/halal, allergens, photos | `stands` |
| Drinks | `bar` |
| Tickets | `tickets` |
| Rules, emergency, accessibility, transport | `info` |
| Jules (chatbot) name, photo, welcome text, quick questions | `jules` |
| Screen titles and small texts | `texts` |

**Change a photo:** put the new picture in the `images` folder, then change the file name in `data.js`,
for example `photo: "images/artist-dua-lipa.jpg"` → `photo: "images/my-new-photo.jpg"`.
Square-ish photos work best for food and artists. Keep the quotes and commas!

**Demo clock:** the app pretends it is Friday 21:12 (`app.demoNow`) so "Up next", the red time line
and the wait times make sense. Change it to e.g. `{ day: "sat", time: "22:00" }`.

## Files
```
index.html        the page (phone frame)
css/styles.css    all colours, fonts and layout (colours at the top in :root)
js/data.js        ALL content – edit this one
js/icons.js       the line icons
js/app.js         the screens, navigation, basket, agenda and Jules chatbot
images/           photos, map, QR code
```

## What works
- Bottom tab bar: Home, Line-up, Map, Explore, Agenda (+ My ticket, Account via the header)
- Line-up for all 3 days, genre filter, ♥ favourites (saved in the browser), tap an artist for details
- Live wait times (they change a little every 25 seconds, like crew updates)
- Skip the line: order ahead → choose a pickup slot → payment → order status with QR
- My agenda: favourite artists, planned activities and food pickups, with walking time and free time in between (and a warning when things overlap)
- Map you can drag and zoom (mouse wheel, pinch, double-click or the +/− buttons) with search and a list of food, artists, activities and facilities
- "Show on map" buttons (Explore, food trucks, activities, artists, facilities, Route to pickup): the map highlights the place and draws the route from "You are here" with the walking time
- Swipe the rows on Home left and right (drag with the mouse on a computer)
- Cancel a food order (until 25 min before pickup) – it also disappears from My agenda
- Explore with search, Vegetarian/Halal filters and a "smart pick" for the shortest queue
- Jules chatbot that answers from the festival data (line-up, clashes, food, prices, allergies, 18+, facilities, emergencies)
- Tickets, account, festival info, notifications toggle, edit your name

Favourites, basket and orders are saved in the browser (localStorage). To reset: open the browser console and run `localStorage.clear()`.


Live server quick access links:

http://127.0.0.1:5500/login.html
http://127.0.0.1:5500/signup.html
http://127.0.0.1:5500/index.html (the app)

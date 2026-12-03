/* =====================================================================
   SUMMER BEATS – FESTIVAL BUDDY · CONTENT FILE
   ---------------------------------------------------------------------
   Everything you see in the app (texts, prices, line-up, photos) lives
   in this file. Change a value, save, and refresh the browser.

   • Photos: put a new photo in the /images folder and change the file
     name here, e.g.  photo: "images/artist-dua-lipa.jpg"
   • Texts: change the text between the quotes "…".
   • Keep the commas and quotes in place, otherwise the app won't load.

   For beginners – the building blocks of this file:
   • { name: "Pizza", price: 9 }   an OBJECT: a group of named values
                                   (name is the "key", "Pizza" the value)
   • [ "House", "Pop" ]            an ARRAY: a list, in order
   • "text"  9.50  true/false      text (in quotes), numbers (with a dot,
                                   not a comma!) and yes/no values
   • // …  and  slash-star … star-slash   comments: notes for people, the
                                   browser skips them
   window.FESTIVAL = { … } puts all this data in one big object, so
   app.js can read it, e.g. FESTIVAL.app.name → "SUMMER BEATS".
   ===================================================================== */

window.FESTIVAL = {

  /* ---------- App & user ---------- */
  app: {
    name: "SUMMER BEATS",              // name in the top header
    logo: "images/logo.png",          // logo top-left on the homepage (from Figma page "Logo")
    festival: "SUMMER BEATS",
    festivalYear: "FESTIVAL 2027",
    dates: "30 Jul – 1 Aug 2027",
    location: "IJzeren Man, Eindhoven",
    address: "Recreatieplas De IJzeren Man, Javalaan 149, 5631 DB Eindhoven",
    doors: "15:30",
    end: "02:00",
    // Demo clock: the app pretends it is this moment, so "Up next",
    // "live now" and the red time line in the line-up make sense.
    demoNow: { day: "fri", time: "21:12" }
  },

  user: {
    greeting: "Hi {name}!",            // {name} = the name from Account → Edit profile
    name: "Lesley Verhoof",
    initial: "L",
    email: "lesley@mail.com",
    photo: "images/avatar-user.jpg",
    ticket: "Weekend Madness",
    ticketSub: "3-day ticket · Fri 30 Jul – Sun 1 Aug",
    ticketIncl: "Both stages + all activities",
    orderNumber: "SB-27-48213",
    qr: "images/ticket-qr.png",
    vinyl: ""
  },

  /* ---------- Days ---------- */
  days: [
    { id: "fri", short: "Fri 30", label: "Fri 30 Jul", title: "DAY 1 · FRIDAY 30 JULY" },
    { id: "sat", short: "Sat 31", label: "Sat 31 Jul", title: "DAY 2 · SATURDAY 31 JULY" },
    { id: "sun", short: "Sun 1",  label: "Sun 1 Aug",  title: "DAY 3 · SUNDAY 1 AUGUST" }
  ],

  schedule: [
    ["15:30 – 19:30", "Doors open · warm-up DJs and activities"],
    ["19:30 – 20:00", "Stage change"],
    ["20:00 – 21:00", "Slot 1 (one artist per stage)"],
    ["21:00 – 21:30", "Break"],
    ["21:30 – 22:30", "Slot 2"],
    ["22:30 – 23:00", "Break"],
    ["23:00 – 00:00", "Slot 3"],
    ["00:00 – 00:30", "Break and end of live shows"],
    ["00:30 – 02:00", "Outro DJ"]
  ],

  stages: {
    p1: { name: "Podium 1", long: "Podium 1 · Main", place: "p1" },
    p2: { name: "Podium 2", long: "Podium 2", place: "p2" }
  },

  /* ---------- Line-up ----------
     type: "artist" or "dj". photo = the picture in /images. */
  lineup: [
    // FRIDAY
    { id: "joep",     day: "fri", stage: "p1", start: "15:30", end: "17:30", name: "DJ Joep",       genre: "Warm-up", type: "dj", photo: "images/artist-joep.jpg" },
    { id: "michael",  day: "fri", stage: "p1", start: "17:30", end: "19:30", name: "DJ Michael",    genre: "Warm-up", type: "dj", photo: "images/artist-michael.jpg" },
    { id: "malak",    day: "fri", stage: "p2", start: "15:30", end: "17:30", name: "DJ Malak",      genre: "Warm-up", type: "dj", photo: "images/artist-malak.jpg" },
    { id: "pieter",   day: "fri", stage: "p2", start: "17:30", end: "19:30", name: "DJ Pieter",     genre: "Warm-up", type: "dj", photo: "images/artist-pieter.jpg" },
    { id: "bryson",   day: "fri", stage: "p1", start: "20:00", end: "21:00", name: "Bryson Tiller", genre: "R&B",    type: "artist", photo: "images/artist-bryson-tiller.jpg" },
    { id: "kaskade",  day: "fri", stage: "p2", start: "20:00", end: "21:00", name: "Kaskade",       genre: "House",  type: "artist", photo: "images/artist-kaskade.jpg" },
    { id: "dualipa1", day: "fri", stage: "p1", start: "21:30", end: "22:30", name: "Dua Lipa",      genre: "Pop",    type: "artist", photo: "images/artist-dua-lipa.jpg" },
    { id: "zhu",      day: "fri", stage: "p2", start: "21:30", end: "22:30", name: "ZHU",           genre: "House",  type: "artist", photo: "images/artist-zhu.jpg" },
    { id: "drake",    day: "fri", stage: "p1", start: "23:00", end: "00:00", name: "Drake",         genre: "HipHop", type: "artist", photo: "images/artist-drake.jpg" },
    { id: "deadmau5", day: "fri", stage: "p2", start: "23:00", end: "00:00", name: "Deadmau5",      genre: "House",  type: "artist", photo: "images/artist-deadmau5.jpg" },
    { id: "sunset",   day: "fri", stage: "p1", start: "00:30", end: "02:00", name: "DJ Sunset",     genre: "Outro",  type: "dj", photo: "images/artist-sunset.jpg" },
    // SATURDAY
    { id: "julia",    day: "sat", stage: "p1", start: "15:30", end: "17:30", name: "DJ Julia",      genre: "Warm-up", type: "dj", photo: "images/artist-julia.jpg" },
    { id: "paul",     day: "sat", stage: "p1", start: "17:30", end: "19:30", name: "DJ Paul",       genre: "Warm-up", type: "dj", photo: "images/artist-paul.jpg" },
    { id: "kreatim",  day: "sat", stage: "p2", start: "15:30", end: "17:30", name: "DJ Kreatim",    genre: "Warm-up", type: "dj", photo: "images/artist-kreatim.jpg" },
    { id: "issraa",   day: "sat", stage: "p2", start: "17:30", end: "19:30", name: "DJ Issraa",     genre: "Warm-up", type: "dj", photo: "images/artist-issraa.jpg" },
    { id: "puth",     day: "sat", stage: "p1", start: "20:00", end: "21:00", name: "Charlie Puth",  genre: "Pop",    type: "artist", photo: "images/artist-charlie-puth.jpg" },
    { id: "sglewis",  day: "sat", stage: "p2", start: "20:00", end: "21:00", name: "SG Lewis",      genre: "House",  type: "artist", photo: "images/artist-sg-lewis.jpg" },
    { id: "jt",       day: "sat", stage: "p1", start: "21:30", end: "22:30", name: "Justin Timberlake", genre: "Pop", type: "artist", photo: "images/artist-justin-timberlake.jpg" },
    { id: "toliver",  day: "sat", stage: "p2", start: "21:30", end: "22:30", name: "Don Toliver",   genre: "HipHop", type: "artist", photo: "images/artist-don-toliver.jpg" },
    { id: "eminem",   day: "sat", stage: "p1", start: "23:00", end: "00:00", name: "Eminem",        genre: "HipHop", type: "artist", photo: "images/artist-eminem.jpg" },
    { id: "weeknd",   day: "sat", stage: "p2", start: "23:00", end: "00:00", name: "The Weeknd",    genre: "R&B",    type: "artist", photo: "images/artist-the-weeknd.jpg" },
    { id: "nova",     day: "sat", stage: "p1", start: "00:30", end: "02:00", name: "DJ Nova",       genre: "Outro",  type: "dj", photo: "images/artist-nova.jpg" },
    // SUNDAY
    { id: "lesley",   day: "sun", stage: "p1", start: "15:30", end: "17:30", name: "DJ Lesley",     genre: "Warm-up", type: "dj", photo: "images/artist-lesley.jpg" },
    { id: "evi",      day: "sun", stage: "p1", start: "17:30", end: "19:30", name: "DJ Evi",        genre: "Warm-up", type: "dj", photo: "images/artist-evi.jpg" },
    { id: "abignail", day: "sun", stage: "p2", start: "15:30", end: "17:30", name: "DJ Abignail",   genre: "Warm-up", type: "dj", photo: "images/artist-abignail.jpg" },
    { id: "lieke",    day: "sun", stage: "p2", start: "17:30", end: "19:30", name: "DJ Lieke",      genre: "Warm-up", type: "dj", photo: "images/artist-lieke.jpg" },
    { id: "pnd",      day: "sun", stage: "p1", start: "20:00", end: "21:00", name: "PartyNextDoor", genre: "R&B",    type: "artist", photo: "images/artist-pnd.jpg" },
    { id: "ware",     day: "sun", stage: "p2", start: "20:00", end: "21:00", name: "Jessie Ware",   genre: "Pop",    type: "artist", photo: "images/artist-jessie-ware.jpg" },
    { id: "top",      day: "sun", stage: "p1", start: "21:30", end: "22:30", name: "Twenty One Pilots", genre: "Pop", type: "artist", photo: "images/artist-twenty-one-pilots.jpg" },
    { id: "calvin",   day: "sun", stage: "p2", start: "21:30", end: "22:30", name: "Calvin Harris", genre: "House",  type: "artist", photo: "images/artist-calvin-harris.jpg" },
    { id: "mj",       day: "sun", stage: "p1", start: "23:00", end: "00:00", name: "Michael Jackson", genre: "Pop",  type: "artist", photo: "images/artist-michael-jackson.jpg" },
    { id: "dualipa2", day: "sun", stage: "p2", start: "23:00", end: "00:00", name: "Dua Lipa",      genre: "Pop",    type: "artist", photo: "images/artist-dua-lipa.jpg" },
    { id: "aurora",   day: "sun", stage: "p1", start: "00:30", end: "02:00", name: "DJ Aurora",     genre: "Outro",  type: "dj", photo: "images/artist-aurora.jpg" }
  ],
  genres: ["House", "Pop", "R&B", "HipHop"],
  defaultFavorites: ["dualipa1", "deadmau5"],

  /* ---------- Activities (open 15:30 – 00:00) ---------- */
  activities: [   // shown in this order in the app
    { id: "dance",    nr: 3, name: "Dance workshops",  where: "Left", place: "activities", photo: "images/activity-dance-workshops.jpg",
      text: "Short workshops where you learn HipHop or TikTok dances." },
    { id: "face",     nr: 4, name: "Facepainting & glitter", where: "Left, middle", place: "activities", photo: "images/activity-facepainting.jpg",
      text: "Professional face painters and glitter artists. Pick a design that matches your outfit." },
    { id: "photo",    nr: 2, name: "Photobooth",       where: "Left, middle", place: "activities", photo: "images/activity-photobooth.jpg",
      text: "Summer backdrops, sunglasses and funny props. Share your photos straight to Instagram or TikTok." },
    { id: "karaoke",  nr: 5, name: "Karaoke room",     where: "Left, bottom", place: "activities", photo: "images/activity-karaoke.jpg",
      text: "Sing along in the karaoke room." },
    { id: "silent",   nr: 1, name: "Silent disco",     where: "Left, below Podium 1", place: "activities", photo: "images/activity-silent-disco.jpg",
      text: "Grab a headphone and pick your own channel: House, Pop, R&B or HipHop." },
    { id: "chill",    nr: null, name: "Chill & food zone", where: "Right", place: "food", photo: "images/activity-chill-food-zone.jpg",
      text: "Food trucks, picnic tables, bean bags and parasols to eat, drink and relax." }
  ],
  activityHours: "15:30 – 00:00",
  defaultActivityPlans: [{ id: "face", day: "fri", time: "19:30" }],

  /* ---------- Food trucks ----------
     wait = live wait time in minutes (the app changes it a little now
     and then to simulate live updates from the crew).
     veg / halal: "yes", "no" or "option" (vegetarian/halal version possible) */
  stands: [
    { id: "wok", letter: "C", name: "Wok This Way", cuisine: "Asian", short: "Bao, noodles, gyoza", wait: 2, walk: 10,
      photo: "images/food-wok-this-way.jpg", hero: "images/food-wok-this-way.jpg",
      menu: [
        { name: "Bao buns",     portion: "2 pcs",  price: 8.00,  veg: "no",  halal: "yes", allergens: "gluten, soy, sesame" },
        { name: "Wok noodles",  portion: "400 g",  price: 10.00, veg: "yes", halal: "yes", allergens: "gluten, soy, egg, sesame" },
        { name: "Spring rolls", portion: "3 pcs",  price: 5.00,  veg: "yes", halal: "yes", allergens: "gluten, soy" },
        { name: "Gyoza",        portion: "5 pcs",  price: 6.50,  veg: "no",  halal: "yes", allergens: "gluten, soy, sesame" }
      ] },
    { id: "pizza", letter: "E", name: "Pizza Party", cuisine: "Italian", short: "Pizza & slices", wait: 4, walk: 5,
      photo: "images/food-pizza-party.jpg", hero: "images/food-pizza-party-home.jpg",
      menu: [
        { name: "Pizza margherita",       portion: "30 cm",         price: 9.00,  veg: "yes",    halal: "yes",    allergens: "gluten, milk" },
        { name: "Pizza salami",           portion: "30 cm",         price: 10.00, veg: "no",     halal: "option", allergens: "gluten, milk" },
        { name: "Pizza quattro formaggi", portion: "30 cm",         price: 11.00, veg: "yes",    halal: "yes",    allergens: "gluten, milk" },
        { name: "Pizza slice",            portion: "1 large slice", price: 4.00,  veg: "option", halal: "yes",    allergens: "gluten, milk" }
      ] },
    { id: "friet", letter: "D", name: "Friet Fiesta", cuisine: "Dutch snacks", short: "Fries & Dutch snacks", wait: 5, walk: 3,
      photo: "images/food-friet-fiesta.jpg", hero: "images/food-friet-fiesta.jpg",
      menu: [
        { name: "Fries with sauce", portion: "250 g", price: 4.00, veg: "yes", halal: "yes",    allergens: "egg, mustard" },
        { name: "Loaded fries",     portion: "350 g", price: 7.50, veg: "no",  halal: "yes",    allergens: "milk, egg, mustard" },
        { name: "Bitterballen",     portion: "6 pcs", price: 6.00, veg: "no",  halal: "option", allergens: "gluten, milk, egg, celery" },
        { name: "Frikandel",        portion: "1 pc",  price: 3.50, veg: "no",  halal: "option", allergens: "gluten, soy, celery, mustard" }
      ] },
    { id: "sweet", letter: "F", name: "Sweet Sensation", cuisine: "Desserts", short: "Waffles, churros, donuts", wait: 7, walk: 12,
      photo: "images/food-sweet-sensation.jpg", hero: "images/food-sweet-sensation.jpg",
      menu: [
        { name: "Fresh waffle",  portion: "1 large waffle", price: 5.00, veg: "yes",    halal: "yes", allergens: "gluten, milk, egg" },
        { name: "Churros",       portion: "200 g",          price: 6.00, veg: "yes",    halal: "yes", allergens: "gluten, egg", photo: "images/food-churros.jpg" },
        { name: "Mini pancakes", portion: "12 pcs",         price: 5.50, veg: "yes",    halal: "yes", allergens: "gluten, milk, egg" },
        { name: "Donut",         portion: "1 large donut",  price: 3.50, veg: "option", halal: "yes", allergens: "gluten, milk, egg, soy" }
      ] },
    { id: "burger", letter: "A", name: "Burger Bash", cuisine: "Burgers", short: "Burgers & loaded fries", wait: 9, walk: 3,
      photo: "images/food-burger-bash.jpg", hero: "images/food-burger-bash.jpg",
      menu: [
        { name: "Classic burger",    portion: "180 g", price: 8.50, veg: "no",  halal: "option", allergens: "gluten, egg, sesame, mustard" },
        { name: "Cheeseburger",      portion: "200 g", price: 9.50, veg: "no",  halal: "option", allergens: "gluten, milk, egg, sesame, mustard" },
        { name: "Vegetarian burger", portion: "180 g", price: 9.00, veg: "yes", halal: "option", allergens: "gluten, soy, egg, sesame, mustard" },
        { name: "Loaded fries",      portion: "350 g", price: 6.50, veg: "no",  halal: "yes",    allergens: "milk, egg, mustard" }
      ] },
    { id: "taco", letter: "B", name: "Taco Loco", cuisine: "Mexican", short: "Tacos, nachos, burrito", wait: 14, walk: 3,
      photo: "images/food-taco-loco.jpg", hero: "images/hero-taco-loco.jpg",
      menu: [
        { name: "Chicken tacos",      portion: "2 pcs", price: 8.00, veg: "no",  halal: "yes", allergens: "milk" },
        { name: "Beef tacos",         portion: "2 pcs", price: 9.00, veg: "no",  halal: "yes", allergens: "milk" },
        { name: "Nachos with cheese", portion: "250 g", price: 6.00, veg: "yes", halal: "yes", allergens: "milk" },
        { name: "Vegetarian burrito", portion: "350 g", price: 8.50, veg: "yes", halal: "yes", allergens: "gluten, milk" }
      ] }
  ],
  allergyNote: "All trucks work in the same area, so traces of nuts and peanuts are possible. Always ask at the truck if you have an allergy.",
  defaultFavoriteFood: [ { stand: "taco", item: "Vegetarian burrito" }, { stand: "sweet", item: "Churros" } ],

  /* ---------- Drink bar (one long bar between the stages) ---------- */
  bar: {
    name: "Drink bar", where: "Between Podium 1 and Podium 2", wait: 6, photo: "images/drink-bar.jpg",
    note: "Alcohol only from 18 years, with ID. Cups have a €1,00 deposit.",
    drinks: [
      { name: "Pilsner (small)", size: "20 cl", price: 4.00, alcohol: true },
      { name: "Pilsner (large)", size: "30 cl", price: 6.00, alcohol: true },
      { name: "Special beer (wheat or IPA)", size: "25 cl", price: 5.50, alcohol: true },
      { name: "Alcohol-free beer", size: "25 cl", price: 4.00, alcohol: false },
      { name: "Cider", size: "25 cl", price: 5.00, alcohol: true },
      { name: "White, rosé or red wine", size: "15 cl", price: 5.50, alcohol: true },
      { name: "Aperol spritz", size: "25 cl", price: 8.50, alcohol: true },
      { name: "Gin-tonic", size: "25 cl", price: 9.00, alcohol: true },
      { name: "Cocktail (mojito)", size: "30 cl", price: 9.50, alcohol: true },
      { name: "Long drink (e.g. vodka-cola)", size: "30 cl", price: 8.00, alcohol: true },
      { name: "Soft drink (cola, orange, lemon-lime)", size: "30 cl", price: 4.00, alcohol: false },
      { name: "Ice tea", size: "30 cl", price: 4.00, alcohol: false },
      { name: "Energy drink", size: "25 cl", price: 4.50, alcohol: false },
      { name: "Water (bottle)", size: "50 cl", price: 3.00, alcohol: false },
      { name: "Water at the water point", size: "refill", price: 0, alcohol: false },
      { name: "Coffee", size: "1 cup", price: 3.00, alcohol: false },
      { name: "Tea", size: "1 cup", price: 2.50, alcohol: false }
    ]
  },
  cupDeposit: 1.00,

  /* ---------- Facilities & map ---------- */
  map: { image: "images/festival-map.png", pin: "images/map-pin.png" },
  facilities: [
    { id: "toilets", name: "Toilets", where: "Bottom left", info: "About 150 toilets, 8 accessible", place: "toilets", wait: 3 },
    { id: "firstaid", name: "First aid (EHBO)", where: "Bottom left, next to the toilets", info: "1 large post + 2 mobile teams", place: "firstaid" },
    { id: "water", name: "Free water point", where: "Bottom right, at the info desk", info: "12 taps, refill your bottle for free", place: "water" },
    { id: "charging", name: "Charging", where: "Middle, below the drink bar", info: "About 100 charging spots", place: "charging" },
    { id: "info", name: "Info desk", where: "Bottom right", info: "Lost & found, free earplugs, ponchos € 3,00", place: "info" },
    { id: "lockers", name: "Lockers", where: "Bottom right, at the entrance", info: "About 750 lockers · € 8,00 per day", place: "entrance" },
    { id: "bikes", name: "Bike parking", where: "Bottom left, at the entrance", info: "About 2.500 spots", place: "entrance" },
    { id: "parking", name: "Car parking", where: "Outside, right of the grounds", info: "About 5 min walk from the entrance", place: "parking" },
    { id: "exits", name: "Emergency exits", where: "Two on the left edge, two on the right edge", info: "Follow the signs and the staff", place: "entrance" }
  ],

  /* Walking times in minutes (no crowds). The app finds the shortest
     route through these, e.g. Activities → Food = via Podium 1. */
  places: { p1: "Podium 1", p2: "Podium 2", bar: "Drink bar", activities: "Activities", food: "Chill & food zone",
            charging: "Charging", toilets: "Toilets", firstaid: "First aid", info: "Info desk", water: "Water point",
            entrance: "Entrance", parking: "Parking" },
  walking: [
    ["p1","p2",5], ["p1","bar",2], ["p2","bar",2], ["p1","activities",3], ["p2","activities",6],
    ["p1","food",6], ["p2","food",3], ["p1","charging",2], ["p2","charging",2], ["p1","toilets",5],
    ["p2","toilets",8], ["p1","firstaid",6], ["p2","firstaid",9], ["p1","info",8], ["p2","info",4],
    ["p1","water",8], ["p2","water",4], ["entrance","p1",7], ["entrance","p2",8], ["entrance","bar",7],
    ["entrance","food",4], ["entrance","toilets",3], ["entrance","firstaid",3], ["entrance","info",3], ["entrance","parking",5]
  ],
  youAreHere: "p2",

  /* Spots on the map image (pixels on festival-map.png, 1600 × 987).
     Used for the route line and the highlight. Change these if you
     swap the map image. */
  mapSpots: {
    you: [1075, 432],
    p1: [945, 225], p2: [1210, 480], bar: [1148, 318], food: [845, 610], activities: [600, 300],
    act1: [716, 240], act2: [812, 336], act3: [620, 264], act4: [680, 354], act5: [494, 285],
    standA: [973, 500], standB: [842, 494], standC: [710, 488], standD: [980, 580], standE: [848, 576], standF: [710, 572],
    toilets: [332, 330], firstaid: [377, 370], water: [380, 540], charging: [956, 345], info: [470, 530],
    lockers: [557, 560], entrance: [258, 640], bikes: [218, 500], parking: [884, 890], exits: [152, 395]
  },

  /* ---------- Tickets ---------- */
  tickets: [
    { id: "vibe",    name: "VIBE SEEKER",     sub: "1 day of your choice",  price: 79.50,  style: "sun",  feats: ["Fri, Sat or Sun", "Both stages", "All activities"] },
    { id: "rhythm",  name: "RHYTHM ROYALTY",  sub: "2 days of your choice", price: 145.00, style: "mint", feats: ["Any 2 days", "Both stages", "All activities"] },
    { id: "weekend", name: "WEEKEND MADNESS", sub: "All 3 days",            price: 199.00, style: "lav",  feats: ["Fri + Sat + Sun", "Both stages", "All activities"], best: true }
  ],
  ticketNote: ["Food, drinks, lockers (€ 8/day) and parking", "Ticket appears as a QR code in the app"],

  /* ---------- Info pages (Account) ---------- */
  info: {
    rules: [
      ["Age", "16+. Under 16 only with a companion of 18 or older."],
      ["Alcohol", "Only from 18, with ID."],
      ["Allowed", "Small bag (max A4), empty bottle or plastic bottle, power bank, sunscreen in plastic, earplugs, poncho, personal medication (with prescription), phone or small camera."],
      ["Not allowed", "Glass, cans, own food and drinks, alcohol and drugs, weapons and sharp objects, fireworks and torches, drones, umbrellas, professional cameras and tripods, pets (assistance dogs are welcome)."],
      ["Bag check", "Security checks bags at the entrance."],
      ["Leaving the grounds", "No re-entry once you leave."],
      ["Swimming", "Swimming in the lake is not allowed during the festival."],
      ["Lost ticket", "Your ticket is in the app. Otherwise go to the info desk with your ID and e-mail or order number."],
      ["Lost & found", "Found items are kept at the info desk."],
      ["Photo & video", "Fine for personal use. Professional recordings are not allowed."]
    ],
    emergency: [
      ["Emergency", "Call 112. Also go to the first aid post or tell security."],
      ["Feeling unwell (heat, dizzy)", "Go to the first aid post, bottom left next to the toilets. Serious symptoms: call 112."],
      ["Lost your friend", "Go to the info desk. Tip: agree on a meeting point beforehand."],
      ["Unwanted behaviour or feeling unsafe", "Tell security or the info desk."],
      ["Emergency exits", "Four exits: two on the left edge, two on the right edge. Follow the signs and the staff."],
      ["Thunderstorm or bad weather", "The programme can be paused. You'll get a message in the app."]
    ],
    accessibility: [
      ["Wheelchair platform", "Raised platform at both stages."],
      ["Accessible toilets", "8 of the ~150 toilets, at the toilet block bottom left."],
      ["Companions", "Companions of visitors who need help get in for free."],
      ["Quiet zone", "The quieter part of the chill & food zone, with bean bags and parasols."],
      ["Earplugs", "Free at the info desk."],
      ["Heat", "Free water at the water point, shade under the parasols, bring sunscreen."],
      ["Rain", "Ponchos for € 3,00 at the info desk. Umbrellas are not allowed."]
    ],
    transport: [
      ["Location", "De IJzeren Man in Tongelre, Eindhoven, south of the Karpendonkse Plas."],
      ["Advice", "Come by bike or public transport. Bike parking is at the entrance."],
      ["Parking", "Outside the grounds, to the right, about 5 min walk from the entrance."],
      ["Bus", "Stop Hermes Remise in Eindhoven, then a 13 min walk."],
      ["After 02:00", "Taxis wait at the entrance."]
    ],
    payment: "Pay by card or in the app (QR code). Cups have a € 1,00 deposit."
  },

  /* ---------- Jules, the festival buddy ---------- */
  jules: {
    name: "Jules",
    status: "Festival buddy · online",
    photo: "images/avatar-jules.jpg",
    disclaimer: "Answers from festival info · Emergency? Call 112",
    welcome: "Hey Lesley! I'm Jules, your festival buddy. Ask me about the line-up, food, queues or where to find things.",
    chips: ["Who's playing now?", "Shortest food queue", "Can I see Deadmau5 after Dua Lipa?", "Free water", "Charge my phone"]
  },

  /* ---------- Texts on the screens ---------- */
  texts: {
    upNext: "Up next: Pick Your Vibe",
    shortestQueues: "Shortest food queues",
    talkToJules: "Talk to Jules",
    julesTeaser: "Hi, I'm Jules! Ask me anything about the festival.",
    lineupTitle: "LINE-UP",
    lineupSub: "Two stages, one time slot — pick your vibe",
    breakNote: "30 min break · 5 min walk between stages",
    exploreTitle: "EXPLORE",
    exploreSub: "6 food trucks · 1 bar · live wait times",
    search: "Search stage, food, toilets…",
    agendaTitle: "MY AGENDA",
    agendaSub: "Favorites, food and walking time in one plan",
    ticketTitle: "MY TICKET",
    buyTitle: "GET YOUR TICKETS",
    buySub: "Summer Beats · 30 Jul – 1 Aug 2027 · Eindhoven",
    accountTitle: "ACCOUNT",
    lostPhone: "Lost your phone?",
    lostPhoneSub: "Go to the info desk with ID + order number",
    expressWindow: "Pick up at the express window — no queue",
    cancelNote: "Orders can only be canceled up to 25 min before the chosen pickup time.",
    showOnMap: "Show on map"
  }
};

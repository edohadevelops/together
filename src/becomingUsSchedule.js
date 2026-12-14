// Edit this file to change the schedule. Times are 24h "HH:MM".
// Categories: prayer, plan, work, outing, meal, rest, travel, church, wind
// An event with `o: [...]` is an OPEN slot: pick one of the options in the app.
export const CATEGORIES = {
  prayer: { label: "Prayer", color: "#7c5cbf" },
  plan:   { label: "Planning", color: "#2f6fdb" },
  work:   { label: "Deliveries", color: "#e08a1e" },
  outing: { label: "Outing / fun", color: "#d6457a" },
  meal:   { label: "Meals", color: "#2a9d6f" },
  rest:   { label: "Gym / rest", color: "#5b8c9a" },
  travel: { label: "Travel", color: "#8a8f98" },
  church: { label: "Church", color: "#a3722b" },
  wind:   { label: "Wind down / bed", color: "#3b3f5c" }
};

export const TBD = {
  jeffersonCity: "Jefferson City: check license office hours; the Springfield office may do it",
  satSunHours: "Sat/Sun delivery hours are placeholders",
  church: "Church time is a placeholder"
};

// Daily delivery targets (morning work + evening deliveries together).
export const WEEK_GOAL = 1200;

const morning = (pnote) => [
  { s: "05:00", e: "06:00", t: "Morning prayer together", c: "prayer", n: pnote },
  { s: "06:00", e: "10:00", t: "Morning work", c: "work", n: "Counts toward the daily delivery goal." },
  { s: "10:00", e: "10:30", t: "Breakfast + reset", c: "rest" }
];
const night = (pnote) => [
  { s: "22:00", e: "22:30", t: "Shower + reset", c: "rest" },
  { s: "22:30", e: "23:30", t: "Night prayer", c: "prayer", n: pnote },
  { s: "23:30", e: "23:59", t: "Bed", c: "wind", n: "Up again at 5:00." }
];
const eveDeliveries = { s: "17:00", e: "22:00", t: "Evening deliveries", c: "work", n: "Goal $150 a day with the morning block." };

export const DAYS = [
  { key: "mon", name: "Mon", date: "Dec 14", theme: "Thanksgiving + self-examination", goal: 150,
    events: [
      ...morning("Thanksgiving for 2026. Thank God for what He did, one thing each in turn. Slideshow in the Prayer tab."),
      { s: "10:30", e: "13:00", t: "Drive to Jefferson City", c: "travel", n: "About 2.5 hours (estimate). Bring inspection papers, title, insurance, Form 108. If your title is a regular one, a Springfield license office may handle it instead." },
      { s: "13:00", e: "14:30", t: "Register the vehicle", c: "travel", n: "Check license office hours before you leave." },
      { s: "14:30", e: "16:30", t: "Individual time: self-examination (2 hrs)", c: "plan", o: ["In Jefferson City by the river or Capitol grounds", "At home before the drive", "Tonight at home"], n: "No phones. Rate 7 areas 1-10, 'I am' statements, habits to start and stop." },
      { s: "16:30", e: "19:00", t: "Drive home", c: "travel" },
      { s: "19:00", e: "20:00", t: "Dinner", c: "meal" },
      { s: "20:00", e: "21:30", t: "Share + pick 1 flaw and 1 sin pattern", c: "plan", n: "Listen without interrupting, then pray over each other." },
      { s: "21:30", e: "22:30", t: "Free hour", c: "outing", o: ["Home Christmas movie", "Short delivery shift", "Early night"] },
      { s: "22:30", e: "23:30", t: "Night prayer", c: "prayer", n: "Grace to see and change. Pray over the flaw and sin pattern you picked, and the season ahead." },
      { s: "23:30", e: "23:59", t: "Bed", c: "wind" } ] },
  { key: "tue", name: "Tue", date: "Dec 15", theme: "Water + Vision 2027", goal: 150,
    events: [
      ...morning("Water: healing and cleansing (Ezekiel 36:25-26, John 7:37-38). Health of body and mind, and our family's health."),
      { s: "10:30", e: "12:30", t: "Vision 2027: school, work, income", c: "plan", n: "Individual first, then combine." },
      { s: "12:30", e: "13:30", t: "Set targets + first actions with dates", c: "plan" },
      { s: "13:30", e: "14:30", t: "Lunch", c: "meal" },
      { s: "14:30", e: "17:00", t: "Water outing", c: "outing", o: ["Wonders of Wildlife Aquarium (open 9 to 7)", "Swim + sauna at the rec center or YMCA", "Lakeside walk and prayer"], n: "Confirm hours before you go." },
      eveDeliveries,
      ...night("Water: joy flows again. Peace, and secret tears turned to celebration.") ] },
  { key: "wed", name: "Wed", date: "Dec 16", theme: "Fire + Savings and wedding plan", goal: 150,
    events: [
      ...morning("Fire: power and purpose (Malachi 3:2-3, Acts 2). Fresh fire, divine solutions, faithful stewardship."),
      { s: "10:30", e: "11:30", t: "Savings goal", c: "plan" },
      { s: "11:30", e: "12:30", t: "Court wedding: target window", c: "plan" },
      { s: "12:30", e: "13:30", t: "Court wedding checklist", c: "plan", n: "Immigration check first, license, officiant, 2 witnesses." },
      { s: "13:30", e: "14:30", t: "Lunch", c: "meal" },
      { s: "14:30", e: "17:30", t: "Free or catch-up time", c: "rest", o: ["Bowling + arcade (Andy B's)", "Gym + swim + sauna", "Rest and prep"] },
      { s: "17:30", e: "21:30", t: "Fire evening (skip deliveries tonight)", c: "outing", o: ["Downtown Festival of Lights + free ice skating", "Fire pit with s'mores and hot chocolate", "Silver Dollar City Old Time Christmas lights (Branson)", "Candlelit dinner out"], n: "Optional: write what you are releasing on paper and burn it safely." },
      { s: "21:30", e: "22:30", t: "Reset", c: "rest" },
      { s: "22:30", e: "23:30", t: "Night prayer", c: "prayer", n: "Fire: protection over our lives. Long life, our family preserved." },
      { s: "23:30", e: "23:59", t: "Bed", c: "wind", n: "Up again at 5:00." } ] },
  { key: "thu", name: "Thu", date: "Dec 17", theme: "Nature + Vision boards + declarations", goal: 150,
    events: [
      ...morning("Nature: our home and generations, family cycles broken (Psalm 1:3, Jeremiah 17:7-8)."),
      { s: "10:30", e: "12:30", t: "Vision boards", c: "plan" },
      { s: "12:30", e: "13:30", t: "Declarations + weekly structure", c: "plan", n: "Planning is done after this." },
      { s: "13:30", e: "14:00", t: "Quick lunch", c: "meal" },
      { s: "14:00", e: "17:30", t: "Nature outing + prayer walk", c: "outing", o: ["Bennett Spring State Park (about 1 hr)", "Ha Ha Tonka State Park bluffs (about 1.5 hr)", "Roaring River State Park (about 1.25 hr)", "Springfield Conservation Nature Center (local)"], n: "Time it for sunset. Read your 2027 declarations out loud outside." },
      { s: "18:30", e: "22:00", t: "Evening deliveries (shorter)", c: "work", n: "Goal $150 a day with the morning block." },
      ...night("Nature: fruitful and flourishing. Character, fruit and growth in all we do.") ] },
  { key: "fri", name: "Fri", date: "Dec 18", theme: "Air + Branson day", goal: 0,
    events: [
      ...morning("Air: soar and emerge (John 3:8, Habakkuk 2:2). Eagle's wings, vision, destiny."),
      { s: "10:30", e: "11:30", t: "Drive to Branson", c: "travel", n: "About 50 min. Arrive 1 hour before the cruise." },
      { s: "12:30", e: "14:30", t: "Showboat Christmas lunch cruise", c: "outing", n: "About $69-75 each plus tax. Confirm the Dec 18 sailing." },
      { s: "15:00", e: "17:30", t: "High-view time (air)", c: "outing", o: ["Top of the Rock lunch or drinks at Big Cedar Lodge", "Branson Ferris Wheel at dusk", "Inspiration Tower (short winter hours)"], n: "Read your declarations out loud from the top." },
      { s: "17:30", e: "18:30", t: "Drive home", c: "travel" },
      { s: "19:00", e: "22:00", t: "Cozy dinner + movie night", c: "outing", o: ["Home Alone", "Elf", "The Holiday", "Your own favorite"] },
      { s: "22:00", e: "22:30", t: "Shower + reset", c: "rest" },
      { s: "22:30", e: "23:30", t: "Night prayer", c: "prayer", n: "Air: marriage and our children. Release everything ahead into God's hands." },
      { s: "23:30", e: "23:59", t: "Bed", c: "wind" } ] },
  { key: "sat", name: "Sat", date: "Dec 19", theme: "Full work day", goal: 300,
    events: [
      { s: "05:00", e: "06:00", t: "Morning prayer together", c: "prayer", n: "Declarations, part 1. Speak out what we prayed this week." },
      { s: "06:00", e: "14:30", t: "Deliveries", c: "work", n: "Placeholder hours." },
      { s: "14:30", e: "16:30", t: "Rest + time together", c: "rest" },
      { s: "16:30", e: "22:00", t: "Deliveries", c: "work", n: "About $300 a day." },
      ...night("Declarations, part 2. Speak out what we prayed this week.") ] },
  { key: "sun", name: "Sun", date: "Dec 20", theme: "Dedicate the year", goal: 300,
    events: [
      { s: "05:00", e: "06:00", t: "Morning prayer together", c: "prayer", n: "All the declarations, then dedicate 2027 to God." },
      { s: "09:00", e: "11:30", t: "Church", c: "church", n: "Placeholder time." },
      { s: "11:30", e: "12:30", t: "Lunch", c: "meal" },
      { s: "12:30", e: "15:00", t: "Deliveries", c: "work" },
      { s: "15:00", e: "16:30", t: "Rest + pack for California", c: "rest" },
      { s: "16:30", e: "22:00", t: "Deliveries", c: "work" },
      { s: "22:00", e: "23:00", t: "Wind down", c: "wind" },
      { s: "23:00", e: "23:59", t: "Bed", c: "wind" } ] }
];

// ---- Simple table view (Mon-Fri). One column per block of the day. ----
export const TABLE_COLS = ["5–6 AM", "6–10 AM", "10:30–1:30", "1:30–5 PM", "5–10 PM", "10:30–11:30 PM"];
const pr = { i: "🙏", t: "Prayer", c: "prayer" };
const wk = { i: "💼", t: "Morning work", c: "work" };
const ev = { i: "🛵", t: "Evening deliveries", s: "goal $150 a day", c: "work" };
const np = (s) => ({ i: "🌙", t: "Night prayer", s, c: "prayer" });
export const TABLE = [
  { day: "Mon", date: "14", cells: [
    { ...pr, s: "Thanksgiving for 2026" }, wk,
    { i: "🚗", t: "Drive to Jefferson City", s: "register the vehicle", c: "travel" },
    { i: "🧠", t: "2 hrs alone, then share", s: "self-examination · flaw + sin", c: "plan" },
    { i: "🎬", t: "Free hour", s: "movie / short shift / early night", c: "outing" },
    np("Grace to change") ] },
  { day: "Tue", date: "15", cells: [
    { ...pr, s: "Water: healing" }, wk,
    { i: "🎯", t: "Vision 2027", s: "school, work, income", c: "plan" },
    { i: "💧", t: "Water", s: "aquarium / swim + sauna / lake walk", c: "outing" },
    ev, np("Water: joy") ] },
  { day: "Wed", date: "16", cells: [
    { ...pr, s: "Fire: power" }, wk,
    { i: "💰", t: "Savings + court wedding", c: "plan" },
    { i: "🎳", t: "Free time", s: "bowling / gym + sauna / rest", c: "rest" },
    { i: "🔥", t: "Fire evening", s: "lights + skating / fire pit / SDC lights / candlelit dinner", c: "outing" },
    np("Fire: protection") ] },
  { day: "Thu", date: "17", cells: [
    { ...pr, s: "Nature: home" }, wk,
    { i: "🖼️", t: "Vision boards + declarations", s: "planning DONE ✅", c: "plan" },
    { i: "🌲", t: "Nature + prayer walk", s: "Bennett Spring / Ha Ha Tonka / Roaring River / local", c: "outing" },
    { ...ev, t: "Shorter deliveries", s: "back by 6:30" }, np("Nature: fruitful") ] },
  { day: "Fri", date: "18", cells: [
    { ...pr, s: "Air: soar + emerge" }, wk,
    { i: "🚢", t: "Branson: Showboat cruise", s: "12:30 to 2:30", c: "outing" },
    { i: "🏔️", t: "High view (air)", s: "Top of the Rock / Ferris wheel / Inspiration Tower", c: "outing" },
    { i: "🎬", t: "Movie night at home", s: "pick your movies", c: "outing" },
    np("Air: marriage + kids") ] }
];

// ---- Open options bank: pick from these when planning outings ----
export const OPTION_BANK = [
  { el: "💧 Water", items: ["Wonders of Wildlife Aquarium", "Swim + sauna (rec center or YMCA)", "Bennett Spring", "Roaring River State Park", "Showboat cruise on Table Rock Lake", "Whale or dolphin cruise (California)"] },
  { el: "🔥 Fire", items: ["Festival of Lights + free ice skating", "Fire pit with s'mores", "Silver Dollar City Old Time Christmas lights", "Candlelit dinner", "Burn-the-list ritual (safely)"] },
  { el: "🌲 Nature", items: ["Bennett Spring State Park", "Ha Ha Tonka State Park", "Roaring River State Park", "Springfield Conservation Nature Center", "Prayer walk"] },
  { el: "🏔️ Air and high views", items: ["Top of the Rock (Big Cedar Lodge)", "Branson Ferris Wheel", "Inspiration Tower", "Vantage rooftop in Springfield", "Eureka Springs, Arkansas: Christ of the Ozarks and Thorncrown Chapel (about 1 hr 45)"] },
  { el: "🎉 Fun and indoor", items: ["Bowling + arcade (Andy B's)", "1984 Arcade downtown", "Escape room", "Gym + swim + sauna", "Home Christmas movies"] }
];

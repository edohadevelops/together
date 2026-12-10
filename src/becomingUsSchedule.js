// Edit this file to change the schedule. Times are 24h "HH:MM".
// Categories: prayer, plan, work, outing, meal, rest, travel, church, wind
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
  highwayPatrol: "Highway Patrol time TBD (placeholder 9:00-12:30)",
  satSunHours: "Sat/Sun delivery hours are placeholders",
  church: "Church time is a placeholder"
};

function rhythm(prayerFocus) {
  return [
    { s: "06:30", e: "07:00", t: "Wake up", c: "rest" },
    { s: "07:00", e: "09:00", t: "Prayer together", c: "prayer", n: "20 min worship, 30 min Word, 40 min praying together, 30 min speaking over 2027. Focus: " + prayerFocus },
    { s: "09:00", e: "10:15", t: "Gym + breakfast", c: "rest" },
    { s: "10:15", e: "10:30", t: "Shower", c: "rest" }
  ];
}
const wrap = [
  { s: "17:00", e: "22:00", t: "Deliveries", c: "work", n: "About $125 a night" },
  { s: "22:00", e: "23:00", t: "Wind down", c: "wind" },
  { s: "23:00", e: "23:59", t: "Bed", c: "wind" }
];

export const DAYS = [
  { key: "mon", name: "Mon", date: "Dec 14", theme: "Becoming You",
    events: [
      { s: "06:30", e: "07:00", t: "Wake up", c: "rest" },
      { s: "07:00", e: "09:00", t: "Prayer: thanksgiving for 2026", c: "prayer", n: "20 min worship, 30 min Word, 40 min praying together, 30 min speaking over 2027." },
      { s: "09:00", e: "12:30", t: "Highway Patrol + breakfast", c: "travel", n: "Time TBD. Placeholder block." },
      { s: "12:30", e: "13:00", t: "Lunch", c: "meal" },
      { s: "13:00", e: "14:00", t: "Becoming You (individual)", c: "plan", n: "Rate 7 areas 1-10, 'I am' statements, habits to start/stop." },
      { s: "14:00", e: "14:45", t: "Share + pray", c: "plan" },
      { s: "14:45", e: "15:30", t: "Pick 1 flaw + 1 sin pattern", c: "plan", n: "Trigger, cost, replacement habit, scripture, accountability." },
      { s: "15:30", e: "16:00", t: "Weekly structure notes", c: "plan" },
      { s: "16:00", e: "16:45", t: "Swim + sauna", c: "outing", n: "Foster Recreation Center (check hours). Backup: YMCA." },
      { s: "16:45", e: "17:00", t: "Head out", c: "travel" },
      ...wrap ] },
  { key: "tue", name: "Tue", date: "Dec 15", theme: "Vision 2027",
    events: [
      ...rhythm("confession, accountability, purpose"),
      { s: "10:30", e: "11:15", t: "Vision 2027 (individual)", c: "plan", n: "School, work, income." },
      { s: "11:15", e: "12:30", t: "Combine + set targets", c: "plan" },
      { s: "12:30", e: "12:45", t: "Break", c: "rest" },
      { s: "12:45", e: "13:30", t: "First actions with dates", c: "plan" },
      { s: "13:45", e: "16:30", t: "Wonders of Wildlife Aquarium", c: "outing", n: "500 W Sunshine St. Sea of Lights. Open 9-7, free parking." },
      { s: "16:30", e: "17:00", t: "Home", c: "travel" },
      ...wrap,
      { s: "22:15", e: "22:50", t: "Optional: Festival of Lights", c: "outing", n: "Downtown, free, until 11 PM." } ] },
  { key: "wed", name: "Wed", date: "Dec 16", theme: "Savings + Wedding plan",
    events: [
      ...rhythm("provision, savings, wedding timeline"),
      { s: "10:30", e: "11:30", t: "Savings goal", c: "plan" },
      { s: "11:30", e: "12:30", t: "Court wedding: target window", c: "plan" },
      { s: "12:30", e: "13:30", t: "Court wedding checklist", c: "plan", n: "Immigration check first, license, officiant, 2 witnesses." },
      { s: "13:45", e: "15:15", t: "Lunch: Vantage Rooftop", c: "meal", n: "260 E McDaniel St. Confirm lunch hours." },
      { s: "15:15", e: "15:30", t: "Drive", c: "travel" },
      { s: "15:30", e: "16:45", t: "Bowling + arcade", c: "outing", n: "Andy B's, 1127 E Battlefield Rd, 417-883-1234." },
      { s: "16:45", e: "17:00", t: "Head out", c: "travel" },
      ...wrap ] },
  { key: "thu", name: "Thu", date: "Dec 17", theme: "Vision boards + declarations",
    events: [
      ...rhythm("marriage, covenant, declarations"),
      { s: "10:30", e: "12:30", t: "Vision boards", c: "plan" },
      { s: "12:30", e: "13:30", t: "Declarations + weekly structure", c: "plan", n: "Planning is done after this." },
      { s: "13:30", e: "14:00", t: "Drive to Ozark", c: "travel" },
      { s: "14:00", e: "15:20", t: "Lunch: The Garrison", c: "meal", n: "802 Finley Farms Ln, Ozark. Confirm lunch." },
      { s: "15:20", e: "15:50", t: "Drive downtown", c: "travel" },
      { s: "15:50", e: "16:45", t: "Sunset at Eyrie Rooftop", c: "outing", n: "430 South Ave. Sunset about 4:50. Read declarations aloud." },
      { s: "16:45", e: "17:00", t: "Head out", c: "travel" },
      ...wrap,
      { s: "22:15", e: "22:50", t: "Optional: lights + ice skating", c: "outing" } ] },
  { key: "fri", name: "Fri", date: "Dec 18", theme: "Branson luxury day",
    events: [
      { s: "06:30", e: "07:00", t: "Wake up", c: "rest" },
      { s: "07:00", e: "09:00", t: "Prayer: joy + rest", c: "prayer" },
      { s: "09:00", e: "10:00", t: "Gym + breakfast", c: "rest" },
      { s: "10:00", e: "10:30", t: "Pack", c: "rest" },
      { s: "10:30", e: "11:20", t: "Drive to Branson", c: "travel", n: "About 50 min." },
      { s: "11:30", e: "12:30", t: "Check in at Showboat", c: "travel", n: "4800 Historic Hwy 165. Arrive 1 hr early." },
      { s: "12:30", e: "14:30", t: "Showboat Christmas lunch cruise", c: "outing", n: "About $69-75 each + tax. Confirm Dec 18 sailing." },
      { s: "14:30", e: "15:00", t: "Drive to Chateau", c: "travel" },
      { s: "15:00", e: "16:15", t: "Chateau Grille (lake view)", c: "meal", n: "Reserve via OpenTable." },
      { s: "16:15", e: "16:45", t: "Drive", c: "travel" },
      { s: "16:45", e: "17:30", t: "Branson Ferris Wheel at dusk", c: "outing", n: "150 ft, 40 gondolas." },
      { s: "17:30", e: "18:30", t: "Drive home", c: "travel" },
      { s: "18:30", e: "19:00", t: "Cozy dinner", c: "meal" },
      { s: "19:00", e: "22:30", t: "Movie night at home", c: "outing", n: "Home Alone, Elf, The Holiday." },
      { s: "22:30", e: "23:00", t: "Wind down", c: "wind" },
      { s: "23:00", e: "23:59", t: "Bed", c: "wind" } ] },
  { key: "sat", name: "Sat", date: "Dec 19", theme: "Full work day",
    events: [
      { s: "06:30", e: "07:00", t: "Wake up", c: "rest" },
      { s: "07:00", e: "09:00", t: "Prayer: health, strength, work", c: "prayer" },
      { s: "09:00", e: "10:30", t: "Gym + breakfast", c: "rest" },
      { s: "10:30", e: "14:30", t: "Deliveries", c: "work", n: "Placeholder hours." },
      { s: "14:30", e: "16:30", t: "Rest + time together", c: "rest" },
      { s: "16:30", e: "22:00", t: "Deliveries", c: "work", n: "About $300 a day." },
      { s: "22:00", e: "23:00", t: "Wind down", c: "wind" },
      { s: "23:00", e: "23:59", t: "Bed", c: "wind" } ] },
  { key: "sun", name: "Sun", date: "Dec 20", theme: "Dedicate the year",
    events: [
      { s: "06:00", e: "06:30", t: "Wake up", c: "rest" },
      { s: "06:30", e: "08:30", t: "Prayer: dedicate 2027", c: "prayer" },
      { s: "09:00", e: "11:30", t: "Church", c: "church", n: "Placeholder time." },
      { s: "11:30", e: "12:30", t: "Lunch", c: "meal" },
      { s: "12:30", e: "15:00", t: "Deliveries", c: "work" },
      { s: "15:00", e: "16:30", t: "Rest + pack for California", c: "rest" },
      { s: "16:30", e: "22:00", t: "Deliveries", c: "work" },
      { s: "22:00", e: "23:00", t: "Wind down", c: "wind" },
      { s: "23:00", e: "23:59", t: "Bed", c: "wind" } ] }
];

// ---- Simple table view (Mon-Fri). span = number of 2-hour columns. ----
export const TABLE_COLS = ["7–9","9–11","11–1","1–3","3–5","5–7","7–9","9–11"];
export const TABLE = [
  { day:"Mon", date:"14", cells:[
    {i:"🙏",t:"Prayer",c:"prayer"},
    {i:"🚔",t:"Highway Patrol + lunch",s:"time TBD",c:"travel",span:2},
    {i:"🧠",t:"Becoming You",s:"solo, then share + pray",c:"plan"},
    {i:"🔍",t:"Pick 1 flaw + 1 sin",s:"then 🏊 swim + sauna at 4",c:"plan"},
    {i:"🛵",t:"Deliveries 5–10",s:"wind down, bed 11",c:"work",span:3}]},
  { day:"Tue", date:"15", cells:[
    {i:"🙏",t:"Prayer",c:"prayer"},
    {i:"💪",t:"Gym + breakfast",c:"rest"},
    {i:"🎯",t:"Vision 2027",s:"school, work, income",c:"plan"},
    {i:"🐠",t:"Aquarium + lights",s:"Wonders of Wildlife, 1:45 to 4:30",c:"outing",span:2},
    {i:"🛵",t:"Deliveries 5–10",s:"wind down, bed 11",c:"work",span:3}]},
  { day:"Wed", date:"16", cells:[
    {i:"🙏",t:"Prayer",c:"prayer"},
    {i:"💪",t:"Gym + breakfast",c:"rest"},
    {i:"💰",t:"Savings + court wedding plan",c:"plan"},
    {i:"🍽️",t:"Lunch with a view",s:"Vantage Rooftop",c:"meal"},
    {i:"🎳",t:"Bowling + arcade",s:"Andy B's",c:"outing"},
    {i:"🛵",t:"Deliveries 5–10",s:"wind down, bed 11",c:"work",span:3}]},
  { day:"Thu", date:"17", cells:[
    {i:"🙏",t:"Prayer",c:"prayer"},
    {i:"💪",t:"Gym + breakfast",c:"rest"},
    {i:"🖼️",t:"Vision boards + declarations",s:"planning DONE ✅",c:"plan"},
    {i:"🍽️",t:"Lunch in Ozark",s:"The Garrison",c:"meal"},
    {i:"🌅",t:"Sunset on a rooftop",s:"Eyrie, read declarations aloud",c:"outing"},
    {i:"🛵",t:"Deliveries 5–10",s:"wind down, bed 11",c:"work",span:3}]},
  { day:"Fri", date:"18", cells:[
    {i:"🙏",t:"Prayer",c:"prayer"},
    {i:"💪",t:"Gym + pack",c:"rest"},
    {i:"🚗",t:"Drive to Branson + check in",c:"travel"},
    {i:"🚢",t:"Showboat lunch cruise",s:"12:30 to 2:30",c:"outing"},
    {i:"🍽️",t:"Chateau Grille + 🎡",s:"lake view, Ferris wheel at dusk",c:"meal"},
    {i:"🚗",t:"Drive home + cozy dinner",c:"travel"},
    {i:"🎬",t:"Movie night at home",s:"Home Alone, Elf, The Holiday · bed 11",c:"outing",span:2}]}
];

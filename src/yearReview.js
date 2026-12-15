// Year Review: 4 guided sessions (about 65 questions) for each of us, written to be answered one at a time.
// {p} is replaced with the partner's name. Question types: text, rate (1 to 10 per area), fields (several boxes).
// Built on: the Ignatian Examen (thanks, honest review, confession, look ahead), Gottman's State of the Union
// and shared meaning, the Marriage Checkup areas, healthy striving vs perfectionism (Brown, Harvard), mental
// contrasting (WOOP) and if-then plans (Gollwitzer and Oettingen). No personal answers live in this file.

const AREAS_LIFE = ["Faith and prayer life", "Character and habits", "Mind and emotions", "Health and energy", "Our relationship", "Family", "Friendships and community", "Money and provision", "Studies and work", "Rest and peace"];
const AREAS_US = ["Honest communication", "Trust and honesty", "Affection and warmth", "Spiritual closeness", "How we handle conflict", "Fun and friendship", "Teamwork with money", "Backing each other's goals", "Purity and boundaries", "Peace with each other's families"];
const FIGHT = [{ k: "name", l: "Its name, in plain words", ph: "e.g. avoiding hard conversations" },
  { k: "when", l: "When it shows up (time, place, feeling, people)", ph: "" },
  { k: "cost", l: "What it has cost me, and us", ph: "" },
  { k: "truth", l: "The truth and the verse I will stand on", ph: "" },
  { k: "ifthen", l: "My if-then plan: If ____ happens, then I will ____", ph: "If I feel the urge to ____, then I will ____" },
  { k: "who", l: "Who checks on me, and how often", ph: "" }];

export const YR_SESSIONS = [
  { id: "s1", n: 1, title: "Self-examination", sub: "Looking back at 2026 honestly", today: true, mins: "60 to 90",
    intro: "Start with a short prayer: \"Lord, give me light to see myself the way You see me. Show me what is true, with truth and with mercy.\" This follows the Examen, a prayer of review that begins with thanks, then looks at the year honestly, then asks forgiveness, then looks ahead. Be honest, not harsh. The aim is to see clearly so you can grow, not to punish yourself (Romans 8:1). Answer alone first. Share later.",
    qs: [
      { id: "s1q1", t: "text", q: "What am I most grateful for in 2026? Write at least 10 things, one per line.", why: "Examen: thanksgiving comes first, before any fault finding." },
      { id: "s1q2", t: "text", q: "What were my biggest wins, breakthroughs and answered prayers this year?", why: "Seeing what worked tells you what to repeat." },
      { id: "s1q3", t: "text", q: "What was hard or painful this year? For each one, what did it teach me?", why: "Reviewing hard events with a lesson attached stops them from just stinging." },
      { id: "s1q4", t: "text", q: "What did God save me from, protect me from or carry me through this year?", why: "" },
      { id: "s1q5", t: "text", q: "Where did I grow most this year, as a person and as a believer? How am I different from January?", why: "" },
      { id: "s1q6", t: "text", q: "What are my real strengths and good traits, proven by how I actually acted this year?", why: "An honest review includes what is good, not only what is wrong." },
      { id: "s1q7", t: "text", q: "My flaws, honestly. List every weakness and negative pattern I know in myself, with no hiding and no softening.", why: "Name it to tame it. A flaw you cannot name cannot be worked on." },
      { id: "s1q8", t: "text", q: "Which of those flaws showed up in how I treated {p}, my family and my friends this year? Give examples.", why: "Flaws matter most where they touch other people." },
      { id: "s1q9", t: "text", q: "What sins or habits did I struggle with or repeat this year? Be specific. Write what happened and what usually comes before it.", why: "Examen: ask for the grace to know and root out sin. Confession works best when it is specific." },
      { id: "s1q10", t: "text", q: "What are my limitations (health, focus, energy, mind, body) that I should plan around instead of fighting? What helped me function despite them this year?", why: "Accepting limits and still choosing growth is not giving up. It is how you aim well." },
      { id: "s1q11", t: "text", q: "What lies did I believe this year about myself, God, my future or my relationship? For each one, what is the truth (with a verse if I can)?", why: "Replacing a lie with a specific truth is the core move in cognitive and spiritual renewal (Romans 12:2)." },
      { id: "s1q12", t: "text", q: "Where did healthy striving drive me, and where did perfectionism, comparison or shame drive me? How can I tell the difference next time?", why: "Research (Brown, Harvard) separates striving for excellence from perfectionism, which is a defence driven by fear of shame and is linked to worse results, not better." },
      { id: "s1q13", t: "rate", q: "Rate where I am today in each area, from 1 to 10. Be honest.", areas: AREAS_LIFE, why: "A wheel of life check shows where you are lopsided." },
      { id: "s1q14", t: "text", q: "Who have I hurt, let down or neglected this year? Who do I need to apologise to, and who do I need to forgive?", why: "Examen: rejoice and seek forgiveness. Reconciliation is part of examination." },
      { id: "s1q15", t: "text", q: "What do I need to do differently in 2027? Write it as clear actions, not wishes.", why: "" },
      { id: "s1q16", t: "fields", id2: "flaw1", q: "My ONE flaw to defeat in 2027. Pick the one that, if it changed, would change the most else.", fields: FIGHT, why: "One focus beats seven. Research on if-then plans (Gollwitzer) finds they raise the rate of goal attainment compared with intentions alone." },
      { id: "s1q17", t: "fields", id2: "sin1", q: "My ONE sin to defeat in 2027. Pick the one that does the most damage when I give in.", fields: FIGHT, why: "Same method: name it, find the trigger, plan the exact response, bring in a person." }
    ] },
  { id: "s2", n: 2, title: "Us", sub: "Our relationship, honestly and kindly", mins: "60 to 90",
    intro: "Each of you answers alone first. Start with what is good: Gottman's research finds that how a hard conversation starts shapes how it ends, so begin with appreciation (the State of the Union). Own your own part before you name {p}'s. Speak from \"I feel\" and \"I need\", not \"you always\".",
    qs: [
      { id: "s2q1", t: "text", q: "Five specific things {p} did this year that I appreciated, and what each one says about who {p} is.", why: "Gottman: five appreciations, naming the trait behind the act." },
      { id: "s2q2", t: "text", q: "My best moments with {p} this year, big and small.", why: "" },
      { id: "s2q3", t: "text", q: "What did we get right as a couple this year? What made it work?", why: "Gottman: start with what is working." },
      { id: "s2q4", t: "rate", q: "Rate our relationship today, 1 to 10, in each area.", areas: AREAS_US, why: "Based on the areas covered in the Marriage Checkup (Cordova)." },
      { id: "s2q5", t: "text", q: "Where did I fall short as a partner this year? Say it plainly, with no excuse attached.", why: "Owning your part first lowers defensiveness." },
      { id: "s2q6", t: "text", q: "Is there something that hurt me, or still stings, that I have not fully said? Write it as \"I felt ___ when ___, and I need ___\".", why: "Unspoken hurts build up into big fights or distance (Gottman)." },
      { id: "s2q7", t: "text", q: "When we disagree, which of these do I slip into: criticism, contempt, defensiveness, stonewalling or going quiet, people pleasing, or speaking too fast? What would the better response be?", why: "Gottman's four horsemen, plus the patterns we already know in ourselves. Each has a known antidote." },
      { id: "s2q8", t: "text", q: "What do I need more of from {p} to feel loved, safe and connected? Make it specific and doable.", why: "Gottman closes with one thing the partner can do to help you feel connected." },
      { id: "s2q9", t: "text", q: "What do I need less of, or need us to stop?", why: "" },
      { id: "s2q10", t: "text", q: "How do we handle money together? Where are we aligned, and where do we differ or hide things?", why: "Money is one of the most common sources of conflict." },
      { id: "s2q11", t: "text", q: "How are we protecting our relationship and honouring God in purity, boundaries, time alone and outside influences? What needs to tighten?", why: "" },
      { id: "s2q12", t: "text", q: "What does our spiritual life together look like now, and what do we want it to become (prayer, Word, church, serving)?", why: "" },
      { id: "s2q13", t: "text", q: "How do our families shape us (expectations, pressure, support)? What boundaries or conversations do we need?", why: "" },
      { id: "s2q14", t: "text", q: "What fears or unspoken questions do I have about marriage, a home and children? What is the truth that answers each fear?", why: "Saying fears aloud, with a truth beside each, shrinks them." },
      { id: "s2q15", t: "text", q: "The ONE flaw and ONE sin I would love to see {p} defeat in 2027, said with love. How exactly can I help, and what will I not do (nag, shame, remind in public)?", why: "Accountability works when the helper's role is agreed in advance." },
      { id: "s2q16", t: "fields", id2: "usgoal", q: "Next month, what is one thing I will do for {p}, and one thing I am asking {p} to do for me?", fields: [{ k: "give", l: "One thing I will do for {p}", ph: "" }, { k: "ask", l: "One thing I am asking {p} to do for me", ph: "" }], why: "Small, named actions beat general promises." }
    ] },
  { id: "s3", n: 3, title: "Future and ambitions", sub: "Who we are becoming, and what we are building", mins: "60 to 90",
    intro: "Dream with eyes open. Write what you truly want, then be honest about what stands in the way. Research on possible selves links a clear picture of who you are becoming to motivation now. Ask God for His plans, then write what you see (Habakkuk 2:2).",
    qs: [
      { id: "s3q1", t: "text", q: "Five years from now, what does an ordinary Tuesday look like for me (where I live, my work, my home, my faith, who is around)?", why: "A concrete ordinary day is more motivating than a vague dream." },
      { id: "s3q2", t: "text", q: "Ten years from now: who am I, what am I doing, and who am I doing it with?", why: "" },
      { id: "s3q3", t: "text", q: "What do I believe I am called to? What gifts, passions and burdens point there?", why: "" },
      { id: "s3q4", t: "text", q: "Studies, career and ambition: what do I want to achieve, and what are the next three concrete steps?", why: "" },
      { id: "s3q5", t: "text", q: "Where do we want to live and work, and what paperwork, status or timing does that depend on? What is plan B?", why: "" },
      { id: "s3q6", t: "text", q: "Marriage and family: what timeline do we see for our wedding, a home and children, and how do we want to raise them?", why: "Gottman calls this shared meaning: dreams made explicit and shared." },
      { id: "s3q7", t: "text", q: "Money vision: income target, debt, savings, a home, giving. What numbers do I want to see, and by when?", why: "" },
      { id: "s3q8", t: "text", q: "Health vision for body and mind: what do I want, and what support do I need (doctor, dentist, eye care, therapy, exercise, sleep)?", why: "" },
      { id: "s3q9", t: "text", q: "What systems, tools or people do I need so my limitations do not run my life (reminders, routines, accountability, medical support)?", why: "" },
      { id: "s3q10", t: "text", q: "How do we want to serve (church, fellowship, community, people in need)?", why: "" },
      { id: "s3q11", t: "text", q: "Who do I want around me? Which friendships or mentors need to be built, repaired or ended? Where am I at risk of isolating?", why: "" },
      { id: "s3q12", t: "text", q: "What does \"growing a little every single year\" look like for me? Name my yearly growth areas and how I will know I grew.", why: "Small improvement every year compounds (the kaizen idea): steady beats dramatic." },
      { id: "s3q13", t: "text", q: "What do we want to build together (home, business, ministry, projects, traditions)?", why: "" },
      { id: "s3q14", t: "text", q: "In December 2027, what would have to be true for me to say \"this was a good year\"?", why: "Starting from the end result is a standard annual planning move." },
      { id: "s3q15", t: "text", q: "What fears, doubts or habits could sabotage this vision? For each, what is my answer?", why: "Mental contrasting (Oettingen): name the real obstacle, not only the dream." },
      { id: "s3q16", t: "fields", id2: "theme", q: "My word, verse and prayer for 2027.", fields: [{ k: "word", l: "My word for the year", ph: "" }, { k: "verse", l: "My verse", ph: "" }, { k: "prayer", l: "My prayer in one sentence", ph: "" }], why: "" }
    ] },
  { id: "s4", n: 4, title: "2027 goals and plan", sub: "Turning the dream into dates, habits and if-then plans", mins: "75 to 100",
    intro: "This is where examination becomes a plan. Keep goals few, clear and measurable. A goal says what; a plan says when, where and what you do when it gets hard. Imperfection is not the enemy. Quitting after a bad week is.",
    qs: [
      { id: "s4q1", t: "fields", id2: "goals", q: "My top goal in each area for 2027, with a number or a date.", fields: [{ k: "faith", l: "Faith and character", ph: "" }, { k: "health", l: "Health (body and mind)", ph: "" }, { k: "money", l: "Money", ph: "" }, { k: "work", l: "Studies and work", ph: "" }, { k: "love", l: "Marriage and relationships", ph: "" }, { k: "skill", l: "A skill or project I will build", ph: "" }, { k: "serve", l: "Service and giving", ph: "" }], why: "Specific, measurable goals work better than \"do your best\" (Locke and Latham)." },
      { id: "s4q2", t: "fields", id2: "woop", q: "My number one goal, worked through with WOOP.", fields: [{ k: "wish", l: "Wish: what I want, in one line", ph: "" }, { k: "outcome", l: "Outcome: the best result, and how it will feel", ph: "" }, { k: "obstacle", l: "Obstacle: the real thing inside me that could stop me", ph: "" }, { k: "plan", l: "Plan: If the obstacle shows up, then I will ____", ph: "" }], why: "WOOP (Oettingen) pairs a vivid wish with the honest obstacle and an if-then plan. It beats positive thinking alone." },
      { id: "s4q3", t: "text", q: "My daily non-negotiables: what I do every day, at what time and where. Keep it small enough to keep on a bad day.", why: "Tying a habit to a time and place is what makes it stick." },
      { id: "s4q4", t: "text", q: "What does a good week look like for me (prayer, work blocks, movement, rest, church, time with {p})?", why: "" },
      { id: "s4q5", t: "text", q: "What will I stop, cut or say no to in 2027 to make room?", why: "Growth needs subtraction as well as addition." },
      { id: "s4q6", t: "text", q: "My money plan for 2027: monthly income target, saving target, debt plan, giving, and the rule I will follow when I want to spend.", why: "" },
      { id: "s4q7", t: "fields", id2: "quarters", q: "What must be done by the end of each quarter for my year to be on track?", fields: [{ k: "q1", l: "By end of March", ph: "" }, { k: "q2", l: "By end of June", ph: "" }, { k: "q3", l: "By end of September", ph: "" }, { k: "q4", l: "By end of December", ph: "" }], why: "Quarterly checkpoints catch drift early." },
      { id: "s4q8", t: "text", q: "Our top three goals together for 2027 (marriage, money, home, ministry, travel, family). Which one comes first?", why: "" },
      { id: "s4q9", t: "text", q: "Our rhythm: when will we have our weekly check-in (about an hour), our monthly review and our quarterly planning day? Who leads each?", why: "Couples who meet weekly to appreciate, review and plan report feeling more heard (Gottman)." },
      { id: "s4q10", t: "text", q: "Who else holds me accountable (pastor, mentor, friend, therapist), how often, and what do I give them permission to ask?", why: "" },
      { id: "s4q11", t: "text", q: "Five if-then plans for my hardest moments (tired, anxious, tempted, in conflict, tempted to quit): If ____, then I will ____.", why: "If-then plans help most exactly where willpower fails (Gollwitzer)." },
      { id: "s4q12", t: "text", q: "What help or resources do I need this year (people, money, training, tools, appointments)? What will I ask for, and from whom?", why: "" },
      { id: "s4q13", t: "text", q: "Fixed dates already in 2027 that I must plan around (graduation, wedding, paperwork, exams, trips, deadlines).", why: "" },
      { id: "s4q14", t: "text", q: "How will I rest and recover (sleep, a weekly Sabbath, time off screens, time with God) so I can keep this pace?", why: "Rest is part of the plan, not a reward after it." },
      { id: "s4q15", t: "text", q: "My declarations for 2027: who I am in Christ and what I will say over my life every day, in my own words.", why: "" },
      { id: "s4q16", t: "text", q: "My commitment: write a short letter to myself in December 2027. What I promised, what I want to be able to say, and what I want {p} to hold me to.", why: "A written commitment, read back at the next review, closes the loop." }
    ] }
];
export const YR_TOTAL = YR_SESSIONS.reduce((n, s) => n + s.qs.length, 0);

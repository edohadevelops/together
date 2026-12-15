// The church's 12 days of prayer for 2027, condensed into the main prayer points
// (in our own words, so the full documents stay with the church). Day 4 is not added yet.
const P = (g, arr) => arr.map(t => ({ g, t }));

export const CHURCH_DAYS = [
  { id: "d1", n: 1, month: "January 2027", title: "Thanksgiving and Sounds of Celebration", refs: "Jeremiah 30:19, 1 Thess 5:18, Psalm 100, Lam 3:22-23",
    points: P("", [
      "Thank God for life, and for redeeming us and our families from destruction.",
      "Thank Him for mercy, healing, protection, provision and the battles He fought for us in 2026.",
      "Thank Him for the church, our spiritual growth and the testimonies of 2026.",
      "Thank Him ahead of time for the great things He will do in 2027.",
      "Let thanksgiving keep flowing from our mouths and our household all year (Jer 30:19).",
      "Give us undeniable reasons to rejoice and testify.",
      "Turn past sorrow, pain and disappointment into testimony, and secret tears into public celebration.",
      "Reject every assignment against our joy, peace and celebration.",
      "Let our joy be full, our laughter not silenced and our celebration not cut short."]),
    declare: ["Thanksgiving keeps proceeding from our mouths.", "We are multiplied and not diminished, increased spiritually, materially and in kingdom impact.", "Our household, our children and the work of our hands shall flourish."] },
  { id: "d2", n: 2, month: "February 2027", title: "Soaring on Eagle's Wings", refs: "Isaiah 40:31, Exodus 19:4, Deut 32:11-12, Zech 4:6",
    points: P("", [
      "Grace to wait on God and lean on His strength, not our own ability.",
      "Renew our spiritual, physical, emotional and mental strength.",
      "Deliver us from spiritual fatigue, prayerlessness, lukewarmness and complacency.",
      "Fresh fire of the Holy Ghost: restore our passion for prayer, worship, righteousness and the Word.",
      "Renew our youth like the eagle's, so we stay strong, productive and fruitful.",
      "Carry us out of bondage and limitation to heights our own strength cannot reach.",
      "Break every chain, cage, ceiling and yoke of mediocrity over our life, family, career and ministry.",
      "Cancel every negative word or curse that keeps us below our God-given potential.",
      "Deliver us from fear of failure, rejection and the unknown, and from being prisoners of our past.",
      "Open doors of greater opportunity and responsibility in 2027, with the wisdom, character and maturity to handle them."]),
    declare: ["We wait on the Lord and our strength is renewed. We mount up with wings as eagles.", "Our family, children, career and ministry are soaring.", "Not by might nor by power, but by the Spirit of the Lord."] },
  { id: "d3", n: 3, month: "March 2027", title: "I Am a Carrier of Divine Solutions", refs: "Daniel 5:11-12, Genesis 41:38-39, James 1:5, Exodus 31:2-5",
    points: P("", [
      "Let the excellence of God's wisdom show in our lives, beyond our age, education and experience.",
      "The Spirit of wisdom, revelation, knowledge and understanding on us, like Daniel and Joseph.",
      "Deliver us from ignorance, confusion and spiritual blindness.",
      "Make us carriers of solutions to the problems of our generation, not contributors to them.",
      "Open our eyes to opportunities and resources we have missed, and give us understanding of the times and seasons.",
      "Fresh ideas, creativity and innovation; remove mental barriers and laziness.",
      "Connect us with the right people and platforms, with the resources, discipline and skill to turn ideas into results.",
      "Let our gifts make room for us in our profession, business, academics and ministry, and never stay dormant.",
      "Keep our hearts free from pride as our influence grows; every platform used to serve and glorify God."]),
    declare: ["We carry solutions, wisdom and ideas that transform lives.", "Where there is confusion we bring clarity, and where there is a problem we bring a solution.", "Our children and household are carriers of divine wisdom."] },
  { id: "d4", n: 4, month: "April 2027", title: "Not added yet", refs: "", points: [], declare: [], missing: true },
  { id: "d5", n: 5, month: "May 2027", title: "My Generation Shall Flourish", refs: "Psalm 90:1-2, Isaiah 59:21, Psalm 112:1-3, Isaiah 44:3-4, Joshua 24:15, Psalm 128",
    points: [
      ...P("Our home and generations", [
        "Make God our permanent dwelling place; let our home be a sanctuary of His presence and peace.",
        "Hide us and our generations in the secret place of the Most High.",
        "Let the decisions, relationships and priorities of everyone in our household honor God.",
        "A covenant of preservation over our family: no evil or plague near our dwelling.",
        "End barrenness and fruitlessness; let everyone flourish in their God-given assignment with no wasted life.",
        "Let every generation of our family know, love and serve God.",
        "End cycles of ungodliness, broken homes and destructive habits in our family line with us.",
        "Grace to model real faith before our children; our obedience builds a foundation for generations unborn.",
        "Restore every family member who has wandered, with salvation, reconciliation and restoration.",
        "The blessing does not end with us: our seed continues and is established."]),
      ...P("Marriage", [
        "Make our home a heaven on earth.",
        "Let God's rain of blessing fall on every marital destiny.",
        "Let everything working against marital settlement die, and settle every unsettled area of marriage.",
        "Divine beauty for marital blessing; destroy every siege of the enemy against families.",
        "Let God-ordained partners show up; no one attracts the wrong person or marries their enemy."]),
      ...P("Our children", [
        "Salvation for our children; taught by the Lord, with great peace.",
        "Their foundation built on Christ, with God's Word evident in all they do.",
        "Open their eyes to God's will and to the enemy's tricks, and keep them from deception.",
        "Preserve their purity; separate them from bad friends and evil influences; end ungodly trends.",
        "Use them from a tender age like Samuel, and set them apart with excellence like Daniel.",
        "Wisdom, knowledge and discernment beyond their years, and gifts that elevate them and glorify God.",
        "Health and long life, protection from every snare, and no parent mourning over a child.",
        "Humility and honor for parents, and wisdom for parents and guardians to guide them.",
        "Open the wombs of everyone trusting God for children."])],
    declare: ["The Lord is our dwelling place in all generations.", "Our household is a fruitful vine and our children are olive shoots around our table.", "There is no missing generation in our spiritual heritage; what God plants in us flourishes after us.", "As for me and my house, we will serve the Lord."] },
  { id: "d6", n: 6, month: "June 2027", title: "I Am the Healed of the Lord", refs: "Isaiah 53:4-5, 1 Peter 2:24, Psalm 103:2-3, Jeremiah 17:14, Exodus 23:25-26",
    points: P("", [
      "Receive the healing touch of the Great Physician; we stand on the finished work of Christ, and by His stripes we are healed.",
      "Let the Spirit that raised Jesus quicken our bodies; uproot every planting of sickness; every organ and cell working as God intended, with a strong immune system.",
      "Break every curse of infirmity in our family line, and give divine health to every member of our household.",
      "Grace and discipline over appetites and habits that harm our health; wisdom for nutrition and exercise.",
      "Renew our youth like the eagle's, with strength sustained as our days increase.",
      "Preserve us from conditions that would hinder our assignment: we shall live and declare the works of the Lord.",
      "A clean, sound mind; reject depression, dejection and despair.",
      "Protect our family from every arrow of sickness.",
      "Heal the sick in our church, give success to those in surgery, and wisdom to medical professionals.",
      "Let 2027 be full of testimonies of healing and supernatural vitality."]),
    declare: ["Jehovah Rapha is our God, our Healer, Sustainer and Restorer.", "Our light breaks forth like the morning and our health springs forth speedily.", "We receive wholeness in spirit, soul and body."] },
  { id: "d7", n: 7, month: "July 2027", title: "I Am a Fruitful Bough", refs: "Galatians 5:22-23, Genesis 49:22, Psalm 1:3, John 15:5-8, Jeremiah 17:8",
    points: P("", [
      "Roots deep in Christ, drawing nourishment from His presence.",
      "Purge everything that hinders our fruitfulness, and let the fruit of the Spirit show in our character, conduct and relationships.",
      "A heart that is fertile ground for the Word; deliver us from barrenness.",
      "Stir up dormant gifts, and make us fruitful in soul-winning and discipleship.",
      "Activate every potential; no talent or resource lies dormant, and our hands are anointed for productive work.",
      "Wisdom to turn ideas into solutions and opportunities into results.",
      "Deliver us from unproductive busyness, procrastination and distraction; give us discipline, focus and diligence.",
      "Multiply the results of our labor and give us grace to finish what we start.",
      "Restore lost years and opportunities; we will enjoy the work of our hands and not build for another to inhabit.",
      "Break walls of limitation and expand our influence.",
      "Make 2027 a season of abundant harvest and good success."]),
    declare: ["We are fruitful in every good work and carry the blessing of fruitfulness.", "We flourish in unfavorable seasons and bear fruit even in drought.", "Our branches run over the wall."] },
  { id: "d8", n: 8, month: "August 2027", title: "Basking in Grace upon Grace", refs: "John 1:16, Hebrews 4:16, 2 Corinthians 9:8",
    points: P("", [
      "All-round sufficiency: all grace abounding to us in all things at all times (2 Cor 9:8).",
      "Spiritual maturity and deeper intimacy with God, and the right words at the right time.",
      "Good success, recovery of lost opportunities and years, and acceleration.",
      "Distinction among our contemporaries, and favor with God and man.",
      "Enlargement, divine opportunities and increased responsibility.",
      "Financial sufficiency, wise stewardship and generosity.",
      "Grace for new seasons and hard transitions without losing our peace, and resilience under pressure.",
      "Good relationships and connections with people of purpose.",
      "Ease instead of needless struggle, and sound, strategic decisions.",
      "Discernment of times and seasons: neither premature nor late.",
      "Capacity to carry the blessings God has prepared, and to handle prominence without pride.",
      "Emotional mastery, letting go of the past, and rest without anxiety.",
      "A legacy for future generations, and finishing well."]),
    declare: ["Out of Christ's fullness we receive grace upon grace, and we shall not be deficient in grace.", "Grace for every season, assignment, transition and opportunity.", "His grace carries us to the finish line."] },
  { id: "d9", n: 9, month: "September 2027", title: "Faithful Stewards of the Power of God", refs: "Acts 1:8, Zechariah 4:6, Joel 2:28-29, 1 Peter 4:10-11",
    points: P("", [
      "Thank God for the Holy Spirit in us and the resurrection power at work in us.",
      "A fresh outpouring of the Holy Ghost and revival, with hunger and thirst for His presence.",
      "Break spiritual dryness, complacency and powerless Christianity; fire on our prayer altars.",
      "Fresh oil and stirred gifts: wisdom, knowledge, faith, healing, miracles and accurate prophecy.",
      "Sharp discernment against deception and counterfeits.",
      "Our children and young people as vessels of the Spirit.",
      "Deliverance and lasting freedom for the oppressed, with signs and wonders.",
      "Boldness to proclaim Jesus, a harvest of souls, and the capacity to disciple them.",
      "Power that reaches our homes, workplaces, schools and city.",
      "Unity, holiness, love and humility to steward power faithfully, with gifts matched by the fruit of the Spirit."]),
    declare: ["We are temples of the Holy Ghost, vessels of His presence and power.", "Not by might, not by power, but by the Spirit of the Lord.", "Fresh fire, fresh oil, fresh hunger."] },
  { id: "d10", n: 10, month: "October 2027", title: "From the Womb to the Hoary Head", refs: "Isaiah 46:4, Psalm 91:16, Psalm 71:17-18, Deut 34:7, Psalm 118:17",
    points: P("", [
      "We shall not die but live to declare the works of the Lord; no premature death in our household.",
      "Plead the blood of Jesus over our lives, our family and our loved ones against untimely death.",
      "Cancel every arrow, evil appointment, covenant or sentence against our lives and family, and close every door opened to it.",
      "Reject every sickness unto death; nothing we eat or drink harms us.",
      "Send God's angels of life to surround and protect us.",
      "Our lives are hidden with Christ in God and covered by His blood.",
      "We shall live to fulfil God's purpose and the number of our days.",
      "The Lord preserves our going out and our coming in, through the end of 2026 and all of 2027."]),
    declare: ["The God of our childhood is the God of our old age.", "We shall fulfil the number of our days, live long, strong and well, and finish well.", "We shall rejoice over our children's children."] },
  { id: "d11", n: 11, month: "November 2027", title: "God Has Made Me to Laugh", refs: "Genesis 21:6, Psalm 126:1-3, Job 8:21",
    points: P("", [
      "End every long-standing sorrow in our lives and family; mercy that gives unending laughter.",
      "Make 2027 a year of jubilee: open doors, unusual testimonies and rejoicing.",
      "Turn secret tears of pain into public celebration.",
      "Break every power sitting on or contesting our joy, so our joy is full and not cut short.",
      "Come against depression, despair, confusion, anxiety, fear, shame, guilt and frustration.",
      "Receive the peace that passes understanding.",
      "Failure will not stop us at the edge of breakthrough, and wasted opportunities are brought to an end.",
      "By God's favor, reverse wasted years and turn pain and shame to joy.",
      "Move us from strength to strength and from glory to glory."]),
    declare: ["In 2027 we shall laugh without fear and rejoice without reservation.", "The Lord has made us laugh; all who hear will laugh with us.", "Laughter over answered prayers, fulfilled promises and divine surprises."] },
  { id: "d12", n: 12, month: "December 2027", title: "Divine Emergence", refs: "Isaiah 60:1-5, Isaiah 58:8, Philippians 1:6, Daniel 11:32",
    points: P("", [
      "Let God's light shine through us so people come to our light, and break forth out of obscurity.",
      "Arise and shine in 2027, and let our light increase in brightness.",
      "God's glory visible on our lives, and the excellence of His Spirit in our character, conduct and work.",
      "Make us a beacon of hope for people in hard seasons, bringing light where there is confusion and darkness.",
      "Make us a relevant voice to our generation.",
      "Let our children emerge as unmistakable expressions of God's agenda in this generation, and the church too.",
      "Praise and thanksgiving, declaring who we are in Christ: chosen, redeemed, free from condemnation, seated with Christ, with the mind of Christ and no spirit of fear."]),
    declare: ["We arise, we shine, we emerge, with clarity, confidence, competence, character and spiritual authority.", "Our rising shall not be aborted and our shining shall not be suppressed.", "We emerge in His purpose."] }
];

// Which church prayer day to pray each morning and night this week (change freely).

// Short prayer topics for each point (same order as the points above). The slideshow shows these as the
// concentration for each prayer, so we pray in our own words. The full points stay in the library.
export const SHORT = {
  d1: ["Thanks for life and redemption", "Thanks for mercy, healing and provision", "Thanks for the church and our growth", "Thanks in advance for 2027", "A household full of thanksgiving", "Reasons to rejoice and testify", "Sorrow turned to testimony", "Joy and peace protected", "Full joy and lasting celebration"],
  d2: ["Waiting on God's strength", "Strength renewed: body, mind, spirit", "Freedom from lukewarmness", "Fresh fire of the Holy Spirit", "Youth renewed, strong and fruitful", "Lifted beyond our limits", "Breaking ceilings and mediocrity", "Cancelling negative words", "Freedom from fear and the past", "Open doors, with wisdom to carry them"],
  d3: ["God's wisdom beyond our experience", "Spirit of wisdom and revelation", "Freedom from confusion", "Carriers of solutions", "Eyes opened to missed opportunities", "Fresh ideas and creativity", "The right people and resources", "Gifts making room for us", "Humility as influence grows"],
  d5: ["God as our dwelling place", "Hidden in the secret place", "Our household honoring God", "Protection over our home", "Fruitfulness, no wasted life", "Every generation serving God", "Breaking family cycles", "Modelling faith for our children", "Wanderers restored", "Blessing continuing in our seed",
    "A heaven on earth home", "Blessing on every marriage", "Marriages settled and secure", "Beauty and protection for families", "God-ordained partners",
    "Salvation for our children", "A foundation built on Christ", "Eyes open to God's will, no deception", "Purity and good friends", "Used early, set apart with excellence", "Wisdom and gifts", "Health and long life", "Honor for parents, wisdom to guide", "Fruitful wombs"],
  d6: ["Healing by His stripes", "Every organ and cell restored", "Family curses of sickness broken", "Healthy habits and discipline", "Strength renewed for life", "Health for our assignment", "A sound mind, no depression", "Protection from sickness", "The sick, surgeons and doctors", "A year of healing testimonies"],
  d7: ["Roots deep in Christ", "Fruit of the Spirit in us", "A heart ready for the Word", "Gifts stirred, souls won", "Every potential activated", "Ideas turned into results", "Focus and diligence, no procrastination", "Finishing what we start", "Lost years restored", "Influence expanded", "A year of abundant harvest"],
  d8: ["All-round sufficiency", "Spiritual maturity and intimacy", "Good success and acceleration", "Favor and distinction", "Enlargement and opportunity", "Financial sufficiency and stewardship", "Grace for new seasons", "Good relationships", "Ease and sound decisions", "Seasons discerned, right timing", "Capacity to carry blessing", "Rest, emotional mastery, letting go", "Legacy and finishing well"],
  d9: ["Thanks for the Spirit in us", "Fresh outpouring and hunger", "Fire on our altars", "Gifts stirred", "Discernment against deception", "Children as vessels", "Deliverance and freedom", "Boldness and a harvest of souls", "Power for home, work and city", "Unity, holiness and humility"],
  d10: ["Life, no premature death", "The blood of Jesus over us", "Cancelling every evil appointment", "Protection from sickness", "Angels of life around us", "Hidden in Christ", "Fulfilling all our days", "Preserved going out and coming in"],
  d11: ["End of long sorrow", "A year of jubilee", "Tears turned to celebration", "Joy defended", "Freedom from depression and anxiety", "The peace of God", "Breakthrough, no failure at the edge", "Wasted years reversed", "Strength to strength, glory to glory"],
  d12: ["Light breaking out of obscurity", "Arise and shine", "God's glory on our lives", "A beacon of hope", "A relevant voice to our generation", "Our children emerging for God", "Who we are in Christ"]
};

// The 12 church days are woven into our own 5 themed days. Each day has a morning (5 AM) and a night
// (10:30 PM) session built from one or more church days, so every point is prayed once inside the theme.
// piece: { id, part? (only that group), decl? (include declarations), only? ("declare" = declarations only) }
export const SESSIONS = {
  mon: { theme: "Thanksgiving + self-examination",
    am: { title: "Thanksgiving for 2026", focus: "Thank God for what He did, and thank Him ahead for 2027.", pieces: [{ id: "d1" }, { own: [{ t: "Thanks for each other", f: "Thank You for one another: the love, patience and growth between us this year." }, { t: "Thanks for provision in 2026", f: "Thank You for every provision in 2026: each delivery, each open door, each meal on our table." }, { t: "Thanks for protection and lessons", f: "Thank You for protection, and for the lessons that came through the hard things." }] }] },
    pm: { title: "Grace to see and change", focus: "After today's self-examination: grace for our flaw and our sin pattern, and for the season ahead.", pieces: [{ own: [{ t: "Search us, Holy Spirit", f: "Holy Spirit, search us and show us what we cannot see in ourselves (Psalm 139:23-24)." }, { t: "Forgiveness for known and hidden sin", f: "Forgive us for the sins we know and the ones we have hidden, excused or ignored." }, { t: "Our one flaw and one sin named", f: "Show each of us our one main flaw and our one sin pattern, and give us courage to name them to each other." }, { t: "Forgiveness between us", f: "Heal and forgive every hurt, harsh word and wrong attitude between us. Make us quick to say sorry and quick to forgive." }, { t: "Breaking repeating habits", f: "Break the habits that keep repeating, and replace them with the fruit of the Spirit." }, { t: "Clean mind, eyes, words and motives", f: "Cleanse our minds, our eyes, our words and our motives, and how we use our time and money." }, { t: "Humility, no excuses or blaming", f: "Give us honest, humble hearts: no pride, no excuses and no blaming each other." }, { t: "No condemnation, a fresh start for 2027", f: "Thank You that there is no condemnation in Christ Jesus. As we repent, let us start fresh for 2027." }] }, { id: "d8" }] } },
  tue: { theme: "Water",
    am: { title: "Water: healing and cleansing", focus: "Wash and renew us in body, mind and spirit. Health for us and our family.", pieces: [{ id: "d6" }] },
    pm: { title: "Water: joy flows again", focus: "Rivers of joy. Secret tears turned to laughter and peace.", pieces: [{ id: "d11" }, { own: [{ t: "Joy and laughter restored at home", f: "Restore joy and laughter in our home, our marriage and our friendships." }] }] } },
  wed: { theme: "Fire",
    am: { title: "Fire: power and purpose", focus: "Fresh fire of the Spirit. Divine solutions, and faithful stewardship of the power God gives.", pieces: [{ id: "d3" }, { id: "d9" }] },
    pm: { title: "Fire: protection over our lives", focus: "A wall of fire around us. Long life and our family preserved.", pieces: [{ id: "d10" }, { own: [{ t: "Protection on our travels", f: "A hedge of protection over our road trips, our vehicles and everyone we travel with." }, { t: "Peace over our families far away", f: "Protection and peace over our families back home and every loved one far from us." }] }] } },
  thu: { theme: "Nature",
    am: { title: "Nature: our home and generations", focus: "Rooted like a tree by the water. Our home, our family line, cycles broken.", pieces: [{ id: "d5", part: "Our home and generations" }] },
    pm: { title: "Nature: fruitful and flourishing", focus: "Fruit that remains. Character, fruitfulness and growth in everything we do.", pieces: [{ id: "d7" }] } },
  fri: { theme: "Air",
    am: { title: "Air: soar and emerge", focus: "Rise on eagle's wings. Vision, destiny and divine emergence for 2027.", pieces: [{ id: "d2" }, { id: "d12" }] },
    pm: { title: "Air: marriage and children", focus: "Release our marriage and our children, and everything ahead, into God's hands.", pieces: [{ id: "d5", part: "Marriage and Our children", decl: true }] } },
  sat: { theme: "Full work day",
    am: { title: "Declarations, part 1", focus: "Speak out what we prayed this week.", pieces: ["d1", "d8", "d6", "d11", "d3", "d9"].map(id => ({ id, only: "declare" })) },
    pm: { title: "Declarations, part 2", focus: "Speak out what we prayed this week.", pieces: ["d10", "d5", "d7", "d2", "d12"].map(id => ({ id, only: "declare" })) } },
  sun: { theme: "Dedicate the year",
    am: { title: "Dedicate 2027", focus: "All the declarations, then give the whole year to God.", pieces: CHURCH_DAYS.filter(d => !d.missing).map(d => ({ id: d.id, only: "declare" })) },
    pm: null }
};

// Bible readings for each session. The text is loaded from a public Bible API when the slideshow opens
// (King James Version); if it cannot load, the reference is shown so you can read from your own Bible.
export const SCRIPT_V = 3;
const SCRIPT = {
  mon: { am: ["Psalm 100", "Psalm 103:1-14", "Lamentations 3:19-26", "1 Thessalonians 5:12-24", "Luke 17:11-19"], pm: ["Psalm 139:1-24", "Psalm 51:1-17", "Luke 18:9-14", "1 John 1:5-10", "Hebrews 4:12-16"] },
  tue: { am: ["Exodus 15:22-27", "Psalm 23", "Isaiah 53:3-6", "Ezekiel 36:24-28", "John 7:37-39"], pm: ["Psalm 126", "Genesis 21:1-7", "Isaiah 12:1-6", "Nehemiah 8:9-12", "John 16:20-24"] },
  wed: { am: ["Exodus 3:1-6", "Zechariah 4:1-7", "Malachi 3:1-4", "Acts 1:6-8", "Acts 2:1-13"], pm: ["Psalm 91", "Isaiah 43:1-7", "Daniel 3:19-28", "Zechariah 2:1-5"] },
  thu: { am: ["Psalm 1", "Jeremiah 17:5-8", "Psalm 128", "Isaiah 44:1-5", "Joshua 24:14-15"], pm: ["Galatians 5:16-26", "John 15:1-11", "Genesis 49:22-26", "Psalm 92:12-15", "Mark 4:26-32"] },
  fri: { am: ["Isaiah 40:27-31", "Exodus 19:3-6", "Deuteronomy 32:9-12", "Isaiah 60:1-5", "Habakkuk 2:1-3"], pm: ["Psalm 127", "Deuteronomy 6:4-9", "Ecclesiastes 4:9-12", "Colossians 3:12-17", "Mark 10:13-16"] },
  sat: { am: ["Job 22:21-30", "Proverbs 18:20-21", "Joshua 1:6-9"], pm: ["Psalm 19:7-14", "Isaiah 55:8-11", "Mark 11:22-24"] },
  sun: { am: ["Psalm 37:1-7", "Proverbs 3:1-8", "Psalm 90:12-17", "Jeremiah 29:11-14"], pm: [] }
};
for (const k of Object.keys(SESSIONS)) for (const w of ["am", "pm"]) if (SESSIONS[k][w]) SESSIONS[k][w].scripture = SCRIPT[k][w];

// The readings that shipped first, so a saved plan that still has them can be upgraded to the longer ones.
export const OLD_SCRIPT = {
  mon: { am: ["Psalm 100", "1 Thessalonians 5:16-18", "Lamentations 3:22-23"], pm: ["Psalm 139:23-24", "1 John 1:9", "Hebrews 4:16"] },
  tue: { am: ["Isaiah 53:4-5", "Ezekiel 36:25-26", "John 7:37-38", "Psalm 103:2-3"], pm: ["Psalm 126:1-3", "Genesis 21:6", "Isaiah 12:3"] },
  wed: { am: ["Acts 2:1-4", "Zechariah 4:6", "Acts 1:8", "Malachi 3:2-3"], pm: ["Psalm 91:1-4", "Isaiah 46:4", "Zechariah 2:5"] },
  thu: { am: ["Psalm 1:1-3", "Jeremiah 17:7-8", "Psalm 128", "Isaiah 44:3-4"], pm: ["Galatians 5:22-23", "John 15:5-8", "Genesis 49:22"] },
  fri: { am: ["Isaiah 40:31", "Exodus 19:4", "Isaiah 60:1-3", "Habakkuk 2:2"], pm: ["Psalm 127:1-5", "Joshua 24:15", "Proverbs 22:6"] },
  sat: { am: ["Job 22:28"], pm: ["Proverbs 18:21"] },
  sun: { am: ["Psalm 37:5", "Proverbs 3:5-6", "Psalm 90:17"], pm: [] }
};

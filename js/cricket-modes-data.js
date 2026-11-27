/* Cricket - competitions, teams, real-player rosters and short tournament engine.
   Classic script so the game still works when opened directly from disk. */
(function () {
  "use strict";

  // ---------------------------------------------------------------- name pools
  const POOLS = {
    india: {
      first: ["Arjun", "Rohan", "Vikram", "Aditya", "Karan", "Ishaan", "Rahul", "Siddharth", "Manav", "Dev", "Yash", "Aarav", "Nikhil", "Kabir"],
      last: ["Mehta", "Sharma", "Iyer", "Patel", "Nair", "Rao", "Kapoor", "Verma", "Joshi", "Bose", "Reddy", "Chopra", "Kulkarni", "Shetty"],
    },
    australia: {
      first: ["Jack", "Liam", "Noah", "Ethan", "Cooper", "Mason", "Hunter", "Lachlan", "Riley", "Cameron", "Blake", "Aiden", "Tyler", "Jesse"],
      last: ["Turner", "Bennett", "Fletcher", "Harper", "Reid", "Walker", "Hughes", "Mitchell", "Carter", "Brooks", "Lawson", "Ellis", "Dawson", "Parker"],
    },
    england: {
      first: ["Oliver", "Harry", "George", "Charlie", "Jacob", "Thomas", "Alfie", "Henry", "William", "James", "Freddie", "Sam", "Ben", "Oscar"],
      last: ["Wright", "Clarke", "Hall", "Green", "Baker", "Adams", "Collins", "Edwards", "Stewart", "Ward", "Cooper", "Foster", "Bailey", "Reed"],
    },
    southafrica: {
      first: ["Pieter", "Johan", "Ruan", "Dewald", "Henco", "Wian", "Tristan", "Marco", "Divan", "Kyle", "Brandon", "Ruben", "Cobus", "Evan"],
      last: ["van der Merwe", "Botha", "Pretorius", "Erasmus", "Nel", "Smit", "Kruger", "Fourie", "Marais", "Engelbrecht", "Jacobs", "Louw", "Visser", "Coetzee"],
    },
    newzealand: {
      first: ["Finn", "Toby", "Callum", "Hamish", "Scott", "Josh", "Cole", "Zane", "Logan", "Dylan", "Lucas", "Cody", "Rhys", "Brodie"],
      last: ["Taylor", "Wilson", "Thompson", "Robinson", "Walker", "Young", "Harris", "Martin", "Lewis", "King", "Murray", "Fraser", "Bishop", "Holland"],
    },
    pakistan: {
      first: ["Bilal", "Hamza", "Usman", "Faisal", "Imran", "Saad", "Zain", "Haris", "Areeb", "Danish", "Farhan", "Junaid", "Talha", "Sameer"],
      last: ["Khan", "Ahmed", "Malik", "Butt", "Raza", "Iqbal", "Shah", "Ali", "Hussain", "Qureshi", "Nawaz", "Sattar", "Baig", "Chaudhry"],
    },
    srilanka: {
      first: ["Dilan", "Kasun", "Lahiru", "Nuwan", "Pathum", "Isuru", "Chamika", "Dasun", "Ashen", "Kavindu", "Praveen", "Tharindu", "Ravindu", "Janith"],
      last: ["Perera", "Fernando", "Jayasuriya", "de Silva", "Bandara", "Mendis", "Ratnayake", "Weerasinghe", "Karunaratne", "Gunasekara", "Dissanayake", "Pathirana", "Herath", "Samaraweera"],
    },
    westindies: {
      first: ["Jomal", "Tyrese", "Kadeem", "Andre", "Rovman", "Shimron", "Odean", "Romario", "Akeal", "Keon", "Jaden", "Ravi", "Dario", "Jamal"],
      last: ["Baptiste", "Charles", "Daniel", "Grant", "Hercules", "Marshall", "Pierre", "Simon", "Thomas", "Williams", "Browne", "Carty", "Greaves", "Rutherford"],
    },
  };

  // ---------------------------------------------------------------- teams
  const TEAM_DEFS = [
    // International
    { id: "ind", name: "India", short: "IND", region: "Asia", pool: "india", primary: "#1d4ed8", secondary: "#ff8a00", helmet: "#0b2a6b", pants: "#f4f6fa", desc: "Blue brigade with a fearless top order." },
    { id: "aus", name: "Australia", short: "AUS", region: "Oceania", pool: "australia", primary: "#ffc83d", secondary: "#0a7a3c", helmet: "#0a5c33", pants: "#f4f6fa", desc: "Gold shirts, green trim, relentless cricket." },
    { id: "eng", name: "England", short: "ENG", region: "Europe", pool: "england", primary: "#1e3a8a", secondary: "#e01010", helmet: "#1e3a8a", pants: "#f4f6fa", desc: "Navy blue with a red edge and a deep batting card." },
    { id: "rsa", name: "South Africa", short: "RSA", region: "Africa", pool: "southafrica", primary: "#0a7a3c", secondary: "#ffc83d", helmet: "#0a5c33", pants: "#f4f6fa", desc: "Green machine with pace and power." },
    { id: "nzl", name: "New Zealand", short: "NZL", region: "Oceania", pool: "newzealand", primary: "#171717", secondary: "#cbd5e1", helmet: "#111111", pants: "#262b33", desc: "Black shirts, silver trim, calm under pressure." },
    { id: "pak", name: "Pakistan", short: "PAK", region: "Asia", pool: "pakistan", primary: "#0a7a3c", secondary: "#f5f5f0", helmet: "#0a5c33", pants: "#f4f6fa", desc: "Green and white with explosive match-winners." },
    { id: "sl", name: "Sri Lanka", short: "SL", region: "Asia", pool: "srilanka", primary: "#1e40af", secondary: "#ffc83d", helmet: "#1e3a8a", pants: "#f4f6fa", desc: "Blue and gold, full of flair and spin." },
    { id: "wi", name: "West Indies", short: "WI", region: "Caribbean", pool: "westindies", primary: "#7b1e3a", secondary: "#ffc83d", helmet: "#5c162b", pants: "#f4f6fa", desc: "Maroon and gold, built for big hitting." },

    // ICL - fictional city franchises
    { id: "mum", name: "Mumbai Mariners", short: "MUM", region: "Mumbai", pool: "india", primary: "#1d4ed8", secondary: "#ffc83d", helmet: "#0b2a6b", pants: "#f4f6fa", desc: "Coastal power-hitters with a golden finishing touch." },
    { id: "che", name: "Chennai Kingsmen", short: "CHE", region: "Chennai", pool: "india", primary: "#ffd700", secondary: "#0b1f3a", helmet: "#0b1f3a", pants: "#f4f6fa", desc: "Yellow shirts, navy steel, never out of the fight." },
    { id: "blr", name: "Bengaluru Strikers", short: "BLR", region: "Bengaluru", pool: "india", primary: "#d92027", secondary: "#111111", helmet: "#111111", pants: "#1f2937", desc: "Red-hot hitting with a black-tie edge." },
    { id: "raj", name: "Rajasthan Rangers", short: "RAJ", region: "Rajasthan", pool: "india", primary: "#ff4fa3", secondary: "#5a1bb3", helmet: "#5a1bb3", pants: "#f4f6fa", desc: "Pink and purple; fearless cricket in the desert." },
    { id: "kol", name: "Kolkata Cavaliers", short: "KOL", region: "Kolkata", pool: "india", primary: "#5a1bb3", secondary: "#ffc83d", helmet: "#42118f", pants: "#f4f6fa", desc: "Purple-and-gold cavalry with a loud home crowd." },
    { id: "hyd", name: "Hyderabad Falcons", short: "HYD", region: "Hyderabad", pool: "india", primary: "#ff7a00", secondary: "#0b1f3a", helmet: "#0b1f3a", pants: "#f4f6fa", desc: "Orange wings and navy focus; a fast, sharp side." },
    { id: "pun", name: "Punjab Lions", short: "PUN", region: "Punjab", pool: "india", primary: "#c8102e", secondary: "#c7d0d9", helmet: "#c8102e", pants: "#f4f6fa", desc: "Red and silver; raw power from the north." },
    { id: "ahm", name: "Ahmedabad Grit", short: "AHM", region: "Ahmedabad", pool: "india", primary: "#0f766e", secondary: "#0b1f3a", helmet: "#0f766e", pants: "#f4f6fa", desc: "Teal and navy; patient builders and cool finishers." },

    // BCL - fictional Australian clubs
    { id: "syd", name: "Sydney Thunderbolts", short: "SYD", region: "Sydney", pool: "australia", primary: "#1e90ff", secondary: "#b6ff3b", helmet: "#1e40af", pants: "#f4f6fa", desc: "Electric blue with a lime lightning edge." },
    { id: "mel", name: "Melbourne Mavericks", short: "MEL", region: "Melbourne", pool: "australia", primary: "#141414", secondary: "#ffc83d", helmet: "#111111", pants: "#262b33", desc: "Black and gold; the league's coolest customers." },
    { id: "bri", name: "Brisbane Firehawks", short: "BRI", region: "Brisbane", pool: "australia", primary: "#ff6b1a", secondary: "#0b1f3a", helmet: "#0b1f3a", pants: "#f4f6fa", desc: "Orange heat and navy steel from the north." },
    { id: "per", name: "Perth Wave", short: "PER", region: "Perth", pool: "australia", primary: "#6b21a8", secondary: "#22d3ee", helmet: "#6b21a8", pants: "#f4f6fa", desc: "Purple and cyan; ride the wave." },
    { id: "ade", name: "Adelaide Redbacks", short: "ADE", region: "Adelaide", pool: "australia", primary: "#c8102e", secondary: "#111111", helmet: "#111111", pants: "#1f2937", desc: "Red and black; small ground, big fight." },
    { id: "hob", name: "Hobart Tempest", short: "HOB", region: "Hobart", pool: "australia", primary: "#1e40af", secondary: "#6b21a8", helmet: "#1e3a8a", pants: "#f4f6fa", desc: "Blue and purple storm from the island." },
    { id: "can", name: "Canberra Comets", short: "CAN", region: "Canberra", pool: "australia", primary: "#16a34a", secondary: "#cbd5e1", helmet: "#166534", pants: "#f4f6fa", desc: "Green and silver; a bright, quick comet." },
    { id: "gcg", name: "Gold Coast Guardians", short: "GCG", region: "Gold Coast", pool: "australia", primary: "#f5b301", secondary: "#0f766e", helmet: "#0f766e", pants: "#f4f6fa", desc: "Gold and teal; beach-side swagger." },
  ];

  // ---------------------------------------------------------------- deterministic rosters
  function hashString(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rngFactory(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ROLE_LAYOUT = ["BAT", "BAT", "BAT", "BAT", "WK", "ALL", "ALL", "BOWL", "BOWL", "BOWL", "BOWL"];
  const BOWL_STYLES = ["Right-arm fast", "Left-arm fast", "Right-arm medium", "Off-spin", "Leg-spin", "Left-arm spin"];
  const ROLE_LABEL = { BAT: "Batter", WK: "Wicketkeeper", ALL: "All-rounder", BOWL: "Bowler" };

  // Real, popular cricketers (names only; no logos or likenesses).
  const INTERNATIONAL_ROSTERS = {
    ind: [
      "Rohit Sharma", "Virat Kohli", "Shubman Gill", "Suryakumar Yadav",
      "Rishabh Pant", "Hardik Pandya", "Ravindra Jadeja",
      "Jasprit Bumrah", "Kuldeep Yadav", "Mohammed Siraj", "Arshdeep Singh",
    ],
    aus: [
      "Travis Head", "David Warner", "Steve Smith", "Marnus Labuschagne",
      "Josh Inglis", "Glenn Maxwell", "Mitchell Marsh",
      "Pat Cummins", "Mitchell Starc", "Adam Zampa", "Josh Hazlewood",
    ],
    eng: [
      "Phil Salt", "Joe Root", "Harry Brook", "Ben Duckett",
      "Jos Buttler", "Ben Stokes", "Moeen Ali",
      "Jofra Archer", "Adil Rashid", "Mark Wood", "Reece Topley",
    ],
    rsa: [
      "Temba Bavuma", "Aiden Markram", "David Miller", "Reeza Hendricks",
      "Quinton de Kock", "Marco Jansen", "Tristan Stubbs",
      "Kagiso Rabada", "Keshav Maharaj", "Anrich Nortje", "Lungi Ngidi",
    ],
    nzl: [
      "Devon Conway", "Finn Allen", "Kane Williamson", "Daryl Mitchell",
      "Glenn Phillips", "Rachin Ravindra", "Mitchell Santner",
      "Tim Southee", "Trent Boult", "Lockie Ferguson", "Ish Sodhi",
    ],
    pak: [
      "Babar Azam", "Fakhar Zaman", "Saim Ayub", "Shan Masood",
      "Mohammad Rizwan", "Shadab Khan", "Imad Wasim",
      "Shaheen Afridi", "Naseem Shah", "Haris Rauf", "Abrar Ahmed",
    ],
    sl: [
      "Pathum Nissanka", "Charith Asalanka", "Dhananjaya de Silva", "Bhanuka Rajapaksa",
      "Kusal Mendis", "Wanindu Hasaranga", "Dasun Shanaka",
      "Maheesh Theekshana", "Matheesha Pathirana", "Nuwan Thushara", "Dilshan Madushanka",
    ],
    wi: [
      "Brandon King", "Shimron Hetmyer", "Rovman Powell", "Sherfane Rutherford",
      "Nicholas Pooran", "Andre Russell", "Jason Holder",
      "Alzarri Joseph", "Akeal Hosein", "Gudakesh Motie", "Romario Shepherd",
    ],
  };

  const FICTIONAL_LEAGUE = {
    mum: "icl", che: "icl", blr: "icl", raj: "icl", kol: "icl", hyd: "icl", pun: "icl", ahm: "icl",
    syd: "bcl", mel: "bcl", bri: "bcl", per: "bcl", ade: "bcl", hob: "bcl", can: "bcl", gcg: "bcl",
  };
  const FICTIONAL_SLOTS = {
    mum: 0, che: 1, blr: 2, raj: 3, kol: 4, hyd: 5, pun: 6, ahm: 7,
    syd: 0, mel: 1, bri: 2, per: 3, ade: 4, hob: 5, can: 6, gcg: 7,
  };
  const INT_ORDER = ["ind", "aus", "eng", "rsa", "nzl", "pak", "sl", "wi"];
  const LEFT_BAT = new Set([
    "Rishabh Pant", "Ravindra Jadeja", "Kuldeep Yadav",
    "David Warner", "Travis Head", "Mitchell Starc", "Josh Hazlewood",
    "Ben Duckett", "Ben Stokes", "Moeen Ali",
    "Quinton de Kock", "David Miller", "Kagiso Rabada",
    "Devon Conway", "Rachin Ravindra", "Mitchell Santner", "Trent Boult",
    "Fakhar Zaman", "Shan Masood", "Imad Wasim", "Shaheen Afridi", "Saim Ayub",
    "Bhanuka Rajapaksa", "Dilshan Madushanka",
    "Shimron Hetmyer", "Nicholas Pooran", "Sherfane Rutherford", "Akeal Hosein", "Gudakesh Motie",
  ]);
  const BOWL_STYLES_BY_PLAYER = {
    "Rohit Sharma": "Off-spin",
    "Hardik Pandya": "Right-arm fast-medium", "Ravindra Jadeja": "Left-arm orthodox",
    "Jasprit Bumrah": "Right-arm fast", "Kuldeep Yadav": "Left-arm wrist spin",
    "Mohammed Siraj": "Right-arm fast", "Arshdeep Singh": "Left-arm fast",
    "Glenn Maxwell": "Off-spin", "Mitchell Marsh": "Right-arm medium",
    "Pat Cummins": "Right-arm fast", "Mitchell Starc": "Left-arm fast",
    "Adam Zampa": "Leg-spin", "Josh Hazlewood": "Right-arm fast",
    "Ben Stokes": "Right-arm fast-medium", "Moeen Ali": "Off-spin",
    "Jofra Archer": "Right-arm fast", "Adil Rashid": "Leg-spin",
    "Mark Wood": "Right-arm fast", "Reece Topley": "Left-arm fast",
    "Marco Jansen": "Left-arm fast", "Tristan Stubbs": "Off-spin",
    "Kagiso Rabada": "Right-arm fast", "Keshav Maharaj": "Left-arm orthodox",
    "Anrich Nortje": "Right-arm fast", "Lungi Ngidi": "Right-arm fast",
    "Rachin Ravindra": "Left-arm orthodox", "Mitchell Santner": "Left-arm orthodox",
    "Tim Southee": "Right-arm fast", "Trent Boult": "Left-arm fast",
    "Lockie Ferguson": "Right-arm fast", "Ish Sodhi": "Leg-spin",
    "Shadab Khan": "Leg-spin", "Imad Wasim": "Left-arm orthodox",
    "Shaheen Afridi": "Left-arm fast", "Naseem Shah": "Right-arm fast",
    "Haris Rauf": "Right-arm fast", "Abrar Ahmed": "Leg-spin",
    "Wanindu Hasaranga": "Leg-spin", "Dasun Shanaka": "Right-arm medium",
    "Maheesh Theekshana": "Off-spin", "Matheesha Pathirana": "Right-arm fast",
    "Nuwan Thushara": "Left-arm fast", "Dilshan Madushanka": "Left-arm fast",
    "Andre Russell": "Right-arm fast", "Jason Holder": "Right-arm fast-medium",
    "Alzarri Joseph": "Right-arm fast", "Akeal Hosein": "Left-arm orthodox",
    "Gudakesh Motie": "Left-arm orthodox", "Romario Shepherd": "Right-arm fast-medium",
  };
  const STAR_POOLS = { BAT: [], WK: [], ALL: [], BOWL: [] };
  for (let j = 0; j < 4; j++) INT_ORDER.forEach((id) => STAR_POOLS.BAT.push(INTERNATIONAL_ROSTERS[id][j]));
  INT_ORDER.forEach((id) => STAR_POOLS.WK.push(INTERNATIONAL_ROSTERS[id][4]));
  for (let j = 0; j < 2; j++) INT_ORDER.forEach((id) => STAR_POOLS.ALL.push(INTERNATIONAL_ROSTERS[id][5 + j]));
  for (let j = 0; j < 4; j++) INT_ORDER.forEach((id) => STAR_POOLS.BOWL.push(INTERNATIONAL_ROSTERS[id][7 + j]));

  function rosterNamesFor(team) {
    if (INTERNATIONAL_ROSTERS[team.id]) return INTERNATIONAL_ROSTERS[team.id].slice();
    // ICL and BCL use the same 88-name real-star pool; each competition gets
    // a disjoint 8-team partition so no competition has duplicate players.
    const league = FICTIONAL_LEAGUE[team.id] || "icl";
    const shift = league === "bcl" ? 1 : 0;
    const slot = ((FICTIONAL_SLOTS[team.id] || 0) + shift) % 8;
    return [
      ...STAR_POOLS.BAT.slice(slot * 4, slot * 4 + 4),
      STAR_POOLS.WK[slot],
      ...STAR_POOLS.ALL.slice(slot * 2, slot * 2 + 2),
      ...STAR_POOLS.BOWL.slice(slot * 4, slot * 4 + 4),
    ];
  }

  function buildRoster(team) {
    const rng = rngFactory(hashString(team.id));
    const names = rosterNamesFor(team);
    const roster = [];
    ROLE_LAYOUT.forEach(function (role, i) {
      const name = names[i];
      const order = i < 2 ? "Top order" : (i < 4 ? "Middle order" : (role === "WK" ? "Keeper-batter" : (role === "ALL" ? "Finisher" : "Lower order")));
      const bat = LEFT_BAT.has(name) ? "Left-hand bat" : "Right-hand bat";
      let bowl = BOWL_STYLES_BY_PLAYER[name] || "—";
      if (!bowl || bowl === "—") {
        if (role === "BOWL") bowl = "Right-arm fast";
        else if (role === "ALL") bowl = "Right-arm medium";
      }
      const base = role === "BAT" ? 84 : role === "WK" ? 81 : role === "ALL" ? 83 : 82;
      const rating = Math.max(78, Math.min(96, Math.round(base + rng() * 10)));
      roster.push({
        id: team.id + "-" + (i + 1),
        name: name,
        role: role,
        roleLabel: ROLE_LABEL[role],
        order: order,
        bat: bat,
        bowl: bowl,
        rating: rating,
        number: i + 1,
        opener: i < 2,
      });
    });
    return roster;
  }

  const TEAMS = {};
  TEAM_DEFS.forEach(function (t) {
    const team = Object.assign({}, t);
    team.kit = {
      jersey: t.primary,
      accent: t.secondary,
      helmet: t.helmet,
      pants: t.pants,
    };
    team.roster = buildRoster(team);
    team.rating = Math.round(team.roster.reduce(function (s, p) { return s + p.rating; }, 0) / team.roster.length);
    TEAMS[t.id] = team;
  });

  // ---------------------------------------------------------------- competitions
  const COMPETITIONS = {
    worldcup: {
      id: "worldcup",
      name: "WORLD CUP",
      short: "WORLD CUP",
      category: "international",
      tag: "INTERNATIONAL",
      icon: "trophy",
      desc: "Eight nations. Two groups. One world champion.",
      longDesc: "Short-format global glory: two group games, then the knockout stage.",
      theme: { a: "#ffcf40", b: "#0b2a6b", accent: "#ffd166" },
      format: 2,
      teams: ["ind", "aus", "eng", "rsa", "nzl", "pak", "sl", "wi"],
      groups: { A: ["ind", "aus", "eng", "rsa"], B: ["nzl", "pak", "sl", "wi"] },
    },
    champions: {
      id: "champions",
      name: "CHAMPIONS LEAGUE",
      short: "CHAMPIONS",
      category: "international",
      tag: "INTERNATIONAL",
      icon: "crown",
      desc: "The elite international knockout under the lights.",
      longDesc: "A premium champions event with its own purple-and-gold presentation.",
      theme: { a: "#a78bfa", b: "#1e1b4b", accent: "#f0abfc" },
      format: 2,
      teams: ["ind", "eng", "nzl", "sl", "aus", "rsa", "pak", "wi"],
      groups: { A: ["ind", "eng", "nzl", "sl"], B: ["aus", "rsa", "pak", "wi"] },
    },
    icl: {
      id: "icl",
      name: "INDIAN CRICKET LEAGUE",
      short: "ICL",
      category: "league",
      tag: "LEAGUE",
      icon: "flame",
      desc: "Eight city franchises. One night of fireworks.",
      longDesc: "An original Indian city league with bold kits and a packed-house feel.",
      theme: { a: "#1d4ed8", b: "#ff8a00", accent: "#ffcf40" },
      format: 2,
      teams: ["mum", "che", "blr", "raj", "kol", "hyd", "pun", "ahm"],
      groups: { A: ["mum", "che", "blr", "raj"], B: ["kol", "hyd", "pun", "ahm"] },
    },
    bcl: {
      id: "bcl",
      name: "BIG CLASH LEAGUE",
      short: "BCL",
      category: "league",
      tag: "LEAGUE",
      icon: "bolt",
      desc: "Big hits. Bigger rivalries. Australia's party league.",
      longDesc: "An original Australian-inspired league: bright kits, short boundaries, loud crowds.",
      theme: { a: "#ff2d9b", b: "#22d3ee", accent: "#facc15" },
      format: 2,
      teams: ["syd", "mel", "bri", "per", "ade", "hob", "can", "gcg"],
      groups: { A: ["syd", "mel", "bri", "per"], B: ["ade", "hob", "can", "gcg"] },
    },
  };

  const COMPETITION_LIST = ["worldcup", "champions", "icl", "bcl"].map(function (id) { return COMPETITIONS[id]; });
  function getTeam(id) { return TEAMS[id] || null; }
  function getCompetition(id) { return COMPETITIONS[id] || null; }

  function teamGroup(comp, teamId) {
    if (!comp) return null;
    if (comp.groups.A.indexOf(teamId) >= 0) return "A";
    if (comp.groups.B.indexOf(teamId) >= 0) return "B";
    return null;
  }

  // ---------------------------------------------------------------- tournament engine
  const SAVE_KEY = "cricket3d-tournament-v1";
  const VERSION = 1;
  const DEFAULT_SETTINGS = { diff: "normal", night: false, handed: "R", overs: 2 };

  function pairingsForRound(round) {
    // Two rounds where every team plays exactly twice.
    return round === 0 ? [[0, 1], [2, 3]] : [[0, 2], [1, 3]];
  }

  function roundFixtures(state, round) {
    const comp = COMPETITIONS[state.compId];
    const out = [];
    ["A", "B"].forEach(function (g) {
      const group = state.groups[g];
      pairingsForRound(round).forEach(function (pair) {
        out.push({ group: g, a: group[pair[0]], b: group[pair[1]], round: round, stage: "group" });
      });
    });
    return out;
  }

  function nextUserMatch(state) {
    if (!state) return null;
    const comp = COMPETITIONS[state.compId];
    if (!comp) return null;
    if (state.stage === "group" && state.round < 2) {
      const fixtures = roundFixtures(state, state.round);
      const fx = fixtures.find(function (f) { return f.a === state.userId || f.b === state.userId; });
      if (!fx) return null;
      const opponentId = fx.a === state.userId ? fx.b : fx.a;
      return {
        stage: "group", round: state.round, group: fx.group, opponentId: opponentId,
        label: "GROUP MATCH " + (state.round + 1) + "/2",
        matchNo: state.round + 1,
      };
    }
    if (state.stage === "sf" && state.sf) {
      const idx = state.sf.findIndex(function (f) { return f.a === state.userId || f.b === state.userId; });
      if (idx < 0) return null;
      const fx = state.sf[idx];
      return { stage: "sf", label: "SEMIFINAL", matchNo: 3, opponentId: fx.a === state.userId ? fx.b : fx.a, fixtureIndex: idx };
    }
    if (state.stage === "final" && state.final) {
      return { stage: "final", label: "FINAL", matchNo: 4, opponentId: state.final.a === state.userId ? state.final.b : state.final.a };
    }
    return null;
  }

  function hasResult(state, stage, a, b) {
    return state.results.some(function (r) {
      return r.stage === stage && ((r.a === a && r.b === b) || (r.a === b && r.b === a));
    });
  }

  function simulateMatch(a, b, overs, stage, round) {
    const ta = TEAMS[a], tb = TEAMS[b];
    const ra = ta ? ta.rating : 85, rb = tb ? tb.rating : 85;
    function score(r) { return Math.max(16, Math.round(22 + (r - 80) * 0.55 + Math.random() * 15)); }
    let sa = score(ra), sb = score(rb);
    let winner;
    if (sa === sb) { sa += 1; winner = a; }
    else winner = sa > sb ? a : b;
    return {
      stage: stage || "group", round: round,
      a: a, b: b, scoreA: sa, scoreB: sb,
      oversA: overs || 2, oversB: overs || 2,
      winner: winner, simulated: true,
    };
  }

  function computeStandings(state) {
    const comp = COMPETITIONS[state.compId];
    const rows = { A: [], B: [] };
    ["A", "B"].forEach(function (g) {
      state.groups[g].forEach(function (id) {
        rows[g].push({ id: id, played: 0, won: 0, lost: 0, points: 0, runsFor: 0, oversFor: 0, runsAgainst: 0, oversAgainst: 0, nrr: 0 });
      });
    });
    const byId = {};
    ["A", "B"].forEach(function (g) { rows[g].forEach(function (r) { byId[r.id] = r; }); });
    state.results.filter(function (r) { return r.stage === "group"; }).forEach(function (r) {
      const A = byId[r.a], B = byId[r.b];
      if (!A || !B) return;
      A.played++; B.played++;
      A.runsFor += r.scoreA; A.oversFor += r.oversA || comp.format;
      A.runsAgainst += r.scoreB; A.oversAgainst += r.oversB || comp.format;
      B.runsFor += r.scoreB; B.oversFor += r.oversB || comp.format;
      B.runsAgainst += r.scoreA; B.oversAgainst += r.oversA || comp.format;
      if (r.winner === r.a) { A.won++; B.lost++; A.points += 2; }
      else { B.won++; A.lost++; B.points += 2; }
    });
    ["A", "B"].forEach(function (g) {
      rows[g].forEach(function (r) {
        r.nrr = (r.oversFor > 0 ? r.runsFor / r.oversFor : 0) - (r.oversAgainst > 0 ? r.runsAgainst / r.oversAgainst : 0);
      });
      rows[g].sort(function (x, y) {
        if (y.points !== x.points) return y.points - x.points;
        if (y.nrr !== x.nrr) return y.nrr - x.nrr;
        return (TEAMS[x.id].name < TEAMS[y.id].name) ? -1 : 1;
      });
    });
    return rows;
  }

  function finalizeGroups(state) {
    const standings = computeStandings(state);
    const qual = { A: standings.A.slice(0, 2), B: standings.B.slice(0, 2) };
    const group = teamGroup(COMPETITIONS[state.compId], state.userId);
    state.qualified = group ? qual[group].some(function (r) { return r.id === state.userId; }) : false;
    state.sf = [
      { a: qual.A[0].id, b: qual.B[1].id, label: "SF1" },
      { a: qual.B[0].id, b: qual.A[1].id, label: "SF2" },
    ];
    state.stage = state.qualified ? "sf" : "eliminated";
    state.eliminated = !state.qualified;
  }

  function recordUserResult(state, game) {
    if (!state) return state;
    const comp = COMPETITIONS[state.compId];
    const next = nextUserMatch(state);
    if (!next) return state;
    const opponent = next.opponentId;
    const userOvers = game.wkts >= 10 ? comp.format : Math.max(0.1, (game.balls || 0) / 6);
    const oppScore = Math.max(0, (game.target || 1) - 1);
    const result = {
      stage: next.stage, round: next.round, group: next.group,
      a: state.userId, b: opponent,
      scoreA: game.runs, scoreB: oppScore,
      oversA: userOvers, oversB: comp.format,
      winner: game.win ? state.userId : opponent,
      userMatch: true,
      userWkts: game.wkts, userBalls: game.balls,
      userFours: game.fours, userSixes: game.sixes,
      bats: game.bats || [],
    };
    state.results.push(result);
    state.lastResult = result;

    if (state.stage === "group") {
      roundFixtures(state, state.round).forEach(function (fx) {
        if (fx.a === state.userId || fx.b === state.userId) return;
        if (hasResult(state, "group", fx.a, fx.b)) return;
        state.results.push(simulateMatch(fx.a, fx.b, comp.format, "group", state.round));
      });
      state.round++;
      if (state.round >= 2) finalizeGroups(state);
    } else if (state.stage === "sf") {
      state.sf.forEach(function (fx, i) {
        if (fx.a === state.userId || fx.b === state.userId) return;
        if (hasResult(state, "sf", fx.a, fx.b)) return;
        state.results.push(simulateMatch(fx.a, fx.b, comp.format, "sf"));
      });
      const otherSF = state.sf.find(function (fx) { return fx.a !== state.userId && fx.b !== state.userId; });
      const otherResult = otherSF ? state.results.find(function (r) {
        return r.stage === "sf" && ((r.a === otherSF.a && r.b === otherSF.b) || (r.a === otherSF.b && r.b === otherSF.a));
      }) : null;
      const otherWinner = otherResult ? otherResult.winner : (otherSF ? otherSF.a : null);
      if (result.winner === state.userId) {
        state.final = { a: state.userId, b: otherWinner };
        state.stage = "final";
      } else {
        state.stage = "eliminated";
        state.eliminated = true;
        state.champion = null;
      }
    } else if (state.stage === "final") {
      state.champion = result.winner;
      state.stage = result.winner === state.userId ? "champion" : "runnerup";
    }
    state.updatedAt = Date.now();
    save(state);
    return state;
  }

  function create(compId, userId, lineup, settings) {
    const comp = COMPETITIONS[compId];
    if (!comp || !TEAMS[userId]) return null;
    const state = {
      v: VERSION,
      compId: compId,
      userId: userId,
      groups: { A: comp.groups.A.slice(), B: comp.groups.B.slice() },
      stage: "group",
      round: 0,
      results: [],
      lineup: (lineup || []).slice(0, 2),
      settings: Object.assign({}, DEFAULT_SETTINGS, settings || {}, { overs: comp.format }),
      lastResult: null,
      qualified: null,
      eliminated: false,
      sf: null,
      final: null,
      champion: null,
      createdAt: Date.now(),
    };
    save(state);
    return state;
  }

  function getUserGroup(state) {
    const comp = COMPETITIONS[state && state.compId];
    return comp ? teamGroup(comp, state.userId) : null;
  }

  function save(state) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.v !== VERSION || !COMPETITIONS[s.compId] || !TEAMS[s.userId]) return null;
      return s;
    } catch (e) { return null; }
  }
  function clear() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  }

  function stageLabel(state) {
    if (!state) return "";
    if (state.stage === "group") return "GROUP MATCH " + (Math.min(state.round, 1) + 1) + "/2";
    if (state.stage === "sf") return "SEMIFINAL";
    if (state.stage === "final") return "FINAL";
    if (state.stage === "champion") return "CHAMPIONS";
    if (state.stage === "runnerup") return "RUNNERS-UP";
    if (state.stage === "eliminated") return "ELIMINATED";
    return state.stage.toUpperCase();
  }

  function getBracket(state) {
    if (!state) return null;
    const sfResults = state.results.filter(function (r) { return r.stage === "sf"; });
    const sf = (state.sf || []).map(function (fx) {
      const result = sfResults.find(function (r) {
        return (r.a === fx.a && r.b === fx.b) || (r.a === fx.b && r.b === fx.a);
      }) || null;
      return Object.assign({}, fx, { result: result });
    });
    let final = null;
    if (state.final) {
      const fr = state.results.find(function (r) {
        return r.stage === "final" && ((r.a === state.final.a && r.b === state.final.b) || (r.a === state.final.b && r.b === state.final.a));
      }) || null;
      final = Object.assign({}, state.final, { result: fr });
    }
    return { sf: sf, final: final, champion: state.champion };
  }

  window.CRICKET_MODES = {
    TEAMS: TEAMS,
    TEAM_DEFS: TEAM_DEFS,
    COMPETITIONS: COMPETITIONS,
    COMPETITION_LIST: COMPETITION_LIST,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    getTeam: getTeam,
    getCompetition: getCompetition,
    teamGroup: teamGroup,
    ROLE_LABEL: ROLE_LABEL,
    Tournament: {
      create: create,
      nextUserMatch: nextUserMatch,
      roundFixtures: roundFixtures,
      recordUserResult: recordUserResult,
      computeStandings: computeStandings,
      getUserGroup: getUserGroup,
      stageLabel: stageLabel,
      getBracket: getBracket,
      simulateMatch: simulateMatch,
      save: save,
      load: load,
      clear: clear,
      SAVE_KEY: SAVE_KEY,
    },
  };
})();

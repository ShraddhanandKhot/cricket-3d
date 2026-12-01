/* Cricket - game mode menus, team/player selection, preview, tournament hub.
   Classic script; the inline game module supplies the host bridge. */
(function () {
  "use strict";
  const M = window.CRICKET_MODES;
  if (!M) return;
  const T = M.Tournament;

  let host = null;
  let root = null;
  const ui = {
    screen: "main",
    category: null,
    compId: null,
    single: false,
    teamId: null,
    lineup: [],
    oppId: null,
    tournament: null,
    saved: null,
    result: null,
    lastConfig: null,
    settings: Object.assign({}, M.DEFAULT_SETTINGS),
  };

  const ICONS = {
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.2 3.2 14.8 0 18M12 3c-3.2 3.2-3.2 14.8 0 18"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 3h8v5a4 4 0 0 1-8 0V3Z"/><path d="M8 5H4v2a3 3 0 0 0 3 3M16 5h4v2a3 3 0 0 1-3 3M12 12v5M9 21h6M10 17h4v4h-4z"/></svg>',
    crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7Z"/><path d="M5 18h14"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3c1.5 3-2 4-2 7 0 1.1.7 2 1.7 2.3C12.8 10 15 9 15 6.5c2.6 2.1 4 4.4 4 7.1a7 7 0 0 1-14 0C5 9.8 8.4 6.2 12 3Z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M13 2 5 13h6l-1 9 8-12h-6l1-8Z"/></svg>',
    bat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m14 3 7 7-8.5 8.5-7-7L14 3Z"/><path d="m4 20 4-4"/></svg>',
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function team(id) { return M.getTeam(id); }
  function comp(id) { return M.getCompetition(id); }
  function initials(name) {
    const parts = String(name || "").split(/\s+/).filter(Boolean);
    return ((parts[0] || "?")[0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  }
  function rand(n) { return Math.floor(Math.random() * n); }
  function stageLabel(s) { return T.stageLabel(s); }

  function crest(t, size) {
    if (!t) return "";
    return '<span class="gm-crest ' + (size || "") + '" style="--p:' + t.primary + ';--s:' + t.secondary + '">' + esc(t.short) + "</span>";
  }
  function jersey(t, extra) {
    if (!t) return "";
    return '<span class="gm-jersey" style="--p:' + t.primary + ';--s:' + t.secondary + ';' + (extra || "") + '"></span>';
  }
  function swatches(t) {
    return '<span class="gm-swatch" style="background:' + t.primary + '"></span><span class="gm-swatch" style="background:' + t.secondary + '"></span><span class="gm-swatch" style="background:' + t.helmet + '"></span>';
  }
  function playerAvatar(p, t) {
    return '<span class="avatar" style="--p:' + t.primary + ';--s:' + t.secondary + '">' + esc(initials(p.name)) + "</span>";
  }

  function topbar(backAct) {
    const crumbs = { main: "MAIN MENU", competitions: "COMPETITIONS", teams: "TEAM SELECT", players: "SQUAD", preview: "MATCH PREVIEW", hub: "TOURNAMENT", result: "MATCH RESULT" };
    return (
      '<div class="gm-top">' +
        '<div class="gm-brand"><div class="gm-mark">C</div><div class="gm-brand-txt"><div class="b1">CRICKET</div><div class="b2">WANKHEDE ARENA · WORLD TOUR</div></div></div>' +
        '<div class="gm-crumb">' + (crumbs[ui.screen] || "CRICKET") + "</div>" +
        (backAct ? '<button type="button" class="gm-back" data-act="back">&#8592; BACK</button>' : "") +
      "</div>"
    );
  }
  function hero(eyebrow, title, sub) {
    return '<div class="gm-hero"><div class="gm-eyebrow">' + esc(eyebrow) + '</div><h1>' + title + '</h1><p>' + esc(sub) + "</p></div>";
  }
  function shell(backAct, body) {
    return '<div class="gm-shell gm-in">' + topbar(backAct) + body +
      '<div class="gm-pagefoot">WANKHEDE ARENA · MUMBAI &nbsp;·&nbsp; REAL PLAYERS &nbsp;·&nbsp; ORIGINAL CLUBS</div></div>';
  }

  // ---------------------------------------------------------------- main
  function continueCard() {
    if (!ui.saved) return "";
    const c = comp(ui.saved.compId), t = team(ui.saved.userId);
    if (!c || !t) return "";
    return (
      '<button type="button" class="gm-continue" data-act="continue">' +
        '<span class="cc-tag">CONTINUE</span>' +
        '<span class="cc-main"><b>' + esc(c.name) + "</b><span>" + esc(t.name) + " · " + esc(stageLabel(ui.saved)) + "</span></span>" +
        '<span class="cc-go">&#8594;</span>' +
      "</button>"
    );
  }
  const MAIN_TILES = [
    { action: "open-mode", comp: "worldcup", title: "WORLD CUP", tag: "INTERNATIONAL", art: "worldcup", icon: "trophy", a: "#ffcf40", b: "#0b2a6b", lines: ["WORLD", "CUP"] },
    { action: "open-mode", comp: "champions", title: "CHAMPIONS LEAGUE", tag: "INTERNATIONAL", art: "champions", icon: "crown", a: "#a78bfa", b: "#1e1b4b", lines: ["CHAMPIONS", "LEAGUE"] },
    { action: "open-mode", comp: "icl", title: "ICL", tag: "INDIAN CRICKET LEAGUE", art: "icl", icon: "flame", a: "#1d4ed8", b: "#ff8a00", lines: ["INDIAN", "CRICKET", "LEAGUE"] },
    { action: "open-mode", comp: "bcl", title: "BCL", tag: "BIG CLASH LEAGUE", art: "bcl", icon: "bolt", a: "#ff2d9b", b: "#22d3ee", lines: ["BIG", "CLASH", "LEAGUE"] },
    { action: "single-mode", title: "SINGLE MATCH", tag: "QUICK PLAY", art: "single", icon: "bat", a: "#0f9d7a", b: "#06231e", lines: ["SINGLE", "MATCH"] },
    { action: "random-mode", title: "RANDOM CLASH", tag: "ONE TAP", art: "random", icon: "flame", a: "#f5b301", b: "#3a2a00", lines: ["RANDOM", "CLASH"] },
  ];
  function mainTile(t) {
    const badge = (t.lines || [t.title]).map(function (l) { return esc(l); }).join("<br>");
    return '<button type="button" class="gm-tile" data-act="' + t.action + '"' + (t.comp ? ' data-comp="' + t.comp + '"' : "") +
      ' style="--a:' + t.a + ';--b:' + t.b + '">' +
      '<span class="gm-tile-art" style="background-image:url(assets/tiles/' + t.art + '.jpg)"><span class="gm-tile-shade"></span><span class="gm-tile-tag">' + esc(t.tag) + '</span>' +
        '<span class="gm-tile-badge"><span class="gm-tile-icon">' + ICONS[t.icon] + '</span><span class="gm-tile-big">' + badge + '</span></span></span>' +
      '<span class="gm-tile-label"><span class="gm-tile-series">CRICKET</span><span class="gm-tile-name">' + esc(t.title) + '</span></span>' +
    "</button>";
  }
  function viewMain() {
    const body =
      '<div class="gm-select-head"><div><div class="gm-select-kicker">WORLD TOUR · SELECT A GAME</div>' +
        '<h1 class="gm-select-title">CHOOSE YOUR <span>GAME</span></h1></div>' +
        '<div class="gm-select-note">Four short tournaments, a quick single match, or a one-tap random clash.<br><b>Real cricketers. Original teams and crests.</b></div></div>' +
      continueCard() +
      '<div class="gm-tile-grid">' + MAIN_TILES.map(mainTile).join("") + "</div>";
    return shell("", body);
  }

  // ---------------------------------------------------------------- competition
  function competitionCards() {
    const list = ui.single ? M.COMPETITION_LIST : M.COMPETITION_LIST.filter(function (c) { return c.category === ui.category; });
    return list.map(function (c) {
      const mini = c.teams.slice(0, 8).map(function (id) {
        const t = team(id);
        return '<span class="gm-mini-crest" style="background:linear-gradient(140deg,' + t.primary + ',' + t.secondary + ');--p:' + t.primary + ';--s:' + t.secondary + '">' + esc(t.short) + "</span>";
      }).join("");
      return (
        '<button type="button" class="gm-comp-card" data-act="competition" data-comp="' + c.id + '" style="--a:' + c.theme.a + ';--b:' + c.theme.b + ';--accent:' + c.theme.accent + '">' +
          '<span class="orb"></span>' +
          '<div class="kicker">' + esc(c.tag) + " · " + (ui.single ? "QUICK MATCH POOL" : "8 TEAMS · 2 GROUPS") + "</div>" +
          "<h2>" + esc(c.name) + "</h2><p>" + esc(c.longDesc) + "</p>" +
          '<div class="crestline">' + mini + "</div>" +
          '<div class="badges">' + (ui.single ? '<span>QUICK MATCH</span><span>RANDOM OPPONENT</span><span>ANY TEAM</span>' : '<span>2 OVERS</span><span>GROUP + KNOCKOUT</span><span>ORIGINAL TEAMS</span>') + "</div>" +
          '<span class="go">&#8594;</span>' +
        "</button>"
      );
    }).join("");
  }
  function viewCompetitions() {
    const title = ui.single ? "SELECT A QUICK MATCH POOL" : (ui.category === "international" ? "CHOOSE YOUR INTERNATIONAL" : "CHOOSE YOUR LEAGUE");
    const eyebrow = ui.single ? "SINGLE MATCH · PICK A POOL" : (ui.category === "international" ? "INTERNATIONAL COMPETITIONS" : "FRANCHISE LEAGUES");
    const sub = ui.single ? "Pick the competition pool that will supply your team and opponent." : "Each competition is a short tournament: two group games, a semifinal and a final.";
    const foot = '<div class="gm-compfoot">' +
      '<div><span>TWO</span><b>GROUP GAMES</b><p>You play two short group matches; the other fixtures are simulated.</p></div>' +
      '<div><span>TOP 2</span><b>KNOCKOUT</b><p>The top two from each group reach the semifinals and then the final.</p></div>' +
      '<div><span>SAVE</span><b>CONTINUE</b><p>Your tournament is stored locally; continue it any time.</p></div>' +
      '</div>';
    return shell("main", hero(eyebrow, title, sub) + '<div class="gm-comp-grid">' + competitionCards() + "</div>" + foot);
  }

  // ---------------------------------------------------------------- teams
  function teamCard(t) {
    const c = comp(ui.compId);
    const group = M.teamGroup(c, t.id);
    const selected = ui.teamId === t.id;
    return (
      '<button type="button" class="gm-team-card' + (selected ? " selected" : "") + '" data-act="team" data-team="' + t.id + '" style="--p:' + t.primary + ';--s:' + t.secondary + '">' +
        '<div class="row1">' + crest(t) + '<div><div class="name">' + esc(t.name) + '</div><div class="region">' + esc(t.region) + (group ? " · GROUP " + group : "") + '</div></div><div class="jersey-mini">' + jersey(t) + "</div></div>" +
        '<div class="meta">' + swatches(t) + '<span class="rating">' + t.rating + " OVR</span></div>" +
        '<div class="desc">' + esc(t.desc) + "</div>" +
        '<div class="stars">' + t.roster.slice(0, 2).map(function (p) { return esc(p.name); }).join(" · ") + "</div>" +
        '<div class="kitline">' + jersey(t) + '<span>' + esc(t.short) + " KIT</span></div>" +
        '<div class="bottom"><span><b>XI</b> · ' + t.roster.length + ' players</span><span>' + (selected ? "SELECTED" : "SELECT") + "</span></div>" +
      "</button>"
    );
  }
  function viewTeams() {
    const c = comp(ui.compId);
    if (!c) { ui.screen = "competitions"; return ""; }
    const teams = c.teams.map(team);
    const selected = ui.teamId ? team(ui.teamId) : null;
    const body =
      hero(c.tag + " · " + c.short, "CHOOSE YOUR TEAM", "Every team has its own crest, kit colours, identity and star-studded XI.") +
      '<div class="gm-team-grid">' + teams.map(teamCard).join("") + "</div>" +
      '<div class="gm-bar"><div class="sel">' + (selected ? "Selected: <b>" + esc(selected.name) + "</b> · " + selected.rating + " OVR" : "Select a team to see its squad.") + "</div>" +
        '<div class="actions"><button type="button" class="gm-ghost" data-act="back">BACK</button><button type="button" class="gm-primary" data-act="confirm-team"' + (selected ? "" : " disabled") + ">CONFIRM TEAM &#8594;</button></div></div>";
    return shell("competitions", body);
  }

  // ---------------------------------------------------------------- players
  function slot(p, t, label) {
    if (!p) return '<div class="gm-slot"><div><div class="slot-label">' + label + '</div><div class="slot-empty">Pick a player from the squad</div></div></div>';
    return (
      '<div class="gm-slot filled" style="--s:' + t.secondary + '">' +
        '<div>' + playerAvatar(p, t) + '</div>' +
        '<div><div class="slot-label">' + label + '</div><div class="nm">' + esc(p.name) + '</div><div class="meta">' + esc(p.roleLabel) + " · " + esc(p.bat) + " · " + p.rating + "</div></div>" +
        '<div class="avatar" style="margin-left:auto;background:linear-gradient(145deg,' + t.primary + ',' + t.secondary + ')">' + p.rating + "</div>" +
      "</div>"
    );
  }
  function playerRow(p, t) {
    const selected = ui.lineup.indexOf(p.id) >= 0;
    return (
      '<button type="button" class="gm-player' + (selected ? " selected" : "") + '" data-act="player" data-player="' + p.id + '" style="--p:' + t.primary + ';--s:' + t.secondary + '">' +
        playerAvatar(p, t) +
        '<div><div class="nm">' + esc(p.name) + '</div><div class="meta">' + esc(p.roleLabel) + " · " + esc(p.bat) + " · " + esc(p.bowl) + '</div></div>' +
        '<span class="role">' + esc(p.role) + "</span><span class=\"rating\">" + p.rating + "</span>" +
      "</button>"
    );
  }
  function selectedPlayers(t) {
    return ui.lineup.map(function (id) { return t.roster.find(function (p) { return p.id === id; }); }).filter(Boolean);
  }
  function viewPlayers() {
    const t = team(ui.teamId), c = comp(ui.compId);
    if (!t) { ui.screen = "teams"; return ""; }
    const picks = selectedPlayers(t);
    const body =
      hero(c.tag + " · " + c.short, "PICK YOUR OPENERS", "Choose the two batters who walk out first. The rest of the squad follows in listed order.");
    const inner =
      '<div class="gm-player-layout">' +
        '<div class="gm-panel">' +
          '<div class="gm-panel-head"><h3>' + esc(t.name) + '</h3><span>XI</span></div>' +
          '<div class="gm-slots">' + slot(picks[0], t, "STRIKER") + slot(picks[1], t, "NON-STRIKER") + "</div>" +
          '<div class="gm-team-summary"><div class="kitrow">' + jersey(t) + '<div><div class="gm-smallcaps">TEAM KIT</div><div style="font-size:10px;font-weight:800;margin-top:2px">' + esc(t.name) + '</div></div></div><div class="swatches">' + swatches(t) + '</div><div class="mini">' + t.rating + ' OVR · ' + t.roster.length + ' PLAYERS · ' + esc(c.short) + '</div></div>' +
        "</div>" +
        '<div class="gm-panel"><div class="gm-panel-head"><h3>PLAYING XI</h3><span>SELECT 2</span></div><div class="gm-roster">' + t.roster.map(function (p) { return playerRow(p, t); }).join("") + '</div><div class="gm-note">Tap a player to add or remove an opener. The remaining players keep squad order.</div></div>' +
      "</div>" +
      '<div class="gm-bar"><div class="sel">Openers: <b>' + esc(picks.map(function (p) { return p.name; }).join(" & ") || "none yet") + '</b></div><div class="actions"><button type="button" class="gm-ghost" data-act="back">BACK</button><button type="button" class="gm-primary" data-act="confirm-lineup"' + (picks.length === 2 ? "" : " disabled") + ">" + (ui.single ? "CONTINUE &#8594;" : "ENTER TOURNAMENT &#8594;") + "</button></div></div>";
    return shell("teams", body + inner);
  }

  // ---------------------------------------------------------------- preview
  function orderFor(t) {
    const picked = ui.lineup.map(function (id) { return t.roster.find(function (p) { return p.id === id; }); }).filter(Boolean);
    const rest = t.roster.filter(function (p) { return ui.lineup.indexOf(p.id) < 0; });
    return picked.concat(rest);
  }
  function bestBowler(t) {
    let list = t.roster.filter(function (p) { return p.role === "BOWL"; });
    if (!list.length) list = t.roster.filter(function (p) { return p.role === "ALL"; });
    list.sort(function (a, b) { return b.rating - a.rating; });
    return list[0] || t.roster[t.roster.length - 1];
  }
  function seg(key, opts) {
    return '<div class="gm-seg">' + opts.map(function (o) {
      return '<button type="button" data-act="set" data-key="' + key + '" data-val="' + o.v + '" class="' + (String(ui.settings[key]) === String(o.v) ? "on" : "") + '">' + esc(o.l) + "</button>";
    }).join("") + "</div>";
  }
  function previewContext() {
    if (ui.single) {
      const c = comp(ui.compId), t = team(ui.teamId);
      if (!t) return null;
      if (!ui.oppId) ui.oppId = randomOpponent(c, t.id);
      return { comp: c, userTeam: t, oppTeam: team(ui.oppId), stage: "QUICK MATCH", matchNo: 1, single: true };
    }
    if (!ui.tournament) return null;
    const next = T.nextUserMatch(ui.tournament);
    if (!next) return null;
    const c = comp(ui.tournament.compId), t = team(ui.tournament.userId), o = team(next.opponentId);
    if (!c || !t || !o) return null;
    return { comp: c, userTeam: t, oppTeam: o, stage: next.label, matchNo: next.matchNo, single: false, next: next };
  }
  function teamPanel(t, side, label) {
    return (
      '<div class="gm-vs-team" style="--p:' + t.primary + ';--s:' + t.secondary + '">' +
        '<div class="side">' + label + "</div>" + crest(t, "big") +
        '<div class="nm">' + esc(t.name) + '</div><div class="reg">' + esc(t.region) + "</div>" +
        '<div class="kitrow">' + jersey(t) + "<div>" + swatches(t) + '<div class="ratingline" style="margin-top:6px">' + t.rating + ' OVR · XI ' + t.roster.length + "</div></div></div>" +
        '<div class="stars">' + t.roster.slice(0, 3).map(function (p) { return esc(p.name); }).join(" · ") + "</div>" +
      "</div>"
    );
  }
  function viewPreview() {
    const ctx = previewContext();
    if (!ctx) { ui.screen = ui.single ? "players" : "hub"; return ""; }
    const single = ctx.single;
    const stage = ctx.stage;
    const overs = single ? ui.settings.overs : ctx.comp.format;
    const body =
      hero(ctx.comp.tag + " · " + ctx.comp.short, "MATCH PREVIEW", stage + " · " + ctx.comp.name + " · WANKHEDE STADIUM, MUMBAI");
    const middle =
      '<div class="gm-preview">' + teamPanel(ctx.userTeam, "left", "YOUR TEAM") +
        '<div class="gm-vs-mid"><div class="gm-vs-badge">VS</div><div class="stage">' + esc(stage) + "</div></div>" +
        teamPanel(ctx.oppTeam, "right", "OPPONENT") + "</div>" +
      '<div class="gm-preview-meta">' +
        '<div class="gm-meta"><div class="k">Competition</div><div class="v">' + esc(ctx.comp.short) + '</div></div>' +
        '<div class="gm-meta"><div class="k">Stage</div><div class="v">' + esc(stage) + '</div></div>' +
        '<div class="gm-meta"><div class="k">Venue</div><div class="v">Wankhede Stadium</div></div>' +
      "</div>" +
      '<div class="gm-setup">' +
        (single
          ? '<div class="gm-set"><div class="k">Format</div>' + seg("overs", [{ v: 1, l: "1 OVR" }, { v: 2, l: "2 OVR" }, { v: 5, l: "5 OVR" }]) + "</div>"
          : '<div class="gm-set"><div class="k">Format</div><div class="v" style="font-size:11px;font-weight:800">' + ctx.comp.format + " OVERS · SHORT TOURNAMENT</div></div>") +
        '<div class="gm-set"><div class="k">Difficulty</div>' + seg("diff", [{ v: "easy", l: "EASY" }, { v: "normal", l: "NORMAL" }, { v: "hard", l: "HARD" }]) + "</div>" +
        '<div class="gm-set"><div class="k">Time</div>' + seg("night", [{ v: "false", l: "DAY" }, { v: "true", l: "NIGHT" }]) + "</div>" +
        '<div class="gm-set"><div class="k">Batter</div>' + seg("handed", [{ v: "R", l: "RIGHT" }, { v: "L", l: "LEFT" }]) + "</div>" +
      "</div>" +
      (single ? '<div class="gm-hint">Opponent: <b class="gm-gold">' + esc(ctx.oppTeam.name) + '</b> · <button type="button" class="gm-back" data-act="change-opponent" style="margin-left:6px">CHANGE</button></div>' : "") +
      '<div class="gm-actions"><div class="left"><button type="button" class="gm-ghost" data-act="back">BACK</button><button type="button" class="gm-ghost" data-act="' + (single ? "teams" : "hub") + '">' + (single ? "TEAM" : "TOURNAMENT") + '</button></div><div class="right"><div class="gm-keyhint">Press <b>Enter</b> / <b>Space</b> to play match</div></div></div>';
    return shell(single ? "players" : "hub", body + middle);
  }

  // ---------------------------------------------------------------- tournament hub
  function groupTable(state, g) {
    const rows = T.computeStandings(state)[g];
    const done = state.stage !== "group" || state.round >= 2;
    return (
      '<div class="gm-panel" style="margin-bottom:12px"><div class="gm-panel-head"><h3>GROUP ' + g + '</h3><span>' + (done ? "QUALIFICATION" : "AFTER " + state.round + " ROUND" + (state.round === 1 ? "" : "S")) + "</span></div>" +
        '<div class="tblwrap"><table class="gm-table"><thead><tr><th>Team</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">Pts</th><th class="num">NRR</th><th class="num">Q</th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          const t = team(r.id);
          return "<tr class=\"" + (r.id === state.userId ? "user" : "") + '"><td><span class="gm-mini-crest tiny-crest" style="background:linear-gradient(140deg,' + t.primary + "," + t.secondary + ')">' + esc(t.short) + '</span><span class="nm">' + esc(t.name) + "</span></td><td class=\"num\">" + r.played + '</td><td class="num">' + r.won + '</td><td class="num">' + r.lost + '</td><td class="num"><b>' + r.points + '</b></td><td class="num">' + (r.nrr >= 0 ? "+" : "") + r.nrr.toFixed(2) + '</td><td class="num">' + (done && i < 2 ? '<span class="qual">Q</span>' : "–") + "</td></tr>";
        }).join("") +
        "</tbody></table></div></div>"
    );
  }
  function bracketSide(id, result, aId) {
    const t = id ? team(id) : null;
    if (!t) return '<div class="tbd">TBD</div>';
    const won = result && result.winner === id;
    const sc = result ? (result.a === id ? result.scoreA : result.scoreB) : null;
    return '<div class="side' + (won ? " win" : "") + '"><span class="gm-mini-crest tiny-crest" style="background:linear-gradient(140deg,' + t.primary + "," + t.secondary + ')">' + esc(t.short) + "</span>" + esc(t.name) + (sc != null ? '<span class="score">' + sc + "</span>" : "") + "</div>";
  }
  function viewBracket(state) {
    const br = T.getBracket(state);
    const sf = br.sf.length ? br.sf : [{ a: null, b: null, label: "SF1", result: null }, { a: null, b: null, label: "SF2", result: null }];
    const final = br.final || { a: null, b: null, result: null };
    return (
      '<div class="gm-panel"><div class="gm-panel-head"><h3>KNOCKOUT BRACKET</h3><span>' + (state.stage === "champion" ? "COMPLETE" : "ROAD TO THE FINAL") + '</span></div><div class="gm-bracket">' +
        sf.map(function (m) {
          return '<div class="gm-bout"><div class="lbl">' + esc(m.label) + '</div>' + bracketSide(m.a, m.result, m.a) + bracketSide(m.b, m.result, m.a) + "</div>";
        }).join("") +
        '<div class="gm-bout"><div class="lbl">FINAL</div>' + bracketSide(final.a, final.result, final.a) + bracketSide(final.b, final.result, final.a) + (br.champion ? '<div class="lbl" style="margin-top:7px;color:#ffd166">CHAMPION · ' + esc(team(br.champion).short) + "</div>" : "") + "</div>" +
        '<div class="gm-bout"><div class="lbl">TROPHY</div><div class="side' + (br.champion ? " win" : "") + '">' + (br.champion ? crest(team(br.champion), "") + " " + esc(team(br.champion).name) : '<span class="tbd">Waiting for the final</span>') + "</div></div>" +
      "</div></div>"
    );
  }
  function resultBanner(state) {
  const r = state.lastResult;
  if (!r) return "";
  const userIsA = r.a === state.userId;
  const us = userIsA ? r.scoreA : r.scoreB;
  const them = userIsA ? r.scoreB : r.scoreA;
  const opp = team(userIsA ? r.b : r.a);
  const won = r.winner === state.userId;
  const label = r.stage === "sf" ? "SEMIFINAL" : (r.stage === "final" ? "FINAL" : "GROUP MATCH " + ((r.round || 0) + 1) + "/2");
  return `<div class="gm-result-banner ${won ? "win" : "lose"}">
    <div><div class="rb-title">${won ? "MATCH WON" : "MATCH LOST"} · vs ${esc(opp ? opp.name : "Opponent")}</div>
    <div class="rb-sub">${label}${r.userMatch ? " · " + (won ? "Chased it down" : "Fell short") : ""}</div>
    ${r.bats && r.bats.length ? `<div class="rb-sub">Top scorer: <b class="gm-gold">${esc(r.bats.slice().sort((a,b)=>b.runs-a.runs)[0].name)}</b></div>` : ""}</div>
    <div class="score">${us}<span>YOUR RUNS</span></div>
    <div class="score">${them}<span>OPPONENT</span></div>
  </div>`;
}
function conclusion(state) {
    const t = team(state.userId);
    if (state.stage === "champion") {
      const ch = team(state.champion);
      return '<div class="gm-champion"><div class="cup">&#127942;</div><div class="gm-eyebrow" style="justify-content:center">' + esc(comp(state.compId).name) + ' · CHAMPIONS</div><h2>' + esc(ch ? ch.name : t.name) + "</h2><div class=\"crest\" style=\"display:flex;justify-content:center\">" + crest(ch || t, "xl") + '</div><p>You lifted the trophy at Wankhede. The crowd is still on its feet.</p><div class="gm-actions" style="justify-content:center"><button type="button" class="gm-ghost" data-act="main-menu">MAIN MENU</button><button type="button" class="gm-primary" data-act="new-tournament">NEW TOURNAMENT</button></div></div>';
    }
    if (state.stage === "runnerup") {
      const ch = team(state.champion);
      return '<div class="gm-champion"><div class="cup">&#129353;</div><div class="gm-eyebrow" style="justify-content:center">' + esc(comp(state.compId).name) + ' · RUNNERS-UP</div><h2>SO CLOSE</h2><p>Beaten in the final by <b class="gm-gold">' + esc(ch ? ch.name : "the champions") + "</b>.</p><div class=\"gm-actions\" style=\"justify-content:center\"><button type=\"button\" class=\"gm-ghost\" data-act=\"main-menu\">MAIN MENU</button><button type=\"button\" class=\"gm-primary\" data-act=\"new-tournament\">NEW TOURNAMENT</button></div></div>";
    }
    if (state.stage === "eliminated") {
      return '<div class="gm-champion"><div class="cup">&#10006;</div><div class="gm-eyebrow" style="justify-content:center">TOURNAMENT OVER</div><h2>KNOCKED OUT</h2><p>' + (state.qualified ? "You reached the semifinal — the final was one game away." : "You did not qualify from the group stage this time.") + '</p><div class="gm-actions" style="justify-content:center"><button type="button" class="gm-ghost" data-act="main-menu">MAIN MENU</button><button type="button" class="gm-primary" data-act="new-tournament">TRY AGAIN</button></div></div>';
    }
    return "";
  }
  function viewHub() {
    const state = ui.tournament;
    if (!state) { ui.screen = "main"; return ""; }
    const c = comp(state.compId), t = team(state.userId);
    if (!c || !t) { ui.screen = "main"; return ""; }
    const next = T.nextUserMatch(state);
    const done = ["champion", "runnerup", "eliminated"].indexOf(state.stage) >= 0;
    const body =
      hero(c.tag + " · " + c.short, esc(c.name) + " <span>HUB</span>", t.name + " · " + stageLabel(state) + (done ? " · final standings and tournament bracket." : " · group tables, bracket and next fixture."));
    let html = body + resultBanner(state);
    if (done) {
      html += conclusion(state);
      html += '<div class="gm-hub-grid" style="margin-top:14px"><div>' + groupTable(state, "A") + groupTable(state, "B") + "</div><div>" + viewBracket(state) + "</div></div>";
    } else {
      html += '<div class="gm-hub-grid"><div>' + groupTable(state, "A") + groupTable(state, "B") + "</div><div>" + viewBracket(state) +
        '<div class="gm-next"><div class="nx">NEXT MATCH<br><b>' + (next ? esc(next.label) + " vs " + esc(team(next.opponentId).name) : "Waiting for the bracket") + "</b></div>" +
        (next ? '<div class="gm-keyhint">Press <b>Enter</b> / <b>Space</b> to play match</div>' : "") + "</div></div></div>";
    }
    if (!done) html += '<div class="gm-actions"><div class="left"><button type="button" class="gm-ghost" data-act="main-menu">MAIN MENU</button></div></div>';
    return shell("", html);
  }

  // ---------------------------------------------------------------- single result
  function viewResult() {
    const r = ui.result;
    if (!r) { ui.screen = "main"; return ""; }
    const ctx = r.ctx || ui.lastConfig || {};
    const t = ctx.userTeam, o = ctx.opponentTeam;
    const stats = [
      ["Runs", r.runs], ["Wickets", r.wkts + "/10"], ["Overs", (Math.floor(r.balls / 6) + "." + (r.balls % 6))],
      ["Fours", r.fours], ["Sixes", r.sixes], ["Dots", r.dots || 0],
    ].map(function (s) { return '<div><div class="k">' + s[0] + '</div><div class="v">' + s[1] + "</div></div>"; }).join("");
    const body =
      '<div class="gm-result"><div class="gm-panel"><div class="ch"><div class="gm-eyebrow" style="justify-content:center">' + esc(ctx.comp ? ctx.comp.name : "QUICK MATCH") + ' · SINGLE MATCH</div><h1 class="' + (r.win ? "win" : "lose") + '">' + (r.win ? "MATCH WON" : "MATCH LOST") + "</h1><div class=\"who\">" + (t ? crest(t, "big") : "") + '<span class="gm-smallcaps">vs</span>' + (o ? crest(o, "big") : "") + "</div><p>" + (r.win ? "You chased down the target at Wankhede." : "The chase fell " + Math.max(0, (r.target || 0) - r.runs) + " runs short.") + "</p></div>" +
        '<div style="padding:0 14px 14px"><div class="gm-stats">' + stats + "</div>" +
        '<div class="gm-actions"><div class="left"><button type="button" class="gm-ghost" data-act="main-menu">MAIN MENU</button></div><div class="right"><button type="button" class="gm-primary" data-act="play-again">PLAY AGAIN</button></div></div></div></div></div>';
    return shell("", body);
  }

  // ---------------------------------------------------------------- navigation/actions
  function randomOpponent(c, exclude) {
    const pool = c.teams.filter(function (id) { return id !== exclude; });
    return pool[rand(pool.length)];
  }
  function showScreen(s) { ui.screen = s; render(); }
  function showMainMenu() {
    ui.screen = "main"; ui.category = null; ui.compId = null; ui.single = false;
    ui.teamId = null; ui.lineup = []; ui.oppId = null; ui.tournament = null;
    ui.result = null; ui.lastConfig = null; ui.saved = T.load();
    if (host && host.showLobby) host.showLobby();
    render();
  }
  function goContinue() {
    const s = T.load();
    if (!s) { showMainMenu(); return; }
    ui.saved = s; ui.tournament = s; ui.compId = s.compId; ui.teamId = s.userId;
    ui.single = false; ui.lineup = (s.lineup || []).slice(0, 2);
    ui.settings = Object.assign({}, M.DEFAULT_SETTINGS, s.settings || {});
    ui.screen = "hub"; render();
  }
  function setSetting(key, val) {
    if (key === "night") ui.settings.night = (val === "true" || val === true);
    else if (key === "overs") ui.settings.overs = +val;
    else ui.settings[key] = val;
    if (ui.tournament) {
      ui.tournament.settings = Object.assign({}, ui.tournament.settings, ui.settings);
      T.save(ui.tournament); ui.saved = ui.tournament;
    }
    render();
  }
  function confirmLineup() {
    if (ui.lineup.length !== 2) return;
    if (ui.single) {
      const c = comp(ui.compId);
      if (!c) return;
      ui.oppId = randomOpponent(c, ui.teamId);
      ui.settings.overs = +ui.settings.overs || 2;
      showScreen("preview");
    } else {
      const state = T.create(ui.compId, ui.teamId, ui.lineup, ui.settings);
      if (!state) return;
      ui.tournament = state; ui.saved = state;
      showScreen("hub");
    }
  }
  // Enter/Space on a screen without a focused button performs that screen's
  // main action, so selections can be committed without clicking.
  function primaryAction() {
    if (ui.screen === "teams") {
      if (!ui.teamId) return false;
      showScreen("players");
      return true;
    }
    if (ui.screen === "players") {
      if (ui.lineup.length !== 2) return false;
      confirmLineup();
      return true;
    }
    if (ui.screen === "preview") {
      startMatch();
      return true;
    }
    if (ui.screen === "hub") {
      if (!ui.tournament || !T.nextUserMatch(ui.tournament)) return false;
      showScreen("preview");
      return true;
    }
    if (ui.screen === "result") {
      showScreen("preview");
      return true;
    }
    return false;
  }
  function onKeyDown(e) {
    if (e.repeat) return;
    if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
    if (!root || root.classList.contains("gm-hidden")) return;
    // A focused menu button keeps its normal Enter/Space behaviour.
    const focused = document.activeElement && document.activeElement.closest
      ? document.activeElement.closest("[data-act]")
      : null;
    if (focused && root.contains(focused)) {
      e.preventDefault();
      focused.click();
      return;
    }
    if (primaryAction()) e.preventDefault();
  }
  function startMatch() {
    if (!host || !host.startModeMatch) return;
    let ctx = null;
    if (ui.single) {
      const c = comp(ui.compId), t = team(ui.teamId);
      if (!c || !t) return;
      if (!ui.oppId) ui.oppId = randomOpponent(c, t.id);
      const o = team(ui.oppId);
      const order = orderFor(t);
      ctx = {
        comp: c, userTeam: t, opponentTeam: o, stage: "QUICK MATCH", matchNo: 1, single: true,
        userOrder: order.map(function (p) { return p.name; }), bowlerName: bestBowler(o).name,
        overs: +ui.settings.overs, diff: ui.settings.diff, night: !!ui.settings.night, handed: ui.settings.handed,
      };
    } else {
      const state = ui.tournament;
      if (!state) return;
      const next = T.nextUserMatch(state);
      if (!next) { showScreen("hub"); return; }
      const c = comp(state.compId), t = team(state.userId), o = team(next.opponentId);
      const order = orderFor(t);
      ctx = {
        comp: c, userTeam: t, opponentTeam: o, stage: next.label, matchNo: next.matchNo, single: false,
        userOrder: order.map(function (p) { return p.name; }), bowlerName: bestBowler(o).name,
        overs: c.format, diff: ui.settings.diff, night: !!ui.settings.night, handed: ui.settings.handed,
      };
      state.settings = Object.assign({}, state.settings, ui.settings, { overs: c.format });
      T.save(state); ui.saved = state;
    }
    ui.lastConfig = ctx;
    if (root) root.classList.add("gm-hidden");
    host.startModeMatch(ctx);
  }
  function onMatchEnd(result) {
    if (!result) return;
    if (ui.single) {
      const ctx = ui.lastConfig;
      ui.result = Object.assign({}, result, { ctx: ctx });
      ui.screen = "result";
      if (host && host.showLobby) host.showLobby();
      render();
      return;
    }
    if (ui.tournament) {
      T.recordUserResult(ui.tournament, result);
      ui.saved = ui.tournament;
      ui.screen = "hub";
      if (host && host.showLobby) host.showLobby();
      render();
    }
  }

  // ---------------------------------------------------------------- render + events
  function render() {
    if (!root) return;
    root.classList.remove("gm-hidden");
    let html = "";
    if (ui.screen === "main") html = viewMain();
    else if (ui.screen === "competitions") html = viewCompetitions();
    else if (ui.screen === "teams") html = viewTeams();
    else if (ui.screen === "players") html = viewPlayers();
    else if (ui.screen === "preview") html = viewPreview();
    else if (ui.screen === "hub") html = viewHub();
    else if (ui.screen === "result") html = viewResult();
    if (!html) html = viewMain();
    root.innerHTML = html;
    root.scrollTop = 0;
    if (host && host.showLobby) host.showLobby();
  }

  function onClick(e) {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    e.preventDefault();
    if (act === "open-mode") {
      const c0 = comp(b.dataset.comp);
      if (!c0) return;
      ui.single = false; ui.category = c0.category; ui.compId = c0.id;
      ui.teamId = null; ui.lineup = []; ui.oppId = null;
      showScreen("teams");
    } else if (act === "single-mode") {
      ui.single = true; ui.category = null; ui.compId = null;
      ui.teamId = null; ui.lineup = []; ui.oppId = null;
      showScreen("competitions");
    } else if (act === "random-mode") {
      const c0 = M.COMPETITION_LIST[rand(M.COMPETITION_LIST.length)];
      const t0 = team(c0.teams[rand(c0.teams.length)]);
      ui.single = true; ui.category = c0.category; ui.compId = c0.id; ui.teamId = t0.id;
      ui.lineup = t0.roster.slice(0, 2).map(function (p) { return p.id; });
      ui.oppId = randomOpponent(c0, t0.id);
      ui.settings = Object.assign({}, M.DEFAULT_SETTINGS, { overs: 2 });
      showScreen("preview");
    } else if (act === "category") {
      const cat = b.dataset.category;
      if (cat === "single") { ui.single = true; ui.category = null; }
      else { ui.single = false; ui.category = cat; }
      ui.compId = null; ui.teamId = null; ui.lineup = []; ui.oppId = null;
      showScreen("competitions");
    } else if (act === "competition") {
      ui.compId = b.dataset.comp; ui.teamId = null; ui.lineup = []; ui.oppId = null;
      showScreen("teams");
    } else if (act === "team") {
      // One click selects the team and moves straight on to the squad, so no
      // separate "confirm team" step is needed.
      ui.teamId = b.dataset.team;
      const t = team(ui.teamId);
      if (!t) return;
      ui.lineup = t.roster.slice(0, 2).map(function (p) { return p.id; });
      showScreen("players");
    } else if (act === "confirm-team") {
      if (!ui.teamId) return;
      showScreen("players");
    } else if (act === "player") {
      const id = b.dataset.player;
      const i = ui.lineup.indexOf(id);
      if (i >= 0) ui.lineup.splice(i, 1);
      else { if (ui.lineup.length >= 2) ui.lineup.shift(); ui.lineup.push(id); }
      render();
    } else if (act === "confirm-lineup") {
      confirmLineup();
    } else if (act === "set") {
      setSetting(b.dataset.key, b.dataset.val);
    } else if (act === "start-match") {
      startMatch();
    } else if (act === "back") {
      if (ui.screen === "competitions") showMainMenu();
      else if (ui.screen === "teams") showScreen("competitions");
      else if (ui.screen === "players") showScreen("teams");
      else if (ui.screen === "preview") showScreen(ui.single ? "players" : "hub");
      else if (ui.screen === "hub" || ui.screen === "result") showMainMenu();
      else showMainMenu();
    } else if (act === "main" || act === "main-menu") {
      showMainMenu();
    } else if (act === "teams") {
      showScreen("teams");
    } else if (act === "hub") {
      showScreen("hub");
    } else if (act === "view-groups") {
      showScreen("hub");
    } else if (act === "continue") {
      goContinue();
    } else if (act === "play-next") {
      if (!ui.tournament) return;
      const next = T.nextUserMatch(ui.tournament);
      if (!next) { showScreen("hub"); return; }
      showScreen("preview");
    } else if (act === "change-opponent") {
      const c = comp(ui.compId);
      if (c) ui.oppId = randomOpponent(c, ui.teamId);
      render();
    } else if (act === "play-again") {
      ui.screen = "preview"; render();
    } else if (act === "new-tournament") {
      T.clear(); ui.saved = null; ui.tournament = null; showMainMenu();
    }
  }

  window.CricketMenus = {
    init: function (hostBridge) {
      host = hostBridge || null;
      root = document.getElementById("modes");
      if (root && !root.dataset.bound) {
        root.dataset.bound = "1";
        root.addEventListener("click", onClick);
      }
      if (!window.__cricketMenuKeys) {
        window.__cricketMenuKeys = true;
        window.addEventListener("keydown", onKeyDown);
      }
      ui.saved = T.load();
    },
    showMainMenu: showMainMenu,
    onMatchEnd: onMatchEnd,
    state: ui,
  };
})();

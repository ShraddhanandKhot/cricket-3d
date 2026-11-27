# Cricket — Wankhede Arena

A 3D browser cricket game built with three.js. Chase a target at Wankhede Stadium
in quick matches and short tournaments, with real-player squads, a 360° stadium
intro, and broadcast-style full scorecards.

## Play

**Live:** https://shraddhanandkhot.github.io/cricket-3d/

To deploy your own copy, follow the GitHub Pages steps below.

To run locally, serve this folder (opening `index.html` directly from disk also
works, but the stadium ads fall back to the embedded copies):

```bash
python -m http.server 8099
# open http://localhost:8099
```

## Controls

| Key | Action |
| --- | --- |
| ← | Pull / hook / sweep / glance |
| ↑ | Drive / defend |
| → | Off drive / cut |
| ↓ | Duck |
| Ctrl + ← / → | Move batter |
| Space | Pause / continue (also skips the pre-match stadium tour) |
| Enter | Continue past the over scorecard |
| M | Mute |

## Features

- Single matches plus four short tournaments: World Cup, Champions League, ICL and BCL
- Real-player squads, crests and kits
- Full 360° stadium fly-around before every match, skippable
- Broadcast-style full scorecard after every over and at the end of the innings
- Day/night games, stadium advertising and a live big screen
- Best scores and tournament progress saved in `localStorage`
- Phones play in landscape: portrait shows a rotate prompt (with fullscreen/orientation lock on Android); desktop is unchanged

## Project layout

```
index.html                the game (single-file three.js app)
css/cricket-modes.css     menu / tournament UI
css/cricket-theme.css     theme overrides
js/cricket-modes-data.js  teams, competitions and rosters
js/cricket-modes-ui.js    menus, team select and tournament flow
assets/tiles/             game-mode tile art
assets/ads/               stadium advertising artwork
```

## Deploy on GitHub Pages

1. Create an empty public repository on GitHub.
2. From this folder:

```bash
git init
git add .
git commit -m "Cricket 3D"
git branch -M main
git remote add origin https://github.com/<USER>/<REPO>.git
git push -u origin main
```

3. In the repository open **Settings → Pages → Build and deployment**.
   Set **Source** to **Deploy from a branch**, then **Branch** to `main` and
   folder to `/(root)`, and save.
4. The game is published at `https://<USER>.github.io/<REPO>/` after the build
   finishes.

three.js is loaded from the jsDelivr CDN, so the hosted page needs an internet
connection. Every other asset is local.

## Artwork

`assets/ads/` contains supplied brand artwork (Dream11 and Spryntworks) used for
the in-stadium advertising. Replace or remove it before any commercial
distribution; the names and logos belong to their respective owners.

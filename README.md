# Lanterns of the Ninth Tide — a lane card battler

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ice-makefun/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ice-makefun/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Five Tide Wardens hold a lantern-lit shore, and you are the keeper sent to
relight it. **Lanterns of the Ninth Tide** is a complete lane card battler in
the browser: a 20-card festival deck, three lantern lanes, an ember curve
that grows every round, and a campaign across five wardens — draft one of
three reward spirits into your deck after every victory.

Built for the [make.fun](https://make.fun) card-game competition: static
files, no network, desktop browser, keyboard and mouse.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

- **Campaign** — five wardens (Tide, Ember, Leaf, Star, and the Mother of the
  Ninth Tide), each with a themed deck, more HP and a head start on ember.
  Progress and your drafted deck persist between visits.
- **Quick Duel** — one battle against a random warden.
- **Kindled** — each lane hangs a suit lantern (Ember / Tide / Leaf / Star).
  Play a spirit under its own suit and it gains **+1/+1**. Paper folk kindle
  nowhere; they are steady instead.
- Cards show their **ember cost** (orange orb), **power** (red badge),
  **health** (green badge), suit banner and rules text. Keywords: **Rush**
  (attacks at once), **Guard** (must be fought first in its lane), **Shield**
  (ignores first damage), **Venom** (destroys what it damages). On-play
  effects draw, heal, freeze, splash, buff and burn the enemy hero.
- Spirits attack when you end your turn: the enemy spirit in their lane, or
  the hero if the lane is open. Break the warden's HP before yours falls;
  an empty deck deals escalating fatigue.
- Click a hand card, then a glowing lane — or keys **1–7** + **Q/W/E**,
  **Space** to end turn, **H** help, **M** mute. Hover any card to inspect
  it in the side rail. All art is procedural canvas work and all sound is
  synthesised WebAudio — the game ships no image or audio files.

## Layout

- `game/index.html` — the page; `game/src/` holds the game in one-job
  modules: `cards.js` (25-card pool, suits, five wardens), `state.js` (pure
  battle engine + warden AI), `art.js` (night shore, lanterns, card faces,
  portraits), `render.js` (title, shore map, battle table, reward draft,
  win/loss), `audio.js` (synth sfx), `main.js` (input, campaign flow, event
  animation, screenshot poses, self-test).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game; `shots.json` names the
  poses that produce them.
- `?selftest=1` runs the engine tests in the browser (kindling, combat,
  shield, venom, freeze, fatigue, full turn cycle, AI simulation).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.

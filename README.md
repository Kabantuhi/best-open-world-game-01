# LANGIT MERAH — Atlas of the Red Meridian

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Kabantuhi/best-open-world-game-01/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Kabantuhi/best-open-world-game-01/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world game that runs offline in a desktop browser from
static files. You carry the dawn: drag the glowing **Red Meridian** east
across a 4800×3600 atlas. West of the line, districts wake in colour; east
of it, blue dusk still sleeps and wolves hunt.

- **9 districts** — Puncak Salju (Snowfield), Hutan Pinus (Pinewood), Abu
  Gunung Api (Volcano Ash), Rumpun Bambu (Bamboo Grove), Sawah Bertingkat
  (Rice Terraces), Pelabuhan Karang (Harbour Coast), Gurun Pasir (Desert
  Dunes), Reruntuhan Kuno (Sunken Ruins), Danau Seribu Pulau (Lake Isles)
- **27 named landmarks**, **36 errands** in one playable chain, **18 named
  villagers** with dialogue, **60 dawn shards** to collect
- **4 ways to cross**: on foot, horse cart, sail skiff (water only), and the
  red glider from high pads — each parked in the world, mount with **F**
- The red route ribbon + beacon chain always shows the road to your errand;
  **M** opens the full atlas map, the minimap never leaves the corner
- Dawn charge drains in the dusk, wolves bite east of the line, day clock,
  rain/mist weather, WebAudio bleeps generated in code — no files, no network

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

| Key | Action |
| --- | --- |
| WASD / arrows | walk, sail, fly |
| Shift | sprint |
| E | talk to a villager |
| F | mount / dismount cart, skiff, glider |
| M | atlas map |
| T | weather (clear / rain / mist) |
| N | sound on/off |
| Click | set a waypoint |

Screenshot scenes: `?shot=cover`, `?shot=map`, `?shot=harbour`,
`?shot=summit` (see `shots.json`).

## Layout

`game/` is the playable static game (`game/src/` split into world-data,
villagers, quests, vehicles, render, hud, minimap, input, audio, main).
`main.ts` hands the entry in with the vendored make.fun library in
`vendor/makefun-game.ts`; `screenshots/` holds the four renders.

MIT licensed — see [LICENSE](LICENSE).

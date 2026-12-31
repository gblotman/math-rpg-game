# מבחן המתמטיקה של רובוטי (גרסה 0.11)

Hebrew retro math RPG for grade 3, set in Raanana. The hero is the robot רובוטי. Plain HTML, CSS and JavaScript, no libraries. The browser version runs as it is; the build only refreshes the copy of gimel-math-t2 and makes the desktop version.

## Run
Serve this folder over HTTP, for example `python3 -m http.server 8000`, and open `http://localhost:8000`.
For an installable, offline app, host the folder on any HTTPS static host.

## Build
Needs [Node.js](https://nodejs.org) 22.12 or newer. The first time, run `npm install`. Then:

| Command | What it does |
|---|---|
| `npm run build` | Everything: copies the latest gimel-math-t2, runs the question test, and builds the desktop game for the system you are on into `release/` |
| `npm run update-gimel` | Only copies the latest [gimel-math-t2](https://github.com/gblotman/gimel-math-t2) (its `main` branch) into `gimel-math-t2/` |
| `npm run pack:win`, `npm run pack:linux` | Only the desktop game: a Windows `.exe` or a Linux `.AppImage` (for SteamOS). Building for Linux is best done on Linux or in WSL |
| `npm start` | Runs the desktop game without building it |

`release/` is not in git. `gimel-math-t2/` is, so that GitHub Pages can serve it: after an update, commit and push it. Do not edit it by hand, because every update replaces it.
In the desktop game F11 switches full screen, and the menu has a button to quit. Its saves are separate from the browser's; move them with the export and import buttons.

## GitHub Pages
In the repository, open Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch", then `main` and `/ (root)`, and save.
The game is then served at `https://<account>.github.io/<repository>/`.

## Where things are
| File | What it holds |
|---|---|
| `js/script.js` | **All story text**, characters' lines, the rabbi's rap songs, enemy names and stats, item prices. Edit this to write the script. |
| `js/math.js` | Question generators, 142 types in 7 topics, taken from [gimel-math-t2](https://github.com/gblotman/gimel-math-t2) (version 7) |
| `js/answers.js`, `questions.css` | The question screen: number pad, choices, fill-in tables, clock hands, drawing an angle |
| `js/maps.js` | Town, school yard, two corridors, rooms and the synagogue |
| `js/art.js` | All pixel art, drawn in code |
| `js/battle.js` | Turn-based battle |
| `js/minigames.js` | Hoops, dodgeball, apricot pits |
| `js/gamepad.js` | Gamepad: stick or D-pad moves, A selects, B goes back or deletes, X gives a hint, Y confirms, Start opens the menu, Select opens the bag |
| `js/computer.js`, `js/back.js` | The computers in the computer room open the copy in `gimel-math-t2/`; `back.js` is added to that copy and gives it the button back to this game |
| `gimel-math-t2/` | Copy of the second game, made by the build |
| `tools/update-gimel.mjs` | Makes that copy |
| `electron/main.js` | The desktop window |
| `js/app.js` | The install button (browsers that support it) and the quit button (installed app and desktop game only) |
| `js/save.js` | localStorage save, JSON export and import |
| `sw.js` | Offline cache. **Raise the version in `CACHE` on every release**, and also in `package.json` and the menu text in `js/game.js`. |

## Test
`node test/math.test.js` makes 1,000 questions of each type and checks the answers, choices and wording.

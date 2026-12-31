# המבחן הגדול (גרסה 0.8)

Hebrew retro math RPG for grade 3, set in Raanana. The hero is the robot רובוטי. Plain HTML, CSS and JavaScript: no build step, no libraries, no image files.

## Run
Serve this folder over HTTP, for example `python3 -m http.server 8000`, and open `http://localhost:8000`.
For an installable, offline app, host the folder on any HTTPS static host.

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
| `js/gamepad.js` | Gamepad: stick or D-pad moves, A selects, B goes back or deletes, X gives a hint, Y confirms, Start opens the menu |
| `js/computer.js` | The computers in the computer room open [gimel-math-t2](https://gblotman.github.io/gimel-math-t2/) in a frame, always its live version. Needs a connection |
| `js/save.js` | localStorage save, JSON export and import |
| `sw.js` | Offline cache. **Raise the version in `CACHE` on every release.** |

## Test
`node test/math.test.js` makes 1,000 questions of each type and checks the answers, choices and wording.

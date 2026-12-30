# המבחן הגדול (גרסה 0.4)

Hebrew retro math RPG for grade 3, set in Raanana. Plain HTML, CSS and JavaScript: no build step, no libraries, no image files.

## Run
Serve this folder over HTTP, for example `python3 -m http.server 8000`, and open `http://localhost:8000`.
For an installable, offline app, host the folder on any HTTPS static host.

## GitHub Pages
In the repository, open Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch", then `main` and `/ (root)`, and save.
The game is then served at `https://<account>.github.io/<repository>/`.

## Where things are
| File | What it holds |
|---|---|
| `js/script.js` | **All story text**, characters' lines, enemy names and stats, item prices. Edit this to write the script. |
| `js/math.js` | Question generators, built from a grade 3 material file that is not in this repository |
| `js/maps.js` | Town, school yard, two corridors and rooms |
| `js/art.js` | All pixel art, drawn in code |
| `js/battle.js` | Turn-based battle |
| `js/minigames.js` | Hoops, dodgeball, apricot pits |
| `js/save.js` | localStorage save, JSON export and import |
| `sw.js` | Offline cache. **Raise the version in `CACHE` on every release.** |

## Test
`node test/math.test.js` makes 1,500 questions of each type and re-checks them separately.

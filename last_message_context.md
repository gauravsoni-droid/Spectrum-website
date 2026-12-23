# Where the last session stopped (22 Dec 2026)

For the next session. Read `PROJECT_CONTEXT.md` first (the full handoff), then this file, then `REDESIGN_PLAN.md`, phase 6.
This file only covers the last session; replace it at the end of the next one.

## State

- Branch `staging`, last commit `1858c87`. All the code from this session is in it.
- Not committed: this file, and small edits to `PROJECT_CONTEXT.md` and `REDESIGN_PLAN.md` that record that commit.
- The last full build passed (66 pages). No dev or preview server of Claude's is running.
- **Since then (22 Dec 2026):** the home page's glass range shows photos instead of the 2D cross-section icons, as the client asked (`RANGE` in `home.tsx`, `.shot` in `home.css`). The hero now has a photo of a glass tower instead of the CSS panes (`hero-tower.webp`, `hero-tower-portrait.webp`), also AI-generated: the brief doesn't allow generated building scenes at launch, so it needs a real or licensed photo first. All five photos in the range are AI-generated too; the user will ask the client for real ones. To swap one, replace `public/images/fam-<name>.webp` (1600 px) and its `-800` copy, and update `content/image-register.json`. The glass range stays with **photos**: a 3D version was built and taken out (client's mistake); it is in `git stash`. Forms work on staging; the emails wait for the client's confirmation, and the live site needs a new deploy of `main` before it accepts forms.
- **23 Dec 2026:** the client's fix list was checked and mostly done (see the top of the session log in `PROJECT_CONTEXT.md`), with four new product pages (`fe50335`). Then WhatsApp moved to the bottom left, clear of the Netlify badge, and generic privacy and terms pages (`4dca2c4`). Not committed yet: the four new pages show AI-generated photos in the standard layout instead of 3D scenes, to match the other product pages. The build passes with 70 pages. Still waiting for the owner: the PVB line's wording, certificates, supplier details for the new pages. The badge stays (turning it off needs a paid plan).

## What was done

Every drawing on the home page's glass and Matrix bands that came from the client's prototype is now 3D.

| Part of the home page | File in `src/components/` | Commit |
|---|---|---|
| Laminated glass, double glazing (also on their product pages) | `laminating-line.ts`, `glazing-unit.ts` | `32d6226` |
| Switchable glass, automatic doors | `switch-room.ts`, `auto-door.ts` | `32d6226` |
| Shopfront, dressing room | `shopfront.ts`, `dressing-room.ts` | `32d6226` |
| Four Matrix range cards, six interior system cards | `matrix-models.ts` | `1858c87` |
| Page freeze while the big scenes load | `stage3d.ts`, `glass-stages.tsx`, `shopfront.ts` | `1858c87` |

`src/pages/home-art.ts` (the prototype's artwork) is deleted; it is in git history.

## What the user wants

- **Big sections:** original 3D scenes. The prototype is inspiration only, not to be copied.
- **Small cards:** the opposite. "what i wanted is same 2d design animation but in 3d": keep the drawing's design and movement, only make it 3D. A first version of the range cards with rooms and people was rejected.
- For anything new, ask which of the two is wanted.
- The user commits and pushes. Claude never does unless told to. They often ask for a one-line commit message.
- One section at a time, each after a yes.
- Never invent facts or figures. Small mono text is at least 12 px.

## Rules in the 3D code that are easy to break

- **One WebGL renderer for all ten small cards.** Android browsers allow about eight WebGL contexts on a page and the six big scenes use six. Add further small models to `MODELS` in `matrix-models.ts`, in the page's order.
- **Dim lights, never hide them.** Hiding a light changes the light count, so every graphics program is prepared again and the page freezes.
- **`runStage` is async.** It waits for `compileAsync` before the first draw. `useStage` handles somebody leaving the page or pressing a step meanwhile.
- **Don't free a scene while it is compiling** (see `free` and `busy` in `matrix-models.ts`).
- Every pose is a function of time only, so any moment can be held for a picture.
- Each scene has a still in `public/images/`, listed in `content/image-register.json`. Render it again if the scene changes.

## How to check

- In `npm run dev`, the browser console: `__stage.shop(step, seconds)`, also `line`, `unit`, `switch`, `door`, `dress`; and `__stage.cards(t)` or one time for each of the ten cards.
- Test production behaviour on a full `npm run build`, then `npx vite preview`. `vite build` alone gives an empty page.
- Vite refuses a second dev server for this project. If the user's is running (port 5173), use it and don't stop it.
- Measure frame rates and loading with one browser at a time; several at once give false timeouts and low numbers.
- The check scripts were in a temporary folder and may be gone: `C:\Users\01\AppData\Local\Temp\claude\s\801601786320\scratchpad\` (`cardchk.cjs`, `all.cjs`, `cold.cjs`, `midload.cjs`, `shop2.cjs`, `dress.cjs`, `cards.cjs`, `cardstill.cjs`).

Last results, headless Edge on this computer: no page errors and no sideways scroll at 1440 and 390 px; the cards at about 100 fps; longest pause on a first visit about 0.2 s (shopfront, dressing room) and 0.3 s (laminated glass, double glazing), before 0.8 to 1.5 s.

## Still open

- **Nothing has been tested on a real phone.** Do this before going live.
- The user's review of all the 3D sections.
- From the owner: photos or drawings of their real hinge, LED profile and sliding track. The ones shown are typical, not their products.
- Phase 5 in `REDESIGN_PLAN.md`: real photos, figures, certificates and addresses, as the owner sends them.

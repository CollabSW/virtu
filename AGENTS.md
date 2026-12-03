# Repository Guidelines

## Scope and setup

- One package: the Expo/React Native app is `mobile/`. Run every command there.
- Read `mobile/AGENTS.md` before touching Expo/React Native code (versioned docs, CNG, EAS rules).
- npm only — no yarn/pnpm/bun (`mobile/package-lock.json` is the lockfile). Install with `npm ci`.
- New dependency: lead approval + `npx expo install <pkg>`; never `npm install <pkg>`.
- Never run `npm run reset-project`: it moves/deletes `src/` and `scripts/`.

## Commands (from `mobile/`)

- `npm run lint` → `expo lint`; `npm run typecheck` → `tsc --noEmit`; `npm test -- --runInBand` → Jest.
- Single test: `npm test -- --runInBand tests/quiz/quiz-state.test.ts` (add `-t "name"` to filter).
  Jest only discovers `mobile/tests/**/*.test.[jt]s?(x)`.
- Dev: `npm start`, `npm run web`. `npm run android|ios` run `expo run:android|run:ios` (native dev
  builds) — the README's `expo start --android` description is stale.
- No CI and no pre-commit hooks: before claiming done, run typecheck + lint plus the focused test(s).
  Full suite: `npm test -- --runInBand`. Do not run Metro/`expo export` while Jest is running.

## Architecture

- Entry point is Expo Router: `mobile/src/app/` holds routes only; `_layout.tsx` wires providers and
  `src/navigation/AppNavigator.tsx`. Non-route code belongs in `src/components`, `src/shared`,
  `src/modules`, `src/hooks`, `src/config`. Typed routes are enabled in `app.json`.
- `@/` maps to `mobile/src/` (tsconfig paths + Jest `moduleNameMapper`).
- Subject code lives in `src/modules/<materia>/` (`index.js` exports the main screen; plus `screens/`,
  `components/`, `services/`). Folder names are lowercase without accents.
- Quiz and glossary engines live in `src/shared/features/quiz|glossary` (not `src/core/`).
  `quizService.js` still has no real backend contract — do not invent one.
- Ownership: teams edit only their `src/modules/<materia>/`. Changes to `src/shared`, `src/config`, or
  `src/navigation` need Core 1 review (auth, roles, navigation, theme) or Core 2 review (quiz, glossary).
- Single sources of truth: colors/typography/spacing from `src/config/theme.js`; API base URL only from
  `src/config/apiConfig.js`. Do not hardcode colors or URLs.
- `/pruebas` is a dev-only mock preview (`__DEV__`-guarded; release redirects). Keep fixtures/mock data
  under `mobile/tests/`; production code must not import from `tests/`.
- Contracts and current status: `mobile/docs/specs/core/{spec,design,tasks,plan}.md`,
  `mobile/docs/quiz-engine.md`, `mobile/docs/calculo-entrega.md`. Historical sections in those docs are
  not current instructions.

## Conventions

- Root Prettier config: single quotes, trailing commas, 100-char width. TypeScript strict mode is on.
- ERS baseline: body text ≥ 16sp, contrast ≥ 4.5:1, usable from 360dp width with no horizontal scroll,
  loading indicator for anything over 1s, clear error messages, Android 12+ support.
- Expo SDK 57 / RN 0.86: no `ios/`/`android/` directories exist (Continuous Native Generation). Never
  create or edit them; configure native behavior in `app.json` and config plugins.

## Git

- Branch from an updated `develop`: `feature/<equipo>-<código>` or `fix/<equipo>-<descripción>`.
  PRs target `develop` only.
- Commits use Conventional Commits in Spanish with the Trello card code, e.g.
  `feat(C1-05): pantalla de login`.
- PR description: card code, what changed, how to test. Lead approval required; Core review when shared
  code changes.

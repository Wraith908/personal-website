# NPCinator shared-release evidence

## Candidate verification

- Application version: `0.2.0`
- Candidate revision: [`fa64a3c7137ee8b6613bfa11004df8cb8a8ccce5`](https://github.com/Wraith908/personal-website/commit/fa64a3c7137ee8b6613bfa11004df8cb8a8ccce5)
- Production: [npcinator.com](https://npcinator.com/) displayed build `fa64a3c` on 8 December 2026.
- Verification: `npm run verify` in Codespaces on 8 December 2026. All 10 stages passed in 150.4 seconds.
- Tests: 314 unit, 46 Chromium browser, and 20 PWA lifecycle. All 380 passed.
- Dataset validation: zero duplicates.
- Build: the production build and both PWA test builds passed. Vite reported an `inlineDynamicImports` deprecation warning.

The automated accessibility audit reported zero violations across
five tested views. Manual colour-contrast checks remain open.
The Chromium run provides automated coverage. Physical iPad Safari
and VoiceOver results are tracked separately.

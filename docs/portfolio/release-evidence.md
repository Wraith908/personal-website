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

## Performance verification

Measured on 8 December 2026 at clean revision
[`61a02d9`](https://github.com/Wraith908/personal-website/commit/61a02d9cc6681004c0be9fbd47b4c85a7124a670)
using `npm run performance:baseline`. Compared with the
[5 December benchmark](../ux/performance-history.md#64e3c4b--final-pwa-performance-verification)
at `61210a2`.

| Metric                          |    5 December |    8 December |
| ------------------------------- | ------------: | ------------: |
| Raw production assets           |    644.34 KiB |    648.34 KiB |
| Gzip production assets          |    377.35 KiB |    378.09 KiB |
| Brotli production assets        |    362.39 KiB |    362.86 KiB |
| Cold-load resource transfer     | 277,619 bytes | 278,376 bytes |
| First contentful paint, median  |        212 ms |        188 ms |
| First contentful paint, maximum |        232 ms |        320 ms |
| Slowest generation sample       |       85.7 ms |       60.4 ms |
| Slowest re-roll sample          |       49.6 ms |       35.3 ms |

No material regression was observed in the local benchmark.
All sampled interactions stayed below 100 ms. The cold-load
median improved, with one slower sample.

Both runs used Chromium 159.0.8154.6, a 1440×900 viewport,
seed 604 and five samples, on different Codespaces CPU models.
These are synthetic local measurements with service workers blocked
and reduced motion enabled. Production Lighthouse and physical-device
performance remain separate checks.

## Visual and iPad Safari verification

[Release screenshots](screenshots/release-0-2-0/) show the empty
mobile view and populated mobile, tablet and desktop layouts.
[Capture metadata](screenshots/release-0-2-0/metrics.json)
identifies Chromium build `1a85105` and records no horizontal
overflow across the five tested viewports.

The Revivify check passed on a physical iPad in Safari on build
`5947908`. The [Revivify screenshot](screenshots/release-0-2-0/ipad-safari-revivify.jpg)
records the state before restoration. The manual check confirmed
that Revivify returned the deleted NPC to its original position.

### VoiceOver on iPad Safari

Character type selection, Scry, first-name re-roll and deletion
passed on a physical iPad. Revivify initially restored the NPC
and moved focus correctly, but VoiceOver missed the confirmation.
The [follow-up change](https://github.com/Wraith908/personal-website/commit/e38323e7219c0eda4bc36dc864ee2888850dab0b)
adds the confirmation to the focused Delete button's accessible
name until focus leaves it. The iPad retest passed.

### Verification after the VoiceOver fix

`npm run verify` passed all 10 stages in Codespaces on revision
`3e4fcde384fa953a84484748b751c390693e2a84`, including the build,
Chromium regression tests and PWA lifecycle tests.

### Contrast and pointer verification

NPC body text and metadata were checked against both card
background gradient endpoints. Banish All hover text contrast
improved from 4.25:1 to 6.56:1 by using ivory text on blue.
Scry and Banish All hover feedback passed a manual check on
iPad Safari.

### Final candidate verification

`npm run verify` passed all 10 stages in Codespaces on revision
`4bdcdd9776fa54e1125c2d3a1ce42a492257cd44`, including the production
build, Chromium regression tests and PWA lifecycle tests.

### Monthly production compatibility

[GitHub Actions run 48543792823](https://github.com/Wraith908/personal-website/actions/runs/48543792823)
used the test suite from `4bdcdd9` against `npcinator.com` in
Chromium, Firefox and WebKit. The run passed with 136 tests
passed, 2 skipped and 0 failed. The production build ID was
not recorded in the run log.

### Repository handover scope

The planned GitHub fork changes repository administration.
The public site remains at `npcinator.com`, and both contributors
retain write access. Verify that access on the fork before making
it the active repository. Preserve the existing copyright,
licence notices and attribution.

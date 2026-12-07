# NPCinator — UX Design Decision Log

Product context

NPCinator is an offline-capable D&D character generation application intended to support rapid improvisation during tabletop role-playing sessions.

The original application was developed
and publicly released in 2024, with
iterative improvements to character
generation, narrative content, branding
and responsive presentation.

This decision log records a subsequent
phase of that ongoing development process.

Earlier implementation and design changes
are preserved in the
[repository history](https://github.com/Wraith908/personal-website/commits/main/).

## Design evidence

Design decisions draw on Dungeon Master play-testing,
developer evaluation, physical device observations
and automated regression testing.

See the [research and feedback framework](../product/research-and-feedback.md)
for the evaluation approach.

## D001 — Illustrated visual identity

Status: Accepted with deferred refinements.

Adopt illuminated manuscript typography, antique brass, burnished copper and verdigris to establish a distinctive fantasy identity.

Use decorative typography selectively, with conventional interface typography for functional controls.

Evidence: Iterative review on iPad Safari identified insufficient wordmark legibility and horizontal overflow. Responsive sizing and layout regression checks were introduced.

Font permission: Marwan Aridi gave NPCinator written permission
to continue using the original initial caps. See
[content attribution and licensing](../attribution.md#fonts-and-artwork).

Outstanding: Portrait-mobile wordmark legibility and logo refresh.

## D002 — Responsive character collection

Status: Accepted and validated through responsive browser testing and representative mobile, tablet and desktop visual review.

Use a responsive grid of parchment-style character dossiers with naturally sized heights and top-aligned rows.

Prioritise readable narrative text over maximum card density.

Alternatives considered:

- Fixed-height cards: rejected because narrative length varies.
- Masonry layout: deferred because predictable reading order is preferable.
- Dense multi-column layout: rejected at smaller viewport sizes.

Validation: Responsive browser tests, horizontal overflow assertions and representative viewport screenshots.

## D003 — Progressive enhancement

Status: Ongoing design principle.

Decorative features must not compromise core generation functionality, offline availability, accessibility or performance.

Use local fonts, native interface controls, solid-colour fallbacks and optional CSS enhancements.

## D004 — Repeatable visual evidence

Status: Implemented and validated through local visual captures. Automated artefact publication validated.

Use automated browser captures to establish comparable before-and-after design evidence across mobile, tablet and desktop viewport sizes.

Seed character generation for more consistent comparisons.

Visual captures supplement rather than replace real-device review and formal accessibility testing.

## D005 — Compact supporting information

Status: Accepted.

Move copyright, attribution, privacy information and content advisories into an expandable native HTML disclosure.

Retain visible product identification and build metadata.

Evidence: Mobile and desktop captures showed that the original footer occupied disproportionate space relative to the generated character content.

Validation: Visual review and a keyboard-operated disclosure regression test.

## D006 — Contextual character controls

Status: Accepted.

Keep individual re-roll controls adjacent to the attribute they modify.

Keep re-roll icons adjacent to their associated words wherever space permits. Allow wrapping under constrained layouts rather than clipping content or introducing horizontal overflow.

Provide immediate visual and textual confirmation when a character is copied.

Evidence: Before-and-after desktop and mobile captures demonstrate improved narrative continuity.

Outstanding: Broader accessibility and real-device touch interaction validation.

## D007 — Atmospheric character reveal

Status: Accepted with deferred animation refinement.

Date: 2 December 2026

Introduce a theatrical scrying reveal when a new
character is generated.

The approved design uses three curved spiral arms
with dark verdigris smoke and lighter wisps,
sweeping rightwards and slightly upwards over
approximately one second.

Design and interaction decisions:

- Reveal only newly generated characters.
- Do not replay the effect on existing characters,
  individual re-rolls or restored characters.
- Provide a thematic Be still! preference.
- Persist the motion preference locally.
- Respect system reduced-motion preferences.
- Keep character generation independent of animation.
- Use CSS and SVG without additional runtime dependencies.

Alternatives considered:

- Simple fade: insufficient theatrical impact.
- Circular smoke segments: insufficiently organic.
- Longer animation: unnecessary interaction delay.

Validation: Iterative prototype review, production
acceptance and four browser regression tests
covering reveal behaviour and motion preferences.

Outstanding: Slight animation jerkiness observed
during real-device use. Accepted as non-blocking.

Defer animation optimisation to a later visual
polish pass, preserving the approved visual design.

## D008 — Accessibility contrast assessment

Status: Accepted for baseline palette

Date: 2 December 2026

The Chromium axe WCAG A/AA audit returned zero
violations across empty, populated, expanded
footer and 320px mobile states.

Incomplete colour contrast findings arise from
decorative gradients, overlapping illuminated
initials and short text fragments.

Calculated palette contrast ratios:

- NPC narrative: 11.66:1
- References and metadata: 7.14:1
- Scry button text: 7.76:1
- Page narrative: 9.93:1
- Brass secondary text: 6.44:1
- Reroll icons: 6.39:1
- Copper brand lettering: 3.73:1
- Decorative blue ornament: 1.51:1

Retain the existing visual identity.

The ornament is decorative and does not convey
independent information.

Automated violations are to fail regression
testing. Incomplete findings remain visible
in the detailed accessibility report.

This assessment does not establish full WCAG
compliance. Rendered contrast, keyboard access,
focus indicators, text enlargement and assistive
technology behaviour require further verification.

## D009 — Accessible interaction continuity

Status: Accepted with platform limitations.

Date: 2 December 2026

Retain keyboard focus during generation and
individual character re-rolls.

Explicitly establish Scry focus after generation
to support transitions between touch and keyboard
interaction.

Provide concise announcements through a persistent
live region without announcing entire character
descriptions.

Transfer focus to Undo after deletion and restore
focus to the relevant character control after
restoration.

Use explicit accessible character names for
heading and article navigation.

Standardise focus indicators using contrasting
white and dark verdigris outlines across all
interactive controls.

Validation:

- Sequential keyboard navigation passed in
  Chromium, WebKit and Firefox.
- Touch-to-keyboard generation passed in all
  three browser engines.
- Real-device iPad testing confirmed visible
  focus, repeated keyboard generation and
  focus restoration.

Known limitations:

- Ordinary Tab navigation remains inconsistent
  in iPad Safari.
- Option+Tab provides working navigation without
  enabling Full Keyboard Access.
- The native selection popup exhibits inconsistent
  keyboard focus and arrow-key behaviour.
- VoiceOver announcements have not been manually
  verified.

Retain native controls and browser-managed
navigation rather than intercepting Tab or
introducing a custom selection component.

Revisit platform-specific behaviour if future
browser releases or customer feedback warrant it.

This decision does not establish full WCAG
compliance.

## D010 — Responsive accessibility and touch targets

Status: Accepted with validation limitations.

Date: 2 December 2026

Preserve readable character dossiers and usable
controls across narrow viewports and enlarged
text settings.

Design decisions:

- Retain the responsive character grid.
- Maintain 44px minimum primary action targets.
- Use 28px desktop re-roll targets.
- Increase re-roll targets to 36px whenever a
  coarse pointer is available.
- Support hybrid touchscreen and trackpad devices.
- Allow long words and field endings to wrap.
- Permit encounter controls to adapt to available
  space.
- Preserve the established visual identity.

Validation:

- Automated enlarged-text scenarios at 320,
  390, 1024 and 1440 CSS pixels.
- Extreme long-word wrapping tests.
- Measured interactive target dimensions.
- Cross-browser geometry tolerances limited
  to minor rendering and numerical differences.
- Basic real-device usage review completed.

Limitations:

- Root font enlargement approximates rather
  than reproduces browser zoom.
- Comprehensive manual accessibility testing
  has not been undertaken.
- Target dimensions do not establish practical
  touch accuracy or absence of focus obstruction.
- Final cross-browser regression results verified.

This decision does not establish full WCAG
compliance.

## D011 — Thematic recovery controls

Status: Accepted and implemented.
Date: 3 December 2026

- Present character recovery as Revivify.
- Use a conventional curved return arrow to distinguish
  recovery from attribute re-rolling.
- Display the deleted character's first name after the
  recovery button.
- Retain conventional Undo terminology in application
  logic, accessible descriptions and regression tests.
- Position recovery alongside encounter controls where
  space permits, wrapping below on narrow screens.
- Retain single-level recovery without automatic expiry.
- Prefer native controls, shared styling and simple
  responsive layouts over specialised accessibility
  infrastructure.

Rationale: Reinforce the D&D identity while preserving
recognisable interaction patterns, contextual clarity
and predictable keyboard behaviour.

Implementation outcomes:

- Reserve recovery space to maintain Scry positioning.
- Place Revivify beneath Character and Be still beneath
  Scry, with full-width rows on narrow screens.
- Match recovery name and motion preference text sizes
  to the character card heading.
- Maintain clearance around keyboard focus indicators.
- Clear interrupted reveals when motion is disabled.

Regression coverage includes recovery without expiry,
interrupted reveal handling and stable Scry positioning
at mobile, tablet and desktop viewport widths.

Defer the Revivify rising animation to story 6.4f.3.

## D012 — Evidence-led performance optimisation

Status: Accepted
Date: 3 December 2026

Establish repeatable performance measurements using
the existing Netlify Lighthouse and Playwright
infrastructure.

Retain the current application architecture while
measured performance remains satisfactory.

- Prefer measurement before optimisation.
- Keep performance benchmarks separate from
  functional deployment gates.
- Retain milestone performance baselines.
- Investigate material regressions.
- Avoid speculative rendering, caching and state
  management complexity.
- Preserve the established visual identity.

The initial baseline supports collections of up to
100 NPCs without observable interaction degradation
under the measured conditions.

Further font optimisation, rendering optimisation
and animation refinement remain deferred unless
supported by evidence.

See performance-baseline.md.

## D013 — Collection session preservation

Status: Partially superseded by D014.

The temporary-only storage policy has been
superseded. The collection model, validation
and synchronous persistence approach remain
applicable.

Date: 4 December 2026.

### Decision

Preserve generated NPC collections using browser
session storage and a reusable, versioned
collection storage model.

Preserve the selected character type, generated
NPCs, next identifier and recoverable NPC.

Exclude transient presentation state, including
reveal animations, focus and announcements.

Save after committed collection mutations and
provide visible warnings when saving fails.

### Rationale

Protect active collections from accidental refreshes
and application updates without introducing
disposable update-specific storage mechanisms.

Reuse the collection model, validation and storage
functions for future permanent persistence.

### Consequences

- Collections remain temporary and tab-specific.
- No permanent storage or synchronisation.
- No additional dependencies.
- Invalid session data is rejected.
- Storage failures must not prevent generation.
- Performance regression checks support retaining
  synchronous saving.
- Permanent persistence requires a non-destructive
  invalid-data recovery strategy.

See performance-history.md for measurement results.

## D014 — Durable collection recovery and PWA acceptance

Status: Accepted.
Date: 5 December 2026.

Supersedes the temporary-only storage policy
in D013 while retaining its collection model
and synchronous persistence approach.

### Decision

Retain browser session storage backed by
a durable local storage collection.

Automatically restore the durable collection
when the session snapshot is missing.

Protect conflicting or damaged stored data
from silent replacement.

Require explicit confirmation when resolving
collection conflicts or banishing all NPCs.

Retain manual application update activation
with automatic update discovery when online.

Support offline generation, re-rolling,
deletion, Revivify and Banish All.

### Rationale

Physical device testing identified session
snapshot loss during browser page recreation.

Durable recovery addresses this observed
failure mode without introducing a server,
database, account or synchronisation service.

Automated lifecycle verification and physical
device acceptance support the current approach.

Performance measurements remain within the
established investigation thresholds.

### Consequences

- Collections can survive browser tab closure
  and application updates.
- Durable storage is shared across tabs within
  the same browser storage context.
- Conflicting collections require explicit
  resolution.
- Banish All is available for two or more
  active NPCs and clears pending Revivify.
- Browser storage availability remains a
  dependency for durable recovery.
- Retain synchronous collection saving.
- Retain manual update activation.
- Collect session diagnostics only when
  unexpected behaviour occurs.
- No additional dependencies or hosting costs
  are introduced by this decision.

### Deferred work

- Independent multi-tab collections.
- Historical application version upgrades.
- Configuration and report housekeeping.
- Animation refinement.
- Further performance optimisation unless
  supported by measured evidence.

Natural physical device session loss recovery
remains subject to passive monitoring.

See performance-history.md for final PWA
performance verification results.

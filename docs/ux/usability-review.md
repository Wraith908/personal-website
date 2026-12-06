# NPCinator — Usability Review

## Evaluation method

Iterative developer evaluation supported by
automated screenshots, browser regression
tests, physical device observations and
Dungeon Master play-testing.

The findings are primarily qualitative.

This is not an independent participant
usability study.

See the [research and feedback framework](../product/research-and-feedback.md)
for the ongoing evaluation approach.

## Visual and interaction findings

| Finding                                                       | Response                                    | Status                            |
| ------------------------------------------------------------- | ------------------------------------------- | --------------------------------- |
| Decorative wordmark difficult to read in portrait orientation | Responsive typography                       | Further refinement deferred       |
| Inconsistent card presentation                                | Responsive parchment dossiers               | Accepted                          |
| Footer overlaps character content                             | Normal document flow and flex layout        | Addressed                         |
| Re-roll controls wrap independently                           | Group field endings and controls            | Addressed                         |
| Footer consumes excessive mobile space                        | Expandable About and Credits                | Addressed                         |
| Redundant generation instructions                             | Remove duplicate empty-state message        | Addressed                         |
| Copy confirmation lacks visual emphasis                       | Visual and textual feedback                 | Addressed                         |
| Atmospheric reveal introduces slight jerkiness                | Optional motion and progressive enhancement | Accepted with deferred refinement |
| Accidental character deletion                                 | Revivify recovery                           | Implemented                       |
| Difficult generated names                                     | Name quality investigation                  | Planned                           |

## Accessibility and responsive behaviour

| Evaluation area          | Findings                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| Responsive layout        | Representative viewport and overflow checks completed                                     |
| Long generated words     | Extreme long-word wrapping scenarios tested                                               |
| Enlarged text            | Automated root font enlargement scenarios tested                                          |
| Touch targets            | Dimensions measured and basic physical device review completed                            |
| Keyboard focus           | Generation, deletion and recovery focus behaviour verified                                |
| iPad keyboard navigation | Inconsistent native browser behaviour remains                                             |
| Screen reader support    | Accessible names and announcements implemented; manual VoiceOver verification outstanding |
| Colour contrast          | Baseline palette assessed; incomplete rendered contrast findings remain                   |
| Reduced motion           | Reveal and motion preference regression coverage implemented                              |

The recorded automated axe assessment
reported zero violations across the
evaluated application states.

Incomplete contrast findings remain
subject to further review.

These results do not establish full
WCAG AA compliance.

See decisions D007, D008, D009, D010
and D011 for supporting evidence and
accepted limitations.

## Collection continuity and offline use

| Finding or requirement                   | Response                                       | Status                   |
| ---------------------------------------- | ---------------------------------------------- | ------------------------ |
| Unexpected browser session snapshot loss | Durable local collection recovery              | Implemented and verified |
| Accidental refresh or reopening          | Session and durable storage                    | Implemented              |
| Conflicting stored collections           | Explicit conflict resolution                   | Implemented              |
| Storage failure                          | Visible storage warnings                       | Implemented              |
| Offline generation and refinement        | Cached application and local processing        | Verified                 |
| Offline collection management            | Local deletion, recovery and clearing          | Verified                 |
| Application update interruption          | Controlled activation and collection preflight | Verified                 |

Automated lifecycle verification and
physical device acceptance support
the current implementation.

Browser storage and cache availability
remain dependencies.

Natural session loss remains subject
to passive monitoring.

See decision D014 for the current
collection preservation policy.

## Evaluation tooling

| Finding                                      | Response                                    | Status                |
| -------------------------------------------- | ------------------------------------------- | --------------------- |
| Codespaces screenshots difficult to retrieve | Automated visual QA artefacts               | Publication validated |
| Test errors difficult to diagnose            | Unified verification and structured reports | Implemented           |
| Performance changes difficult to compare     | Repeatable local and deployed measurements  | Implemented           |

Verification configuration and report
housekeeping remain separate development
concerns.

## Historical evidence

Representative mobile, tablet and desktop
captures were reviewed during stories
6.4c.1 and 6.4c.2.

The reviewed builds included eaf8672
and 3edbac3.

Later captures demonstrated improved
re-roll placement and substantially
reduced footer prominence.

Subsequent design and lifecycle findings
are recorded in the design decision log.

Performance evidence is maintained
separately in the performance history.

## Outstanding evaluation

- Portrait wordmark legibility.
- Further practical touch interaction assessment.
- Manual screen reader and VoiceOver verification.
- Rendered contrast and comprehensive accessibility review.
- Actual browser zoom and focus obstruction assessment.
- Deferred atmospheric animation refinement.
- Name pronounceability and narrative suitability.
- Passive monitoring of unexpected collection loss.
- Independent customer feedback and usability research.

Outstanding evaluation does not imply
that all related functionality is absent
or that every item is a release blocker.

Prioritisation is maintained in the
product roadmap.

## Related documentation

- [Design brief](design-brief.md)
- [Design system](design-system.md)
- [Design decision log](decision-log.md)
- [Performance history](performance-history.md)
- [Customer journey](customer-journey.md)
- [Product roadmap](../product/roadmap.md)
- [Research and feedback framework](../product/research-and-feedback.md)

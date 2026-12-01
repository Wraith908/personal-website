NPCinator — Usability Review

Evaluation method

Iterative developer review supported by automated Chromium screenshots, responsive browser regression tests and observations from iPad Safari.

This is an expert and developer evaluation, not a formal participant usability study.

Findings

Finding Resolution Status
Decorative wordmark insufficiently readable in portrait orientation Responsive typography introduced Further refinement deferred
Inconsistent card presentation Responsive parchment dossier layout Accepted
Footer overlaps character content Normal document flow and flex layout Addressed
Re-roll controls wrap independently Group final word and control Accepted
Footer consumes excessive mobile space Expandable About & Credits Accepted
Redundant generation instructions Removed duplicate empty-state message Implemented
Copy confirmation lacks visual emphasis Success icon and status feedback Implemented
Codespaces screenshots difficult to retrieve Automated visual QA artefacts Pending workflow validation
Test errors difficult to diagnose Structured reporting and expanded type checking Pending validation

Evidence

Representative mobile, tablet and desktop captures were reviewed during stories 6.4c.1 and 6.4c.2.

The reviewed builds included eaf8672 and 3edbac3.

The later captures demonstrated improved re-roll placement and substantially reduced footer prominence.

Outstanding evaluation

- Real-device touch target assessment.
- Keyboard focus management following character deletion.
- Long generated names at narrow viewport widths.
- Screen reader behaviour.
- Colour contrast and WCAG AA assessment.
- Offline update lifecycle.
- Reduced-motion behaviour during the planned reveal animation.
- Formal customer usability research.

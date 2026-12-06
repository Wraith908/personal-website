# NPCinator — Product Design Brief

## Design purpose

Provide an immersive but functional interface
that supports rapid character inspiration
during tabletop preparation and live play.

See the [product vision](../product/vision.md)
and [customer profile](../product/customer-profile.md)
for product direction and customer requirements.

## Design goals

- Minimise interruption to gameplay.
- Make generated characters easy to read, refine and reuse.
- Establish a distinctive fantasy visual identity.
- Preserve Dungeon Master creative control.
- Support mobile, tablet and desktop use.
- Maintain offline functionality.
- Improve accessibility through progressive enhancement.
- Protect existing character information.

## Design constraints

- React and TypeScript application.
- Static hosting and limited infrastructure expenditure.
- Browser-based development environment.
- No mandatory external services for core generation.
- Browser-managed storage and caching.
- Source attribution and content licensing obligations.

## Acceptance criteria

- Core generation remains available offline after caching.
- Responsive layouts avoid horizontal overflow.
- Individual attributes can be regenerated independently.
- Existing characters remain unchanged during additional generation.
- Copy, deletion and recovery interactions remain functional.
- Collection preservation and recovery operate as intended.
- Application updates require explicit activation.
- Decorative elements do not obstruct essential functionality.
- Reduced-motion preferences are respected.
- Known accessibility and reliability limitations are documented.

## Supporting documentation

- [Customer journey](customer-journey.md)
- [Service blueprint](service-blueprint.md)
- [Design system](design-system.md)
- [Design decision log](decision-log.md)
- [Usability review](usability-review.md)
- [Research and feedback framework](../product/research-and-feedback.md)

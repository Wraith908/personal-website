# NPCinator — Customer Journey Map

## Purpose

Map the Dungeon Master's experience of
discovering, generating, refining and using
non-player characters during tabletop
role-playing sessions.

Connect customer goals and observed friction
to application capabilities and product
development priorities.

The journey extends beyond the application
interface because generated characters are
used within a wider tabletop gaming experience.

## Evidence basis

The journey is informed by:

- Direct Dungeon Master experience.
- Real-world open-world campaign play-testing.
- Iterative developer evaluation.
- Representative device and interface review.
- Documented functional and reliability issues.

The primary confirmed active customer also
contributes to application development.

This map is a qualitative working model,
not the outcome of an independent customer
research programme.

Journey stages and potential friction are
identified separately from verified findings.

See [Customer profile](../product/customer-profile.md).

## Journey overview

The Dungeon Master may enter the journey
during preparation or directly during
live play.

Character generation is iterative rather
than strictly linear.

```mermaid
flowchart TD
    A[Prepare a session] --> C[Generate a character]
    B[Unexpected encounter] --> C
    C --> D[Assess suitability]
    D --> E{Suitable?}
    E -->|Not yet| F[Refine individual attributes]
    F --> D
    E -->|Yes| G[Consult references if needed]
    G --> H[Introduce or prepare the character]
    H --> I[Retain or discard the character]
    I --> J[Continue the session]
    J -->|Another character needed| C
```

# NPCinator — Customer Profile

## Research basis

This profile is informed by direct developer
evaluation and Dungeon Master play-testing
during real tabletop role-playing sessions.

The primary confirmed active customer represented
in this profile is an experienced Dungeon Master
who also contributes to application development.

This provides direct access to practical
requirements and iterative feedback, but does
not constitute representative market research.

Other customer groups described below are
intended audiences rather than validated
market segments.

## Primary customer

### Experienced Dungeon Master

Runs an ongoing open-world Dungeons & Dragons
campaign using the 2014 fifth-edition rules
and associated sourcebooks.

Uses physical sourcebooks alongside digital
tools for session preparation, improvisation
and campaign continuity.

Uses NPCinator primarily on a tablet during
game sessions, with mobile and desktop access
also supported.

### Goals

- Maintain the pace and immersion of gameplay.
- Respond creatively to unexpected player actions.
- Introduce distinctive and memorable characters.
- Reduce repetitive preparation work.
- Discover useful material in owned sourcebooks.
- Retain creative control over the campaign.
- Preserve useful generated characters.

### Working environment

Tabletop role-playing sessions involve multiple
competing demands on the Dungeon Master's
attention.

The Dungeon Master may simultaneously manage
rules, character interactions, narrative
development, sourcebooks and campaign notes.

Digital tools must support these activities
without becoming a distraction.

Internet connectivity should not be a
prerequisite for core character generation.

### Jobs to be done

#### Live improvisation

When players encounter an unexpected character,
quickly generate a usable narrative profile
without interrupting the session.

#### Session preparation

When preparing locations or encounters,
generate character ideas that can be refined
and incorporated into the planned adventure.

#### Character refinement

When a generated character is mostly suitable,
change individual attributes without losing
the useful parts of the character.

#### Sourcebook discovery

When an unfamiliar character option appears,
identify its source so that the relevant
published material can be consulted.

#### Character retention

When a generated character becomes important,
retain or transfer the character into the
Dungeon Master's campaign records.

## Customer needs and product responses

| Customer need                     | Current product response          |
| --------------------------------- | --------------------------------- |
| Rapid character inspiration       | Single-action generation          |
| Distinctive narrative roles       | Weighted character archetypes     |
| Creative control                  | Individual attribute re-rolling   |
| Readable character information    | Narrative character dossiers      |
| Published material discovery      | Sourcebook references             |
| Reuse of generated characters     | Clipboard copying                 |
| Recovery from accidental deletion | Revivify                          |
| Protection against session loss   | Durable local collection recovery |
| Generation without connectivity   | Offline application support       |
| Flexible device usage             | Responsive interface              |
| Reduced visual distraction        | Optional reveal animation         |

## Observed friction

### Name pronounceability

Some generated names contain combinations
that are difficult to pronounce naturally
during live play.

This is a direct quality concern because
the Dungeon Master may need to introduce
a generated character immediately.

The frequency and characteristics of these
combinations have not yet been formally
measured.

### Collection continuity

Physical device testing identified unexpected
loss of browser session snapshots.

Durable local recovery was introduced to
address this observed failure mode.

Recovery has been verified through automated
lifecycle testing and real-device acceptance.

Browser storage availability remains a
dependency.

### Device interaction

Real-device testing identified inconsistent
keyboard navigation behaviour in iPad Safari.

The application retains native controls and
documented keyboard navigation alternatives.

Further details are recorded in the UX
decision log.

### Sourcebook selection

The Dungeon Master values references to
existing physical sourcebooks.

Selecting generation options according to
owned publications is an identified
product requirement.

Comprehensive owned-sourcebook filtering
has not yet been implemented.

## Additional intended audiences

### Other experienced Dungeon Masters

Potentially benefit from rapid improvisation,
narrative inspiration and reduced preparation
effort.

Their requirements and preferred workflows
have not yet been formally validated.

### New Dungeon Masters

Potentially benefit from structured character
inspiration when developing improvisation
and storytelling confidence.

Their onboarding and guidance requirements
remain untested.

### Players

Potentially benefit from names, character
concepts, backgrounds and motivations when
developing player characters.

NPCinator is not a complete player-character
creation or rules-validation application.

## Prioritisation approach

Use the confirmed active Dungeon Master's
experience as the initial basis for
product prioritisation.

Consider:

- Frequency and severity of observed friction.
- Practical benefit during preparation
  and live play.
- Confidence in the supporting evidence.
- Implementation and maintenance effort.
- Contribution to product reliability
  and technical quality.

Potential audience reach is an aspirational
consideration until supported by adoption
data or external feedback.

Avoid presenting speculative market reach
or numerical prioritisation scores as
measured evidence.

## Research limitations

The current evidence is primarily qualitative.

The primary customer is also involved in
application development, creating a risk
of familiarity and confirmation bias.

Automated regression testing establishes
functional behaviour under tested conditions,
not customer satisfaction.

Formal customer interviews, independent
usability studies, adoption measurements
and quantitative task-completion studies
have not yet been undertaken.

These limitations should be considered
when interpreting product decisions and
portfolio outcomes.

## Related documentation

- [Product vision](vision.md)
- [UX design brief](../ux/design-brief.md)
- [Design decision log](../ux/decision-log.md)
- [Usability review](../ux/usability-review.md)
- [Customer journey map](../ux/customer-journey.md)
- [Research and feedback framework](research-and-feedback.md)

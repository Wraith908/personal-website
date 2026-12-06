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

## Journey stages

| Stage    | Customer goal                                | Current touchpoint                   |
| -------- | -------------------------------------------- | ------------------------------------ |
| Prepare  | Develop character and encounter ideas        | Character generation and sourcebooks |
| Access   | Begin generating with minimal delay          | Website or cached application        |
| Generate | Obtain an interesting character              | Character type selection and Scry    |
| Assess   | Determine narrative suitability              | Character dossier                    |
| Refine   | Improve the character without starting again | Contextual re-roll controls          |
| Discover | Locate relevant published material           | Sourcebook references                |
| Apply    | Incorporate the character into play          | Readable narrative profile           |
| Retain   | Preserve useful characters                   | Clipboard and local collection       |
| Return   | Resume preparation or improvisation          | Collection recovery                  |

Not every journey requires every stage.

A suitable character may be generated and
introduced immediately without refinement
or sourcebook consultation.

## Stage 1 — Prepare

### Customer objective

Develop interesting characters and encounter
ideas before the game session.

### Customer activities

- Consider the planned adventure or location.
- Generate candidate characters.
- Review backgrounds, motivations and challenges.
- Consult relevant sourcebooks.
- Retain promising character ideas.

### Current experience

NPCinator supports repeated generation and
displays multiple characters in a responsive
collection.

Existing characters remain available while
additional characters are generated.

### Opportunities

More targeted generation may reduce the
amount of refinement needed for a particular
encounter.

The value of additional generation constraints
has not yet been independently validated.

## Stage 2 — Access

### Customer objective

Begin generating characters without
unnecessary interruption to preparation
or gameplay.

### Customer activities

- Open NPCinator on an available device.
- Resume an existing collection where available.
- Continue without requiring connectivity
  when the application has been cached.

### Current experience

The application supports mobile, tablet
and desktop layouts.

Core generation does not require an account
or an active network connection after caching.

### Observed friction

Physical device testing identified unexpected
browser session snapshot loss.

Durable local recovery was introduced to
address this failure mode.

Browser storage availability and successful
application caching remain dependencies.

## Stage 3 — Generate

### Customer objective

Obtain a distinctive character appropriate
to the immediate narrative need.

### Customer activities

- Select a character archetype if required.
- Activate Scry.
- Review the newly generated character.

### Current experience

Weighted generation supports Character,
Villain, Lackey, Hero and Sidekick archetypes.

New characters are presented as narrative
dossiers.

The atmospheric reveal reinforces the
application's fantasy identity.

Motion can be reduced or disabled.

### Design requirement

Decorative presentation must not delay
or obstruct essential character generation.

The primary generation interaction should
remain simple and immediately available.

## Stage 4 — Assess

### Customer objective

Determine whether the generated character
is suitable for the intended encounter.

### Customer activities

- Read the character's name and attributes.
- Consider their background and motivation.
- Assess their challenge and patron relationship.
- Identify attributes that require refinement.

### Current experience

Character information is presented as a
readable narrative rather than a complete
mechanical character sheet.

### Observed friction

Some generated names are difficult to
pronounce naturally during live play.

The frequency and characteristics of these
names have not yet been formally measured.

### Roadmap response

Investigate and improve name pronounceability
under workstream B3.

Preserve variety and the established
fantasy character of generated names.

## Stage 5 — Refine

### Customer objective

Improve unsuitable attributes while retaining
the useful parts of a generated character.

### Customer activities

- Re-roll individual attributes.
- Reassess the resulting narrative.
- Generate alternatives if necessary.
- Remove characters that are no longer useful.
- Recover an accidentally deleted character.

### Current experience

Contextual re-roll controls allow independent
attribute regeneration.

Revivify provides single-level recovery.

Banish All clears the active collection
when multiple characters are present,
subject to confirmation.

### Observed friction

Real-device evaluation identified inconsistent
keyboard navigation in iPad Safari.

Native controls and documented navigation
alternatives have been retained.

Further details are recorded in the UX
decision log.

## Stage 6 — Discover

### Customer objective

Locate relevant published character options
and narrative inspiration.

### Customer activities

- Review the displayed sourcebook references.
- Locate the relevant material in a sourcebook.
- Consider how that material can be applied
  to the character or encounter.

### Current experience

NPCinator provides references associated
with indexed character options.

The application complements physical
sourcebooks rather than reproducing them.

### Identified requirement

The Dungeon Master wants to select mechanical
generation options according to the
publications they own.

Comprehensive owned-sourcebook filtering
remains deferred under historical story 10.

The application does not claim comprehensive
indexing of supported publications.

## Stage 7 — Apply

### Customer objective

Introduce a useful character without
disrupting the flow of the game.

### Customer activities

- Read the character's name aloud.
- Interpret their motivations and challenges.
- Adapt their narrative to the current situation.
- Role-play the character as appropriate.

### Current experience

NPCinator supplies narrative inspiration
while leaving campaign decisions to the
Dungeon Master.

The generated character does not need to
be used exactly as presented.

### Design requirement

Character information should be readable
at a glance and easy to interpret.

The Dungeon Master should not need to
complete a lengthy configuration process
before introducing a character.

## Stage 8 — Retain

### Customer objective

Preserve useful characters for later
reference or campaign continuity.

### Customer activities

- Retain characters in the active collection.
- Copy character information into campaign notes.
- Discard characters that are no longer needed.

### Current experience

Clipboard copying provides human-readable
character information.

Session and durable local storage preserve
the active collection and pending Revivify
state.

Collection conflicts require explicit
resolution rather than silent replacement.

### Scope boundary

NPCinator does not manage authoritative
campaign records.

Structured import and export remain subject
to a practical value and effort assessment
under workstreams B8 and B9.

## Stage 9 — Return

### Customer objective

Resume character preparation or generation
during a subsequent session.

### Customer activities

- Reopen the application.
- Review the restored collection.
- Continue generating or refining characters.
- Install an available application update
  at an appropriate time.

### Current experience

Durable local recovery can restore a
collection when its session snapshot
is missing.

Application updates are discovered when
online and activated through an explicit
customer action.

### Known limitations

Collection recovery depends on browser
storage availability.

Independent named collections and
cross-device synchronisation are not
part of the current experience.

Unexpected natural session loss remains
subject to passive monitoring.

## Cross-journey design requirements

The following requirements apply across
the journey:

- Preserve the pace of gameplay.
- Maintain readable character information.
- Retain Dungeon Master creative control.
- Avoid unnecessary interaction complexity.
- Support touch and keyboard interaction.
- Respect reduced-motion preferences.
- Preserve offline generation capability.
- Protect existing character information.
- Provide clear feedback for important actions.
- Keep source attribution accessible.

## Evidence and improvement traceability

| Finding or requirement           | Response                                | Status                    |
| -------------------------------- | --------------------------------------- | ------------------------- |
| Difficult name combinations      | B3: pronounceability                    | Planned                   |
| Unexpected session loss          | D014: durable recovery                  | Implemented               |
| Inconsistent keyboard navigation | D009: accessible interaction continuity | Accepted with limitations |
| Accidental character deletion    | D011: Revivify                          | Implemented               |
| Motion sensitivity               | D007: optional reveal motion            | Implemented               |
| Owned-sourcebook selection       | Historical story 10                     | Deferred                  |
| Structured character transfer    | B8 and B9: portability assessment       | Conditional               |

See the [Product roadmap](../product/roadmap.md)
and [Design decision log](decision-log.md)
for current status and supporting rationale.

## Future evaluation

Evaluate the journey through representative
preparation and live-play scenarios.

Potential qualitative and quantitative
measures include:

- Time to the first usable character.
- Number of refinements required.
- Name pronunciation difficulties.
- Ability to locate relevant references.
- Successful character copying and retention.
- Interruptions caused by application behaviour.
- Customer confidence in collection recovery.

These measures are proposed evaluation
opportunities, not established baselines.

No numerical satisfaction ratings or
emotional journey scores have been assigned
without supporting customer evidence.

## Maintenance

Review this map when customer feedback,
observed behaviour or implemented
functionality materially changes the
character generation experience.

Preserve the distinction between current
capabilities, observed findings and
unvalidated opportunities.

## Related documentation

- [Product vision](../product/vision.md)
- [Customer profile](../product/customer-profile.md)
- [Product roadmap](../product/roadmap.md)
- [Service blueprint](service-blueprint.md)
- [UX design brief](design-brief.md)
- [Design decision log](decision-log.md)
- [Usability review](usability-review.md)

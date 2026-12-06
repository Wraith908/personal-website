# NPCinator — Research and Feedback Framework

## Purpose

Establish a proportionate approach to customer
research, play-testing and product feedback.

Use evidence to improve the Dungeon Master's
experience, inform product priorities and
evaluate implemented changes.

Avoid introducing unnecessary research
administration or analytics infrastructure.

## Current evidence base

NPCinator development is informed by:

- Direct Dungeon Master experience.
- Real-world open-world campaign play-testing.
- Iterative developer evaluation.
- Physical device observations.
- Automated functional verification.
- Visual and performance assessment.

The primary confirmed active customer also
contributes to application development.

This provides valuable direct feedback but
introduces familiarity and confirmation bias.

Independent customer research and representative
adoption measurements have not yet been established.

## Research objectives

Investigate whether NPCinator:

- Reduces interruption to gameplay.
- Produces interesting and usable characters.
- Generates naturally pronounceable names.
- Supports efficient character refinement.
- Helps customers discover published material.
- Provides reliable character retention.
- Remains usable across supported devices.
- Maintains effective offline operation.

Prioritise research questions that can inform
a practical product or engineering decision.

## Evidence classification

| Evidence type            | Description                                              |
| ------------------------ | -------------------------------------------------------- |
| Direct observation       | Behaviour witnessed during preparation or live play      |
| Customer feedback        | A reported experience, requirement or suggestion         |
| Developer evaluation     | Findings from structured application review              |
| Functional verification  | Results from automated or manual acceptance testing      |
| Quantitative measurement | Recorded observations using a defined measurement method |
| Hypothesis               | An assumption requiring further investigation            |

Different evidence types answer different
questions.

Passing automated tests establishes behaviour
under tested conditions, not customer
satisfaction or narrative quality.

A customer suggestion establishes an expressed
preference, not necessarily a widespread need.

## Play-testing approach

Use ordinary tabletop preparation and live
game sessions as the primary research
environment.

Avoid interrupting gameplay to collect
routine measurements.

Record meaningful observations when:

- A generated character is particularly useful.
- A generated name is difficult to pronounce.
- Several refinements are required.
- Narrative attributes appear inconsistent.
- A desired character option is difficult to find.
- An interaction causes unnecessary delay.
- Character information is lost or recovered.
- An unexpected application failure occurs.

Record observations after the encounter
or session where practical.

Successful experiences are also useful
evidence and should not be overlooked.

## Observation template

Use the following fields when recording
a material observation.

| Field       | Information                                       |
| ----------- | ------------------------------------------------- |
| Date        | Observation date                                  |
| Build       | Application build identifier, if relevant         |
| Context     | Preparation, live play or structured evaluation   |
| Device      | Device and browser, if relevant                   |
| Objective   | What the customer was trying to achieve           |
| Observation | What actually happened                            |
| Impact      | Effect on preparation or gameplay                 |
| Frequency   | Known recurrence or not yet established           |
| Workaround  | How the customer continued                        |
| Evidence    | Relevant example, screenshot or diagnostic record |
| Follow-up   | Proposed investigation or linked backlog item     |

Not every observation requires every field.

Capture enough information to support
investigation without collecting unnecessary
personal or campaign information.

## Representative evaluation scenarios

| Scenario             | Evaluation objective                                        |
| -------------------- | ----------------------------------------------------------- |
| Unexpected encounter | Generate a usable character with minimal interruption       |
| Planned encounter    | Generate and compare several candidate characters           |
| Character refinement | Improve one attribute while retaining the remaining profile |
| Name introduction    | Read a generated name aloud naturally                       |
| Sourcebook discovery | Locate referenced published material                        |
| Character retention  | Copy or preserve a useful character                         |
| Subsequent session   | Reopen and recover the existing collection                  |
| Offline session      | Continue generation without connectivity                    |
| Application update   | Install an update without unexpected character loss         |

These scenarios provide a consistent basis
for future evaluation.

They do not represent completed independent
customer research.

## Measurement approach

Where measurement is useful, define the
method before collecting results.

### Time to usable character

Measure the elapsed time from beginning
a generation task until the Dungeon Master
considers a character suitable.

Include refinement and interpretation
time where relevant.

Distinguish application response time from
the customer's decision-making time.

### Refinement effort

Record the number and type of attribute
re-rolls required to obtain a suitable
character.

Distinguish creative exploration from
refinement caused by unsuitable output.

### Name pronounceability

Review representative generated names
and identify difficult sound combinations.

Record the specific issue and relevant
generation characteristics.

Use reproducible generation samples where
available.

### Narrative suitability

Assess whether the generated attributes
provide a useful and coherent starting
point for the intended encounter.

Recognise that narrative suitability
depends on campaign context and creative
preference.

### Character continuity

Record unexpected collection loss,
successful recovery and relevant
application lifecycle conditions.

Use existing session diagnostics when
investigating exceptional behaviour.

Do not introduce routine diagnostic
collection where no problem has occurred.

## External customer feedback

Seek proportionate feedback from relevant
tabletop role-playing communities.

Prioritise Dungeon Masters who use
character generation tools during
preparation or live play.

Invite feedback on actual experiences
rather than relying exclusively on
hypothetical feature preferences.

Potential feedback channels include:

- Existing tabletop community discussions.
- GitHub Issues for defects and suggestions.
- GitHub Discussions for broader feedback,
  if enabled.
- Direct conversations with Dungeon Masters.

Provide an accessible feedback route
for customers unfamiliar with GitHub.

Specific channels and promotional activity
will be assessed under roadmap workstream B4.

## Feedback questions

Use open-ended questions that encourage
customers to describe their experience.

- When do you need to create an NPC?
- How do you currently approach that task?
- What worked well when using NPCinator?
- What required unnecessary effort?
- Were any generated characters difficult
  to interpret or introduce?
- How did you retain useful characters?
- What would make the application more
  useful during an actual game session?

Avoid leading questions that assume a
particular feature is necessary.

Feature suggestions should be explored
in terms of the underlying customer need.

## Feedback triage

Classify feedback before considering
implementation.

| Classification        | Response                                     |
| --------------------- | -------------------------------------------- |
| Defect                | Investigate and reproduce where possible     |
| Usability friction    | Assess impact on the customer journey        |
| Content quality       | Review relevant datasets or generation rules |
| Feature request       | Identify the underlying customer need        |
| Technical improvement | Assess reliability and maintenance benefits  |
| Out-of-scope request  | Record or decline with appropriate rationale |

Combine related feedback rather than
creating duplicate development commitments.

Community reactions and votes may help
identify interest, but they do not
automatically determine delivery priorities.

## Prioritisation

Assess candidate improvements using
the principles established in the
product roadmap.

### Reach

Use confirmed customer evidence.

Do not extrapolate a small number of
observations into speculative market reach.

### Impact

Consider the practical effect on
preparation, improvisation, reliability
and customer confidence.

### Confidence

Consider the quality, relevance and
consistency of the available evidence.

### Effort

Estimate implementation and maintenance
effort once the proposed work has
sufficiently defined scope.

### Strategic enablement

Assess technical prerequisites separately
where they support maintainability,
verification or release readiness.

Avoid numerical prioritisation scores
where the underlying inputs cannot
be meaningfully established.

## Research-to-delivery workflow

1. Capture an observation or feedback item.
2. Identify the underlying customer need.
3. Assess the available evidence.
4. Investigate or reproduce the issue.
5. Consider possible responses.
6. Prioritise against the product roadmap.
7. Define a small development story.
8. Implement and verify the agreed change.
9. Reassess the original customer need.
10. Update relevant product documentation.

Not every feedback item requires
implementation.

Document significant decisions and
accepted limitations where appropriate.

## Privacy and research ethics

Collect only information necessary
to understand the customer experience.

Avoid recording identifiable player
information or private campaign content
without permission.

Remove unnecessary personal information
from screenshots and diagnostic records.

Obtain consent before publishing attributed
customer feedback.

Do not introduce mandatory accounts,
behavioural tracking or remote analytics
solely to support this framework.

Keep private research notes separate
from public portfolio evidence where
appropriate.

## Evidence reporting

When documenting research outcomes,
distinguish:

- Observed findings.
- Customer-reported experiences.
- Measured results.
- Interpretation and assumptions.
- Implemented responses.
- Outstanding questions and limitations.

Do not describe proposed research
activities as completed studies.

Do not present developer evaluation
as independent customer validation.

## Maintenance

Review research priorities when
significant customer feedback or
application behaviour is observed.

Update the customer profile, journey
map, service blueprint and roadmap
where evidence materially changes
their conclusions.

Keep research activity proportionate
to the scale and maturity of the
application.

## Related documentation

- [Product vision](vision.md)
- [Customer profile](customer-profile.md)
- [Product roadmap](roadmap.md)
- [Customer journey map](../ux/customer-journey.md)
- [Service blueprint](../ux/service-blueprint.md)
- [Design decision log](../ux/decision-log.md)
- [Usability review](../ux/usability-review.md)

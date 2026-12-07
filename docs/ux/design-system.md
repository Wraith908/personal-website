# NPCinator — Design System

## Visual direction

An illuminated fantasy manuscript presented
through parchment character dossiers, antique
brass detailing, burnished copper lettering
and dark verdigris surroundings.

## Typography

| Role                          | Typeface            |
| ----------------------------- | ------------------- |
| Decorative NPC initials       | Romantique Initials |
| Headings and character names  | Cinzel              |
| Character narratives          | IM Fell English     |
| Functional interface elements | System sans-serif   |

Fonts are hosted locally with conventional
fallback typefaces.

Marwan Aridi gave NPCinator written permission to continue using
the original initial caps. See [content attribution and licensing](../attribution.md#fonts-and-artwork).

## Colour palette

| Swatch                                   | Token            | Value     | Purpose                          |
| ---------------------------------------- | ---------------- | --------- | -------------------------------- |
| ![Verdigris dark](swatches/203d36.svg)   | Verdigris dark   | `#203d36` | Page background                  |
| ![Verdigris](swatches/426b60.svg)        | Verdigris        | `#426b60` | Interactive emphasis             |
| ![Copper blue dark](swatches/285963.svg) | Copper blue dark | `#285963` | Character controls               |
| ![Copper blue](swatches/659eaa.svg)      | Copper blue      | `#659eaa` | Supporting palette               |
| ![Copper](swatches/97684d.svg)           | Copper           | `#97684d` | Decorative accents               |
| ![Burnished copper](swatches/b98660.svg) | Burnished copper | `#b98660` | Wordmark                         |
| ![Brass](swatches/d5bd89.svg)            | Brass            | `#d5bd89` | Borders and accents              |
| ![Brass light](swatches/f2e8d1.svg)      | Brass light      | `#f2e8d1` | Card surfaces                    |
| ![Brass edge](swatches/78623f.svg)       | Brass edge       | `#78623f` | Structural borders               |
| ![Ink](swatches/302a21.svg)              | Ink              | `#302a21` | Primary narrative text           |
| ![Muted ink](swatches/544a39.svg)        | Muted ink        | `#544a39` | Supporting information           |
| ![Ivory](swatches/f4ebd6.svg)            | Ivory            | `#f4ebd6` | Light text and surfaces          |
| ![White](swatches/ffffff.svg)            | White            | `#ffffff` | Contrast and focus               |
| ![Danger](swatches/8b3028.svg)           | Danger           | `#8b3028` | Destructive interaction emphasis |

Use semantic colour tokens for interface
roles rather than introducing unrelated
hard-coded colours.

## Spacing and dimensions

| Token                | Value   |
| -------------------- | ------- |
| Extra small spacing  | 0.25rem |
| Small spacing        | 0.5rem  |
| Medium spacing       | 1rem    |
| Large spacing        | 1.5rem  |
| Extra large spacing  | 2rem    |
| Small corner radius  | 4px     |
| Medium corner radius | 6px     |
| Primary touch target | 44px    |

## Responsive collection

| Viewport width   | Columns |
| ---------------- | ------- |
| Below 680px      | 1       |
| 680–1079px       | 2       |
| 1080–1559px      | 3       |
| 1560px and above | 4       |

Cards use natural content heights and
top-aligned grid rows.

Allow long words and contextual controls
to wrap rather than clip content.

## Interaction patterns

| Interaction         | Design convention                                  |
| ------------------- | -------------------------------------------------- |
| Character type      | Native single-selection control                    |
| Scry                | Primary generation action                          |
| Re-roll             | Contextual control adjacent to its attribute       |
| Copy                | Accessible action with success or failure feedback |
| Delete              | Individual character removal                       |
| Revivify            | Single-level character recovery                    |
| Banish All          | Confirmed removal of multiple characters           |
| Be still!           | Optional reveal motion preference                  |
| Collection conflict | Explicit resolution with contextual information    |
| Application update  | Explicit activation with status feedback           |
| About and Credits   | Native expandable supporting information           |

Maintain predictable control positioning
where practical.

Reserve space for conditional controls
where this improves interaction continuity.

Use visible focus indicators and concise
accessible announcements.

## Interaction dimensions

- Primary action targets: minimum 44px.
- Desktop contextual re-roll targets: 28px.
- Contextual re-roll targets with a coarse pointer: 36px.

Support hybrid touchscreen and trackpad
devices without requiring separate layouts.

These dimensions are design conventions,
not evidence of comprehensive accessibility
compliance.

## Motion

| Token            | Duration |
| ---------------- | -------- |
| Quick transition | 150ms    |
| Reveal           | 1000ms   |
| Reduced motion   | 0ms      |

The atmospheric reveal is an optional CSS
and SVG enhancement.

Reveal newly generated characters without
replaying the effect on existing or restored
characters.

Respect system reduced-motion preferences
and the application motion preference.

Decorative motion must not compromise
essential application functionality.

## Progressive enhancement

Core functionality must not depend on
decorative fonts, gradients or animation.

Use conventional font fallbacks, native
controls and solid-colour alternatives.

Respect forced-colour display modes.

## Accessibility

WCAG AA is the design target.

Automated accessibility assessment and
representative interaction testing support
the current design.

Full conformance has not been established.

See the [usability review](usability-review.md)
and [design decision log](decision-log.md)
for findings and limitations.

## Implementation references

| Responsibility                  | Source                  |
| ------------------------------- | ----------------------- |
| Design tokens                   | `src/styles/theme.css`  |
| Local fonts                     | `src/styles/fonts.css`  |
| Page and shared controls        | `src/mainstyle.css`     |
| Branding and encounter controls | `src/styles/header.css` |
| Character dossiers              | `src/styles/cards.css`  |
| Supporting information          | `src/styles/footer.css` |
| Atmospheric effects             | `src/styles/reveal.css` |

The implemented styles are the authoritative
source for exact presentation values.

Review this document when significant design
conventions change.

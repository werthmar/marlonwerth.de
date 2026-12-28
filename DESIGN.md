---
name: Workbench
mode: experience
---

# Design system: Workbench

One thing to remember: Marlon builds AI into software people use. The first screen is a lineup, Marlon and his projects standing on one floor on an ice-blue field. Below it the page reads like a well-kept spec sheet: white paper, near-black ink, and the work itself shown large. Calm and precise, with the confidence of someone who ships.

Scene: a recruiter on a laptop in daylight, flipping between this page and a CV PDF. Light is the default; dark is a full equal theme for evening reading.

## Colour (strategy: restrained ground, one committed field)

| Token       | Light     | Dark      | Role                                            |
| ----------- | --------- | --------- | ----------------------------------------------- |
| `--bg`      | `#ffffff` | `#0f1110` | page ground                                     |
| `--surface` | `#f3f3f3` | `#181b19` | alternating section ground, panels              |
| `--ink`     | `#232323` | `#ececec` | text                                            |
| `--muted`   | `#5c5f5d` | `#a3a8a5` | secondary text (AA on bg and surface)           |
| `--line`    | `#e2e3e2` | `#2a2e2b` | hairlines                                       |
| `--ice`     | `#cbe8ff` | `#bfe2ff` | the committed field: closing section, selection |
| `--ice-ink` | `#0b5b94` | `#9fd4ff` | ice blue as text, icon or focus ring (AA)       |
| `--on-ice`  | `#0b2236` | `#0b2236` | text on the ice field                           |
| `--sky`     | `#cbe8ff` | `#14344d` | first screen ground                             |
| `--floor`   | `#b3daf8` | `#1d4666` | the floor the lineup stands on                  |
| `--on-sky`  | `#0b2236` | `#eaf5ff` | text on the first screen                        |

No violet anywhere. Brand icons keep their own colours.

## Type

Hanken Grotesk (variable, self-hosted via next/font). Display 400 with tracking -0.038em at hero size, easing to -0.02em at h2 and 0 for body. Body 17/1.6, justified with hyphenation on phones, measure 60-70ch. Numerals tabular in dates.

Scale: hero `clamp(2.5rem, 5vw + 0.5rem, 4.5rem)`/1.02; h2 `clamp(2rem, 3vw + 0.75rem, 3rem)`/1.08; h3 1.375rem/1.25; body 1.0625rem; small 0.875rem.

## Shape and depth

Radius scale: 10px controls, 20px panels, full pills for primary buttons. Flat by default; hairlines separate. One soft shadow (`0 1px 2px rgb(0 0 0/.04), 0 12px 32px -12px rgb(0 0 0/.18)`) for floating cards and the dialog only.

## Layout

12-column grid inside a 1200px wrap, 24px gutters, 20px side margin on phones. The hero has the headline in eight columns, the lead and two buttons in four, and the lineup on the floor below. Every figure's size is a share of `--h`, Marlon's height; on phones the row runs off the right edge. Order: lineup, what teams ask for, work, services, experience, tools, close. Sections alternate `--bg` / `--surface` grounds.

## Motion

- Ease: `cubic-bezier(0.23, 1, 0.32, 1)` for entrances, 180-260ms for UI.
- The lineup's figures step onto the floor once on load (short rise + fade, 80ms stagger). Nothing else fades in on scroll.
- One authored moment: the featured project images develop from greyscale to colour once as they come into view.
- Buttons press to `scale(0.97)`; links draw their underline; project images zoom 1.02 on hover.
- Under `prefers-reduced-motion` everything is static and visible.

## Chrome

Navigation and buttons are liquid glass (`src/components/liquid-glass/`, surface `hybrid`; the primary action is `tinted` in ink). Glass is never used for panels, cards or the dialog. The controls float over the page without a bar, 48px tall, 8px apart. The link of the current section is filled with ink. Selection, caret, focus ring and scrollbar are themed from the palette.

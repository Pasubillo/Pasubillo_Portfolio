---
name: Rod Ian Pasubillo Portfolio
description: A restrained professional casebook for a freelance programmer.
colors:
  action-blue: "#0857bc"
  ink-charcoal: "#252529"
  text-muted: "#535458"
  rule-gray: "#d9dce1"
  paper-white: "#ffffff"
typography:
  display:
    fontFamily: "Albert Sans, Arial, sans-serif"
    fontSize: "clamp(48px, 5.1vw, 80px)"
    fontWeight: 750
    lineHeight: 0.98
    letterSpacing: "-0.045em"
  title:
    fontFamily: "Albert Sans, Arial, sans-serif"
    fontSize: "clamp(29px, 2.5vw, 42px)"
    fontWeight: 750
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Albert Sans, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 450
    lineHeight: 1.55
  label:
    fontFamily: "Albert Sans, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  none: "0"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "24px"
  lg: "42px"
  xl: "72px"
components:
  button-primary:
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.none}"
    height: "54px"
    padding: "0 22px"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.none}"
    height: "54px"
    padding: "0 22px"
  editorial-row:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.none}"
    padding: "34px 0"
---

# Design System: Rod Ian Pasubillo Portfolio

<!-- impeccable:design-map -->
Name: Rod Ian Pasubillo Portfolio
Colors: primary: action-blue #0857bc; neutral: ink-charcoal #252529; background: paper-white #ffffff; neutral: text-muted #535458; neutral: rule-gray #d9dce1
Fonts: Albert Sans (display, title, body, label)
Type sizes: display clamp(48px, 5.1vw, 80px), title clamp(29px, 2.5vw, 42px), body 17px, label 12px
Spacing: xs 8px, sm 12px, md 24px, lg 42px, xl 72px
Radius: none 0, pill 999px
North Star: “The Professional Casebook”
Rules:
- The One Accent Rule. Use Action Blue only for interaction, location, or progress.
- The Scale Before Decoration Rule. Establish hierarchy with size, weight, and spacing before adding color or shape.
- The Reading Order Rule. Responsive adaptation may change columns, but never change the semantic order of identity, evidence, credentials, writing, and contact.
Don't:
- Don't turn repeated content into equal rounded card grids.
- Don't repeat decorative section eyebrows above every heading.
- Don't use shadows as the default method of separation.
- Don't present template content as completed client work.
- Don't add extra accent colors, gradients, or experimental chrome to the public portfolio.
Do:
- Do use Action Blue (#0857bc) for actions, active state, and progress.
- Do use 1px rules and generous white space to organize long pages.
- Do label templates, drafts, and missing links honestly.
- Do respect `prefers-reduced-motion` and keep all content visible without animation.
- Do keep all primary navigation destinations discoverable at 390px.
Components (8): Primary Button, Secondary Button, Active Navigation, Project Preview, Editorial Row, Certificate Carousel, Contact Field, R Monogram Loader
Full: .impeccable/design-full.md (read a section when you need its detail)

## Overview

**Creative North Star: “The Professional Casebook”**

The portfolio reads like a carefully edited professional dossier: direct, calm, and evidence-led. A split first viewport introduces Rod and his work immediately; the rest of the page unfolds through ruled editorial rows rather than decorative panels.

The system uses confident scale, disciplined alignment, and one functional blue accent. Motion reveals hierarchy and progress without turning the interface into a demonstration piece.

**Key Characteristics:**

- White editorial ground with charcoal type and restrained blue actions.
- Square, rule-based components with almost no ornamental depth.
- Oversized headings paired with compact, factual metadata.
- Responsive layouts that preserve reading order instead of miniaturizing desktop.
- Motion based on masks, directional reveals, and short purposeful transitions.

## Colors

The palette is intentionally narrow so the portrait, work, and credentials remain the evidence.

### Primary

- **Action Blue** (#0857bc): Primary actions, active navigation, progress, links, and sequence markers.

### Neutral

- **Ink Charcoal** (#252529): Headings and high-emphasis text.
- **Text Muted** (#535458): Supporting copy and descriptive metadata.
- **Rule Gray** (#d9dce1): Section divisions, row borders, and input rules.
- **Paper White** (#ffffff): Page, card, and form ground.

**The One Accent Rule.** Use Action Blue only for interaction, location, or progress. It must not become a decorative fill system.

## Typography

**Display / Body / Label Font:** Albert Sans with Arial and sans-serif fallbacks. Its broad grotesk forms provide the formal, contemporary voice used across the approved build.

### Hierarchy

- **Display** (750, `clamp(48px, 5.1vw, 80px)`, 0.98 line-height, -0.045em): Section propositions and the strongest contact statement.
- **Title** (750, `clamp(29px, 2.5vw, 42px)`, 1.06 line-height, -0.03em): Project, skill, article, and credential titles.
- **Body** (450, 17px, 1.55 line-height): Explanations with a comfortable editorial measure.
- **Label** (800, 12px, 1.2 line-height, 0.08em): Dates, categories, sequence numbers, and form labels.

**The Scale Before Decoration Rule.** Establish hierarchy with size, weight, and spacing before adding color or shape.

## Layout

Desktop content occupies 90.16% of the viewport up to 1430px. The approved first viewport uses a measured 1586:992 canvas; later sections use editorial grids and a 24px-to-72px spacing rhythm. Project, skill, and writing collections are border-separated rows rather than equal card galleries.

At 900px and below, the page becomes a natural document flow. At 600px and below, primary navigation becomes a visible 3-by-2 grid so every destination remains discoverable. Mobile outer gutters are 20px.

**The Reading Order Rule.** Responsive adaptation may change columns, but never change the semantic order of identity, evidence, credentials, writing, and contact.

## Motion

The public portfolio opens with one editorial register: the headline is uncovered and the portrait enters across its frame. Featured work and later sections reveal once as they enter view, with direction chosen by content role rather than one repeated fade. Admin section changes, disclosures, password visibility, and save feedback stay brief and functional.

Use CSS transforms, opacity, and bounded clipping only; avoid looping effects and scroll-linked decoration. Keep all content visible when motion scripts fail, honor `prefers-reduced-motion`, and retain short color or focus feedback without spatial movement.

## Elevation & Depth

The public portfolio is flat. Separation comes from white space, 1px rules, tonal shifts, and clipping—not floating cards. The only persistent depth cue is the fixed 3px scroll-progress line at the top edge.

## Shapes

Corners are square (`0`). Borders are thin and structural. The `999px` pill radius is reserved for short line accents, never for cards, buttons, or content containers.

## Components

**Primary Button.** Solid Action Blue, white label, square corners, and a 54px minimum height. Hover deepens the blue without changing geometry.

**Secondary Button.** Paper White with a neutral 1px border and Ink Charcoal label. Hover changes border and text to Action Blue.

**Navigation.** Uppercase or compact bold labels with a 2px blue active rule. On mobile, every destination stays visible without a hidden horizontal-scroll requirement.

**Project Preview.** A thin bordered preview with raster artwork, concise title and copy, and either a real project link or an explicit non-link template state.

**Editorial Row.** A border-separated sequence used for projects, skills, achievements, and writing. Numbers are allowed only when they convey actual order.

**Certificate Carousel.** A horizontally scrollable, snap-aligned gallery with two certificates in view on wider screens and one on narrow phones. Keep the 1px rules, certificate images, year, issuer, and explicit previous/next controls; touch scrolling remains available.

**Contact Field.** Borderless field within a ruled stack. Labels use Action Blue; placeholders use #65686d or darker for legibility.

**R Monogram Loader.** A single geometric R in an Action Blue square, paired with the full name. It is a brief orientation state, not a standalone brand spectacle.

## Do's and Don'ts

### Do:

- **Do** use Action Blue (#0857bc) for actions, active state, and progress.
- **Do** use 1px rules and generous white space to organize long pages.
- **Do** label templates, drafts, and missing links honestly.
- **Do** respect `prefers-reduced-motion` and keep all content visible without animation.
- **Do** keep all primary navigation destinations discoverable at 390px.

### Don't:

- **Don't** turn repeated content into equal rounded card grids.
- **Don't** repeat decorative section eyebrows above every heading.
- **Don't** use shadows as the default method of separation.
- **Don't** present template content as completed client work.
- **Don't** add extra accent colors, gradients, or experimental chrome to the public portfolio.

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
Components (7): Primary Button, Secondary Button, Active Navigation, Project Preview, Editorial Row, Contact Field, R Monogram Loader
Full: .impeccable/design-full.md (read a section when you need its detail)

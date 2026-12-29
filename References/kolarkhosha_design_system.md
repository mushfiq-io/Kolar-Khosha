---
name: "KolarKhosha Craft & Pop"
description: "Tactile Gen-Z streetwear and Bangla Nokshi Kantha-inspired e-commerce design system built on warm cotton surfaces, Kantha vermilion, turmeric peel accents, and bold geometric Unbounded display type."
---

## Overview

KolarKhosha blends the playful, high-energy street style of Gen-Z fashion with the tactile craft of Bangla Nokshi Kantha embroidery and a cheeky banana-peel motif. The interface feels like an independent zine-meets-atelier: warm unbleached cotton surfaces (`#FDF9F3`), crisp ink borders (`2px` solid `#1C1C18`), subtle offset hard shadows (`4px 4px 0`), and expressive `Unbounded` display typography paired with `IBM Plex Mono` for live color-harmony hex readouts.

We render in light mode by default, keeping dark mode defined only as a secondary token reference. Every screen balances editorial streetwear photography with functional clarity—never hiding prices, stock counts, or color-theory match scores behind cluttered menus.

## Colors

The palette pairs **Kantha Vermilion** (`primary`) with **Turmeric Peel** (`secondary-container` / `accent`) and **Kantha Indigo** (`tertiary`) on a sunlit cotton **Surface** (`#FDF9F3`). Semantic status colors (`success`, `warning`, `error`) are reserved strictly for order states, stock alerts, and form validation.

```yaml
colors:
  accent: "#F59E0B"
  on-accent: "#1C1C18"
  success: "#15803D"
  on-success: "#FFFFFF"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  ink-border: "#1C1C18"
  light:
    primary: "#96230E"
    on-primary: "#FFFFFF"
    primary-container: "#B83B24"
    on-primary-container: "#FFDFD8"
    secondary: "#855300"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEA619"
    on-secondary-container: "#684000"
    tertiary: "#00547A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#006D9D"
    on-tertiary-container: "#CFE9FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FDF9F3"
    on-background: "#1C1C18"
    surface: "#FDF9F3"
    surface-dim: "#DDDAD4"
    surface-bright: "#FDF9F3"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F3ED"
    surface-container: "#F1EDE7"
    surface-container-high: "#EBE8E2"
    surface-container-highest: "#E6E2DC"
    on-surface: "#1C1C18"
    surface-variant: "#FEDBD4"
    on-surface-variant: "#59413C"
    outline: "#8C716B"
    outline-variant: "#E0BFB8"
    inverse-surface: "#31302D"
    inverse-on-surface: "#F4F0EA"
    inverse-primary: "#FFB4A5"
  dark:
    primary: "#FFB4A5"
    on-primary: "#650B00"
    primary-container: "#B83B24"
    on-primary-container: "#FFDFD8"
    secondary: "#FFB95F"
    on-secondary: "#472A00"
    secondary-container: "#EE9800"
    on-secondary-container: "#5B3800"
    tertiary: "#8ACEFF"
    on-tertiary: "#00344E"
    tertiary-container: "#006D9D"
    on-tertiary-container: "#CFE9FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#141310"
    on-background: "#E6E2DC"
    surface: "#141310"
    surface-dim: "#141310"
    surface-bright: "#3A3935"
    surface-container-lowest: "#0F0E0B"
    surface-container-low: "#1C1C18"
    surface-container: "#20201C"
    surface-container-high: "#2B2A26"
    surface-container-highest: "#363531"
    on-surface: "#E6E2DC"
    surface-variant: "#59413C"
    on-surface-variant: "#E0BFB8"
    outline: "#A88A84"
    outline-variant: "#59413C"
    inverse-surface: "#E6E2DC"
    inverse-on-surface: "#31302D"
    inverse-primary: "#AC331D"
```

## Typography

We pair **Unbounded** for bold, expressive Gen-Z headlines with **Inter** for crisp, scannable product details and **IBM Plex Mono** for color-harmony hex codes, order IDs, and stock figures. Every display and headline level above `32px` defines a `-mobile` sibling.

```yaml
typography:
  display-lg:
    fontFamily: "Unbounded"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Unbounded"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Unbounded"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.75px
  display-md-mobile:
    fontFamily: "Unbounded"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Unbounded"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Unbounded"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Unbounded"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
```

## Layout & Spacing

Desktop screens use a centered max-width container (`1360px` max) with a 12-column CSS Grid, `24px` gutters, and `32px` page margins. A strict `4px` base unit drives all padding and gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Surfaces rely on **tactile stitch borders** (`2px` solid `#1C1C18` `border-ink-border`) and crisp offset hard shadows (`shadow-[4px_4px_0_0_#1C1C18]`) on primary cards and CTAs, rather than blurry drop shadows or glassmorphism. Tonal surface tiers (`surface` → `surface-container-low` → `surface-container-lowest`) separate interactive drawers and panels cleanly. Do not use `backdrop-blur`.

## Shapes

Cards and interactive panels use a generous `16px` radius (`rounded-lg`), buttons and filter chips use `9999px` (`rounded-full`), and inner swatch tiles or thumbnails step down to `8px` (`rounded`) or `12px` (`rounded-md`) so nested corners stay concentric.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel snappy and tactile, like pulling a stitched thread or clicking a garment snap. Hover states shift cards slightly (`-translate-x-0.5 -translate-y-0.5`) with zero layout reflow.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone**: Playful, confident, craft-proud, and direct—like a stylish friend who knows both streetwear drops and textile heritage. Never corporate or robotic.
- **Capitalisation**: Title Case for brand/navigation items and product titles; Sentence case for helper copy, chat messages, and empty states.
- **Action Labels**: Specific verb-first labels (`Match This Fit`, `Add Full Fit`, `Message Seller`, `Publish Drop`, `Track Parcel`).
- **Numbers**: Currency in `$XX.XX` or `৳X,XXX` (let's use `$` USD for universal clarity with `tabular-nums`), hex codes uppercase (`#B83B24`), stock counts explicit (`14 left`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

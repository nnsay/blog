---
name: 知识分享 (nnsay)
description: A field manual for hands-on engineering — an engineer's technical publication on paper.
colors:
  ground: "#faf8f3"
  paper-2: "#f3efe6"
  ink: "#1d1c19"
  ink-soft: "#3a372f"
  muted: "#6e685d"
  accent: "#0f6b5c"
  rule: "#ded8cb"
  rule-strong: "#a89e8c"
  warn: "#8a5a00"
  danger: "#8f2f24"
typography:
  display:
    fontFamily: "Iowan Old Style, Palatino Linotype, Palatino, Georgia, Source Han Serif SC, Noto Serif SC, Songti SC, STSong, serif"
    fontSize: "2.35rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Iowan Old Style, Palatino Linotype, Palatino, Georgia, Source Han Serif SC, Noto Serif SC, Songti SC, STSong, serif"
    fontSize: "1.22rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Iowan Old Style, Palatino Linotype, Palatino, Georgia, Source Han Serif SC, Noto Serif SC, Songti SC, STSong, serif"
    fontSize: "1.07rem"
    fontWeight: 400
    lineHeight: 1.9
  label:
    fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: "JetBrains Mono, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.72rem"
    fontWeight: 400
    letterSpacing: "0.08em"
rounded:
  none: "0"
  sm: "2px"
spacing:
  gutter: "44px"
  rail: "200px"
  measure: "680px"
  page: "16px"
components:
  nav-link:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    padding: "0"
  nav-link-hover:
    textColor: "{colors.accent}"
  contents-item:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    padding: "0.4rem 0"
  article-item:
    padding: "1.4rem 0 1.3rem"
  tag-chip:
    textColor: "{colors.muted}"
    typography: "{typography.mono}"
  tool-button:
    textColor: "{colors.ink-soft}"
    padding: "0.25rem"
---

# Design System: 知识分享 (nnsay)

## Overview

**Creative North Star: "技术手册" (The Field Manual)**

This site reads as a manual the author maintains by hand. Every article is a chapter with a domain label, a running head and a citation line; every listing is an index, not a feed. The page is flat paper with hairline rules — nothing floats, nothing glows, nothing was designed to be scrolled past.

The system is built for long-form Chinese technical text with embedded code, tables and alerts. Typography carries the hierarchy: serif for titles and prose, sans for interface labels, mono for the small indexing layer (domain labels, dates, counts, captions). One teal accent marks the live edge — the current domain, a hover, a link.

Bilingual interface copy and a light/dark pair are first-class: the same manual prints on warm paper (#faf8f3) and on near-black stock (#1a1714), with no structural change between them.

**Key Characteristics:**

- Warm paper ground, near-black ink, a single teal accent
- Hairline rules and one double rule under the masthead; no shadows, no rounded cards
- Serif reading column of 680px, symmetric 200px gutters at wide sizes
- Mono small-capitals layer for domains, dates, counts and captions
- Icon + label navigation; TOC rail on posts, domain index on listings
- Square, ghost controls — buttons are bordered rectangles, never pills

## Colors

A warm paper-and-ink palette with one cool accent; the only other hues are two functional flags.

### Primary
- **Manual Teal** (#0f6b5c): the running domain label, links, hover states, the current page marker in the contents rail, the site mark. Used sparingly — a few dozen words per screen.

### Secondary
- **Brass Warning** (#8a5a00): WARNING/IMPORTANT alert titles and left rules. Never for prose emphasis.
- **Oxide Red** (#8f2f24): CAUTION and inline failure states only.

### Neutral
- **Warm Paper** (#faf8f3): page ground.
- **Newsprint** (#f3efe6): second surface — code blocks, table headers, media stages.
- **Manual Ink** (#1d1c19): headings and prose.
- **Soft Ink** (#3a372f): excerpts, secondary prose.
- **Faded Ink** (#6e685d): metadata, captions, labels.
- **Hairline** (#ded8cb): rules and table borders.
- **Heavy Rule** (#a89e8c): the double rule under the masthead and focused borders.

Dark theme (`[data-theme="dark"]` / OS dark): ground #1a1714, paper-2 #241f1a, ink #ece7dc, ink-soft #cdc6b8, muted #a39b8d, accent #5fc0ad, rule #3a342c, rule-strong #6d6456.

### Named Rules
**The One Accent Rule.** Teal is the only decorative color. It appears on the running domain, links, hover, and the current-page count in the rail — nowhere else. A screen should never have two competing accents.

**The Dark Pair Rule.** Every color token has a dark value in `_tokens.less`; no component may hardcode a color or a `prefers-color-scheme` override of its own (this is how the old theme's `#a8a8a8` caption leak happened).

## Typography

**Display Font:** Iowan Old Style / Source Han Serif SC (serif)
**Body Font:** same serif stack at 1.07rem
**Label/Mono Font:** PingFang SC for UI labels; JetBrains Mono for the indexing layer

**Character:** A serif manual set in warm ink, with a machine-set mono layer for anything that indexes, counts, or labels. Chinese and Latin share the serif stack, so mixed titles like "OXR：SoMark 开源文档解析模型上手实测" sit on one baseline.

### Hierarchy
- **Display** (700, 2.35rem, 1.3): article titles only.
- **Headline** (600, 1.5rem/1.18rem, 1.45/1.5): `h2` section heads and `h3` subheads in the body.
- **Title** (600, 1.22rem, 1.5): listing titles.
- **Body** (400, 1.07rem, 1.9): prose in a 680px measure; excerpts at 0.95rem/1.8.
- **Label** (400–500, 0.72rem mono, 0.08em tracking, uppercase): running head, page counts, dates, listing captions, section labels (领域 / 目录).
- **UI** (400, 0.9rem sans): nav links, byline, footer links.

### Named Rules
**The Mono-Is-Annotation Rule.** Mono is never used for prose. It marks labels, numbers, dates, captions and code — the apparatus of the manual.

**The Running-Head Rule.** A post opens with a mono label row carrying the domain in teal, closed by a hairline. It replaces the old numbered chapter device; there is no article number anywhere.

## Layout

A 1200px chassis with 16px edge padding. At ≥1200px the content is a five-track grid: `200px rail | 44px gutter | 680px measure | 44px gutter | 200px empty`. The left rail holds the article TOC on posts and the domain index on listings; the right gutter is deliberately empty, so the reading column is optically centered with equal margins either side. Below 1200px the right track collapses; below 960px the rail moves into a drawer and the body becomes a single column with 16px gutters.

The masthead is a flex row (mark + site name, icon+label nav, tool cluster) closed by a 3px double rule in heavy-rule color. The same 1200px inner width is shared by masthead, main frame and footer. Rhythm is generous and rule-delimited: listings are 1.4rem top / 1.3rem bottom per item, sections 2.6rem apart, body line-height 1.9.

## Elevation & Depth

Flat by default — there are no shadows in the system. Depth is conveyed by rules and tonal layering: hairline dividers separate items, the double masthead rule separates chrome from content, and `paper-2` recedes behind code blocks, table headers and media stages. The one overlay (search dialog) uses a backdrop instead of a shadow. Hover is expressed with color and border, never with lift or shadow.

## Shapes

Square. The system has no rounded corners except 2–4px where a raster or code block needs optical softening; buttons, chips, inputs, the search dialog and the mobile drawer are all rectangles with 0 radius. Borders are 1px hairlines; the masthead's closing rule is a 3px double. Controls are bordered outlines, not filled pucks.

## Components

### Navigation
- Icon + label items in sans 0.9rem; icons 15px at 0.72 opacity; hover → teal.
- The tool cluster (search, 中/EN, theme, RSS) is the same sans register at 0.85rem, with 18px icons.
- Below 960px: a drawer reproduces the nav plus the domain index; the trigger is the last icon in the cluster.

### Contents rail
- Sticky, 200px wide, max-height `calc(100vh - 3rem)` with a thin scrollbar.
- Heading: mono 0.7rem, 0.12em tracking, muted (领域 / 目录).
- Items: sans 0.88rem, soft ink, count right-aligned in mono 0.7rem muted. Hover: ink + hairline underline. Current page: ink label, teal count (`aria-current="page"`).
- In-context links under the list (归档 / 全部标签) at 0.78rem muted.

### Listing item
- 1.4rem / 1.3rem padding, hairline bottom rule, no card, no background.
- Title serif 1.22rem 600 → teal on hover; excerpt 0.95rem soft ink; meta row 0.76rem with mono date and `#tag` chips at 0.72rem mono muted.

### GFM alerts
- Inline blocks, 2px left rule in the flavor color, `paper-2`-tinted background where needed, mono uppercase title (NOTE / TIP / WARNING / IMPORTANT / CAUTION). Never floated into the margin.

### About-link chips
- Inline bordered rectangles (1px rule) with sans 0.78rem text and a 14px authored `arrow-up-right` icon; hover shifts border and text to teal.

### Comments
- utterances iframe, full column width, theme posted to the frame on every theme change (`set-theme` → github-light / github-dark).

## Do's and Don'ts

### Do:
- **Do** express hierarchy with type size, weight and hairline rules before reaching for color.
- **Do** keep the measure at 680px and the gutters at 200px on wide screens.
- **Do** use mono for labels, counts, dates, captions and code — and only there.
- **Do** give every interactive element a visible hover and `:focus-visible` state in ink/teal.
- **Do** route every color through `_tokens.less` so both themes and both languages keep working.

### Don't:
- **Don't** add shadows, glows, gradients, or translate-on-hover lifts.
- **Don't** introduce cards or pills; surfaces stay paper with hairline rules.
- **Don't** float alerts or side notes into the margins — the right gutter stays empty.
- **Don't** hardcode a color or a `prefers-color-scheme` override inside a page's inline style.
- **Don't** bring back numbered chapters or per-domain article indices; the running head carries the domain.

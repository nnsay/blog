---
version: 1
slug: "themes-nnsay"
primary_target: "themes/nnsay"
related_targets: []
---

# Surface brief — themes/nnsay

## Scope & mode

Whole-site theme; Read mode. Primary target: site home `/`; related targets: `layout/post`, `layout/archive`, `layout/tag`, `layout/page`, `layout/about`.

## Audience, job, constraints

Readers: the author and technical peers (arriving from search or RSS), plus potential employers checking `about` and `projects`. Job: understand a first-hand engineering practice, find related material, and judge the author's capability. Constraints: Hexo 8.1.2 static generation, EJS + LESS, no build step, no webfont downloads, existing URLs must not change. Interface copy is bilingual (zh/en); article content stays Chinese.

## Chosen direction

技术手册 (Field Manual): the site reads as a technical manual the author maintains — domain labels, running heads, listings. It replaces the incumbent time-ordered card feed.

## Direction contract

THESIS: The site is a field manual for hands-on engineering: domain labels, running heads, and listings make every article citable and revisable; it refuses the category default of a time-ordered card feed with a tag cloud.

OWN-WORLD: Paper ground `#faf8f3`, ink `#1d1c19`, one teal accent `#0f6b5c`; Chinese and Latin serif for body and display, sans for UI labels, mono for domain labels and listing captions; hairline rules, a double rule under the masthead, and inline GFM alerts.

STORY: A reader lands knowing this is an engineer's technical publication; picks a domain chapter from the contents; reads a calm measure with code listings and inline alerts as aids; trusts that the work is first-hand.

FIRST VIEWPORT: Masthead with a teal vector mark, site name, icon+label nav (文章 / 领域 / 归档 / 作品 / 关于) and the tool cluster (search, 中/EN, light/dark); a double rule; left contents rail with chapter labels and counts; a 640–680px reading column with running head (domain label), title, byline, and lede; equal 200px gutters either side of the reading column; folio at the bottom.

FORM: Technical manual, position 1 of my ordered grounded list; seed: seed:d00f2fbcc33666fe.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Unresolved

- Domain-entry information architecture is a later round; this build ships the manual frame around the current archive/list structure.
- Search result highlighting and keyboard selection are deferred; basic matching and navigation ship.

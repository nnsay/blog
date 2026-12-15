# nnsay Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an in-repo Hexo theme `themes/nnsay` in the 「技术手册」visual world, with light/dark and zh/en UI switching, local search, and full parity with the current Concise-based blog.

**Architecture:** EJS templates + LESS styles compiled by Hexo, no build step. A single theme config file holds menu, domains, author, comments, search, mermaid, analytics. Client behavior is vanilla ES modules: theme toggle, UI-language toggle, local search, TOC scrollspy. Everything ships from the repo; the only external runtime asset is mermaid, loaded on demand.

**Tech Stack:** Hexo 8.1.2, hexo-renderer-ejs, hexo-renderer-less, hexo-generator-search, hexo-generator-feed, hexo-generator-sitemap, hexo-filter-mermaid-diagrams, marked-alert, gitalk (vendored), pnpm.

**Spec:** `docs/superpowers/specs/2026-12-15-nnsay-theme-design.md`

## Global Constraints

- Branch `feat/nnsay-theme`; commit after every task.
- Node 24 / pnpm 12 (CI). No new runtime dependencies and no bundler.
- Templates are EJS under `themes/nnsay/layout`; styles are LESS under `themes/nnsay/source/css`; entry is `style.less`, referenced as `css('css/style')`.
- Single config source: `themes/nnsay/_config.yml`. Do not create `_config.nnsay.yml`.
- No jQuery and no unpkg/CDN scripts in shipped HTML. Mermaid is the only allowed CDN asset, pinned to `theme.mermaid.version`, loaded only on pages containing `.mermaid`.
- Existing permalinks, front-matter rules, article content, and deployment flow do not change.
- Colors, type sizes, spacing, and line weights only through tokens in `_tokens.less`. Dark mode only overrides tokens.
- Chinese is the server-rendered UI default (`language: zh-CN`); interface copy switches to English client-side; article content is never translated.
- Compatibility: keep `--color-bg`, `--color-border`, `--color-hover`, `--color-primary`, `--color-secondary`, `--color-link` as aliases of the new tokens.
- Verification uses `pnpm exec hexo clean && pnpm exec hexo generate` plus grep on `public/`; browser checks use the dev server at `http://localhost:4000`.

## Review Focus

- Existing `source/projects/index.md` and `source/about/index.md` inline styles depend on the six legacy CSS variables; a missing alias silently breaks those pages.
- The zh/en toggle must not flash Chinese before English when a stored preference is English.
- Margin notes (`.markdown-alert-note` / `.markdown-alert-tip`) must not overflow or clip at 1200–1300px, nor break the column on mobile.
- `search.xml` with full content is large; search must fetch lazily and degrade visibly when the fetch fails.
- Removing the submodule must also remove `submodules: recursive` from CI and every `me`/`lnconfig` reference from scripts and docs.

---

## File Structure

```text
themes/nnsay/
├── _config.yml
├── README.md
├── LICENSE
├── languages/{default,zh-CN,en}.yml
├── layout/
│   ├── layout.ejs
│   ├── index.ejs
│   ├── post.ejs
│   ├── page.ejs
│   ├── archive.ejs
│   ├── tag.ejs
│   ├── tags.ejs
│   ├── category.ejs
│   ├── categories.ejs
│   └── _partial/
│       ├── head.ejs
│       ├── masthead.ejs
│       ├── tools.ejs
│       ├── contents.ejs
│       ├── article-list.ejs
│       ├── article.ejs
│       ├── post-nav.ejs
│       ├── pagination.ejs
│       ├── comments.ejs
│       ├── search-dialog.ejs
│       └── footer.ejs
├── source/
│   ├── css/
│   │   ├── style.less
│   │   ├── _tokens.less
│   │   ├── _base.less
│   │   ├── _layout.less
│   │   ├── _article.less
│   │   ├── _markdown.less
│   │   ├── _highlight.less
│   │   ├── _archive.less
│   │   ├── _search.less
│   │   ├── _comments.less
│   │   └── _responsive.less
│   ├── js/
│   │   ├── main.js
│   │   ├── theme.js
│   │   ├── i18n.js
│   │   ├── search.js
│   │   └── vendor/gitalk.min.js, gitalk.css
│   ├── images/
│   └── svg/{github,mail,rss,search,sun,moon,menu}.svg
└── scripts/
    ├── marked-alert.js
    ├── gitalk-id.js
    ├── i18n-data.js
    └── icon.js
```

Shared names used across tasks:

- `localStorage` keys: `nnsay:theme` (`"light"`/`"dark"`), `nnsay:lang` (`"zh-CN"`/`"en"`).
- `<html>` attributes: `data-theme`, `data-lang`, `data-i18n-ready`.
- i18n markup: `data-i18n="key"` for text, `data-i18n-aria-label="key"` for accessible names.
- Theme config sections: `menu`, `domains`, `author`, `links`, `rss`, `comments.gitalk`, `analytics.baidu`, `search.enable`, `mermaid`, `footer.icp`.
- i18n global: `window.__NNSAY_I18N__ = { "zh-CN": {...}, "en": {...} }`.
- Selectors: `#masthead`, `#nav-toggle`, `#theme-toggle`, `#lang-toggle`, `#search-open`, `#search-dialog`, `#contents`, `#drawer`.

### Task 1: Scaffold the theme and switch the build

**Files:**
- Create: `themes/nnsay/_config.yml`
- Create: `themes/nnsay/LICENSE`, `themes/nnsay/README.md`
- Create: `themes/nnsay/layout/layout.ejs`
- Create: `themes/nnsay/layout/index.ejs`
- Create: `themes/nnsay/source/css/style.less`
- Create: `themes/nnsay/source/css/_tokens.less`
- Create: `themes/nnsay/source/css/_base.less`
- Modify: `_config.yml` (`theme: nnsay`, `language: zh-CN`)

**Interfaces:**
- Produces: `theme` config sections listed above; token custom properties on `:root`.

- [ ] **Step 1: Create `themes/nnsay/_config.yml`** with `menu` (5 items: `home: /`, `domains: /tags/`, `archives: /archives/`, `projects: /projects/`, `about: /about/`), `domains` (ordered `{tag, label}`: DevOps, CloudNative/云原生, AI, 研究), `author` (name/role/location/avatar `/images/avatar.jpg`), `favicon: /images/favicon.ico`, `links` (github, mail), `rss: /atom.xml`, `footer.icp: 京ICP备2026087387号-1`, `footer.icp_url: https://beian.miit.gov.cn/`. Leave `comments`, `analytics`, `search`, `mermaid` sections for their tasks with `enable: false` defaults.
- [ ] **Step 2: Create `_tokens.less`** with the light tokens from the spec (`--ground`, `--ink`, `--ink-soft`, `--muted`, `--accent`, `--rule`, `--paper-2`) plus the six legacy aliases mapping to them, and a `@media (prefers-color-scheme: dark)` block that redefines the same tokens with the spec's dark values only when `:root:not([data-theme])`.
- [ ] **Step 3: Create `themes/nnsay/LICENSE`** (MIT) and `README.md` crediting `themes/concise` as the origin of adapted styles, per the spec's risk row.
- [ ] **Step 4: Create `layout/layout.ejs`** as `<!doctype html><html lang="<%= config.language || 'zh-CN' %>">` with a `.skip-link` anchor to `#main`, `<head>` partial, `<%- body %>` inside `<main id="main" class="app">`, footer partial, and `<script type="module" src="<%- url_for('/js/main.js') %>"></script>`. Create a temporary `index.ejs` containing `<h1 data-page="home"><%= config.title %></h1>`.
- [ ] **Step 5: Create `style.less`** importing `_tokens` and `_base`; `_base.less` sets `body { background: var(--ground); color: var(--ink); font-family: <serif stack>; }`.
- [ ] **Step 6: Modify root `_config.yml`:** `theme: concise` → `theme: nnsay`; `language: en` → `language: zh-CN`.
- [ ] **Step 7: Run** `pnpm exec hexo clean && pnpm exec hexo generate`. Expected: exit 0.
- [ ] **Step 8: Verify output:** `grep -q 'data-page="home"' public/index.html`; `test -f public/css/style.css`; `! grep -rq 'jquery' public/index.html`.
- [ ] **Step 9: Commit:** `git add themes/nnsay _config.yml && git commit -m "feat(theme): scaffold nnsay theme and switch build"`.

### Task 2: Layout shell, masthead, footer, theme toggle

**Files:**
- Create: `themes/nnsay/layout/_partial/head.ejs`
- Create: `themes/nnsay/layout/_partial/masthead.ejs`
- Create: `themes/nnsay/layout/_partial/tools.ejs`
- Create: `themes/nnsay/layout/_partial/footer.ejs`
- Create: `themes/nnsay/source/js/theme.js`
- Create: `themes/nnsay/source/js/main.js`
- Create: `themes/nnsay/source/css/_layout.less`
- Modify: `themes/nnsay/layout/layout.ejs`

**Interfaces:**
- Produces: `<html data-theme>`; `#theme-toggle` button; `initThemeToggle()` in `js/theme.js`; `main.js` importing `./theme.js`.

- [ ] **Step 1: Write the failing check.** Run `grep -q 'data-theme' public/index.html` after a build; expected FAIL because the attribute is absent.
- [ ] **Step 2: Implement `head.ejs`** with charset/viewport/title/meta description, `css('css/style')`, `link rel="icon"` from `theme.favicon`, an inline script that reads `localStorage['nnsay:theme']` and, only when a stored value exists, sets `document.documentElement.dataset.theme` before paint (inside try/catch; the CSS media query handles the system default), and `feed_tag` when `theme.rss`.
- [ ] **Step 3: Implement `masthead.ejs`** with `.masthead` > site title link, `<nav class="nav">` iterating `theme.menu` (label from `menu.label` and path via `url_for(menu.path)`; Task 8 switches labels to i18n keys), and `partial('_partial/tools')`.
- [ ] **Step 4: Implement `tools.ejs`** with `#theme-toggle` (`aria-pressed`, `aria-label`), an RSS link to `theme.rss` with visible text `RSS`, and placeholders for search/lang buttons (filled in later tasks). Icons arrive in Task 3.
- [ ] **Step 5: Implement `footer.ejs`** with three columns (`footer.nav` menu, `footer.domains` from `theme.domains`, `footer.subscribe` with RSS), the ICP link, and a `window.__NNSAY__` script that exposes `{ serverLang: 'zh-CN' }` only if needed (keep it minimal; omit if unused).
- [ ] **Step 6: Implement `theme.js`:**
  - `export function effectiveTheme()` returns stored value or `matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'`.
  - `export function applyTheme(value)` sets `document.documentElement.dataset.theme = value`.
  - `export function initThemeToggle()` binds `#theme-toggle`, flips light/dark, writes `localStorage['nnsay:theme']` in try/catch, updates `aria-pressed`.
  - `main.js` imports and calls `initThemeToggle()`.
- [ ] **Step 7: Add `_layout.less`** for masthead grid (site title left, nav center, tools right), double rule under masthead, footer three columns, and vertical rhythm using tokens.
- [ ] **Step 8: Rebuild and verify:** `pnpm exec hexo clean && pnpm exec hexo generate`; `grep -q 'id="theme-toggle"' public/index.html`; `grep -q '\[data-theme="dark"\]' public/css/style.css`.
- [ ] **Step 9: Browser check:** start `pnpm exec hexo server`; toggle theme, reload, confirm `localStorage['nnsay:theme']` persists and `<html data-theme>` matches. Expected: no flash of the wrong theme.
- [ ] **Step 10: Commit.**

### Task 3: Navigation, domains, contents rail, mobile drawer

**Files:**
- Create: `themes/nnsay/layout/_partial/contents.ejs`
- Create: `themes/nnsay/source/svg/{github,mail,rss,search,sun,moon,menu}.svg`
- Create: `themes/nnsay/scripts/icon.js`
- Modify: `masthead.ejs`, `tools.ejs`, `_layout.less`, `_responsive.less`, `main.js`

**Interfaces:**
- Consumes: `theme.domains`, `theme.menu`.
- Produces: `#nav-toggle`, `#drawer`, `#contents`; `initDrawer()` in `main.js`; `icon(name)` helper in `scripts/icon.js`.

- [ ] **Step 1: Implement `scripts/icon.js`:** register helper `icon(name)` that reads `themes/nnsay/source/svg/<name>.svg` synchronously and returns its contents; wire it into `tools.ejs` (RSS, search, theme, lang) and the drawer toggle, replacing the text placeholders from Task 2.
- [ ] **Step 2: Implement `contents.ejs`:** desktop rail listing `theme.domains` as `01 DevOps`, `02 云原生` … using two-digit zero-padded index, counts from `site.tags`, links to `/tags/<tag>/`; below it, archive and all-tags links.
- [ ] **Step 3: Implement the drawer:** `#nav-toggle` button with `aria-expanded`, `#drawer` containing nav + contents + tools; `initDrawer()` toggles `data-open` on `<body>` and `aria-expanded`.
- [ ] **Step 4: Style:** desktop three-column grid `190px minmax(0, 680px) 200px` with 32px column gaps and 16px page gutters (1134px + 32px = 1166px at the 1200px breakpoint, so it fits without horizontal scroll); drawer hidden ≥960px; drawer overlay <960px.
- [ ] **Step 5: Verify links:** rebuild; `grep -q 'href="/tags/DevOps/"' public/index.html`; `grep -q 'id="nav-toggle"' public/index.html`.
- [ ] **Step 6: Browser check at 390px:** open drawer, confirm `aria-expanded="true"`, nav links visible, no horizontal scroll; close and confirm `aria-expanded="false"`.
- [ ] **Step 7: Commit.**

### Task 4: List pages (home, archive, tags, tag, category) and pagination

**Files:**
- Create: `themes/nnsay/layout/archive.ejs`, `tag.ejs`, `tags.ejs`, `category.ejs`, `categories.ejs`
- Create: `themes/nnsay/layout/_partial/article-list.ejs`, `pagination.ejs`
- Create: `themes/nnsay/source/css/_archive.less`
- Modify: `index.ejs`, `style.less`

**Interfaces:**
- Consumes: `page.posts` (query), `page.base`, `paginator()`.
- Produces: `.article-list`, `.article-item`, `.pagination`.

- [ ] **Step 1: Implement `article-list.ejs`:** ordered list of `page.posts`, each row with two-digit index, title link, `excerpt` (plain text), date, and tags as small mono labels. No cards, no grid.
- [ ] **Step 2: Implement `index.ejs`** as `article-list` + `pagination`.
- [ ] **Step 3: Implement `archive.ejs`** with year/month grouping and the same row style; `tag.ejs` reuses archive with the tag name in the running head; `tags.ejs` lists all `site.tags` with counts; `category.ejs`/`categories.ejs` mirror tags.
- [ ] **Step 4: Implement `pagination.ejs`** with `paginator({ prev_text: '←', next_text: '→', end_size: 1, mid_size: 2 })`.
- [ ] **Step 5: Style** `_archive.less`: numbered rows, hairline separators, hanging numbers, muted metadata.
- [ ] **Step 6: Verify routes:** rebuild; `test -f public/index.html`; `test -f public/page/2/index.html`; `test -f public/archives/index.html`; `test -f public/tags/index.html`; `test -f public/tags/DevOps/index.html`; `grep -q '东盟国家翻译开源模型选型' public/index.html`.
- [ ] **Step 7: Commit.**

### Task 5: Post template, running head, TOC, post navigation

**Files:**
- Create: `themes/nnsay/layout/post.ejs`
- Create: `themes/nnsay/layout/_partial/article.ejs`, `post-nav.ejs`
- Create: `themes/nnsay/source/css/_article.less`
- Modify: `contents.ejs`, `main.js`, `style.less`

**Interfaces:**
- Consumes: `page.title`, `page.date`, `page.content`, `page.prev`, `page.next`, `page.tags`, `toc(page.content)`.
- Produces: `.running-head`, `.article-head`, `.article-body`, `.article-colophon`, `#toc`; `initScrollspy()` in `main.js`.

- [ ] **Step 1: Implement `article.ejs`:** running head with the first domain tag on the left and `第 N 篇 / 共 M 篇` on the right, computed as `const all = site.posts.toArray(); const n = all.findIndex(p => p.path === page.path) + 1; const total = all.length;` (do not rely on `site.posts.indexOf`); title, byline (author, date, reading time), `.article-body` with `<%- page.content %>`, colophon with published date and `page.updated` when different.
- [ ] **Step 2: Implement `post.ejs`:** article + `post-nav` (prev/next titles) + `comments` placeholder.
- [ ] **Step 3: Add TOC to `contents.ejs`:** when `is_post()`, render `toc(page.content, { list_number: false })` inside `#toc`; otherwise render domains.
- [ ] **Step 4: Implement `initScrollspy()`:** `IntersectionObserver` on `.article-body h2, h3` updates `.is-active` on matching `#toc a[href="#…"]`.
- [ ] **Step 5: Style `_article.less`:** 17–18px serif body, 1.9 line-height, first-letter drop cap on the lede, hanging numbers for headings, margin-note float rules for `.markdown-alert-note` / `.markdown-alert-tip` at `min-width: 1200px` (width 200px, `margin-right: -232px`, matching the 200px column + 32px gap), inline fallback below.
- [ ] **Step 6: Verify post route:** rebuild; `test -f public/2026/11/25/asean-translation-llm-selection/index.html`; `grep -q '第 .* 篇' public/2026/11/25/asean-translation-llm-selection/index.html`; `grep -q 'id="toc"' public/2026/11/25/asean-translation-llm-selection/index.html`; `grep -q 'article-prev\|article-next' public/2023/04/13/research-sentry/index.html`.
- [ ] **Step 7: Browser check at 1440, 1200, and 390:** a NOTE alert sits in the right margin at 1440, still fits at exactly 1200 (`document.documentElement.scrollWidth <= innerWidth`), and falls inline at 390.
- [ ] **Step 8: Commit.**

### Task 6: Markdown, code highlighting, alerts

**Files:**
- Create: `themes/nnsay/source/css/_markdown.less`, `_highlight.less`
- Create: `themes/nnsay/scripts/marked-alert.js`
- Modify: `style.less`, `_article.less`

**Interfaces:**
- Consumes: Concise's `_markdown.less` and `_monokai-sublime.less` as reference (MIT).
- Produces: styled `.markdown-alert-*`, `.highlight`, tables, blockquotes, images.

- [ ] **Step 1: Add `scripts/marked-alert.js`** registering `marked:use` → `markedAlert()` (copy from `themes/replacement/include.js`).
- [ ] **Step 2: Adapt `_markdown.less`** from Concise: keep structure, replace fixed colors/fonts with tokens and the serif stack; code remains mono.
- [ ] **Step 3: Adapt `_highlight.less`** from Concise's monokai variant, mapping background to `--paper-2` and comments/strings to the paper palette while preserving contrast.
- [ ] **Step 4: Style alerts:** NOTE/TIP get a teal left rule and small mono label; IMPORTANT/WARNING/CAUTION stay inline with distinct accents.
- [ ] **Step 5: Verify:** rebuild; `grep -q 'class="highlight"' public/2023/04/13/research-sentry/index.html`; `grep -q 'markdown-alert' public/2026/11/25/asean-translation-llm-selection/index.html`; `grep -q 'min-width: 1200px' public/css/style.css`.
- [ ] **Step 6: Commit.**

### Task 7: Independent pages and legacy variable compatibility

**Files:**
- Create: `themes/nnsay/layout/page.ejs`
- Modify: `_tokens.less`, `_base.less`

**Interfaces:**
- Produces: `page.ejs` rendering `page.content`; six legacy aliases on `:root` and in dark mode.

- [ ] **Step 1: Implement `page.ejs`** with a page title and `.article-body` wrapper; comments stay post-only, so no comments partial here.
- [ ] **Step 2: Confirm the six legacy aliases** added in Task 1 exist for both themes: `--color-bg: var(--ground)`, `--color-border: var(--rule)`, `--color-hover: var(--paper-2)`, `--color-primary: var(--ink)`, `--color-secondary: var(--ink-soft)`, `--color-link: var(--accent)`; add any missing one.
- [ ] **Step 3: Verify routes and variables:** rebuild; `test -f public/about/index.html`; `test -f public/projects/index.html`; `grep -q -- '--color-bg' public/css/style.css`; `grep -q 'projects-grid' public/projects/index.html`.
- [ ] **Step 4: Browser check:** `/projects/` cards and video render, `/about/` renders, no unstyled boxes.
- [ ] **Step 5: Commit.**

### Task 8: UI language switching (zh/en)

**Files:**
- Create: `themes/nnsay/languages/default.yml`, `zh-CN.yml`, `en.yml`
- Create: `themes/nnsay/scripts/i18n-data.js`
- Create: `themes/nnsay/source/js/i18n.js`
- Modify: `head.ejs`, `masthead.ejs`, `tools.ejs`, `footer.ejs`, `pagination.ejs`, `_archive.less` labels, `main.js`

**Interfaces:**
- Produces: `window.__NNSAY_I18N__`; `applyLanguage(lang)`, `initLangToggle()`; `#lang-toggle`; `data-i18n` markup.

- [ ] **Step 1: Write `languages/zh-CN.yml` and `en.yml`** with keys `nav.home`, `nav.domains`, `nav.archives`, `nav.projects`, `nav.about`, `nav.rss`, `search.open`, `search.placeholder`, `search.empty`, `search.error`, `theme.toggle`, `theme.light`, `theme.dark`, `lang.toggle`, `post.by`, `post.reading_time`, `post.published`, `post.updated`, `post.toc`, `post.prev`, `post.next`, `post.comments`, `list.read_more`, `archive.title`, `tags.title`, `footer.nav`, `footer.domains`, `footer.subscribe`, `footer.license`.
- [ ] **Step 2: Implement `scripts/i18n-data.js`:** register a Hexo generator that reads `languages/zh-CN.yml` and `languages/en.yml` with `fs.readFileSync` and parses them with `js-yaml` (already a direct Hexo dependency; no renderer is registered for `.yml`), then returns one route `{ path: 'js/i18n-data.js', data: 'window.__NNSAY_I18N__=' + JSON.stringify({ 'zh-CN': zh, en }) + ';' }`. Add `<script src="<%- url_for('/js/i18n-data.js') %>"></script>` to `head.ejs` before the module script. A generator is used instead of an injector so the payload is a real routed file, with the YAML as the single source.
- [ ] **Step 3: Implement `js/i18n.js`:**
  - `applyLanguage(lang)` sets `document.documentElement.lang` and `dataset.lang`, walks `[data-i18n]` (textContent) and `[data-i18n-aria-label]` (aria-label), then sets `data-i18n-ready`.
  - `initLangToggle()` reads `localStorage['nnsay:lang']` else server default, binds `#lang-toggle` to flip zh-CN/en, persists in try/catch.
- [ ] **Step 4: Add the head inline pre-paint script:** if stored lang exists and differs from `zh-CN`, set `document.documentElement.dataset.i18nPending = '1'`; CSS `html[data-i18n-pending]:not([data-i18n-ready]) [data-i18n] { visibility: hidden; }` lives in `_base.less`.
- [ ] **Step 5: Add `#lang-toggle` to `tools.ejs`** with `data-i18n-aria-label="lang.toggle"`, and add `data-i18n` attributes to nav labels, footer headings, pagination, and search placeholders (search wired in Task 9).
- [ ] **Step 6: Verify:** rebuild; `test -f public/js/i18n-data.js`; `grep -q '__NNSAY_I18N__' public/js/i18n-data.js`; `grep -q 'data-i18n="nav.home"' public/index.html`; `grep -q 'data-i18n-pending' public/css/style.css`.
- [ ] **Step 7: Browser check:** switch to EN → nav reads `Articles/Domains/Archives/Projects/About`, `<html lang="en">`, reload keeps EN with no Chinese flash; switch back.
- [ ] **Step 8: Commit.**

### Task 9: Local search

**Files:**
- Create: `themes/nnsay/layout/_partial/search-dialog.ejs`
- Create: `themes/nnsay/source/js/search.js`
- Create: `themes/nnsay/source/css/_search.less`
- Modify: `layout.ejs` (include `search-dialog`), `tools.ejs`, `main.js`, `style.less`, theme `_config.yml` (`search.enable: true`), root `_config.yml` (add `search: { path: search.xml, field: post, content: true }`, migrated from `_config.concise.yml`; without it `hexo-generator-search` produces no `search.xml`)

**Interfaces:**
- Produces: `#search-open`, `<dialog id="search-dialog">`, `initSearch()`; fetch `/search.xml` once on first open.

- [ ] **Step 1: Implement `search-dialog.ejs`** with a native `<dialog>`, input, results `<ul>`, empty/error states using i18n keys.
- [ ] **Step 2: Implement `search.js`:**
  - `loadIndex()` fetches `url_for('/search.xml')` once, parses with `DOMParser`, returns `{title, url, tags, text}` entries.
  - `query(index, term)` case-insensitive substring match on title/tags/text, ranked title > tags > text, max 10.
  - `initSearch()` binds `#search-open` (open + focus), Esc/backdrop close, focuses trigger on close, and shows `search.error` when fetch fails.
- [ ] **Step 3: Style `_search.less`** as a paper sheet dialog with mono result numbering.
- [ ] **Step 4: Verify:** rebuild; `grep -q 'id="search-dialog"' public/index.html`; `test -f public/search.xml`.
- [ ] **Step 5: Browser check:** open search, type `Sentry`, confirm a result linking to `/2023/04/13/research-sentry/`; Esc closes and focus returns to `#search-open`; simulate offline (DevTools) and confirm `search.error` text appears.
- [ ] **Step 6: Commit.**

### Task 10: Gitalk comments

**Files:**
- Create: `themes/nnsay/source/js/vendor/gitalk.min.js`, `gitalk.css` (download pinned release)
- Create: `themes/nnsay/layout/_partial/comments.ejs`
- Create: `themes/nnsay/scripts/gitalk-id.js`
- Create: `themes/nnsay/source/css/_comments.less`
- Modify: `post.ejs`, `_config.yml` (`comments.gitalk` from `_config.concise.yml`)

**Interfaces:**
- Consumes: `theme.comments.gitalk.{client_id,client_secret,repo,owner,admin,per_page}`.
- Produces: `#comments` on post pages only; comment id = `md5(page.path.replace(/\/+$/,''))`.

- [ ] **Step 1: Vendor gitalk** into `source/js/vendor/` and reference locally with `js()`/`css()`.
- [ ] **Step 2: Implement `scripts/gitalk-id.js`** exposing `md5` exactly as `themes/concise/scripts/md5.js` does.
- [ ] **Step 3: Implement `comments.ejs`** rendering only when `theme.comments.provider === 'gitalk'` and `page.comments !== false`; include config as JSON and initialize on DOMContentLoaded.
- [ ] **Step 4: Add `comments.ejs` to `post.ejs` only.**
- [ ] **Step 5: Verify:** rebuild; `grep -q 'gitalk.min.js' public/2026/11/25/asean-translation-llm-selection/index.html`; `! grep -q 'gitalk' public/about/index.html`.
- [ ] **Step 6: Browser check:** post page shows the comment container and no console errors from missing assets (a GitHub auth error is acceptable in an offline environment).
- [ ] **Step 7: Commit.**

### Task 11: Mermaid, analytics, feed/sitemap config

**Files:**
- Modify: `post.ejs` (conditional mermaid script), `footer.ejs` (analytics), `_config.yml` (`mermaid`, `analytics`)
- Modify: root `_config.yml` (feed/sitemap unchanged; remove `sitemap.template` reference by deleting `_config.concise.yml` in Task 12)

**Interfaces:**
- Consumes: `theme.mermaid.{enable,version,theme}`, `theme.analytics.baidu`.
- Produces: mermaid ESM import only when `page.content` contains `class="mermaid"`; Baidu snippet only when configured.

- [ ] **Step 1: Add conditional mermaid** in `post.ejs`: if `theme.mermaid.enable` and the rendered content includes `class="mermaid"`, output a `<script type="module">` importing `https://cdn.jsdelivr.net/npm/mermaid@<version>/dist/mermaid.esm.min.mjs` and initializing with `theme.mermaid.theme`.
- [ ] **Step 2: Add Baidu analytics** to `footer.ejs` guarded by `theme.analytics.baidu`.
- [ ] **Step 3: Verify:** rebuild; `grep -q 'mermaid.esm.min.mjs' public/2023/04/13/research-sentry/index.html`; `! grep -q 'mermaid.esm.min.mjs' public/2026/11/25/asean-translation-llm-selection/index.html`; `grep -q 'hm.baidu.com' public/index.html`; `grep -q 'class="mermaid"' public/2023/04/13/research-sentry/index.html`.
- [ ] **Step 4: Browser check:** Sentry post renders its diagram; pages without mermaid make no request to jsdelivr.
- [ ] **Step 5: Commit.**

### Task 12: Remove the old theme, overrides, and build hacks

**Files:**
- Delete: `themes/concise/` (submodule), `themes/replacement/`, `themes/images/`, `.gitmodules`
- Delete: `_config.concise.yml`
- Move: `themes/images/avatar.jpg`, `themes/images/favicon.ico` → `source/images/` (both are referenced as `/images/...` by `author.avatar` and the favicon link, and the old theme's image folder is no longer copied by the removed `me` script)
- Modify: `package.json` (remove `me`, `lnconfig`; `build: "hexo generate"`, `deploy: "hexo clean && hexo deploy"`)
- Modify: `.github/workflows/deploy.yaml` (remove `submodules: recursive`)
- Modify: `README.md` (build/deploy instructions, theme description)
- Modify: `CLAUDE.md` (one line: NOTE/TIP render as margin notes ≥1200px)

**Interfaces:**
- Produces: clean build with no external theme dependency.

- [ ] **Step 1: Remove the submodule:** `git rm --cached themes/concise`; `rm -rf themes/concise`; remove the `[submodule "concise"]` block from `.gitmodules`; delete `.gitmodules` if empty.
- [ ] **Step 2: Delete** `themes/replacement`, `themes/images`, `_config.concise.yml`; first `mkdir -p source/images && mv themes/images/avatar.jpg themes/images/favicon.ico source/images/`. Add `sitemap: { path: sitemap.xml }` to root `_config.yml` (the `_config.concise.yml` block it replaces pointed at a nonexistent `./sitemap_template.xml`).
- [ ] **Step 3: Update `package.json`** scripts to `build: "hexo generate"`, `start: "hexo generate && hexo server"`, `deploy: "hexo clean && hexo deploy"`; remove `me`, `lnconfig`, and the unused `hexo-renderer-stylus` dependency.
- [ ] **Step 4: Update CI** to drop `submodules: recursive`.
- [ ] **Step 5: Update docs:** README build/deploy/theme sections; CLAUDE.md margin-note line.
- [ ] **Step 6: Verify:** `pnpm exec hexo clean && pnpm exec hexo generate`; `! grep -q 'jquery\|unpkg' public/index.html`; `! grep -q 'submodules' .github/workflows/deploy.yaml`; `! grep -rq 'replacement\|run me' README.md package.json`; `test -f public/images/avatar.jpg && test -f public/images/favicon.ico`; `test -f public/sitemap.xml`; `git status` shows only intended deletions/changes.
- [ ] **Step 7: Commit.**

### Task 13: Acceptance pass, finish review, and DESIGN.md

**Files:**
- Create: `.impeccable/review/desktop.png`, `mobile.png`
- Create: `DESIGN.md`, `.impeccable/design.json` (via documenter)
- Modify: any files the review requires

**Interfaces:**
- Consumes: the spec's acceptance checklist.

- [ ] **Step 1: Run the spec's acceptance checklist** (Section 7) command by command; record results.
- [ ] **Step 2: Capture** `.impeccable/review/desktop.png` (1440×900) and `mobile.png` (390×844) from the built site, from the document top.
- [ ] **Step 3: Inspect** both captures for overflow, clipping, missing states; fix material gaps in one batch and recapture once.
- [ ] **Step 4: Run the mechanical detector:** `impeccable detect --json --changed`; fix mechanical findings.
- [ ] **Step 5: Spawn the finish reviewer** (`impeccable-finish-reviewer`) with the spec, screenshots, direction contract, and build path; act on its disposition.
- [ ] **Step 6: Write DESIGN.md** via the documenter with the built system's real tokens; verify `DESIGN.md` and `.impeccable/design.json` exist.
- [ ] **Step 7: Commit** the review fixes and docs.

---

## Self-Review Notes

- Spec coverage: route parity (Tasks 4–7), i18n + no-flash (Task 8), search (Task 9), comments (Task 10), mermaid/analytics (Task 11), cleanup/CI (Task 12), acceptance/review/docs (Task 13), tokens/dark (Tasks 1–2), margin notes (Tasks 5–6), compatibility layer (Task 7).
- Type/name consistency: `nnsay:theme`, `nnsay:lang`, `data-theme`, `data-lang`, `data-i18n-ready`, `#theme-toggle`, `#lang-toggle`, `#search-open`, `#search-dialog` are used identically across tasks.
- Review Focus tests live in Task 7 (legacy vars), Task 8 (no flash), Task 5 (margin overflow), Task 9 (search lazy/error), Task 12 (CI cleanup).

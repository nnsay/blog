# nnsay 主题重建设计

- 日期：2026-12-15
- 状态：待批准
- 决策人：Jimmy Wang
- 前置：视觉方向已通过 Impeccable 选择页选定「技术手册」（code-led）

## 1. 意图与背景

站点当前是 Hexo 8.1.2 + `themes/concise` submodule + `themes/replacement/` 覆盖层。构建时用 `pnpm run me` 把覆盖文件 `cat` 进 submodule，模板壳从 unpkg 加载 jQuery 1.9.1，暗色模式靠硬编码颜色逐条媒体查询覆盖。

这套结构有三个硬伤：

1. 覆盖层依赖物理改写 submodule 文件，上游更新即冲突或丢失；
2. 运行时依赖 2013 年的 jQuery 与多个 CDN 脚本，性能和安全都不可控；
3. 没有设计 token，颜色、间距、字号散落在 15 个 Less 文件里，无法支撑站点化迭代。

因此重建主题 `themes/nnsay`，视觉方向选定「技术手册」。本轮同时把站点从「博客模板」提升为「网站」：固定页眉（站点标识 + 导航 + 搜索 + 中英 + 明暗）、分栏页脚、明暗主题切换、界面文案中英切换。

产品定位、读者与素材边界以 `PRODUCT.md` 为准，不在此重复。

## 2. 目标与非目标

### 目标

- `themes/nnsay` 成为仓库自有主题，删除 submodule、`themes/replacement/`、`me`/`lnconfig` 脚本。
- 视觉方向落地为「技术手册」：纸面、章节编号、运行页眉、边注、代码清单。
- 站点化交互：
  - 固定页眉，含站点标识、主导航、搜索入口、界面语言切换、明暗切换；
  - 明暗主题：默认跟随系统，可手动切换并持久化，无闪白；
  - 界面文案中英切换：导航、按钮、占位符、页脚等 UI 文案，文章内容保持中文；根 `_config.yml` 的 `language` 改为 `zh-CN` 作为服务端默认；
  - 站内搜索：基于已有的 `search.xml`，客户端检索。
- 导航「02 领域」指向 `/tags/`；左栏目录按 `_config.yml` 中的有序领域清单显示编号，完整领域页留待下一轮。
- 边注沿用 GFM 的 `> [!NOTE]` / `> [!TIP]` 提示块，不新增 front-matter 字段或自定义标记。
- 功能对齐：首页、文章页、归档、标签页、独立页、分页、RSS、sitemap、gitalk 评论、mermaid、marked-alert、百度统计、ICP 页脚。
- URL 与现有站点完全兼容（permalink、`/tags/`、`/archives/` 等不变）。
- 运行时零 jQuery、零第三方脚本 CDN；唯一例外是 mermaid 按需加载。

### 非目标

- 信息架构改造（领域入口页、系列页）——下一轮单独设计。
- 全站双语/文章翻译——本轮只做界面文案。
- 评论系统更换、gitalk 认证代理。
- 文章内容、front-matter 规则、URL 结构、部署流程的变更。
- 引入构建步骤、CSS 框架或前端框架。

## 3. 方案比较与结论

| 路线 | 做法 | 代价 | 结论 |
|---|---|---|---|
| A 收编原样 | 复制 concise 后改名，在旧代码上改 | 继承 jQuery、IE hack、硬编码颜色 | 否 |
| B 全新骨架 | 模板和样式全部从零写 | 重写 markdown 排版、代码高亮等脏活 | 否 |
| C 夷平重建 | 模板与样式重写，只移植高价值部分 | 比 A 多 2–3 天 | **采用** |

移植清单：markdown 排版与代码高亮主题（MIT，保留署名）、gitalk 加载逻辑、TOC 思路。导航、布局、配色、脚本全部新写。

## 4. 视觉世界：技术手册

概念：站点是一本可长期翻阅的动手手册。文章是章节，代码是清单，边注是作者旁批；每个领域有编号，每次更新留修订记录。

### 调色（token 级定义在 `_tokens.less`）

| Token | 亮色 | 暗色 | 用途 |
|---|---|---|---|
| `--ground` | `#faf8f3` | `#17181b` | 纸面/页面底色 |
| `--ink` | `#1d1c19` | `#e9e5da` | 正文 |
| `--ink-soft` | `#3a372f` | `#c9c4b8` | 次级正文 |
| `--muted` | `#7c766a` | `#989286` | 元信息 |
| `--accent` | `#0f6b5c` | `#57b8a6` | 编号、链接、边注线 |
| `--rule` | `#ded8cb` | `#2c2e33` | 细线 |
| `--paper-2` | `#f3efe6` | `#1e2024` | 代码块/卡片底 |

颜色策略：Restrained——中性纸面 + 单一蓝绿强调色；颜色只做功能（编号、链接、状态），不做装饰铺底。

### 字体（零 webfont 下载）

- 中文正文/标题：`"Source Han Serif SC", "Noto Serif SC", "Songti SC", "STSong", serif`
- 拉丁正文：`"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`
- UI 标签/导航：`"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`
- 编号/代码：`"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace`

正文 17–18px、行高 1.9、栏宽 640–680px（约 68 字符）。小字号一律用无衬线，避免中文衬线在小字号发虚。

### 版式与标志性元素

- 页眉：站点名 + 编号导航（01 文章 / 02 领域 / 03 归档 / 04 作品 / 05 关于）+ 工具区（搜索、中/EN、明暗、RSS）；页眉下方双线。RSS 不再占用编号导航位，保留在工具区与页脚。
- 桌面三栏：左侧目录 190px（目录/标签/归档），中间阅读栏，右缘边注 200px（≥1200px 显示，否则内联为正文旁注）。
- 文章：运行页眉（左侧领域，右侧「第 N 篇 / 共 M 篇」）、标题、署名行、首字下沉、边注、代码清单带 `Listing NN` 标签、文末版本说明（发布时间 + 最近更新，不使用新字段）。
- 边注语法：沿用 GFM 的 `> [!NOTE]` / `> [!TIP]` 提示块——宽屏（≥1200px）用负外边距浮到右缘，窄屏回落为栏内提示框；`IMPORTANT` / `WARNING` / `CAUTION` 始终留在栏内。不新增写作语法，`CLAUDE.md` 只补一行渲染说明。
- 标签页/归档页：编号目录式列表，不用卡片网格。
- 移动端（<960px）：目录折叠为抽屉；边注转为内联 `<aside>`；工具区收进同一个抽屉；页眉保持单行。

### 明暗切换

- `:root` 定义亮色 token；`[data-theme="dark"]` 覆盖；无显式属性时由 `prefers-color-scheme` 决定。
- 页眉按钮切换 light/dark，写 `localStorage["nnsay:theme"]`；`<head>` 内联 8 行脚本在首屏绘制前设置属性，避免闪白。
- 尊重 `prefers-reduced-motion`。

### 界面语言切换

- 单一数据源：`themes/nnsay/languages/{zh-CN,en}.yml`。
- 服务端用 `__()` 渲染默认中文（`_config.yml` 的 `language: zh-CN`）。
- 主题脚本读取两份 YAML，通过 injector 在 `head_end` 输出 `window.__NNSAY_I18N__`，客户端按 `data-i18n` 键切换文案，更新 `<html lang>`，持久化 `localStorage["nnsay:lang"]`。
- 防闪：`<head>` 内联脚本读取存储的语言并设置 `<html data-lang>`；当存储语言与默认不一致时，`[data-i18n]` 在 JS 完成替换前隐藏，避免先显示中文再跳英文。
- 覆盖范围：导航、搜索占位符与空态、明暗/语言按钮标签、分页、页脚、归档/标签页标题、文章元信息标签。文章标题、正文、标签名不翻译。

## 5. 架构

### 5.1 目录结构

```text
themes/nnsay/
├── _config.yml                 # 唯一配置源（个人站点，不做主题+站点双层）
├── README.md                   # 主题说明与移植署名
├── LICENSE                     # MIT（含 concise 移植部分署名）
├── languages/
│   ├── default.yml
│   ├── zh-CN.yml
│   └── en.yml
├── layout/
│   ├── layout.ejs              # 壳：head、页眉、页脚、脚本
│   ├── index.ejs
│   ├── post.ejs
│   ├── page.ejs
│   ├── archive.ejs
│   ├── tag.ejs                 # 回退 archive
│   ├── tags.ejs
│   ├── category.ejs            # 回退 archive
│   ├── categories.ejs
│   └── _partial/
│       ├── head.ejs
│       ├── masthead.ejs
│       ├── tools.ejs           # 搜索/语言/明暗按钮
│       ├── contents.ejs        # 左栏目录与分类
│       ├── article-list.ejs
│       ├── article.ejs
│       ├── margin-notes.ejs
│       ├── post-nav.ejs
│       ├── pagination.ejs
│       ├── comments.ejs
│       ├── search-dialog.ejs
│       └── footer.ejs
├── source/
│   ├── css/
│   │   ├── style.less          # 汇总入口
│   │   ├── _tokens.less        # 全部设计 token（亮/暗）
│   │   ├── _base.less          # reset、排版、链接、选区
│   │   ├── _layout.less        # 三栏栅格、页眉、页脚
│   │   ├── _article.less       # 文章排版、边注、清单
│   │   ├── _markdown.less      # markdown 元素（移植并重配色）
│   │   ├── _highlight.less     # 代码高亮主题
│   │   ├── _archive.less       # 归档/标签/分类
│   │   ├── _search.less
│   │   ├── _comments.less
│   │   └── _responsive.less
│   ├── js/
│   │   ├── main.js             # 导航抽屉、TOC、复制按钮、脚本加载
│   │   ├── theme.js            # 明暗切换（含首屏内联部分）
│   │   ├── i18n.js             # 界面文案切换
│   │   ├── search.js           # 站内搜索
│   │   └── vendor/gitalk.{js,css}
│   ├── images/
│   └── svg/                    # 图标（内联输出）
└── scripts/
    ├── marked-alert.js
    ├── gitalk-id.js            # md5
    ├── i18n-inject.js          # YAML → 客户端字典
    └── icon.js                 # 读取 svg 的 helper
```

### 5.2 配置

`themes/nnsay/_config.yml` 是唯一配置源，包含：站点标识、菜单（含 i18n key）、`domains`（有序领域清单：标签名 + 显示名）、作者信息、社交链接、评论、统计、搜索、mermaid、页脚备案。未列入 `domains` 的标签仍在 `/tags/` 展示，只是不参与编号目录。

删除根目录 `_config.concise.yml`。Hexo 官方的 `_config.<theme>.yml` 机制保留但不使用。

### 5.3 模板与布局

- `layout.ejs` 是唯一壳：`<head>`（含防闪白内联脚本）、`masthead`、`<main>` 注入 `body`、`footer`。
- 页面回退沿用 Hexo 机制：`post` → `post`；`tag`/`category` → `archive`。
- 文章页输出：运行页眉、标题、署名、正文、边注、清单、上下篇、评论。
- 独立页（about/projects）走 `page.ejs`，正文原样渲染。
- 列表页（首页/归档/标签）用编号目录式列表。

### 5.4 样式系统

- 所有颜色/字号/间距/线宽集中在 `_tokens.less`，输出为 CSS 自定义属性。
- 兼容层：保留 `--color-bg`、`--color-border`、`--color-hover`、`--color-primary`、`--color-secondary`、`--color-link` 六个旧变量名，映射到新 token。原因：`source/projects/index.md` 与 `source/about/index.md` 的内联样式直接使用这些变量，本轮不改内容。
- 暗色只覆盖 token，不写组件级覆盖。
- 代码高亮移植 concise 的 monokai 变体，映射到纸面配色。

### 5.5 脚本与交互

- 原生 ES modules，`defer` 加载，无打包步骤。
- 导航抽屉：`<details>` 或 `aria-expanded` 按钮 + class 切换，无动画依赖。
- TOC：服务端 `toc()` 生成，客户端 `IntersectionObserver` 高亮当前标题。
- 搜索：首次打开时 `fetch("/search.xml")`，DOMParser 建索引；标题/标签/摘要匹配，结果点击跳转；`<dialog>` 实现，Esc 与遮罩关闭，焦点回归按钮。
- 评论：gitalk 本地文件，仅当 `page.comments !== false` 且文章页时加载；id 仍用 md5(path)。
- mermaid：沿用 `hexo-filter-mermaid-diagrams`；仅当页面含 `class="mermaid"` 时按需加载固定版本的 ESM 脚本。
- 百度统计：页脚配置开关，无 jQuery。
- 无障碍：跳过导航链接、可见焦点环、按钮 `aria-label`/`aria-pressed` 随语言更新、对比度 AA。

### 5.6 第三方资产

| 资产 | 处理 |
|---|---|
| jQuery | 删除，交互全部原生实现 |
| gitalk | 本地 vendor 到 `source/js/vendor/` |
| mermaid | 按需 CDN，版本钉死；仅 mermaid 页面加载 |
| 百度统计 | 保留，配置开关 |
| 字体 | 不下载 webfont，用系统字体栈 |
| 图标 | 主题内 SVG 内联，不依赖 icon font |

## 6. 迁移与实施步骤

1. **分支**：`feat/nnsay-theme`，从 `master` 切出。
2. **搭骨架**：创建主题目录、`_config.yml`、`layout.ejs`、`index.ejs`、tokens，跑通空首页。
   - 验证：`pnpm run build` 成功，`/` 可访问。
3. **实现模板**：首页、文章、归档、标签、独立页、分页、页脚、页眉、搜索与切换按钮。
   - 验证：本地 `hexo server` 逐路由访问。
4. **实现样式**：tokens、版式、文章排版、markdown、代码高亮、响应式、暗色。
   - 验证：1440 / 768 / 390 三档截图，无横向滚动。
5. **实现交互**：明暗切换、i18n 切换、搜索、TOC、导航抽屉。
   - 验证：切换持久化、无闪白、搜索命中已知文章、键盘可达。
6. **移植功能**：gitalk、mermaid、marked-alert、百度统计、ICP 页脚。
   - 验证：文章页评论渲染、mermaid 示例渲染、统计脚本仅生产加载。
7. **切换主题**：`_config.yml` 的 `theme` 改为 `nnsay`；删除 `_config.concise.yml`。
   - 验证：全站构建无警告。
8. **清理**：删除 `themes/replacement/`、`themes/images/`、`themes/concise`（含 `.gitmodules` 条目）；`package.json` 删除 `me`/`lnconfig`，`build` 改为 `hexo generate`；更新 `.github/workflows/deploy.yaml` 移除 `submodules: recursive`；更新 README 的构建说明；`CLAUDE.md` 补一行边注渲染说明。
   - 验证：`pnpm run build`、`just build` 均成功；CI 配置无残留引用。
9. **逐页验收**：按第 7 节清单跑一遍，修复差异。
10. **合并**：合入 `master`，`just deploy` 发布。

## 7. 验收标准

- [ ] `pnpm run build` 成功；产物中无 `jquery`、`unpkg` 引用（mermaid 除外）。
- [ ] 路由全通：`/`、`/page/2/`、`/archives/`、`/tags/`、`/tags/<tag>/`、`/about/`、`/projects/`、文章页、`/atom.xml`、`/sitemap.xml`、`/search.xml`。
- [ ] 现有文章 URL 不变，外链不破。
- [ ] 明暗切换：默认跟随系统、手动切换生效、刷新后保持、无首屏闪白。
- [ ] 界面语言切换：导航/搜索/页脚/元信息标签中英切换、刷新后保持、`<html lang>` 同步；文章内容不变；存储为英文时首屏不出现中文闪变。
- [ ] 边注：`> [!NOTE]` / `> [!TIP]` 在 ≥1200px 出现在右缘，<1200px 回落为栏内提示框；其他 alert 类型始终在栏内。
- [ ] 搜索：标题与标签都能命中已知文章；Esc/遮罩关闭；焦点回到触发按钮。
- [ ] 响应式：1440 / 768 / 390 无横向滚动；目录与边注按规则折叠。
- [ ] 无障碍：键盘可完成导航、切换、搜索；焦点可见；正文对比度 AA。
- [ ] 评论：仅文章页出现；页面控制台无错误。
- [ ] mermaid 示例文章正常渲染。
- [ ] 首页、文章页 Lighthouse（移动端）Performance / Accessibility ≥ 90。

## 8. 风险与缓解

| 风险 | 缓解 |
|---|---|
| 中文衬线小字号发虚 | 正文 ≥17px、行高 1.9；小字用无衬线 |
| 中英字典与 YAML 漂移 | YAML 唯一数据源，脚本生成客户端字典 |
| 暗色 token 遗漏 | 暗色只覆盖 token，不写组件覆盖；验收逐页检查 |
| 删除 submodule 影响 CI | 同步移除 `submodules: recursive` 与覆盖脚本引用 |
| 旧页面内联样式失效 | 保留六个旧 CSS 变量名做兼容层 |
| 移植 MIT 样式缺署名 | 主题 README 与 LICENSE 注明 concise 来源 |
| gitalk `client_secret` 公开 | 本轮不改；记录为后续改进（OAuth 代理） |

## 9. 开放问题

- 首页在「技术手册」世界里的具体首屏：本轮按已选草图实现（页眉 + 左目录 + 正文栏 + 边注），信息架构（领域入口）下一轮再定。
- 搜索是否需要结果高亮与键盘上下选择：先做基础命中与跳转，后续可加。
- `themes/landscape` 是未使用的初始化残留，是否一并删除：等清理步骤时确认。

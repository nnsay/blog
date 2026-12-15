# 站点引擎切换调研：Hexo vs Astro vs Eleventy

> 记录时间：2026-12-15
> 性质：纯调研档案，未做任何改动。结论按当时版本号核实（Astro 7.5.1 / Eleventy 3.1.8），时效以调研日为准。

## 背景

当前博客由 Hexo 8.1.2 驱动。考虑是否切换站点引擎，候选：

- [withastro/astro](https://github.com/withastro/astro) — Astro
- [11ty/buildawesome](https://github.com/11ty/buildawesome) — **注意：这就是 Eleventy 本体**。2026-03-03 官方宣布更名 "Build Awesome"（Font Awesome 收编后，2024-09 加入，与 Shoelace→Web Awesome 同一套命名策略）。安装包 `@awesome.me/buildawesome`，官方明示向后兼容 `@11ty/eleventy`，文档仍在 11ty.dev。本文统一按 **Eleventy** 称呼。
- [hexojs/hexo](https://github.com/hexojs/hexo) — 现状基线

调研方法：盘点本仓库实际用到的全部组件 → 逐项映射到候选引擎 → 核实版本与社区案例（npm registry / GitHub / 官方文档 / 迁移实战文章）。

---

## 一、当前 Hexo 栈盘点（迁移的输入清单）

### 引擎与内容
| 组件 | 现状 |
|---|---|
| 引擎 | Hexo 8.1.2，Node 24，pnpm |
| 文章 | 133 篇，`source/_posts/<slug>.md` + 同名资源文件夹（`post_asset_folder: true`，正文相对路径引图） |
| front matter | 仅 `title` / `date` / `tags` / `excerpt`（摘要为 front matter 字段，列表页原样输出纯文本，不依赖 `<!-- more -->` 截断） |
| URL | `:year/:month/:day/:title/`，**不可变更**（SEO / 外链 / 收录） |

### 渲染链
| 组件 | 现状 |
|---|---|
| Markdown | marked（GFM） |
| 提示块 | 自写 `themes/nnsay/scripts/marked-alert.js`，通过 `marked:use` filter 挂 `marked-alert`，支持 note/tip/important/warning/caution 五种（纯文字标题，无图标） |
| mermaid | `hexo-filter-mermaid-diagrams`，v11，dark 主题，客户端渲染 |
| 代码高亮 | Hexo 内置 highlight.js，带行号 |
| 外链 | `external_link` 配置，target=_blank |

### 生成器插件全家桶
`hexo-generator-index`（每页 10 条）/ `archive` / `tag` / `category` / `feed`（atom.xml, limit 20）/ `sitemap` / `search`（搜索索引文件）。

### 主题
自研 `themes/nnsay`（活跃开发中）：
- EJS 模板 ×11：layout、post、index、archive、tags、masthead、footer、pagination、post-nav、contents（TOC rail）、article-list
- LESS ×8，CSS custom properties token 方案
- 原生 JS：主题明暗切换、移动端抽屉、目录栏交互
- 自定义 helper：`icon.js`（读主题 SVG 目录内联图标）
- 旧主题遗留：`themes/concise`（submodule）+ `themes/replacement` 同步机制（`pnpm run me`），切换引擎时一并废弃

### 杂项
- 百度统计脚本
- 自定义页面：about / projects / tags（`source/` 下）
- 部署双通道，**均只消费 `public/` 静态产物，与引擎无关**：
  1. GitHub Actions（`.github/workflows/deploy.yaml`）→ GitHub Pages（CNAME: blog.nnsay.cn）
  2. justfile rsync → 阿里云 ECS Caddy（`/root/.nnsay/blog/site/`）

---

## 二、两个候选引擎概览

| 维度 | Astro | Eleventy |
|---|---|---|
| 最新稳定版 | 7.5.1（2026-12-11） | 3.1.8（2026-11-03）；4.0 仍在 alpha |
| 定位 | 内容驱动站点框架（组件化 + 零默认 JS） | 极简模板引擎 + 数据管道（无主题系统，全靠组装） |
| GitHub | 64.6k stars，官方集成包高频发版 | 20.1k stars，几乎周更，Font Awesome 全职团队 |
| 发布节奏 | 约一年一个 major（v6 2026-01，v7 2026 年中） | 大版本间隔较长，v4 尚未发布 |
| 更名/品牌风险 | 无 | 有：buildawesome 更名期，两套文档（11ty.dev vs build.awesome.me）、两套包名并存，品牌 churn 预计持续到 v4 稳定；旧包名无 deprecated 标记、继续发稳定版，官方承诺插件/命令/升级工具兼容 |
| Hexo 迁移官方指南 | 无（官方 migrate-to-astro 列表无 Hexo，社区案例充足） | 无官方 Hexo 指南（`@11ty/import` 不支持 Hexo），社区实战案例充足且结论一致 |

---

## 三、13 项特性逐项映射对比

| # | Hexo 现状 | Astro | Eleventy |
|---|---|---|---|
| 1 | front matter + excerpt | Content Collections + Zod schema，`excerpt` 直接可用【内置】 | data cascade，`excerpt` 直接可用【内置】 |
| 2 | 同名资源文件夹相对路径图片 | 官方支持 colocated images，md 与图片同目录相对引用直接可用，一次性脚本搬运即可【内置】 | **无直接对应**。三条路：A) `eleventy-img` TransformPlugin（官方补齐该行为，顺带图片优化，但 CI 构建慢）；B) 迁移脚本改绝对路径集中 assets（最稳）；C) 保持目录结构 + passthrough copy【需决策+脚本】 |
| 3 | `:year/:month/:day/:title/` | `getStaticPaths()` 动态路由，从 date 派生【内置，需写一次】 | permalink 支持模板插值 `/{{ page.date | date: '%Y/%m/%d' }}/{{ page.fileSlug }}/`【内置，写法不同】 |
| 4 | GFM + alert 提示块 | 默认 GFM；alert 用 `remark-github-blockquote-alert`。**但 v7 默认 Markdown 管线已换成原生 Sätteri**，走 remark 插件需装 `@astrojs/markdown-remark`（deprecated 路线，长期风险）【集成包，管线过渡期】 | 默认 markdown-it；`markdown-it-github-alerts` 一行挂上，比现在的 marked-alert 生态更主流【内置+小插件】 |
| 5 | mermaid v11 dark | 客户端渲染照抄（~20 行）；或 `rehype-mermaid` 构建期渲染【需自写/社区包】 | 与构建器无关，照抄脚本【原样平移】 |
| 6a | 首页分页 | 内置 `paginate()`【内置】 | 内置 pagination 配置【内置】 |
| 6b | archive / tag / category 页 | `getStaticPaths` + 自写模板【需自写模板】 | collections API + pagination，官方有 recipe，模板自写【需自写模板】 |
| 6c | atom feed | `@astrojs/rss` 官方包【官方】 | `@11ty/eleventy-plugin-rss` 官方插件【官方】 |
| 6d | sitemap | `@astrojs/sitemap` 官方包【官方】 | 无官方插件，官方 sitemap.njk recipe 照抄【recipe】 |
| 6e | 站内搜索 | Pagefind（官方指南，中文分词友好）【官方集成方案】 | 无内置；同样推荐 Pagefind，或自建 JSON 索引【需接入】 |
| 7 | EJS ×11 模板 | `.astro` 组件与 EJS 高度同构（HTML+`{}`表达式），机械直译【重写但机械，占工作量 40–50%】 | EJS 插件是三流选项（无继承、include 不走数据管道）；**建议直接换 Nunjucks**，与现有 partial 结构一一对应，机械替换【重写但机械】 |
| 8 | LESS ×8 | Vite 原生支持，装 `less` 即用，token 方案不动【内置】 | 无官方 LESS；~15 行自写扩展，或借机改写原生 CSS/Sass（token 本就是 CSS custom properties，边际成本近零）【需小改】 |
| 9 | 原生客户端 JS | 组件内 `<script>` 模块打包，心智一致【内置】 | passthrough copy / bundle 插件【内置】 |
| 10 | highlight.js + 行号 | 默认 Shiki；行号非内置（CSS counter / Expressive Code）【高亮内置，行号小方案】 | 官方 syntaxhighlight 插件只支持 Prism 且无行号；需自接 markdownLibrary（可继续用 hljs）或换 Shiki【需自接】 |
| 11 | 百度统计 + 外链 | 统计照抄；外链 `rehype-external-links`（同受 v7 管线过渡影响）【照抄+社区插件】 | 统计照抄；`markdown-it-link-attributes`【照抄+小插件】 |
| 12 | 双通道部署 | 产物纯静态，官方有 GitHub Action；Caddy 镜像零变化【无变化】 | 同左，`_site/` 产物【无变化】 |
| 13 | about / projects / tags 页 | `src/pages/` 页面【内置】 | 任意 md/njk + layout front matter【内置】 |

---

## 四、共同风险点（两个引擎都要处理的）

1. **日期时区对拍**：两引擎都从 front matter date 派生 URL，但解析时区行为与 Hexo（配置时区 Asia/Shanghai）不同，`date: 2026-10-13 10:00:00` 可能跨日偏移。**迁移后必须做全站 URL 对拍**（旧 sitemap vs 新构建产物，133 篇全量比对）。
2. **`title` vs 文件名**：Hexo `:title` 是文件名（英文 kebab）。Eleventy 用 `page.fileSlug` 精确等价；Astro 用 collection id / slug。中文标题 slug 化都会失效——本项目文件名本就是英文，无碍，但迁移脚本要按文件名而非 title 字段生成。
3. **搜索换血**：两引擎都无 Hexo 式搜索插件，方案都指向 Pagefind（中文分词友好，构建后索引）。行为会比 hexo-generator-search 更好，但属于功能替换而非平移。
4. **主题整包迁移**：nnsay 主题的 11 个 EJS + 8 个 LESS 两边都要人工转译（Astro→.astro，Eleventy→Nunjucks），这是共同的最大工作量项。好处是：我们本来就在自维护主题，没有"失去 Hexo 主题生态"的痛点——这消除了 Hexo 用户迁移最常见的顾虑。
5. **无官方 Hexo 迁移指南**：两者都没有官方 Hexo 路径，靠社区案例 + 自己写迁移脚本。

---

## 五、三引擎优缺点对比

### Hexo（现状）
- ✅ "博客框架"心智：archive/tag/feed/sitemap/分页全是内置 generator，零代码
- ✅ 上游几乎冻结 = 升级负担几乎为零；133 篇内容与现有主题已稳定运行
- ✅ 定制能力经 nnsay 主题验证充分（filter/helper/script 体系够用）
- ❌ 依赖树年久失修（社区迁移案例的共同动机：安全告警堆积）
- ❌ marked/filter 生态小众，EJS 模板体系无类型无组件化，长期维护靠手写
- ❌ 构建速度、图片优化、产出质量无现代工具链加持

### Astro
- ✅ 现代工具链：Rolldown/Rust 构建（133 篇秒级）、自带图片优化、零默认 JS、Core Web Vitals 天然好
- ✅ 组件化（props/类型/局部样式）比 EJS 可维护；官方集成包（rss/sitemap）活跃
- ✅ colocated images 官方支持，最接近 Hexo asset folder 行为
- ✅ 社区 Hexo→Astro 实战案例充足，front matter 基本兼容
- ❌ **一年一个 major，v7 连默认 Markdown 管线都换了**（remark/rehype → 原生 Sätteri，旧插件路线 deprecated）——GFM alert 和外链插件都卡在这个过渡期，是本次调研发现的唯一"没有长期稳定官方方案"的点
- ❌ 分页/归档/tag 全部逻辑从黑盒插件变成显式代码，要自己写
- ❌ 对内容稳定的个人博客，升级跟进成本高于 Hexo

### Eleventy
- ✅ 构建健康度最好：周更、全职团队、增量构建；比 Hexo 更长寿的概率高
- ✅ markdown-it 生态成熟：GFM alert（`markdown-it-github-alerts`）、外链（`markdown-it-link-attributes`）都是一行配置的活跃插件，**无管线过渡风险**
- ✅ permalink 模板插值直接复现 `:year/:month/:day/:title/`；数据模型简单（md + front matter 即数据）
- ✅ 零默认 JS、增量构建，产出干净
- ❌ **心智模型差异最大**：没有博客功能、没有主题系统，所有站点功能自己组装——每处 bug 都是你的
- ❌ 同名图片文件夹无官方对应，需三选一决策 + 迁移脚本
- ❌ 无官方 LESS、官方高亮插件不合用（需自接 markdownLibrary 保 hljs）
- ❌ 更名期品牌混乱：两套文档/包名，v4 未稳定，教程生态说法不一（风险评级：低，但决策时要心里有数）

---

## 六、迁移成本判断

| 类别 | Astro | Eleventy |
|---|---|---|
| 1:1 平移 | 133 篇 md + front matter、excerpt、图片（脚本搬运）、LESS、客户端 JS、mermaid、百度统计、双通道部署、静态页 | md 内容、front matter、excerpt、mermaid、客户端 JS、统计、部署、静态页 |
| 机械重写 | 11 个 EJS → .astro（占 40–50% 工作量）、permalink 路由、rss/sitemap 配置级 | 11 个 EJS → Nunjucks、permalink 一行、5 个左右 njk 模板、feed/sitemap |
| 需要决策/自建 | GFM alert 接入（deprecated remark 管线 vs port 到 Sätteri）——唯一无长期稳定方案的点；highlight 行号 | 图片管线三选一；LESS→CSS/Sass 改写；高亮自接 markdownLibrary；搜索接入 |
| 需造轮子 | 无 | 无（但"组装"项更多） |
| **估时** | **2–4 个工作日**（含 URL 对拍与文章搬运验证） | **3–5 个工作日**（图片方案和高亮行号最花验证时间） |

---

## 七、结论

1. **两者都可行，内容迁移几乎零损耗**（URL、front matter、excerpt、图片均保真），且我们自维护主题这一事实消除了最大的迁移阻力。真正的成本都在主题模板转译 + 站点功能重组。
2. **没有迁移的硬理由**。Hexo 对本站的实际痛点（依赖树老旧）目前没有造成事故；nnsay 主题的定制诉求（marked-alert、icon helper、TOC rail）都已跑通。**"内容稳定的技术博客继续用 Hexo 是完全合理的选择"**——这本身就是本次调研的一个结论。
3. 若要迁：
   - **Astro** 赢在现代工具链、图片优化、组件模型和 colocated images 官方支持；代价是一年一 major、Markdown 管线换代期（alert 插件卡在 deprecated 路线上）。
   - **Eleventy** 赢在渲染层稳定（markdown-it 生态无过渡风险）和维护健康度；代价是心智模型差异最大、图片/LESS/高亮要自己搭、更名期有品牌噪音。
4. 若决定迁移，建议的验证顺序（无论选谁）：先写一次性迁移脚本（文章 + 资源文件夹 + permalink 对拍）→ 再转译主题 → 最后补搜索（Pagefind）。URL 全量对拍是硬验收标准。
5. 附注：调研中两个独立来源都推荐 Pagefind 作为搜索替代，其官方指南对 Astro 有一等支持；两引擎的报告对时区对拍风险的结论一致，可信度高。

## 附：主要参考

- Astro：[releases](https://github.com/withastro/astro/releases) · [v7 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v7/) · [images guide](https://docs.astro.build/en/guides/images/) · [Pagefind](https://pagefind.app) · Evil Martians 迁移案例（Astro 官方博客 2026-09）
- Eleventy：[build-awesome 公告](https://www.11ty.dev/blog/build-awesome/) · [加入 Font Awesome 公告](https://www.11ty.dev/blog/eleventy-font-awesome/) · [darekkay Hexo→Eleventy](https://darekkay.com/blog/hexo-to-eleventy) · [jitter.nl 2026-01 迁移](https://jitter.nl/en/blog/2026-01-13-building-our-new-website) · [huli：eleventy over hexo](https://blog.huli.tw/2021/08/22/eleventy-over-hexo) · [The End of Eleventy（HN 讨论）](https://news.ycombinator.com/item?id=47735535)

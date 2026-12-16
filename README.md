# 知识分享

基于 [Hexo](https://hexo.io/) 8.1.2 的静态博客，包管理器为 [pnpm](https://pnpm.io/)。

- **线上地址**：https://blog.nnsay.cn
- **托管**：阿里云 ECS + Caddy（静态托管，根域 301 到 blog 子域）
- **镜像**：`nnsay.github.io`（GitHub Pages 旧部署保留，不在 DNS 解析中）
- **主题**：`nnsay`（本仓库自建，无第三方 submodule）

> 站点名必须与 ICP 备案一致（**知识分享**，见页脚 京ICP备2026087387号-1），不得改回含"博客"字样的名称。
> 域名 DNS 在 Cloudflare，必须保持 **DNS only（灰色云）**：备案合规要求解析直接指向阿里云大陆 IP，接入商核查不通过会被注销备案。

## 命令

| 命令 | 作用 |
|---|---|
| `pnpm start` | 本地预览：生成静态页 + 启动 `hexo server`（默认 http://localhost:4000） |
| `pnpm build` | `hexo generate`，输出到 `public/` |
| `pnpm clean` | 清理 Hexo 缓存与 `public/` |

新建文章用项目本地的 Hexo，避免全局 CLI 与项目版本不一致：

```bash
pnpm exec hexo new "english-kebab-slug"
```

旧部署方式（`hexo-deployer-git` 推 `gh-pages` 分支）已移除：`deploy` 脚本、依赖与 `_config.yml` 的 `deploy:` 块均已清理。

## 部署

任务编排用 [just](https://github.com/casey/just)（根目录 `justfile`），服务器配置源文件在 `cicd/`：

```bash
just deploy        # 构建 + rsync 到 devops:/root/.nnsay/blog/site/ + 健康检查（别名 just d）
just sync --dry-run  # 预览将同步的文件
just status / just logs  # 服务器侧 Caddy 状态与日志
```

证书经 Caddy 的 Cloudflare DNS provider 做 DNS-01 自动签发与续期，token 存服务器 `/root/.nnsay/caddy/env`。

`nnsay.github.io` 镜像由 push 到 `master` 触发的 `.github/workflows/deploy.yaml` 继续构建，但主站解析不在其上。

## 目录结构

```text
blog/
├── _config.yml            # Hexo 主配置
├── source/
│   ├── _posts/            # 文章（.md 与同名资源文件夹）
│   ├── about/             # 关于页
│   ├── tags/              # 标签页
│   ├── images/            # 头像与 favicon
│   └── CNAME              # blog.nnsay.cn
├── themes/
│   └── nnsay/             # 自建主题（EJS + LESS，无构建步骤）
├── scaffolds/post.md      # hexo new 的模板
├── justfile               # CI/CD 任务入口（just deploy / build / sync / status / logs）
├── cicd/                  # 服务器配置源文件（Caddyfile、caddy.service）
└── .github/workflows/deploy.yaml
```

## 主题

`themes/nnsay` 是本仓库自建主题，EJS 模板 + LESS 样式，由 Hexo 直接渲染，无构建步骤、无 submodule、无覆盖层。

- **配置**：`themes/nnsay/_config.yml`（菜单、领域、作者、评论、搜索、Mermaid、百度统计）
- **模板**：`themes/nnsay/layout/`，入口 `layout.ejs`；文章 `post.ejs`，独立页 `page.ejs`
- **语言**：`themes/nnsay/languages/{zh-CN,en}.yml`；界面文案双语，文章正文不翻译
- **样式**：`themes/nnsay/source/css/`，`_tokens.less` 是明暗两套色板，`style.less` 汇总导入
- **脚本**：`themes/nnsay/source/js/`，原生 ES module，`main.js` 是聚合入口
- **Hexo 扩展**：`themes/nnsay/scripts/`（提示块、搜索数据、列表标题）

改主题后本地跑 `pnpm clean && pnpm start`。文章 HTML 会被 Hexo 缓存在 `db.json`，改 `scripts/` 下的逻辑时必须 clean，否则看到的是旧渲染结果。

## 功能

- 响应式：1200px 以上左栏 + 680px 正文 + 等宽右留白（左栏为文章目录或领域导航），960px 以下单栏 + 抽屉导航
- 明暗主题与中英文界面切换，选择存 `localStorage`
- 本地搜索：首次打开时拉取 `search.xml`，标题 > 标签 > 正文排序
- **图表**：mermaid 11，按需从 jsDelivr 加载，跟随站点色板
- **提示块**：GFM `> [!NOTE]` 语法，随正文内联渲染；带变体图标
- **表格与代码**：表格占满正文宽并支持换行；代码块标题栏带 COPY 按钮，围栏信息串里语言后跟名称即可命名代码块（` ```bash 名称 `），无名称时只显示语言
- **标签**：领域（`theme.domains`）与主题标签分组展示，首页列表首个标签视为分类
- **评论**：utterances（GitHub Issues），需在仓库安装 https://github.com/apps/utterances，主题跟随明暗切换
- **RSS**：`atom.xml`；**站点地图**：`sitemap.xml`
- 百度统计：配置 `analytics.baidu` 后注入，`localhost` / `127.0.0.1` 等本地域名自动跳过

## 目录约定

- `public/`、`node_modules/`、`db.json` 已在 `.gitignore` 中，不要提交
- `source/` 下的 `about/`、`tags/` 是页面而非文章，注意与 `_posts/` 区分
- 文章文件名一旦修改，文章 URL 随之改变，会破坏既有外链

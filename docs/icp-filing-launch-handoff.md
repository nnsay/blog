# ICP 备案与迁移阿里云上线（handoff）

> 本文档是备案合规与博客迁移工作的交接档案。原记录在 aibot-data 仓库 `nnsay-website/`，2026-12-11 迁入此处作为唯一权威档案。
> 背景：调研仓库 aibot-data 不适合承载这项工程，后续推进全部在本仓库进行。

## 备案关键信息（权威）

| 项 | 值 |
|---|---|
| 域名 | nnsay.cn（注册商：阿里云） |
| 备案性质 | 个人，非经营性，京ICP |
| 网站名称 | 知识分享 |
| 主体备案号 | 京ICP备2026087387号 |
| **网站备案号** | **京ICP备2026087387号-1（页脚挂这个）** |
| 公安备案号 | 京公网安备11011202102734号 |
| 实例与IP | 101.200.216.201（阿里云 ECS，`ssh devops` 直达） |
| 网站内容 | 网络图片、其他 |
| 服务类型 | 网站应用服务 |
| 网站语言 | 中文简体、英语 |
| 备注 | 工作/生活/技能分享 |

## 时间线

- 2026-11-30：阿里云备案订单创建
- 2026-12-02：短信核验通过，提交管局终审。此前卡在证件号后六位格式——大陆身份证末位 X，直接填后六位真实字符（如 `24301X`），不带括号、X 大写
- 2026-12-10：工信部审核通过，下发主体备案号京ICP备2026087387号（短信 12-11 收到）
- 2026-12-11：取得网站备案号（-1 后缀）与公安联网备案数据码；方案确认：博客迁阿里云，当日档案迁入本仓库
- 2026-12-16：公安联网备案审核通过，下发 **京公网安备11011202102734号**（查询链接 `https://beian.mps.gov.cn/#/query/webSearch?code=11011202102734`）。至此备案全流程（ICP + 公安联网备案）完成

## 公安联网备案（上线后 30 日内，硬期限）

依据《计算机信息网络国际联网安全保护管理办法》，网站开通后 30 日内在全国互联网安全管理服务平台（beian.mps.gov.cn）完成公安联网备案。

| 项 | 值 |
|---|---|
| 关联网站备案号 | 京ICP备2026087387号-1 |
| 数据码 | 29ccff7ccaf15a567e97caf49f9f753c |
| 数据码有效期 | 2027-01-10 01:01:46（过期无法重新获取） |

公安备案通过后下发"京公网安备"号，页脚需在 ICP 备案号旁加挂（链接 beian.mps.gov.cn）。

## 合规规则要点

- 页脚挂"京ICP备2026087387号-1"，链接 https://beian.miit.gov.cn/
- 站点名称必须与备案一致：**站点 title 必须是"知识分享"**，"Jimmy's Blog" 含个人备案禁用词"博客"，京ICP 核查会实际访问比对名称（文章内容里自然语言提到"博客"不算）
- 内容保持个人非经营性质：勿做开放注册/多用户投稿/电商
- 域名解析必须指向阿里云大陆 IP；接入商（阿里云）定期核查，长期不指向或不通会判"空壳网站"，取消接入 → 管局注销备案号
- 核查只看解析结果，DNS 托管在 Cloudflare 不违规
- 备案填写规则依据（阿里云文档）：help.aliyun.com/zh/icp-filing/basic-icp-service/user-guide/fill-in-website-information

## 迁移方案（已确认）

现状：`blog.nnsay.cn` CNAME → `nnsay.github.io`（GitHub Pages），根域经 Cloudflare 代理 301 → blog 子域，全部链路在境外，与备案冲突。

终态：

```
nnsay.cn        A  101.200.216.201   (Cloudflare DNS, 仅DNS灰云)
blog.nnsay.cn   A  101.200.216.201   (Cloudflare DNS, 仅DNS灰云)
```

- 服务器 nginx：`blog.nnsay.cn` 托管 Hexo 静态产物；根域 301 → blog 子域（或直接托管）
- GitHub Pages 与 Cloudflare 上的旧部署**不删除**，失去 DNS 记录后自然闲置，`nnsay.github.io` 仍可作为镜像直接访问
- NS 不迁回阿里云解析（核查只看解析结果；以后想迁 NS 先在阿里云 DNS 建好记录再切）
- 部署方式待定：本地 Hexo 构建 rsync，或 GitHub Actions 构建后部署服务器

## 服务器现状（2026-12-11 探查）

- Ubuntu 24.04.5 LTS，x86_64，磁盘 40G 已用 3G，干净机器
- 仅 sshd 在跑；未装 nginx / docker；80 端口空闲
- `ssh devops` 可直接登录

## 待办（接手顺序）

- [x] `_config.yml`：`title: Jimmy's Blog` → `title: 知识分享`
- [x] 页脚（`themes/replacement/footer.ejs`）挂"京ICP备2026087387号-1"链接 beian.miit.gov.cn
- [x] 服务器装 nginx，配置 blog.nnsay.cn（托管 Hexo 产物）+ 根域 301（2026-12-11 实际用 Caddy 实现，见下）
- [x] 部署 Hexo 构建产物到服务器
- [x] Cloudflare DNS：`nnsay.cn`、`blog.nnsay.cn` 改为灰云 A 记录 → 101.200.216.201
- [x] 验证：https://blog.nnsay.cn 可访问（200，title=知识分享，页脚备案号可见），根域 301 → blog
- [x] 上线后 30 日内（数据码有效期至 2027-01-10）在 beian.mps.gov.cn 用数据码完成公安联网备案（2026-12-11 当日已提交申请：主体已绑数据码，网站类型 E4 用户内容类，语种中文简体+英语，域名证书已上传；状态待公安审核）
- [x] 公安联网备案审核通过（2026-12-16，京公网安备11011202102734号）
- [ ] 页脚加挂公安备案号（用户确认会挂，稍后进行）——位置：页脚 ICP 备案号旁，格式：`<a href="https://beian.mps.gov.cn/#/query/webSearch?code=11011202102734" rel="noreferrer" target="_blank">京公网安备11011202102734号</a>`；改动文件 `themes/replacement/footer.ejs`，改完 `./deploy.sh` 重新部署
- [x] 迁移完成后更新本仓库 README 的"托管"描述（GitHub Pages → 阿里云 ECS）

## 上线实施记录（2026-12-11）

部署改用 **Caddy**（用户 xcaddy 自建，含 cloudflare/aliyun DNS provider），替代原方案的 nginx：

- 服务器目录规划：全部项目放 `/root/.nnsay/`，`caddy/`（Caddyfile、env、data、config，全站统一入口）与各项目目录平级；博客产物在 `/root/.nnsay/blog/site/`
- Caddyfile 源文件在仓库 `cicd/`（服务器配置专用），任务编排入口为根目录 `justfile`（just），systemd 单元 `/etc/systemd/system/caddy.service`（EnvironmentFile 指 `/root/.nnsay/caddy/env`）
- 证书：Caddy cloudflare provider DNS-01 自动签发，token 为最小权限 API token（Zone:Read + DNS:Edit，限 nnsay.cn zone，存 `/root/.nnsay/caddy/env`，600）
- 部署：本地 `./deploy.sh`（`pnpm run build` + rsync 到 `/root/.nnsay/blog/site/`）
- GitHub Pages 旧部署保留作镜像，DNS 不再指向；`source/CNAME` 保留
- 根域 `nnsay.cn` → https 301 → `blog.nnsay.cn`（Caddy 自动 http→https + redir）

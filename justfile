# 博客 CI/CD 任务入口（服务器配置源文件在 cicd/）
set shell := ["bash", "-euo", "pipefail", "-c"]

# SSH Host 别名（~/.ssh/config 里的 Host 名）。换机器时可用环境变量覆盖：
#   REMOTE_HOST=新别名 just deploy
host := env_var_or_default("REMOTE_HOST", "iwebsite")

alias d := deploy
alias s := status

# 默认命令：列出所有任务
@default:
    @just --list

# 完整发布：构建 → 同步 → 健康检查
deploy:
    just build
    just sync
    ssh {{host}} "systemctl is-active --quiet caddy" && echo "✔ 部署完成: https://blog.nnsay.cn"

# 本地构建 Hexo 产物
build:
    pnpm run build

# 同步产物到服务器，可传 rsync 选项，如 --dry-run 预览变更
sync mode="":
    rsync -az --delete {{mode}} public/ {{host}}:/root/.nnsay/blog/site/

# Caddy 服务与站点状态速览
status:
    ssh {{host}} 'systemctl is-active caddy; systemctl status caddy --no-pager -l | head -8; ls -l /root/.nnsay/blog/site/index.html'

# 跟踪 Caddy 日志（Ctrl-C 退出）
logs:
    ssh {{host}} 'journalctl -u caddy -f -n 50'

# 同步 Caddyfile 到服务器：先校验临时副本，通过才落盘并 reload（坏配置不落盘，重启也安全）
caddy-sync:
    scp cicd/Caddyfile {{host}}:/root/.nnsay/caddy/Caddyfile.new
    ssh {{host}} 'set -a && . /root/.nnsay/caddy/env && /root/.local/bin/caddy validate --config /root/.nnsay/caddy/Caddyfile.new && mv /root/.nnsay/caddy/Caddyfile.new /root/.nnsay/caddy/Caddyfile && systemctl reload caddy && echo "✔ Caddy 配置已更新"'

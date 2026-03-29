# Home Assistant Frontend

一个纯前端 Home Assistant 控制面板，支持多主题切换、房间分组、设备控制与状态展示。

## 功能概览

- 多主题 UI（brutalism、dark-cinema、neumorphism、retrowave 等）
- 设备分组展示：房间页、设备页、状态页
- WebSocket 实时状态同步
- 常用快捷操作（例如全关灯、全关空调、启动扫地机）
- 传感器收藏排序

## 目录结构

```text
HA-frontend/
   index.html
   css/
   js/
README.md
```

## 本地配置

项目使用双层配置：

- 公共配置：HA-frontend/js/config.js
- 私有配置：HA-frontend/js/config.local.js（已在 .gitignore 中忽略）

初始化步骤：

1. 复制示例文件
2. 填入你的 HA 地址和 Long-lived Access Token

```bash
cp HA-frontend/js/config.local.example.js HA-frontend/js/config.local.js
```

然后编辑 HA-frontend/js/config.local.js：

```js
window.HA_LOCAL_CONFIG = {
   url: 'http://YOUR_HA_HOST:8123',
   wsUrl: 'ws://YOUR_HA_HOST:8123/api/websocket',
   token: 'YOUR_LONG_LIVED_ACCESS_TOKEN'
};
```

## 运行方式

- 方式 1：直接打开 HA-frontend/index.html
- 方式 2：用任意静态服务器启动后访问

## 隐私与安全

- 不要把真实 token 写入 HA-frontend/js/config.js
- 不要提交 HA-frontend/js/config.local.js
- 如果 token 曾经泄露，请立刻在 Home Assistant 中吊销旧 token 并创建新 token

建议在提交前做一次关键字自检：

```bash
grep -RniE "eyJ|access_token|token\s*:|password|secret|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\." HA-frontend
```

## 发布到 GitHub

如果你是首次推送：

```bash
git init
git add .
git commit -m "chore: initial public-safe release"
git branch -M main
git remote add origin <你的 GitHub 仓库 URL>
git push -u origin main
```

如果你已经加错 remote（例如写成仓库名而不是 URL）：

```bash
git remote set-url origin <你的 GitHub 仓库 URL>
git push -u origin main
```

URL 示例：

- HTTPS: https://github.com/<user>/<repo>.git
- SSH: git@github.com:<user>/<repo>.git

## License

仅供个人学习与家庭自动化场景参考使用。

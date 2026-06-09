# researcher - 发现索引

> 纯索引 — 每条简短。

---

## Quick Notes

> 仅放极简观察。长内容 → 创建 research-* 文件夹。

- 项目根 D:\wechatprogram\ 当前为暗黑极客风，主色 `#0F172A` / `#38BDF8`，与新需求浅蓝白不符
- sandbox.js:23-41 `initCanvas` 框架可直接复用，仅需升级缓存 cssWidth/cssHeight
- sandbox.js:99-109 `onStep/onReset` 仅追加日志，无 RAF / 无 tween — T4 必大改
- 存在 `pages/index/*` deprecated 目录，app.json 未引用，可直接删除

## 研究报告索引

| 报告 | 位置 | 内容 |
|---|---|---|
| 脚手架调研 (T0) | [research-scaffold/findings.md](research-scaffold/findings.md) | 60+ 处色值冲突表 + 主题重构 checklist（按文件路径） |
| Canvas 2D + tweening (T1) | [research-canvas-tween/findings.md](research-canvas-tween/findings.md) | DPR 缩放 + RAF 循环 + 4 缓动函数 + scroll-view 滚底 + onUnload 注销 + 完整代码骨架 |

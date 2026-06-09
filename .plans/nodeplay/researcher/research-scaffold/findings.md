# T0 - 现有脚手架调研 findings

> Status: 完成
> Updated: 2026-06-01
> 配套：task_plan.md, progress.md

---

## 0. TL;DR

- 现有项目是**暗黑极客风**（主色 `#0F172A` 背景 / `#38BDF8` 青色高亮 / `#1E293B` 卡片）
- 主题重构 = **几乎全量改色**（所有 wxss + app.json + 三页 json）—— 没有任何 wxss 是"已合规"
- 现有**逻辑可复用**：sandbox.js 的 `initCanvas` 框架 / `drawGrid` / `drawNode` 渲染模式 / navigation-bar 组件结构
- 现有**逻辑需替换**：所有 `#0F172A` / `#1E293B` / `#38BDF8` 硬编码色值；wxss 中多处 "neon glow" `box-shadow: 0 0 12rpx`（新主题改为低饱和学术风）
- 隐含风险：home 页 `card-desc` / `card-title` 用 `#F1F5F9`（在新主题下仍可用作主文字色），需核对 INV-1 规范表

---

## 1. 当前项目文件清单

| 路径 | 类型 | 大小 | 状态 |
|---|---|---|---|
| `app.js` | 入口 | 18B | 空 App({})，无需改 |
| `app.json` | 全局配置 | 969B | **必须改色**（window + tabBar） |
| `app.wxss` | 全局样式 | 194B | 仅 `.container` 占位，需补强 |
| `project.config.json` | 工具配置 | 526B | 不动 |
| `project.private.config.json` | 工具配置 | 343B | 不动 |
| `sitemap.json` | 索引 | 201B | 不动 |
| `pages/index/index.*` | 旧页（4 个文件） | 极小 | **删除**（已在 home/about/sandbox 之外） |
| `pages/home/home.{js,wxml,wxss,json}` | 题库页 | 4 文件 | 改 wxss + 标题色 |
| `pages/sandbox/sandbox.{js,wxml,wxss,json}` | 沙盒页 | 4 文件 | 改 wxss + 后续接 Canvas 逻辑（不在 T0 范围） |
| `pages/about/about.{js,wxml,wxss,json}` | 关于页 | 4 文件 | 改 wxss + 措辞 |
| `components/navigation-bar/*` | 自定义导航 | 4 文件 | 改动小——通过 props 传色，wxss 默认值仍深色 |
| `images/tab/{home,about}{,_active}.png` | tabBar 图标 | 4 个 PNG | 重新生成——`#38BDF8` active 改为 `#0EA5E9` |
| `tools/gen_icons.py` | 图标生成脚本 | 71 行 | 改色值（inactive/active） |
| `scripts/golden_rules.py` | CI 脚本 | 6.5KB | 不动（与项目主题无关） |
| `scripts/run_ci.py` | CI 脚本 | 3KB | 不动 |

---

## 2. 主题色冲突表（核心证据）

### 2.1 规范色值（来自 INV-1）

```
#F8FAFC  页面背景（学术白）
#FFFFFF  卡片/控制台背景
#0EA5E9  主强调（sky-500）
#0284C7  关键状态/主按钮（sky-600）
#334155  主文字（slate-700）
#64748B  次要文字（slate-500）
#F1F5F9  控制台/二级背景（slate-100）
#E0F2FE  可选高亮浅蓝
```

### 2.2 app.json 冲突

| 文件:行 | 现状值 | 语义 | 应改值 |
|---|---|---|---|
| `app.json:8` | `navigationBarBackgroundColor: "#0F172A"` | 导航背景（深色） | `#FFFFFF` |
| `app.json:9` | `navigationBarTextStyle: "white"` | 导航文字 | `"black"` |
| `app.json:10` | `navigationBarTitleText: "NodePlay"` | 标题文字 | 保留 |
| `app.json:11` | `backgroundColor: "#0F172A"` | 全局背景 | `#F8FAFC` |
| `app.json:12` | `backgroundTextStyle: "dark"` | 下拉背景文字 | `"dark"` 保留（在新背景上仍可读） |
| `app.json:16` | `tabBar.color: "#64748B"` | tab 文字未选 | 保留 `#64748B`（合规） |
| `app.json:17` | `tabBar.selectedColor: "#38BDF8"` | tab 文字选中 | 改为 `#0EA5E9` |
| `app.json:18` | `tabBar.backgroundColor: "#1E293B"` | tabBar 背景 | 改为 `#FFFFFF` |
| `app.json:19` | `tabBar.borderStyle: "black"` | tabBar 上边线 | `"black"`（OK；但建议 `"white"` 防与新背景冲突） |

### 2.3 pages/home/home.json 冲突

| 文件:行 | 现状值 | 应改值 |
|---|---|---|
| `pages/home/home.json:3` | `navigationBarTitleText: "NodePlay · 题库"` | 保留（无冲突） |
| `pages/home/home.json:3` | `navigationBarBackgroundColor: "#0F172A"` | `#FFFFFF` |
| `pages/home/home.json:4` | `navigationBarTextStyle: "white"` | `"black"` |
| `pages/home/home.json:5` | `backgroundColor: "#0F172A"` | `#F8FAFC` |

### 2.4 pages/home/home.wxss 冲突（共 17 处硬编码色）

| 文件:行 | 现状值 | 语义 | 应改值 |
|---|---|---|---|
| `home.wxss:5` | `background-color: #0F172A` | 页面背景 | `#F8FAFC` |
| `home.wxss:13` | `border-bottom: 1rpx solid #1E293B` | hero 分隔线 | `1rpx solid #E2E8F0` |
| `home.wxss:19` | `color: #38BDF8` | hero 标题文字 | `#0284C7` |
| `home.wxss:21` | `text-shadow: 0 0 12rpx rgba(56, 189, 248, 0.35)` | neon glow | **删除**（学术风不要 glow） |
| `home.wxss:27` | `color: #94A3B8` | hero sub 副标题 | `#64748B` |
| `home.wxss:48` | `background-color: #38BDF8` | 分类圆点 | `#0EA5E9` |
| `home.wxss:49` | `box-shadow: 0 0 10rpx #38BDF8` | neon glow | **删除** |
| `home.wxss:56` | `color: #E2E8F0` | 分类标题 | `#334155` |
| `home.wxss:63` | `color: #64748B` | 分类计数 | 保留 `#64748B`（合规） |
| `home.wxss:70` | `background-color: #1E293B` | 卡片背景 | `#FFFFFF` |
| `home.wxss:71` | `border: 1rpx solid #334155` | 卡片边框 | `1rpx solid #E2E8F0` |
| `home.wxss:79` | `background-color: #273449` | 卡片 hover | `#F1F5F9` |
| `home.wxss:80` | `border-color: #38BDF8` | 卡片 hover 边框 | `#0EA5E9` |
| `home.wxss:95` | `background-color: #0F172A` | card-id 圆圈背景 | `#E0F2FE`（强调浅蓝） |
| `home.wxss:96` | `border: 2rpx solid #38BDF8` | card-id 边框 | `2rpx solid #0EA5E9` |
| `home.wxss:97` | `color: #38BDF8` | card-id 文字 | `#0284C7` |
| `home.wxss:110` | `color: #F1F5F9` | card 标题 | `#334155` |
| `home.wxss:117` | `color: #94A3B8` | card 描述 | `#64748B` |
| `home.wxss:122` | `color: #475569` | 卡片箭头 | `#94A3B8`（更柔和） |
| `home.wxss:130` | `color: #475569` | footer 提示 | `#94A3B8` |

> **关键风险**：home.wxss 中 `box-shadow` 出现 4 次（行 21, 49, 80-内有但未发现、card-hover 用了 transform: scale）—— 全部为暗黑 neon 风，**学术风须删除或改为 `box-shadow: 0 2rpx 8rpx rgba(14,165,233,0.08)` 之类低饱和阴影**

### 2.5 pages/sandbox/sandbox.json 冲突

| 文件:行 | 现状值 | 应改值 |
|---|---|---|
| `sandbox.json:3` | `navigationBarBackgroundColor: "#0F172A"` | `#FFFFFF` |
| `sandbox.json:4` | `navigationBarTextStyle: "white"` | `"black"` |
| `sandbox.json:5` | `backgroundColor: "#0F172A"` | `#F8FAFC` |

### 2.6 pages/sandbox/sandbox.wxss 冲突（共 19 处）

| 文件:行 | 现状值 | 语义 | 应改值 |
|---|---|---|---|
| `sandbox.wxss:5` | `background-color: #0F172A` | 页面背景 | `#F8FAFC` |
| `sandbox.wxss:9` | `color: #E2E8F0` | 全局文字 | `#334155` |
| `sandbox.wxss:20` | `border-bottom: 1rpx solid #1E293B` | top 分隔线 | `1rpx solid #E2E8F0` |
| `sandbox.wxss:21` | `background-color: #0F172A` | top 区域 | `#FFFFFF` |
| `sandbox.wxss:31` | `color: #38BDF8` | CURRENT PROBLEM 标签 | `#0284C7` |
| `sandbox.wxss:40` | `color: #F1F5F9` | top-title 题名 | `#334155` |
| `sandbox.wxss:63` | `background-color: #38BDF8` | 主按钮背景 | `#0EA5E9` |
| `sandbox.wxss:64` | `color: #0F172A` | 主按钮文字 | `#FFFFFF` |
| `sandbox.wxss:65` | `border-color: #38BDF8` | 主按钮边框 | `#0EA5E9` |
| `sandbox.wxss:66` | `box-shadow: 0 0 16rpx rgba(56, 189, 248, 0.35)` | neon glow | **删除或降级** |
| `sandbox.wxss:71` | `color: #94A3B8` | ghost 按钮文字 | `#64748B` |
| `sandbox.wxss:72` | `border-color: #334155` | ghost 按钮边框 | `#E2E8F0` |
| `sandbox.wxss:79` | `background-color: #0B1220` | canvas-wrap 背景 | `#FFFFFF` |
| `sandbox.wxss:80` | `border-top: 1rpx solid #1E293B` | 上边线 | `1rpx solid #E2E8F0` |
| `sandbox.wxss:81` | `border-bottom: 1rpx solid #1E293B` | 下边线 | `1rpx solid #E2E8F0` |
| `sandbox.wxss:94` | `background-color: #0B1220` | console 背景 | `#F1F5F9` |
| `sandbox.wxss:103` | `border-bottom: 1rpx solid #1E293B` | console head 分隔 | `1rpx solid #E2E8F0` |
| `sandbox.wxss:110` | `background-color: #38BDF8` | console dot | `#0EA5E9` |
| `sandbox.wxss:111` | `box-shadow: 0 0 8rpx #38BDF8` | dot glow | **删除** |
| `sandbox.wxss:117` | `color: #94A3B8` | console 标题 | `#64748B` |
| `sandbox.wxss:131` | `color: #A7F3D0` | console 日志行 | `#0F766E`（teal-700，学术风深绿） |
| `sandbox.wxss:138` | `color: #475569` | console placeholder | `#94A3B8` |

> **Canvas 内色**（sandbox.js:55,59,60,65,89,92）在 T1 中给出统一规范；不在 T0 主题重构范围（但应同步用 INV-1 规范色）

### 2.7 pages/about/about.json 冲突

| 文件:行 | 现状值 | 应改值 |
|---|---|---|
| `about.json:3` | `navigationBarBackgroundColor: "#0F172A"` | `#FFFFFF` |
| `about.json:4` | `navigationBarTextStyle: "white"` | `"black"` |
| `about.json:5` | `backgroundColor: "#0F172A"` | `#F8FAFC` |

### 2.8 pages/about/about.wxss 冲突（共 14 处）

| 文件:行 | 现状值 | 语义 | 应改值 |
|---|---|---|---|
| `about.wxss:5` | `background-color: #0F172A` | 页面背景 | `#F8FAFC` |
| `about.wxss:14` | `border-bottom: 1rpx solid #1E293B` | hero 分隔线 | `1rpx solid #E2E8F0` |
| `about.wxss:26` | `color: #475569` | 括号 | `#94A3B8` |
| `about.wxss:33` | `color: #38BDF8` | logo 文字 | `#0284C7` |
| `about.wxss:36` | `text-shadow: 0 0 16rpx rgba(56, 189, 248, 0.4)` | neon glow | **删除** |
| `about.wxss:43` | `color: #64748B` | tagline | 保留 `#64748B`（合规） |
| `about.wxss:54` | `color: #38BDF8` | section 标题 | `#0284C7` |
| `about.wxss:63` | `color: #CBD5E1` | section 正文 | `#334155` |
| `about.wxss:77` | `color: #E2E8F0` | feature item | `#334155` |
| `about.wxss:84` | `background-color: #38BDF8` | feature dot | `#0EA5E9` |
| `about.wxss:86` | `box-shadow: 0 0 8rpx #38BDF8` | dot glow | **删除** |
| `about.wxss:95` | `background-color: #1E293B` | github-box 背景 | `#FFFFFF` |
| `about.wxss:96` | `border: 1rpx solid #334155` | github-box 边框 | `1rpx solid #E2E8F0` |
| `about.wxss:104` | `color: #38BDF8` | gh-label | `#0284C7` |
| `about.wxss:112` | `color: #F1F5F9` | gh-url | `#334155` |
| `about.wxss:121` | `color: #94A3B8` | gh-hint | `#64748B` |
| `about.wxss:132` | `color: #475569` | footer | `#94A3B8` |
| `about.wxss:139` | `color: #334155` | footer sub | `#CBD5E1` |

### 2.9 app.wxss

| 文件:行 | 现状 | 说明 |
|---|---|---|
| `app.wxss:2-10` | `.container` 居中布局占位 | 保留，但可加全局 CSS 变量定义（可选重构） |

### 2.10 components/navigation-bar

| 文件:行 | 现状 | 说明 |
|---|---|---|
| `navigation-bar.wxss:2` | `--weui-FG-0:rgba(0,0,0,.9)` | OK（深色文字遮罩） |
| `navigation-bar.wxss:6-58` | 返回按钮遮罩色用 `var(--weui-FG-0)` | OK，**通过 props.color 控制** |
| `navigation-bar.js:62-72` | `attached` 中调用 `wx.getMenuButtonBoundingClientRect` 等 | **可复用，不需改** |

> navigation-bar 通过 props `color` / `background` 传色，**默认值为空字符串 `''`**，所以现在各页面 json 的 navigationBarBackgroundColor 实际生效，**只要 app.json 改色后，各页同步改即可**。

### 2.11 images/tab/* 图标

| 文件 | 现状色（来源 gen_icons.py:62-63） | 应改色 |
|---|---|---|
| `home.png`, `about.png` | `RGB(100, 116, 139, 255)` = `#64748B` | 保留 `#64748B`（合规） |
| `home_active.png`, `about_active.png` | `RGB(56, 189, 248, 255)` = `#38BDF8` | 改为 `RGB(14, 165, 233, 255)` = `#0EA5E9` |

**操作**：修改 `tools/gen_icons.py:62-63` 后重新执行；或直接用图像工具替换 `_active.png` 的填充色

### 2.12 pages/index/（旧页）

- `pages/index/index.js`, `.json`, `.wxml`, `.wxss` —— 已 deprecated
- `app.json:2-6` 的 pages 列表**未引用** `pages/index/index`，所以**可直接删除整个 pages/index/ 目录**
- 注：index/index.wxml 第 1 行明确注释 `(deprecated - kept as stub)`

---

## 3. 文件改动清单（按文件路径）

| 路径 | 改动类型 | 工作量 | 备注 |
|---|---|---|---|
| `app.json` | 改色（5 处） | 1min | 改 window + tabBar |
| `app.wxss` | 选改：补全局变量 | 5min | 可加 `:root { --bg: #F8FAFC; ... }`（WXS 不支持 CSS 变量，需注释说明） |
| `pages/index/*` | **删除** | 1min | 4 个文件直接删 |
| `pages/home/home.json` | 改色（3 处） | 1min | 同步 app.json |
| `pages/home/home.wxss` | 重写 | 10min | 17 处色值 + 删 2 处 glow |
| `pages/home/home.wxml` | 不动 | 0min | 文字结构已合规 |
| `pages/home/home.js` | 不动 | 0min | 数据结构合规 |
| `pages/sandbox/sandbox.json` | 改色（3 处） | 1min | |
| `pages/sandbox/sandbox.wxss` | 重写 | 10min | 19 处色值 + 删 2 处 glow |
| `pages/sandbox/sandbox.wxml` | 不动 | 0min | 结构已合规 |
| `pages/sandbox/sandbox.js` | 不动（主题 T0 范围） | 0min | Canvas 内部色在 T1 改 |
| `pages/about/about.json` | 改色（3 处） | 1min | |
| `pages/about/about.wxss` | 重写 | 10min | 14 处色值 + 删 2 处 glow |
| `pages/about/about.wxml` | 措辞微调 | 2min | "暗黑极客风" 改为 "学术白板" |
| `components/navigation-bar/*` | 不动 | 0min | 通过 props 控制 |
| `images/tab/home_active.png` | 重生成 | 1min | 改 active 填充色 |
| `images/tab/about_active.png` | 重生成 | 1min | 同上 |
| `images/tab/home.png`, `about.png` | 不动 | 0min | 已是 `#64748B` |
| `tools/gen_icons.py` | 改 1 行 | 1min | `active` 颜色改为 `(14, 165, 233, 255)` |

> 注：WXS 不支持 CSS Variables，**不要**在 app.wxss 加 `--bg` 后用 `var(--bg)`。**所有色值直接写 hex 字符串**。

---

## 4. 现有可复用逻辑

### 4.1 sandbox.js 渲染模式（可在 T1 复用）

`pages/sandbox/sandbox.js:23-97` 中：
- `initCanvas()` (L23-41) —— DPR 缩放 + node 访问 + ctx 保存。可作为 T1 模板，**T1 给出升级版**。
- `drawScene()` (L43-61) —— 主入口（清屏 + 网格 + 图元）。T1 重写为 `drawState(state)`。
- `drawGrid(ctx, w, h)` (L63-81) —— 网格背景，**直接复用**，仅改 `strokeStyle` 颜色（从 `rgba(56, 189, 248, 0.06)` 改为 `rgba(14, 165, 233, 0.06)`）。
- `drawNode(ctx, x, y, value, color)` (L83-97) —— 圆 + 描边 + 文字。T1 重构为 `drawNode(node, opts)`，接受 `node.x/y/value/highlight`。

### 4.2 navigation-bar 组件结构

`components/navigation-bar/*` 的：
- `attached` 生命周期：调用 `wx.getMenuButtonBoundingClientRect` + `wx.getWindowInfo` 处理安全区 —— **完全可复用**
- props 设计：`title` / `background` / `color` / `back` / `homeButton` / `loading` / `show` —— **不需改**

### 4.3 home.js 题库数据结构

`pages/home/home.js:4-37` 的 `categories` 数据：
- 形状：`(category → problems[])`，含 `id/title/desc`
- **保留**（但 V1 仅 LC-206 端到端；其余在沙盒页显示"即将推出"占位）

### 4.4 路由跳转方式

`pages/home/home.js:40-45` 的 `onProblemTap`：
- 路由 URL：`/pages/sandbox/sandbox?id=...&title=...` —— **完全符合 api-contracts.md §1 规范，保留**
- 沙盒接收：`pages/sandbox/sandbox.js:9-17` 的 `onLoad(options)` —— **保留**

### 4.5 wxml 数据绑定模板

`pages/home/home.wxml:8-37` 的分类 + 卡片结构 —— **保留**，wxss 改色即可。

### 4.6 工具脚本

`tools/gen_icons.py` —— 改 1 行后复用，**不需重写图标生成逻辑**。

---

## 5. 主题重构 checklist（frontend-dev 直接拿）

> 按文件路径组织，每条含"改什么 → 改成什么"

### 步骤 0：删旧页
- [ ] 删除 `pages/index/index.{js,json,wxml,wxss}`（4 个文件）—— app.json 不引用

### 步骤 1：app.json（全局）
- [ ] `app.json:8` `navigationBarBackgroundColor` `#0F172A` → `#FFFFFF`
- [ ] `app.json:9` `navigationBarTextStyle` `"white"` → `"black"`
- [ ] `app.json:11` `backgroundColor` `#0F172A` → `#F8FAFC`
- [ ] `app.json:17` `tabBar.selectedColor` `#38BDF8` → `#0EA5E9`
- [ ] `app.json:18` `tabBar.backgroundColor` `#1E293B` → `#FFFFFF`
- [ ] `app.json:19` `tabBar.borderStyle` `"black"` → `"white"`（与新背景更协调）

### 步骤 2：app.wxss（全局）
- [ ] （可选）加注释说明所有色值取自 `docs/invariants.md INV-1`
- [ ] 现有 `.container` 保留

### 步骤 3：home 页
- [ ] `pages/home/home.json:3` `navigationBarBackgroundColor` → `#FFFFFF`
- [ ] `pages/home/home.json:4` `navigationBarTextStyle` → `"black"`
- [ ] `pages/home/home.json:5` `backgroundColor` → `#F8FAFC`
- [ ] `pages/home/home.wxss:5` `.page` 背景 → `#F8FAFC`
- [ ] `pages/home/home.wxss:13` hero 分隔线 → `1rpx solid #E2E8F0`
- [ ] `pages/home/home.wxss:19` hero 标题 → `#0284C7`
- [ ] `pages/home/home.wxss:21` **删除** `text-shadow` neon glow
- [ ] `pages/home/home.wxss:27` hero sub → `#64748B`
- [ ] `pages/home/home.wxss:48` cat-dot → `#0EA5E9`
- [ ] `pages/home/home.wxss:49` **删除** `box-shadow` glow
- [ ] `pages/home/home.wxss:56` cat-title → `#334155`
- [ ] `pages/home/home.wxss:70` 卡片背景 → `#FFFFFF`
- [ ] `pages/home/home.wxss:71` 卡片边框 → `1rpx solid #E2E8F0`
- [ ] `pages/home/home.wxss:79` card-hover 背景 → `#F1F5F9`
- [ ] `pages/home/home.wxss:80` card-hover 边框 → `#0EA5E9`
- [ ] `pages/home/home.wxss:95` card-id 圆圈背景 → `#E0F2FE`
- [ ] `pages/home/home.wxss:96` card-id 边框 → `2rpx solid #0EA5E9`
- [ ] `pages/home/home.wxss:97` card-id 文字 → `#0284C7`
- [ ] `pages/home/home.wxss:110` card-title → `#334155`
- [ ] `pages/home/home.wxss:117` card-desc → `#64748B`
- [ ] `pages/home/home.wxss:122` 卡片箭头 → `#94A3B8`
- [ ] `pages/home/home.wxss:130` footer-tip → `#94A3B8`

### 步骤 4：sandbox 页
- [ ] `pages/sandbox/sandbox.json:3,5` → `#FFFFFF` / `#F8FAFC`
- [ ] `pages/sandbox/sandbox.json:4` → `"black"`
- [ ] `pages/sandbox/sandbox.wxss:5` `.page` 背景 → `#F8FAFC`
- [ ] `pages/sandbox/sandbox.wxss:9` 全局文字 → `#334155`
- [ ] `pages/sandbox/sandbox.wxss:20` top 分隔线 → `1rpx solid #E2E8F0`
- [ ] `pages/sandbox/sandbox.wxss:21` top 区域 → `#FFFFFF`
- [ ] `pages/sandbox/sandbox.wxss:31` top-label → `#0284C7`
- [ ] `pages/sandbox/sandbox.wxss:40` top-title → `#334155`
- [ ] `pages/sandbox/sandbox.wxss:63` 主按钮背景 → `#0EA5E9`
- [ ] `pages/sandbox/sandbox.wxss:64` 主按钮文字 → `#FFFFFF`
- [ ] `pages/sandbox/sandbox.wxss:65` 主按钮边框 → `#0EA5E9`
- [ ] `pages/sandbox/sandbox.wxss:66` **删除** `box-shadow` glow
- [ ] `pages/sandbox/sandbox.wxss:71` ghost 文字 → `#64748B`
- [ ] `pages/sandbox/sandbox.wxss:72` ghost 边框 → `#E2E8F0`
- [ ] `pages/sandbox/sandbox.wxss:79` canvas-wrap 背景 → `#FFFFFF`
- [ ] `pages/sandbox/sandbox.wxss:80,81` canvas 边框 → `1rpx solid #E2E8F0`
- [ ] `pages/sandbox/sandbox.wxss:94` console 背景 → `#F1F5F9`
- [ ] `pages/sandbox/sandbox.wxss:103` console head 分隔 → `1rpx solid #E2E8F0`
- [ ] `pages/sandbox/sandbox.wxss:110` console dot → `#0EA5E9`
- [ ] `pages/sandbox/sandbox.wxss:111` **删除** dot glow
- [ ] `pages/sandbox/sandbox.wxss:117` console 标题 → `#64748B`
- [ ] `pages/sandbox/sandbox.wxss:131` console 日志行 → `#0F766E`（teal-700）
- [ ] `pages/sandbox/sandbox.wxss:138` console placeholder → `#94A3B8`

### 步骤 5：about 页
- [ ] `pages/about/about.json:3,5` → `#FFFFFF` / `#F8FAFC`
- [ ] `pages/about/about.json:4` → `"black"`
- [ ] `pages/about/about.wxss:5` `.page` 背景 → `#F8FAFC`
- [ ] `pages/about/about.wxss:14` hero 分隔 → `1rpx solid #E2E8F0`
- [ ] `pages/about/about.wxss:26` 括号 → `#94A3B8`
- [ ] `pages/about/about.wxss:33` logo 文字 → `#0284C7`
- [ ] `pages/about/about.wxss:36` **删除** text-shadow glow
- [ ] `pages/about/about.wxss:54` section 标题 → `#0284C7`
- [ ] `pages/about/about.wxss:63` section 正文 → `#334155`
- [ ] `pages/about/about.wxss:77` feature item → `#334155`
- [ ] `pages/about/about.wxss:84` feature dot → `#0EA5E9`
- [ ] `pages/about/about.wxss:86` **删除** dot glow
- [ ] `pages/about/about.wxss:95` github-box 背景 → `#FFFFFF`
- [ ] `pages/about/about.wxss:96` github-box 边框 → `1rpx solid #E2E8F0`
- [ ] `pages/about/about.wxss:104` gh-label → `#0284C7`
- [ ] `pages/about/about.wxss:112` gh-url → `#334155`
- [ ] `pages/about/about.wxss:121` gh-hint → `#64748B`
- [ ] `pages/about/about.wxss:132` footer → `#94A3B8`
- [ ] `pages/about/about.wxss:139` footer sub → `#CBD5E1`
- [ ] `pages/about/about.wxml:34` "暗黑极客风" 措辞 → "学术白板风"

### 步骤 6：tabBar 图标
- [ ] `tools/gen_icons.py:62` 改 `active = (56, 189, 248, 255)` → `active = (14, 165, 233, 255)`
- [ ] 重跑 `python tools/gen_icons.py`，重新生成 `images/tab/home_active.png` 和 `images/tab/about_active.png`

### 步骤 7：自检
- [ ] 打开小程序，应全屏浅蓝白
- [ ] tabBar 文字未选=灰、选中=亮蓝、底色=白
- [ ] 三个页面导航条=白底黑字
- [ ] **审 INV-1**：所有页面 wxss 都不含 `#0F172A` / `#1E293B` / `#38BDF8`（仅 canvas 内部允许）

---

## 6. 风险点

1. **box-shadow 多处需删除**（home.wxss:21,49,80,86 / sandbox.wxss:66,111 / about.wxss:36,86）—— 共 8 处 neon glow
2. **保留 monospace 字体**：hero-sub、card-id、cat-count、console-* 等用 `"Courier New", monospace` —— **保留**（符合 INV-3 学术等宽要求）
3. **WXS 不支持 CSS Variables**：所有色值写 hex 字面值，**不要**尝试 `var(--bg)`
4. **text-shadow 在 iOS 上性能差**：`text-shadow: 0 0 12rpx` 在动画期间可能掉帧（仅静态显示 OK；当前 home/about 都不在动画元素内，删除更安全）
5. **`backgroundTextStyle: "dark"`** 在浅色背景下没问题，但下拉刷新背景用 `dark` 文字，新背景 `#F8FAFC` 上仍可读
6. **navigation-bar 默认 back=true**（navigation-bar.js:27）：在 home 页会出现"返回"按钮（home 是 tabBar 第一项，没有上一页可回）—— 现状就有此问题，**不在 T0 范围**，标记到后续 reviewer

---

## 7. 不需要改的

- `app.js`：空实现
- `project.config.json`、`project.private.config.json`、`sitemap.json`：工具配置
- `pages/home/home.wxml` / `home.js`：结构合规
- `pages/sandbox/sandbox.wxml` / `sandbox.js`：结构合规（js 中 Canvas 内部色 T1 改）
- `pages/about/about.wxml` / `about.js`：除一行措辞外合规
- `components/navigation-bar/*`：通过 props 控制
- `images/tab/home.png` / `about.png`：已是 `#64748B`
- `scripts/golden_rules.py` / `run_ci.py`：与主题无关

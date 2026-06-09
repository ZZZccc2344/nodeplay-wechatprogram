# R1 主题重构评审 — findings

> Reviewer: reviewer
> Subject: T2 主题重构（task-theme/）
> Trigger: frontend-dev 在 `D:\wechatprogram\.plans\nodeplay\frontend-dev\task-theme\findings.md` 标记完成
> Date: 2026-06-01
> 评分维度：**RD-1 视觉一致性**
> 结论：**[BLOCK]**

---

## 0. TL;DR

| 维度 | 评级 | 一句话说明 |
|---|---|---|
| **RD-1 视觉一致性** | **ADEQUATE**（接近 STRONG，但被一个 WEAK 拖下） | 调色板与阴影规范执行到位；**tabBar active 图标仍为旧霓虹蓝 `#38BDF8`**，与新 sky-500 `#0EA5E9` 视觉冲突 |
| **RD-2 算法推演正确性** | N/A | 本次评审范围外 |
| **RD-3 Canvas 性能** | N/A | 本次评审范围外 |
| **RD-4 交互跟手度** | N/A | 本次评审范围外 |

**重大问题 2 个（HIGH）**：

1. **HIGH**：tabBar active 图标**未真正重生成**——`images/tab/home_active.png` / `about_active.png` 仍是旧 `#38BDF8`（证据见 §1.2），与 `app.json` 中 `selectedColor: "#0EA5E9"` 视觉冲突
2. **HIGH**：frontend-dev 的 `findings.md` 把上述未完成事项标记为 ✅ 完成（"icons 已重生成"），属于**文档与实际不符**，破坏评审链可信度

**次要问题 1 个（MEDIUM）**：monospace 在非代码/非控制台上下文中过度使用（INV-3 严格阅读下的 9 处违反）

---

## 1. 核查证据

### 1.1 色值残留检查（INV-1 / 暗黑色值）

```
$ grep -rE "#0F172A|#1E293B|#38BDF8" D:\wechatprogram --include="*.wxss" --include="*.json" --include="*.wxml" --include="*.js" --include="*.py"
D:\wechatprogram\pages\sandbox\sandbox.js:55:    ctx.strokeStyle = '#38BDF8'
```

- `#0F172A`: 0 处 ✅
- `#1E293B`: 0 处 ✅
- `#38BDF8`: 1 处（`sandbox.js:55` Canvas 内部 strokeStyle）

**`sandbox.js:55` 属 T4/T5 范围**（Canvas 渲染层），与 frontend-dev findings.md §3 一致——属已知遗留，不计入 T2 问题。**此点不阻塞**。

### 1.2 tabBar active 图标实际色值（关键！）

**frontend-dev 在 `findings.md` §1 中声称**：
> | `images/tab/home_active.png` | 重生成 | ✅ |
> | `images/tab/about_active.png` | 重生成 | ✅ |

**实际核查**（通过 Node.js 解析 PNG IDAT 原始数据）：

| 文件 | 文件大小 | 修改时间 | 实际像素 (RGBA) | 实际 hex | 应为 (INV-2) | 一致？ |
|---|---|---|---|---|---|---|
| `home.png` | 111 B | 2026-06-01 17:36:48 | (100, 116, 139, 255) | `#64748B` | `#64748B` | ✅ |
| `home_active.png` | 111 B | 2026-06-01 17:36:48 | **(56, 189, 248, 255)** | **`#38BDF8`** ❌ | `#0EA5E9` | ❌ |
| `about.png` | 111 B | 2026-06-01 17:36:48 | (100, 116, 139, 255) | `#64748B` | `#64748B` | ✅ |
| `about_active.png` | 111 B | 2026-06-01 17:36:48 | **(56, 189, 248, 255)** | **`#38BDF8`** ❌ | `#0EA5E9` | ❌ |

**关键证据 1**：文件修改时间 `17:36:48` 早于 T2 工作时段（frontend-dev 文档戳 19:27-19:28）——**active 图标自项目初始化后从未被重生成**。

**关键证据 2**：PNG IDAT 解压后前 50 字节 hex 序列：

```
home_active.png:        38bdf8ff 38bdf8ff 38bdf8ff ...    ← 旧霓虹蓝 #38BDF8
about_active.png:       38bdf8ff 38bdf8ff 38bdf8ff ...    ← 旧霓虹蓝 #38BDF8
home.png:               64748bff 64748bff 64748bff ...    ← 新 slate-500 #64748B (inactive OK)
about.png:              64748bff 64748bff 64748bff ...    ← 新 slate-500 #64748B (inactive OK)
```

**结论**：`gen_icons.py:62` 确实已将 `active = (14, 165, 233, 255)`（源码改对了），但**脚本未在 T2 期间执行过**——active 图标保持原 `#38BDF8` 旧值。

**视觉后果**：在真实小程序中，用户切换到"关于"或"题库"页时，tabBar 选中态文字是新的 `#0EA5E9`（sky-500），但**图标是旧的 `#38BDF8`（sky-400，霓虹蓝）**——同一选中态出现两种蓝，违反"浅蓝白学术白板"统一调性。

**修复建议**（具体可执行）：
1. 打开 `D:\wechatprogram\tools\gen_icons.py` 确认第 62 行 `active = (14, 165, 233, 255)`（已确认 ✅）
2. 在 Windows 终端用 `python D:\wechatprogram\tools\gen_icons.py` 重新执行脚本（**前端人员应在自己的 dev 环境跑**，reviewer 不修改项目代码）
3. 执行后用以下方式自检：
   ```bash
   # Windows: 用 PowerShell
   [System.Drawing.Bitmap]::FromFile("D:\wechatprogram\images\tab\home_active.png").GetPixel(40, 40)
   # 期望: Color [A=255, R=14, G=165, B=233]
   ```
4. 替换后应同时更新 `findings.md` 中真实的时间戳证据

> reviewer 不应承担修复工作；本评审仅做"诊断 + 可执行建议"。

### 1.3 阴影规范检查（INV-1）

```
$ grep -rE "box-shadow|text-shadow|0 0 [0-9]+rpx" D:\wechatprogram\pages
pages/about/about.wxss:102:  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.03);
pages/sandbox/sandbox.wxss:71:  box-shadow: 0 2rpx 8rpx rgba(14, 165, 233, 0.15);
pages/home/home.wxss:77:  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.03);
```

- 无 `0 0 12rpx` 类 neon glow ✅
- 无 `text-shadow` 残留 ✅
- 全部 box-shadow 符合浅阴影（`rgba(0,0,0,0.03)`）或主色微辉（`rgba(14,165,233,0.15)`）规范 ✅

**此维度 STRONG**。

### 1.4 monospace 使用（INV-3）

INV-3 原文：
> 等宽字体仅用于代码/控制台/变量名 — 涉及代码、底部日志、控制台标题使用 monospace；正文使用系统默认

**统计**：`grep -rE "font-family" D:\wechatprogram\pages` 共 14 处命中。

| 文件:行 | 类名 | 内容类型 | 是否合规 | 备注 |
|---|---|---|---|---|
| `home.wxss:32` | `.hero-sub` | 副标题 "/ 核心题库 · LeetCode 可视化推演" | **违规** | 正文性描述 |
| `home.wxss:66` | `.cat-count` | 计数 "X 题" | **违规** | 数字+单位，非代码 |
| `home.wxss:103` | `.card-id` | "LC-206" | 合规 | 标识符（题号） |
| `home.wxss:137` | `.footer-tip` | "— 持续更新中 —" | **违规** | 页脚装饰文字 |
| `about.wxss:25` | `.logo` | "NodePlay" (在 `<>` 包装中) | 边界 | 品牌 + 代码装饰 |
| `about.wxss:48` | `.tagline` | "DATA STRUCTURES · ALGORITHMS · VISUAL" | 边界 | 全大写 code-like |
| `about.wxss:59` | `.section-title` | "// ABOUT" | 合规 | 注释风格 |
| `about.wxss:109` | `.gh-label` | "GITHUB" | **违规** | 标签 |
| `about.wxss:116` | `.gh-url` | "github.com/yourname/nodeplay" | 合规 | URL |
| `about.wxss:136` | `.footer` | "Built with ❤ for LeetCode warriors." | **违规** | 致谢/正文 |
| `sandbox.wxss:38` | `.top-label` | "CURRENT PROBLEM" | **违规** | 标签 |
| `sandbox.wxss:123` | `.console-title` | "CONSOLE" | 边界 | 标题，但 INV-3 明确允许"控制台标题"——**合规** |
| `sandbox.wxss:137` | `.console-line` | 日志内容 | 合规 | INV-3 明确允许 |
| `sandbox.wxss:143` | `.console-placeholder` | "// 等待单步执行输出…" | 合规 | 代码注释风格 |

**严格违规 5 处**（hero-sub、cat-count、footer-tip、gh-label、footer、top-label）。

**评估**：这是项目"学术白板"主题的**有意设计选择**——全站贯穿 monospace 来强化"代码实验室"调性。视觉上确实统一，但因为：
- 4 处页脚/正文（home footer、about footer、home hero-sub、sandbox top-label）并非"代码/控制台"
- INV-3 明确边界是"代码、控制台、变量名"

**评级 MEDIUM**——不阻塞但需要 frontend-dev 决定是修订 INV-3 表述（"monospace 适用于全部 upper-case 短文本 + 代码块"），还是在 MEDIUM 问题里挑 4 处正文/标签降回 sans-serif。

### 1.5 tabBar 配置（INV-2）

```json
"tabBar": {
  "color": "#64748B",          // ✅ 次要文字（slate-500）
  "selectedColor": "#0EA5E9",  // ✅ 主强调（sky-500）
  "backgroundColor": "#FFFFFF",// ✅ 卡片背景
  "borderStyle": "white",      // ✅ 微信小程序允许值（white/black）
  "list": [
    { "pagePath": "pages/home/home",  "text": "题库", "iconPath": "images/tab/home.png",       "selectedIconPath": "images/tab/home_active.png" },
    { "pagePath": "pages/about/about","text": "关于", "iconPath": "images/tab/about.png",      "selectedIconPath": "images/tab/about_active.png" }
  ]
}
```

**配置本身完全合规**。问题在于 `selectedIconPath` 指向的 PNG 实际色值未跟随（见 §1.2）。

### 1.6 navigation-bar 组件

| 文件 | 检查点 | 结果 |
|---|---|---|
| `components/navigation-bar/navigation-bar.js` | 接受 `background` / `color` props（行 17-23） | ✅ 组件级不强制色值 |
| `components/navigation-bar/navigation-bar.wxss` | `--weui-FG-0: rgba(0,0,0,.9)` 默认深色（行 2） | ⚠️ 内部默认仍是深色，但因组件支持 prop 覆盖，不构成违规 |
| `components/navigation-bar/navigation-bar.wxml` | 用 `style="color: {{color}}; background: {{background}};"` 注入 props（行 2） | ✅ 符合"组件内部默认值不强制浅蓝白"对齐结论 |

**未在 pages/ 任何 json 中被引用**（`usingComponents: {}`）——组件仅作 future-use，无实际渲染副作用。

### 1.7 pages/index/ 删除

```
$ ls D:/wechatprogram/pages/index
ls: cannot access 'D:/wechatprogram/pages/index': No such file or directory
```

✅ 已删除。

### 1.8 app.json / app.wxss 顶部样式

```json
"window": {
  "navigationBarBackgroundColor": "#FFFFFF",  ✅
  "navigationBarTextStyle": "black",          ✅
  "navigationBarTitleText": "NodePlay",       ✅
  "backgroundColor": "#F8FAFC"                ✅
}
```

```css
/* app.wxss */
.container { height: 100%; ... }
```
顶部 12 行注释列出了完整色值规范——**良好的单一来源**。✅

---

## 2. RD-1 视觉一致性评分

| 子维度 | 评级 | 证据 |
|---|---|---|
| 调色板统一（无暗黑色残留） | STRONG | §1.1：除 T4/T5 已知遗留外 0 残留 |
| 阴影规范 | STRONG | §1.3：3 处 box-shadow 全部符合规范 |
| tabBar 视觉一致性 | **WEAK** | §1.2 + §1.5：active 图标仍为 `#38BDF8`，与 selectedColor `#0EA5E9` 冲突 |
| 字体边界（INV-3） | ADEQUATE | §1.4：5 处严格违规，但作为有意设计选择可接受 |
| 组件可复用性 | ADEQUATE | §1.6：navigation-bar 支持 prop 注入，但未在页面中被实际使用（未充分演练） |

**汇总**：3 子维度 STRONG/ADEQUATE，1 子维度 ADEQUATE（monospace），1 子维度 **WEAK**（tabBar 图标）。

按 Review Dimensions 标准，**任一子维度 WEAK → RD-1 整体 WEAK**；再叠加发现 HIGH 级问题（图标未重生成），整体评级为 **ADEQUATE**（被 WEAK 项拖下，未到 STRONG）。

---

## 3. 问题列表

### CRITICAL
（无）

### HIGH

#### H-1：tabBar active 图标未真正重生成（违背前端报告与视觉一致性）

- **位置**：`D:\wechatprogram\images\tab\home_active.png` / `about_active.png`
- **现状**：PNG 像素实为 `#38BDF8`（RGB 56, 189, 248, 255），文件 mtime = 2026-06-01 17:36:48（**项目初始化时间，非 T2 重生成时间**）
- **应为**：`#0EA5E9`（RGB 14, 165, 233, 255）—— 与 `app.json:17` 的 `selectedColor` 一致
- **影响**：
  - 视觉：选中态文字用 sky-500，图标用 sky-400（旧霓虹蓝）——同一选中态出现两种蓝，破坏"浅蓝白学术白板"调性
  - 流程：frontend-dev `findings.md` 把这一项标 ✅，与磁盘实际状态不符，**影响评审链可信度**
- **修复建议**：
  1. 终端执行：`python D:\wechatprogram\tools\gen_icons.py`
  2. 验证：再次读 `home_active.png` 中心像素，应为 `(14, 165, 233, 255)`
  3. 修改 `findings.md` §1 把这一行从"✅ 重生成"改为引用 mtime 时间戳证据

#### H-2：frontend-dev 文档与实际状态不一致

- **位置**：`D:\wechatprogram\.plans\nodeplay\frontend-dev\task-theme\findings.md` §1 / §2.1 / §5
- **现状**：
  - §1 改动文件清单表内"home_active.png / about_active.png"标"✅ 重生成"
  - §2.1 验收清单中无对应自检证据
  - §5 "icons 已重生成"打勾
- **影响**：H-1 的根因——如果 frontend-dev 真的执行了 gen_icons.py，mtime 与像素值不可能停留在 17:36:48。**该文档已经失去了作为评审输入的可信度**。
- **修复建议**：
  - frontend-dev 在补做图标重生成后，**回写 findings.md 增加时间戳 + 像素采样证据**：
    ```
    2026-06-01 19:50  python tools/gen_icons.py  →  4 files updated
    home_active.png  中心像素 (14, 165, 233, 255)  mtime 19:50:00
    ```

### MEDIUM

#### M-1：monospace 在非代码/非控制台上下文中使用（INV-3 严格阅读下的 5 处违规）

- **位置**：
  - `D:\wechatprogram\pages\home\home.wxss:32`（`.hero-sub`）
  - `D:\wechatprogram\pages\home\home.wxss:66`（`.cat-count`）
  - `D:\wechatprogram\pages\home\home.wxss:137`（`.footer-tip`）
  - `D:\wechatprogram\pages\about\about.wxss:109`（`.gh-label`）
  - `D:\wechatprogram\pages\about\about.wxss:136`（`.footer`）
  - `D:\wechatprogram\pages\sandbox\sandbox.wxss:38`（`.top-label`）
- **影响**：单看一处无伤大雅，但累积 6 处让"代码/控制台专用"的语义边界被稀释
- **修复建议**（二选一）：
  - **方案 A（保留设计）**：修订 `docs/invariants.md` INV-3 措辞为"等宽字体仅用于代码、控制台、品牌装饰文本（uppercase short labels）"，承认"代码实验室"是项目设计语言
  - **方案 B（更严格）**：6 处非代码/非控制台类名删去 `font-family: "Courier New", monospace;`

### LOW

#### L-1：navigation-bar 组件未被任何页面引用

- **位置**：`D:\wechatprogram\components\navigation-bar/`
- **现状**：3 个页面 `usingComponents: {}` 均无 `navigation-bar`
- **影响**：无法在 R1 中验证 prop 注入的实际渲染效果（只做了静态代码审计）
- **建议**：不阻塞。但 frontend-dev 在提交后续 T3+ 时，若引入此组件，需补一次端到端验证

#### L-2：sandbox.js:55, 60, 65 旧色值（已知遗留，按 T2 边界属 T4/T5）

- **位置**：`D:\wechatprogram\pages\sandbox\sandbox.js:55`（`'#38BDF8'` strokeStyle）、`sandbox.js:60`（`'#22C55E'` 节点色）、`sandbox.js:65`（`'rgba(56, 189, 248, 0.06)'` 网格）
- **现状**：在 T4/T5 范围
- **影响**：当前阶段用户启动 sandbox 看到的 2 个圆 + 1 条线是旧暗黑色——**但用户在"题库"页不进入 sandbox 不会看到**，R1 主要评估 app shell 体验
- **建议**：T4/T5 启动时优先处理这 3 处

#### L-3：sandbox.js 中 `decodeURIComponent(options.title)` 调用 2 次（sandbox.js:13, :15）

- **位置**：`D:\wechatprogram\pages\sandbox\sandbox.js:13-15`
- **现状**：setData 与 setNavigationBarTitle 各调一次
- **影响**：性能可忽略（标题字符串短），但代码风格可优化
- **建议**：提取到 const `title = decodeURIComponent(options.title)` 后复用。R1 不阻塞，列入后续 code review

#### L-4：sandbox.js 中 `options.id` 未 `decodeURIComponent`（home.js:43 已编码，sandbox.js:12 直接用）

- **位置**：`D:\wechatprogram\pages\sandbox\sandbox.js:12`
- **现状**：`this.setData({ problemId: options.id || '' })` 未解码
- **影响**：当前 id 为 "LC-206" 不含特殊字符，**实际无 bug**；但若未来加入含 `=` / `&` / `%` 的 id 会出问题
- **建议**：`this.setData({ problemId: decodeURIComponent(options.id) || '' })`。R1 不阻塞

---

## 4. 评审结论

### [BLOCK]

**理由**：
1. 存在 HIGH 级问题（H-1：图标未重生成；H-2：文档与实际不符）—— 直接违反 R1 验收清单"icons 已重生成"项
2. RD-1 子维度 tabBar 视觉一致性 WEAK（active 图标色值与配置 selectedColor 不一致）

**修复门槛**（frontend-dev 需完成下列所有项才能进入 [OK]）：

1. **必做**：执行 `python D:\wechatprogram\tools\gen_icons.py`，使 `home_active.png` / `about_active.png` 实际像素变为 `(14, 165, 233, 255)`
2. **必做**：在 `task-theme/findings.md` 补充 mtime + 像素采样的真实证据
3. **建议**：处理 M-1（选 A 或 B 方案之一）
4. **可选**：处理 L-3 / L-4（与 T4 状态机引擎一起做更高效）

修复完成后**重新提交评审请求**（frontend-dev 直接联系 reviewer）。

---

## 5. 跨引用

- 评审对象文档：`D:\wechatprogram\.plans\nodeplay\frontend-dev\task-theme\findings.md`
- 主计划：`D:\wechatprogram\.plans\nodeplay\task_plan.md`
- 不变量：`D:\wechatprogram\.plans\nodeplay\docs\invariants.md` INV-1 / INV-2 / INV-3
- 架构契约：`D:\wechatprogram\.plans\nodeplay\docs\architecture.md`（视觉层相关）
- Review Dimensions：`D:\wechatprogram\CLAUDE.md` RD-1

---

## 6. reviewer 备注（不入正式报告，供 team-lead 决策参考）

- 本次评审发现 "文档说做了 / 实际没做" 的模式，**这是值得团队警惕的 Guardrail 风险**——若 T3/T4 也有类似 drift，整体进度会失真
- 建议 team-lead 在 R2-R4 评审中**加强 mtime / 内容双重验证**（不能仅凭 frontend-dev 文档）
- 若后续 3 次发现类似问题（"文档 vs 实际 drift"），按 Known Pitfalls 流程追加一条："frontend-dev 自我报告必须配 mtime + 内容证据"

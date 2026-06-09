# NodePlay 微信小程序 · 构建全流程与团队协作指南

> 面向读者：项目成员、新加入的开发者、想了解"多代理团队如何协作"的人
> 阅读时长：~10 分钟
> 项目代号：**nodeplay**
> 起始日期：2026-06-01
> 状态：V1 终审通过（4 特性 + 4 评审全部闭合）

---

## 0. 一句话总结

NodePlay 是一个微信小程序，用 Canvas 2D 单步推演 LeetCode 算法。整套产品由**一个 team-lead + 三个 AI 子智能体**协作完成：研究员出方案、开发者写代码、评审员挑毛病，team-lead 把关交付。

---

## 1. 团队是怎样组成的

| 角色 | 代号 | 模型 | 能做什么 | 不能做什么 |
|---|---|---|---|---|
| **团队负责人** | `team-lead`（主对话本身） | — | 对齐用户、拆分任务、阶段门控、维护项目真相 | 不写代码（除非紧急补救） |
| **前端开发** | `frontend-dev` | sonnet | 改 WXML/WXSS/JS、Canvas 2D、写状态机引擎 | 不做调研 |
| **研究员** | `researcher` | sonnet | 读源码、查文档、出"主题重构 checklist"和代码骨架 | **不改项目代码**（read-only） |
| **代码评审** | `reviewer` | sonnet | 跑评审清单、核对不变量、抓 bug | **不改项目代码**（read-only） |

**关键约束**：研究员和评审员**只读不写**——他们只对 `.plans/nodeplay/<自己>/` 目录可写，所有结论带文件路径 + 行号 + 证据。

---

## 2. 整体流程（5 个阶段）

```
┌──────────────────────────────────────────────────────────────────┐
│ Phase 0  需求对齐       team-lead 问用户定范围、质量、限制            │
│                              ↓                                    │
│ Phase 1  调研           researcher 并行出 2 份报告                  │
│                              ↓                                    │
│ Phase 2  核心开发       frontend-dev 4 个特性，纵向切片              │
│                              ↓                                    │
│ Phase 3  评审           reviewer 每完成 1 特性评 1 次                │
│                              ↓                                    │
│ Phase 4  收尾           CLAUDE.md Known Pitfalls 沉淀              │
└──────────────────────────────────────────────────────────────────┘
```

### Phase 0：需求对齐（team-lead 主导）
team-lead 在 `/CCteam-creator` 流程里跟用户敲定 4 件事，写进 `decisions.md`：

| 决策 | 结论 |
|---|---|
| **D1** V1 范围 | 全量题库骨架 + 仅 LC-206 沙盒完整可推演 |
| **D2** 动画 | V1 即含 tweening（easeOutCubic + RAF），不做纯跳变 |
| **D3** 云开发 | 仅占位说明，**不接**云函数、不调 `wx.login` |
| **D4** 评审 | 每特性走一次完整评审 |

### Phase 1：调研（researcher 独立完成）
并行两个任务，每个任务一个文件夹：

- **T0 脚手架调研**（`researcher/research-scaffold/`）—— 读全 17 个源文件，提取 **60+ 处硬编码暗黑色值**，输出"主题重构 checklist"（按文件路径给 frontend-dev 直接用）。
- **T1 Canvas 调研**（`researcher/research-canvas-tween/`）—— 覆盖 6 个点：DPR 缩放、RAF 循环、4 个缓动函数公式、scroll-view 自动滚底、onUnload 注销、完整代码骨架。

### Phase 2：核心开发（frontend-dev，4 个特性纵向切片）
每完成 1 个特性 → 派给 reviewer 评审 → 评审通过才进下一个。

| 任务 | 范围 | 关键产出 |
|---|---|---|
| **T2 主题重构** | app.json + app.wxss + navigation-bar + 3 页面 wxss + tabBar 图标 | 浅蓝白色调落地（`#F8FAFC`/`#0EA5E9`/`#334155` 等） |
| **T3 题库 UI** | home.js 4 分类 × 1 题、卡片样式、scroll-view、路由跳转 | 4 张卡片、LC-206 ready / 其余 coming |
| **T4 算法引擎** | 新建 `engine/` 四文件（基类 / 步进器 / 渲染指令 / 缓动） | LC-206 8 步状态机 + INV-7 确定性保证 |
| **T5 Canvas 渲染** | 重写 sandbox.js 180→348 行 | DPR 缩放 + RAF 缓动 + 节点/连线/指针绘制 + onUnload 清理 |

### Phase 3：评审（reviewer 独立完成）
4 个评审、4 种打分维度、4 种结论：

| 评审 | 评分维度 | 初次结论 | 修复后 |
|---|---|---|---|
| **R1 主题** | RD-1 视觉一致性 | `[BLOCK]`（暗黑色值未修、tabBar 图标像素未更新）| `[OK]` |
| **R2 题库** | RD-1 + RD-4 | `[OK]`（0 CRITICAL） | — |
| **R3 引擎** | RD-2 算法推演正确性 | `[WARN]`（`_steps` 容器未冻结）| `[OK]` |
| **R4 Canvas** | RD-1 + RD-2 + RD-3 | `[OK]`（V1 终审） | — |

### Phase 4：收尾
- 4 次评审累计发现 → 沉淀到 `CLAUDE.md` 的 **Known Pitfalls**（KP-1：frontend-dev 自我报告与磁盘实际漂移）
- V1 功能链闭合：题库 → 算法 → 渲染 → 评审，全部 `[OK]`

---

## 3. 每个角色的"一日工作流"

### 🔍 researcher（研究员）
```
接单 → 读相关源码（read-only）
     → 写 task_plan.md 任务清单
     → 每 2 次操作后立即 update findings.md
     → 完成 → 写 progress.md
     → 通知 team-lead
```

**典型输出**（T0 脚手架调研）：

| 内容 | 形式 |
|---|---|
| 暗黑色值冲突表 | 按文件:行号 + 现状色 + 应改色 |
| 主题重构 checklist | 按 frontend-dev 可直接用的顺序 |
| 可复用清单 | 哪些 sandbox.js 函数可以保留、升级 |
| 风险点 | 哪些改动可能引发回归 |

### 🛠️ frontend-dev（开发者）
```
接单 → 读 researcher 的 findings.md
     → 在 D:\wechatprogram 直接 Edit/Write
     → 自检：grep 暗黑色值 / 0 console.log / 文件 < 800 行
     → 写 task-*/{task_plan, findings, progress}.md 三件套
     → 联系 reviewer 评审（不经过 team-lead）
     → 通过后 → 下一个特性
```

**关键纪律**：
- **每个完成必须配可机器验证的证据**（grep -c / wc / Node 模拟跑通）
- **涉及"全部 / 0 处 / X 已替换"的全称断言必须配穷举证据**
- 评审出问题要修到 `[OK]` 才能进下一特性

### ✅ reviewer（评审员）
```
收到评审请求（直接来自 frontend-dev）
  → 读 task-*/findings.md 了解上下文
  → 独立跑验证（不复述 frontend-dev 的证据）
  → 按 RD-1~RD-4 评分（STRONG / ADEQUATE / WEAK）
  → 写 review-*/{findings, progress}.md
  → 给出结论 [OK] / [WARN] / [BLOCK]
  → 通知 frontend-dev + team-lead
```

**评审标准**：
- `[OK]`：无 CRITICAL/HIGH，所有维度 ≥ ADEQUATE
- `[WARN]`：仅 MEDIUM/LOW，可合入但需关注
- `[BLOCK]`：有 CRITICAL/HIGH 或任一维度 WEAK

### 🧭 team-lead（团队负责人，主对话）
```
全程监听：TaskList + 各代理的 progress.md
  → Phase 0 与用户对齐
  → Phase 1 派单 researcher
  → Phase 2 派单 frontend-dev
  → 阶段门控：reviewer [OK] 才放行下一特性
  → 紧急补救（frontend-dev 收尾时 API 报错时补文档）
  → 维护根 .plans/nodeplay/{task_plan, decisions, findings, progress}.md
  → 写 team-snapshot.md 用于上下文压缩后恢复
```

---

## 4. 子智能体之间如何"对话"

> **重要事实**：本工作流用文件而非消息通信。每个代理读自己的 `progress.md` / 跨代理读 `findings.md`，team-lead 维护根真相。

```
frontend-dev 写完 → 更新自己的 task-*/findings.md（包含证据）
                → reviewer 读这个文件 + 独立验证
                → reviewer 写 review-*/findings.md
                → frontend-dev 读评审反馈 → 修 → 再写
                → team-lead 读 review 摘要 + frontend-dev 进度
                → 全部 [OK] → 派下一个特性
```

**为什么用文件而不是 SendMessage？**
- AI 代理**只能在接收方 idle 时收消息**，中途补发只排队
- 首次派单必须**把上下文全部塞进消息**（详见 CLAUDE.md §Task Dispatch Protocol）
- 文件 live，消息 not——压缩/重启后只读文件就能恢复

---

## 5. 不变量系统：团队共同遵守的"硬规则"

写在 `docs/invariants.md`，**违反 = CRITICAL 缺陷**。每个不变量都对应一个或多个评审检查项：

| 编号 | 主题 | 规则 | 评审中怎么验 |
|---|---|---|---|
| **INV-1** | 视觉 | 浅蓝白色单一来源（6 个规范色） | grep 暗黑色值 0 命中 |
| **INV-2** | 视觉 | tabBar 配色硬编码 | 读 `app.json` |
| **INV-3** | 视觉 | monospace 仅用于代码/控制台 | 读 wxss `font-family` |
| **INV-4** | 性能 | Canvas DPR 缩放必须在 onReady | 读 `_initCanvas` 顺序 |
| **INV-5** | 性能 | RAF 必须在 onUnload 注销 | grep `cancelAnimationFrame` |
| **INV-6** | 性能 | 单步响应 < 100ms | Node 模拟 17ms 实测 |
| **INV-7** | 算法 | 状态机确定性 | 100 次构造 = 1 种快照 |
| **INV-8** | 算法 | 日志与代码严格对应 | 比对 8 步 log |
| **INV-9** | 交互 | 控制台自动滚底 | 读 `scroll-into-view` |
| **INV-10** | 安全 | 零敏感数据 | grep `wx.getUserInfo` 0 命中 |
| **INV-11** | 安全 | 无第三方在线服务 | grep `cloud` 0 命中 |
| **INV-12** | 生命周期 | 沙盒返回时销毁 Canvas | 读 `onUnload` 清理逻辑 |

---

## 6. 真实的协作示例：LC-206 引擎评审（R3）

> 这一节展示 3 个角色如何围绕**一个具体问题**协作。

**起点**：frontend-dev 完成 T4 算法引擎，提交评审。

**R3 评审 4 步走**：

1. **reviewer 读 task-engine/findings.md** → 找到状态机设计、INV-7 证据、INV-8 日志
2. **reviewer 独立验证**：
   - 跑 `node -e "..."` 100 次构造 → 快照集合大小 = 1 ✓
   - 读 `step-machine.js:71` → 发现 `_steps` 数组**只冻结了 items，未冻结容器本身** → **MEDIUM**
   - 读 `linked-list-machine.js:111-117` → step 7 把 4 轮迭代压成 1 步 → WEAK-leaning ADEQUATE（不阻断）
3. **写 review-engine/findings.md** → 结论 `[WARN]`，要求修 M-1
4. **frontend-dev 修 M-1** → `step-machine.js:71` 加 `deepFreeze(stepsFrozen)` 容器冻结 → 通知 reviewer 复验

**结果**：
- reviewer 复验：`Object.isFrozen(_steps)` = true ✓
- 结论升 `[OK]`
- **累计 3 次 drift 触发 Known Pitfalls KP-1 追加**（frontend-dev 自我报告 vs 磁盘实际漂移）

**这就是 3 角色协作的最小闭环**：开发者声明 → 评审员独立验证 → 不一致就修 → 修完复验。

---

## 7. V1 终审数据快照

| 指标 | 数值 | 来源 |
|---|---|---|
| 总任务 | 4 个特性 + 4 次评审 = 8 | `task_plan.md §4` |
| 评审结论 | 4/4 闭合（2 初次 [OK]、2 修复后 [OK]） | `reviewer/findings.md` |
| 漂移事件 | 4 次（R1:2 + R3:1 + R4:1 声明精度） | `reviewer/findings.md` |
| 单文件最大 | 348 行（sandbox.js，< 800 上限） | `task-canvas/findings.md` |
| INV 合规 | 12/12 全部命中 | reviewer 独立验证 |
| 引擎确定性 | 100 次构造 = 1 种快照 | Node 模拟 |
| 8 步 drawList 指令 | 38 edges + 45 nodes + 20 pointers = 103 ops | `task-canvas/findings.md` |
| 单步响应延迟 | ~17ms（远 < 100ms 阈值） | R4 实测 |

---

## 8. 给后续团队的可复用模式

> 这些是从这次实战中沉淀出的工作流，**具有复用价值**（可被标 [TEAM-PROTOCOL] 回写 CCteam-creator）。

1. **研究员先于开发者** —— 避免开发者踩坑，让调研结论直接当 checklist 用
2. **纵向切片** —— 每个任务都必须"端到端可演示"，禁止"先把所有 WXSS 改了再说"
3. **每特性一次评审** —— 质量优先于速度；中途中断纠偏成本远高于前置评审
4. **可机器验证的证据** —— `grep -c` / `wc` / `Object.isFrozen` / Node 模拟，**绝不**信口头声明
5. **3-Strike 升级** —— 代理报 3 次失败就转派或给新方向，避免在错误方向上死磕
6. **写进 CLAUDE.md** —— 反复出现的失败模式追加到 Known Pitfalls，下次避免

---

## 9. 关键文件导航

| 想看什么 | 读这个 |
|---|---|
| 项目范围 / 决策 | `.plans/nodeplay/task_plan.md` / `decisions.md` |
| 系统架构 | `.plans/nodeplay/docs/architecture.md` |
| 路由 / 状态契约 | `.plans/nodeplay/docs/api-contracts.md` |
| 不可违反的规则 | `.plans/nodeplay/docs/invariants.md` |
| 团队操作指南 | `CLAUDE.md` |
| 上下文恢复 | `.plans/nodeplay/team-snapshot.md` |
| 完整阶段记录 | 各代理的 `findings.md` / `progress.md` |
| 主题重构 checklist | `.plans/nodeplay/researcher/research-scaffold/findings.md` |
| Canvas + tween 代码骨架 | `.plans/nodeplay/researcher/research-canvas-tween/findings.md` |
| 引擎设计 + 8 步状态 | `.plans/nodeplay/frontend-dev/task-engine/findings.md` |
| Canvas 渲染细节 | `.plans/nodeplay/frontend-dev/task-canvas/findings.md` |
| 评审报告（4 份） | `.plans/nodeplay/reviewer/review-*/findings.md` |

---

> **结语**：NodePlay V1 用 1 个工作日（2026-06-01）从"暗黑脚手架"交付到"4 特性 + 4 评审 [OK]"的完整可演示产品，关键不是 AI 多强，而是**角色分离 + 文件通信 + 证据驱动**这三件事做对了。

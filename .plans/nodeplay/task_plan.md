# NodePlay - 主计划

> Status: V2 COMPLETE / V2.1 in progress (实机验证)
> Created: 2026-06-01
> Updated: 2026-06-03
> Team: nodeplay (frontend-dev, researcher, reviewer)
> Decision Log: .plans/nodeplay/decisions.md

---

## 1. Project Overview

NodePlay 是一个微信小程序，定位"算法推演学术白板"：在原生 Canvas 2D 画布上，以单步状态机方式推演 LeetCode 经典题（链表反转、双指针、单调栈等），帮助 C++ 等底层语言学习者摆脱"脑内空跑"。

V1 范围（用户确认）：
- 主题：浅蓝白学术白板（#F8FAFC / #FFFFFF / #0EA5E9 / #0284C7）
- 题库：home 页展示完整分类与题目清单（仅占位骨架）
- 沙盒：仅 LC-206 反转链表完整可推演
- 动画：含 tweening（easeOutCubic 等缓动），非纯跳变
- 关于：仅占位说明，不接云开发
- 评审：每个特性（4 个）走一次完整 review

详细产品定义 → 需求文档全文（用户已交付）

---

## 2. Docs Index

| 文档 | 位置 | 内容 |
|---|---|---|
| 架构 | docs/architecture.md | 系统组件、数据流、状态机引擎设计 |
| 路由契约 | docs/api-contracts.md | 页面间路由参数、内部状态契约 |
| 不变量 | docs/invariants.md | 不能违反的系统边界（DPR 缩放、RA1F 注销、主题色等） |
| 索引 | docs/index.md | 知识库导航图（custodian 维护） |

---

## 3. 阶段概览

任务派单通过原生 TaskCreate/TaskList 管理（依赖自动解锁）。任务切片原则：**纵向切片**，每个任务产出完整可演示的功能路径。

### 3.1 切片原则

每个任务都必须**端到端可演示**——主题任务完成后"打开小程序即看到浅蓝白"；题库任务完成后"点卡片能跳沙盒"；引擎任务完成后"单步能改变节点状态"；渲染任务完成后"指针翻转有缓动"。禁止"先把所有 WXSS 改了再说"。

### 3.2 阶段

- **Phase 0: 需求对齐** — ✅ 完成
- **Phase 1: 研究** — ✅ 完成（团队后续改为单兵直接干，team-lead 直读源码）
- **Phase 2: V1 核心开发（4 特性）** — ✅ 完成
- **Phase 3: V1 集成评审** — 部分完成（reviewer 评了若干次但未系统化 4 评审）
- **Phase 4: V2 扩展** — ✅ 完成
  - 11 题链表类引擎（10 新 + 1 旧）
  - 多链表 / 栈 / 堆 / 虚拟头 / dummy 渲染
  - 消交叉 2-opt
  - 交换过渡帧 tween 引擎
- **Phase 5: 收尾** — 进行中
  - 文档同步（本次）
  - CLAUDE.md Known Pitfalls 待补 tween 相关条目

---

## 4. 任务清单

### 4.1 V1 任务（已完成，存档）

| # | 任务 | 所有者 | 状态 | 计划文件 |
|---|---|---|---|---|
| T0-T1 | 调研 | researcher | ✅ | .plans/nodeplay/researcher/ |
| T2 | 主题重构 | frontend-dev | ✅ | .plans/nodeplay/frontend-dev/task-theme/ |
| T3 | 题库 UI | frontend-dev | ✅ | .plans/nodeplay/frontend-dev/task-home/ |
| T4 | 算法状态机引擎（LC-206） | frontend-dev | ✅ | .plans/nodeplay/frontend-dev/task-engine/ |
| T5 | Canvas 渲染 + tweening | frontend-dev | ✅ | .plans/nodeplay/frontend-dev/task-canvas/ |
| T6-T9 | 4 次特性评审 | reviewer | 部分 | .plans/nodeplay/reviewer/ |

### 4.2 V2 任务（已完成）

| # | 任务 | 状态 | 备注 |
|---|---|---|---|
| V2-1 | 合并双指针/分治/链表类目 | ✅ | home.js |
| V2-2 | 10 个新 engine 工厂 | ✅ | lc{19,21,23,24,25,86,92,160,234,876}-machine.js |
| V2-3 | 多链表/栈/堆渲染原语 | ✅ | draw.js 新增 6 个函数 |
| V2-4 | resolveCrossings（2-opt 消交叉） | ✅ | draw.js |
| V2-5 | _preservePositions + onStep 集成 | ✅ | sandbox.js |
| V2-6 | 交换过渡帧 tween 引擎 | ✅ | sandbox.js（本次） |

### 4.3 V2.1 任务（待启动）

| # | 任务 | 状态 | 备注 |
|---|---|---|---|
| V2.1-1 | 真机/模拟器肉眼验证 swap 动画 | 待启动 | 微信开发者工具跑 |
| V2.1-2 | onHide 兜底取消 tween RAF | 待启动 | 用户切后台保护 |

### 4.4 通用维护

| # | 任务 | 频率 | 备注 |
|---|---|---|---|
| G-1 | 跑 `node tools/sim-*.mjs` 全套 | 每次代码改动 | 60/60 绿 |
| G-2 | 同步 progress.md / decisions.md | 每次阶段门 | 本次已同步 |

---

## 5. 当前阶段

**V2 完成 / V2.1 待启动**

下一步：用户在微信开发者工具肉眼验证 swap 动画 + onHide 兜底。

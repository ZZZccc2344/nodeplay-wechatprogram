# NodePlay - 架构决策记录

---

## D1: V1 范围 = 全量题库骨架 + 仅 LC-206 沙盒

- Date: 2026-06-01
- Decision: home 页展示完整分类与题目（链表/数组双指针），但仅 LC-206 反转链表沙盒端到端可推演；其余题目在 home 上展示但 sandbox 页进入后显示"即将推出"或回退到 LC-206
- Rationale: 范围受控的纵向切片，先把状态机引擎、Canvas 渲染、控制台打通用，题目后续按模板扩展成本极低
- Alternatives: 
  - 完整 4 题 → 工时翻倍，引擎抽象需更通用
  - 仅 1 道题 → 引擎抽象过度设计

## D2: V1 即含 tweening 动画

- Date: 2026-06-01
- Decision: 单步执行时在数百毫秒内用 easeOutCubic 插值坐标，节点位置/连线指向平滑过渡
- Rationale: 视觉丝滑是核心卖点之一（需求 4.1），跳变会显得"廉价"
- Alternatives:
  - 离散跳变 → 满足 2.4 最低要求，但用户明确要求丝滑
  - 自研补间 → 复用 RAF + 缓动函数即可，无需额外库

## D3: 仅占位说明，不接云开发

- Date: 2026-06-01
- Decision: About 页添加"未来支持云端进度同步"占位文字，零云函数调用
- Rationale: 符合需求 3.4"纯前端离线沙盒"安全要求；避免触发教育类资质监管
- Alternatives:
  - 完整接入 → 工作量大 + 需要用户配置云开发权限
  - 仅 wx.login 拿 code → 增加复杂度但仍无实际后端

## D4: 每特性走一次完整评审

- Date: 2026-06-01
- Decision: 4 个特性（主题/题库/引擎/Canvas）各走一次 reviewer 评审
- Rationale: 中等规模项目，质量优先于速度
- Alternatives:
  - 合并前评一次 → 节奏快但中途难纠偏
  - 高严格度 + 性能专项 → 耗时翻倍，过度投入

---

## D5: V2 范围扩展 = 11 题链表类沙盒

- Date: 2026-06-02
- Decision: 合并双指针/分治与队题到链表类，沙盒端到端可推演 11 题（LC-206/19/21/23/24/25/86/92/160/234/876），home 页合并展示
- Rationale: 状态机引擎抽象后，新增题成本仅 = 写一个 engine 工厂（硬编码 step 快照）；多链表/栈/堆/虚拟头/dummy 一次性补齐渲染原语后，所有题共享
- Alternatives:
  - 每题单独一个子目录渲染器 → 重复造轮子
  - 用通用图算法生成 step → 失去 C++ 源码 1:1 对应，RD-2 失分

## D6: 边交叉用 2-opt 贪心消除

- Date: 2026-06-02
- Decision: `resolveCrossings` 在每个状态变更时（首帧/重置/onStep）贪心 2-opt 交换节点 x（不动 y，因为 y 由 listId 行结构决定）
- Rationale: 视觉清爽（RD-1 强项），算法简单可证（N≤10 节点 O(N²·E²·iter) 完全够用）；用户明确要求"连线有交叉时自动交换位置"
- Alternatives:
  - 力导向布局 → 计算贵，且会破坏 listId 行结构视觉
  - 固定层序重排 → 仅在多行布局有效，跨行无效
  - 接受交叉 → RD-1 失分

## D7: onStep 流程 = preservePositions + resolveCrossings + maxSwaps 预算

- Date: 2026-06-02（revised 2026-06-03）
- Decision: 单步时先 `_preservePositions(from, to)` 把当前节点 x/y 复制到新状态，再 `resolveCrossings(state, undefined, 3)` 在此基础上做 2-opt 但限 maxSwaps=3；如果新状态没引入新交叉，节点位置完全保留
- Rationale: 用户拖动位置不能被步骤破坏（RD-4 交互跟手度）；2-opt 只在能减少交叉时动 x，不动用户位置；maxSwaps=3 防止跨行大位移 swap（LC-21 头结点交换场景）单步打乱整条链，多步收敛到无交叉
- Alternatives:
  - 旧版 locked: Set<id> → 锁住用户拖过的节点不参与 swap；用户视角看 a0/b0 没动 = "不进行无交叉化"（被用户拒绝）
  - onStep 不调 resolveCrossings → 拖动保留但跨链表连线一直交叉
  - onStep 直接调 resolveCrossings 无 maxSwaps → 单步内可能 swap 8+ 次把布局打乱
  - maxSwaps=1 → 太保守，复杂场景下要走很多步才能收敛
  - maxSwaps=5+ → 接近无限制，仍可能单步打乱

## D8: 2-opt swap 走 tween 过渡帧

- Date: 2026-06-03
- Decision: `resolveCrossings` 返回 swaps 列表；sandbox 拿到 swaps 后启动 RAF + easeInOut 缓动（260ms），每帧把插值写回 `node.x`；tween 期间用户拖动该节点会取消 tween 让位
- Rationale: 避免节点瞬移；用户拖动期间 tween 让位避免冲突；`_cancelAllTweens` 在 onUnload/onReset 兜底防泄漏
- Alternatives:
  - 瞬移（直接 toX）→ 视觉廉价，RD-1 失分
  - CSS transition（小程序 Canvas 不支持）→ 不可行
  - 通用 tween 库（GSAP/Tween.js）→ 包体增大且无 RAF 协同需求

## D9: 2-opt 用 maxSwaps 预算而非 locked 黑名单

- Date: 2026-06-03
- Decision: `resolveCrossings` 接 `maxSwaps?: number`；不设 = 跑到收敛（首帧/重置用），onStep 设 3
- Rationale: locked 方案对用户不友好（"2-opt 不跑了"）；maxSwaps 简单可控，每步给可见的"无交叉化"动画，多步收敛
- Alternatives: 见 D7 alternatives

## D10: 节点不重合约束（同行同 x 禁止）

- Date: 2026-06-03（revised 2026-06-03 — 扩展作用范围）
- Decision: 4 处生效：
  1. `resolveCrossings` 2-opt 候选 swap 预检：若 i/j 任一新 x 与同 y 行的其他节点 x 冲突，回退该 swap
  2. `onCanvasMove` 拖动 clamp：`findNearestFreeX` 把 x 钳到同 y 行最近空闲 x
  3. `_applyLayout` 末尾 `hasSameRowCoincidence` 兜底告警（异常检测）
  4. 引擎初始 state 间接保护（均匀铺开天然不撞）
  跨行（不同 y）同 x 允许（多链表合法布局）
- Rationale: 同 y 行的两节点同 x 会视觉重叠，违反基础可读性；4 处覆盖从引擎初始 → 2-opt → 用户拖动 → 兜底告警的完整链路；跨行同 x 保留（LC-21 头结点交换场景的 a0/b0 同 x 不同 y 是合法布局）
- Alternatives:
  - 全局禁止任意两节点同 x（不分 y）→ 会误伤多链表合法布局，2-opt 在跨行场景下基本死锁
  - 用浮点 epsilon 容忍 → 现有布局全用整数 x，整数严格 === 足够；引入 epsilon 反而模糊语义
  - 仅 2-opt 预检（旧版）→ 用户拖动仍能造出同行同 x，违反约束
  - 仅拖动 clamp → 2-opt 仍能产生同行同 x（不修）

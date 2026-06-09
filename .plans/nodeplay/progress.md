# NodePlay - 进度日志

> 按时间顺序记录。每条注明"谁做了什么"。

---

## 2026-06-03 会话延续 5 — 拖动事件绑错位置（修）

### 完成
- [x] **修拖动 clamp 不生效（用户报告："用户拖动节点时没有触发这个操作"）**
  - **根因（3 层）**：
    1. 事件绑在 `<view class="canvas-wrap">` 上是 OK 的（事件能触发）
    2. 事件确实触发了 → onCanvasDown 跑了，但 `hit=none`
    3. **命中半径 26px 太苛刻**——手指/鼠标点击中心常落在节点圆边 1-3px 之外
       → 用户日志显示 `touch=(243, 321) nearest=n2 (227, 342) d=26.9`（只差 0.9px）
  - 修复：
    - `pages/sandbox/sandbox.js:_hitTest` 命中半径从 `NODE_R=26` 改 `40`
    - 40px 仍远小于节点间距 140px（LC-86/160/206 等单链均匀铺开），
      不会误中邻节点；LC-21 等多链表 + 堆的窄间距场景（70px）需要更小半径
  - 配套清理：
    - 删除 `[diag] onCanvasTapTest` 诊断 handler
    - wxml 恢复外层 view 单层绑定（`bindtouchstart/move/end/cancel`）
    - 保留 `[drag] clamp` 日志（撞同 y 节点时打，给用户可见反馈）

### 测试
- 全套 95/95 PASS（命中半径改动不影响 Node 层逻辑测试）
- 真机/模拟器待办：拖一个节点到另一节点 x 位置 → 应看到 vConsole 打 `[drag] clamp <id> x <before> → <after>`，且节点被 clamp 到最近空闲 x

---

## 2026-06-03 会话延续 4 — 节点不重合约束扩展作用范围

### 完成
- [x] **不重合约束扩展到全链路（用户需求："扩展作用范围"）**
  - 旧范围：仅 `resolveCrossings` 内部 2-opt 预检（防 2-opt swap 让两节点撞 x）
  - 新范围（4 处生效）：
    1. `resolveCrossings` 内部 swap 预检（原有）
    2. `findNearestFreeX` 用户拖动 clamp：拖动时实时阻止撞同 y 节点
    3. `_applyLayout` 末尾 `hasSameRowCoincidence` 兜底告警
    4. 引擎初始 state（间接保护：均匀铺开天然不撞）
  - `utils/draw.js`：
    - 公开 `hasSameRowCoincidence(state)` 检测器 → `[id1, id2] | null`
    - 公开 `findNearestFreeX(state, dragId, targetX, minX, maxX)`：
      - 先钳 targetX 到 [minX, maxX]（用户拖出画布时吸附到边界）
      - 同 y 行的其他节点 x 进 occupied 集合
      - 从 targetX 左右交替扫（step 1, 2, 3...），返回最近空闲 x
      - 极端密集 fallback 到 clampedTarget
  - `pages/sandbox/sandbox.js`：
    - import 新增 `hasSameRowCoincidence, findNearestFreeX`
    - `onCanvasMove`：先 `node.y = ny`，再用 `findNearestFreeX` 钳 x（边界 padding=NODE_R+4）
    - `_applyLayout` 末尾：检测到重合打 console.warn（引擎/拖动都干净时不应触发）

### 测试
- `tools/sim-no-coincidence-drag.mjs` 17/17（新增）：
  - hasSameRowCoincidence：跨行同 x 允许、同行同 x 必报、null/空 state 安全
  - findNearestFreeX：targetX 空闲/被占/跨行/越界/远越界/fallback 6 场景
  - 集成：用户拖 a1 撞 a0 落点不是 200；LC-21 头结点交换 + 2-opt 末无同行同 x
- 全套回归：**95/95 PASS**（engines 11 + deep 17 + crossings 9 + onstep 3 + tween 20 + locked-nodes 9 + no-coincidence 9 + no-coincidence-drag 17）

---

## 2026-06-03 会话延续 3 — 节点不重合约束

### 完成
- [x] **2-opt 加入同行不重合约束（用户需求："节点不能重合"）**
  - 约束定义：同一 y 行（同一 listId）两个节点不能落在同一 x；
    跨行（不同 y）同 x 允许（多链表节点垂直对齐是合法布局，LC-21 头结点交换场景保留）
  - `utils/draw.js`：
    - 新增 `swapCausesCoincidence(nodes, i, j, iNewX, jNewX)`：检查 i/j 新 x 是否与同 y 的其他节点撞
    - `resolveCrossings` 在 `countCrossings` 前预检；撞则 `continue`（跳过该候选 swap）
  - 关键回归：LC-21 头结点交换后 onStep，2-opt 仍 3 swaps、0 crossings、**无新同行重合**
  - 单链表 LC-86 / LC-160 等无同行重合问题场景：约束不误伤

### 测试
- `tools/sim-no-coincidence.mjs` 9/9（新增）：
  - 跨行同 x 状态保留（不被错误消除）
  - 头结点交换场景 2-opt 不引入新同行重合
  - 已有同行同 x 时 2-opt 仍能跑（不爆错）
  - 候选 swap 撞同 y 节点时预检拒绝
  - LC-86 单链 swap 后无同行同 x
- 全套回归：**78/78 PASS**（engines 11 + deep 17 + crossings 9 + onstep 3 + tween 20 + locked-nodes 9 + no-coincidence 9）

---

## 2026-06-03 会话延续 2 — 2-opt 限速（maxSwaps）

### 完成
- [x] **修复用户反馈："直接不进行无交叉化了"**（用户原话）
  - **场景**：LC-21 沙盒，用户把 a0↔b0 头结点交换后点 onStep
  - **旧版（locked 方案）问题**：resolveCrossings 接 `locked: Set<id>`，被锁节点不参与 swap；
    跨行 2-opt 必须 swap 跨行大位移节点（如 B1/B2/D）才能消除 a0→a1 vs b0→b1 的
    cross-row crossing，但 a0/b0 锁着，pair 跳过 → 旧测试 7 swaps 全在非锁节点上，
    但用户视角看 a0/b0 没动 = "不进行无交叉化"
  - **新方案（maxSwaps 预算）**：
    - `utils/draw.js` `resolveCrossings(state, maxIter, maxSwaps?)`：移除 locked 参数，
      新增 maxSwaps 限制内层 swap 数；iter 内达到预算立即 `break outer`
    - `pages/sandbox/sandbox.js` 移除 `_lockedNodes` 字段、onLoad 初始化、
      `_applyLayout` 清空、`onCanvasDown` add
    - 调用点：
      - `_applyLayout` → `resolveCrossings(state, undefined)`（首帧 / 重置，无预算）
      - `onStep` → `resolveCrossings(next, undefined, 3)`（单步预算 3）
  - **行为**：单步最多 swap 3 次，跨行大位移 swap 不会单步打乱整条链；
    用户继续点下一步会再消 2-3 个交叉，多步收敛到无交叉

### 测试
- `tools/sim-locked-nodes.mjs` 9/9（重写为 maxSwaps 回归）
  - 关键回归：用户交换 a0↔b0 后 onStep，2-opt 必须有 swap（修复"直接不进行无交叉化"）
  - 关键约束：单步 swap 数 ≤ 3（防打乱）
  - 边迭代：3 次 onStep × maxSwaps=3，累计收敛
- 全套回归：engines 11/11、engines-deep 17/17、resolve-crossings 9/9、
  onstep 3/3、tween 20/20、locked-nodes 9/9 = **69/69 PASS**

---

## 2026-06-03 会话延续 — 交换 tween 引擎上线

### 完成
- [x] **tween 引擎落地（用户需求："交换操作加入过渡帧"）**
  - `utils/draw.js` `resolveCrossings(state)` 现在返回 `{ changed, crossings, swaps: [{aId, bId, aFromX, aToX, bFromX, bToX}] }`
  - `pages/sandbox/sandbox.js` 新增：
    - 实例 `_animations: Map<nodeId, {fromX, toX, t0, duration}>` + `_tweenRaf` 句柄
    - `_easeInOut(t)` 缓动
    - `_applySwapTweens(swaps)` 注册 swap 接力动画（已在飞的 tween 用当前插值作新 fromX，避免跳变）
    - `_updateAnimations()` 每帧把插值写回 `node.x`
    - `_startTweenLoop()` / `_raf()` RAF 循环，动画结束自动停
    - `_cancelAllTweens()` / `_cancelTweenForNode(id)` 取消
  - 接入点 3 处：
    - `_drawState` 开头调 `_updateAnimations()`，让中间帧能被画出来
    - `onCanvasDown` 抓到节点时 `_cancelTweenForNode(n.id)`，让拖动直接控制
    - `onReset` 开头 `_cancelAllTweens()`，避免 RAF 引用已重置的 state
  - `onStep` 和 `_applyLayout` 在 `resolveCrossings` 返回非空 swaps 时调 `_applySwapTweens`

### 测试
- `tools/sim-engines.mjs` 11/11（LC-206/19/21/23/24/25/86/92/160/234/876）
- `tools/sim-engines-deep.mjs` 17/17（节点指针最终态、堆栈、dummy、合并结果）
- `tools/sim-resolve-crossings.mjs` 9/9（LC-86 step8 1→0、LC-160 每步 1→0）
- `tools/sim-onstep.mjs` 3/3（用户拖动 n3 跨多步保留）
- `tools/sim-tween.mjs` 20/20（新增，缓动端点/中点/接力/取消/resolve→tween 衔接）
- **总计 60/60 PASS**

### 待办
- [ ] 真机/模拟器肉眼验证 LC-86/160 swap 时节点真的平滑滑过去（当前只在 Node 测了逻辑）
- [ ] 跨页面时 onUnload 取消 RAF 已在；onHide 也要兜底（用户切后台回来 tween 不该继续）

---

## 2026-06-02 会话 — 11 题引擎 + 消交叉 + 多链表栈堆渲染

### 完成
- [x] **合并双指针/分治/链表类目**（用户需求 1）
  - `home.js` 13 题合并到链表类（11 ready + 2 即将推出）
- [x] **10 个新 engine 工厂**：`lc{19,21,23,24,25,86,92,160,234,876}-machine.js`
  - 每个 engine 是硬编码 step 快照数组（来自 detail.js C++ 源码）
  - 通过 `StepMachine` 基类（deepFreeze + deepClone + getState/next/reset/isDone）
- [x] **多链表 / 栈 / 堆渲染**：
  - `utils/draw.js` 新增 `drawStackContainer/drawTopIndicator/drawHeapContainer/relayoutStackItems/relayoutHeapItems/drawListLabel/drawRegionTitle/relayoutListNodesAtY`
  - `pages/sandbox/engine/linked-list-renderer.js` 11 题 POINTER_COLORS
  - `pages/sandbox/sandbox.js` `_applyLayout` 按 listId 多行 + 栈堆让位
- [x] **消交叉（用户需求 2："连线有交叉时自动交换位置"）**：
  - `utils/draw.js` `resolveCrossings`：2-opt 贪心，只动 x 不动 y
  - `ccw` + `segmentsIntersect` + `countCrossings` 辅助
- [x] **onStep 保留上一步布局（用户需求 3）**：
  - `_preservePositions(from, to)` 把 from 的 x/y 复制到 to
  - onStep 调 `_preservePositions` + `resolveCrossings`（2-opt 只在能减交叉时动 x）
- [x] **Karma 解 bug 记录**：
  - LC-21 跨链表节点连线：调高 `minRowStep = 2*NODE_R + 18` 避免行重叠
  - LC-160 最终态 `b: 'i0'` 保留视觉提示（C++ 代码只返回 a）
  - 早期 sim 用单 y 行布局测不出交叉 → 改用 listId 多行真实布局

### 测试
- 同上 60/60（含本次 tween）

### 待办
- [x] 交换过渡帧 ← 本次完成
- [ ] 真机肉眼验证

---

## 2026-06-01 会话 1 — 团队搭建

### 完成
- [x] 用户通过 /CCteam-creator 切换到团队工作流
- [x] Step 1 需求咨询：V1 范围（题库骨架+LC-206）、含 tweening、仅占位说明云开发、每特性评审
- [x] Step 2 配置确认：项目代号 nodeplay，3 代理（frontend-dev + researcher + reviewer）
- [x] Step 3 创建 .plans/nodeplay/ 目录结构与规划文件

### 关键决策（原始 V1 范围，已被 V2 扩展）
- D1: V1 = 全量题库骨架 + 仅 LC-206 沙盒
- D2: V1 即含 tweening（easeOutCubic）
- D3: 仅占位说明，不接云开发
- D4: 每特性走一次完整评审

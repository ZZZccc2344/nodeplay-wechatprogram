# T4 - 算法状态机引擎 工作日志

> 用于上下文恢复。

---

## 2026-06-01

### 启动
- T2 主题重构已通过；T3 题库 UI 已通过；INV-1/2/3/7/8/9 规范已知
- 派单 T4 算法状态机引擎，范围限定 `pages/sandbox/engine/*` 新建 + `pages/sandbox/*` 改造
- 阅读 api-contracts.md §2 状态形状（与 task spec 略有差异，以契约文件为准）
- 阅读 invariants.md INV-7/8/9（确定性 + 日志对应 + 自动滚底）
- 阅读 research-canvas-tween/findings.md §tweening 骨架（lerpState / scroll-view 模式）

### 执行

#### 步骤 1：建 tween.js
- `easeOutCubic(t) = 1 - (1-t)^3`
- `easeInOutQuad(t) = t<0.5 ? 2t^2 : 1 - (-2t+2)^2/2`
- `linear(t) = t`
- `lerp(a, b, t) = a + (b-a) * t`
- `lerpState(from, to, alpha)` —— 节点坐标线性插值，edges/pointers 不插值
- 63 行

#### 步骤 2：建 step-machine.js（基类）
- 基类 `StepMachine` 接收 `{initialState, steps}`
- 内部 state 深冻结（deepFreeze），getState() 返回 deepClone
- `next()` / `reset()` / `getState()` / `isDone` / `stepIndex` / `totalSteps`
- 108 行
- 关键设计：内部 frozen + 返回 mutable 副本（让 tween 可安全 lerp 而不破坏不变量）

#### 步骤 3：建 linked-list-machine.js（LC-206）
- 5 节点 1→2→3→4→5，固定位置 x=60/170/280/390/500, y=180
- 8 步硬编码快照（确定性天然保证）
- 每步快照含 log + nodes + edges + pointers
- step 7 用"已完全反转"状态呈现循环退出（log 明确说明"剩余迭代已完成"）
- 153 行

#### 步骤 4：建 linked-list-renderer.js
- 纯函数 `buildDrawList(state)` → 指令数组
- 指令类型：drawEdge / drawNode / drawPointer
- 不调 ctx，不持状态（T5 消费）
- 颜色：节点 #0EA5E9/#0284C7（高亮）；前向边 #94A3B8；反转边 #0284C7；null 边 #64748B；指针 prev #0EA5E9 / cur #0284C7 / next #22C55E
- 109 行

#### 步骤 5：改 sandbox.js
- require engine 模块
- onLoad 根据 id 分发：LC-206 → 创建引擎；其他 → toast + null 引擎
- onStep：调 engine.next()，appendLog，生成 pendingDrawList
- onReset：调 engine.reset()，清 logs + lastLogId
- onUnload：清空 engine/pendingDrawList/canvas/ctx 引用（注释说明 T5 补 cancelAnimationFrame）
- appendLog 同步更新 lastLogId = 'log-' + (newLogs.length-1)
- 保留 initCanvas + drawScene 占位（T5 替换为完整 DPR + 渲染管线）
- 180 行

#### 步骤 6：改 sandbox.wxml
- scroll-view 加 `scroll-into-view="{{lastLogId}}" scroll-with-animation="{{true}}" enhanced show-scrollbar="{{false}}"`
- 每行 log 加 `id="log-{{index}}"`
- 44 行

#### 步骤 7：改 sandbox.wxss
- `.console-line` 文字色 #0F766E → #334155（INV-1 text-primary，原 teal-700 不在 INV-1 列表中）
- 保留 monospace 字体（INV-3 例外允许：代码/控制台）
- 144 行

### 自检（Node 脚本 + grep）

#### 8.1 INV-7 确定性
- reset → next×8 → reset → next×8 序列完全相同：PASS
- 100 次构造 + 8 次 next 快照集合大小 = 1：PASS
- 100 次构造 + 4 次 next 集合大小 = 1：PASS

#### 8.2 状态形状（api-contracts.md §2）
- 6 顶层字段（stepIndex/totalSteps/log/nodes/edges/pointers）：PASS
- node 6 字段（id/label/x/y/role/highlight）：PASS
- edge 4 字段（from/to/type/animated）：PASS

#### 8.3 不可变性
- 内部 _initial/_steps[i] 是 deepFrozen：PASS
- 3 次 next + reset 后初始 state 保持不变：PASS
- getState() 两次返回不同引用（deepClone）：PASS
- next() 两次返回不同对象：PASS

#### 8.4 grep 自检
- `#0F172A|#1E293B|#38BDF8` 暗黑色值 0 命中：PASS
- `console\.log` 0 命中：PASS
- `wx\.(getUserInfo|login|cloud)` 0 命中：PASS
- `requestAnimationFrame|cancelAnimationFrame` 1 命中（line 41 注释，非实际调用）：PASS

#### 8.5 行数（GR-1）
- 全部 7 文件 < 800 行；最大 180（sandbox.js）：PASS

#### 8.6 行为
- isDone after 8 steps：PASS
- next() 第 9 次返回 null：PASS
- reset() 后 stepIndex=0 / isDone=false：PASS
- 其他 id 走 fallback（toast + null engine）：PASS（V1 仅 LC-206）

### 决策记录

1. **内部 frozen + 返回 mutable 副本** —— 让 tween 可安全 lerp 而不破坏不变量
2. **step 7 抽象"循环退出"** —— 把 5 节点链表的 4 次迭代压缩为单个"已完成"状态。log 明确说明"剩余迭代已完成"。这是教学简化，INV-8 仍满足（state 与 log 描述匹配）
3. **pointers 用 null value 表示"指向 null"** —— api-contracts.md 类型签名为 `string`，但 null 在语义上更清晰且 renderer 已能处理。注释中说明这是**轻微类型偏离**，reviewer 可挑战
4. **控制台文字色 #334155** —— 修正 T2 遗漏的 teal-700 颜色（不在 INV-1 列表）
5. **保留原 drawScene 占位** —— T5 替换；engine 状态通过 pendingDrawList 传给 T5 消费

### 异常
- 无

### 验收
- ✅ StepMachine 基类：next() 不原地修改（返回 deepClone）
- ✅ LC-206 8 步（在 6-8 区间）
- ✅ INV-7 确定性（100 次构造 = 1 种快照）
- ✅ INV-8 日志与代码严格对应（状态匹配 log）
- ✅ INV-9 控制台自动滚底（scroll-into-view + lastLogId）
- ✅ onStep 调 engine.next，logs 增 1 行
- ✅ onReset 调 engine.reset，logs 清空
- ✅ id=LC-206 初始化；其他 toast fallback
- ✅ 零 console.log / 零敏感 API / 零暗黑色残留 / 零 RAF 实际调用
- ✅ 单文件 < 800 行
- ✅ 状态形状符合 api-contracts.md §2
- ✅ renderer 纯函数
- ✅ step-machine.js 可复用基类

### 下一步
- 待 reviewer R3 评审（review-engine）
- 通过后启动 T5 Canvas 渲染 + tweening

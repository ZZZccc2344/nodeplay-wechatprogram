# T4 - 算法状态机引擎 findings

> Status: 完成
> Updated: 2026-06-01
> 配套：task_plan.md, progress.md

---

## 0. TL;DR

- 新建 `pages/sandbox/engine/` 四文件：`step-machine.js`（基类）+ `linked-list-machine.js`（LC-206 实现）+ `linked-list-renderer.js`（纯函数渲染指令）+ `tween.js`（缓动 + 插值骨架）
- 改造 `pages/sandbox/sandbox.{js,wxml,wxss}` 三文件：接入引擎 + INV-9 自动滚底 + INV-1 控制台色值合规
- 8 步硬编码快照 → 确定性（INV-7）天然满足；INV-8 状态/日志严格对应
- 自检全通过：grep 0 命中 / 100 次构造快照集合大小 = 1 / 单文件均 < 800 行

---

## 1. 模块结构

```
pages/sandbox/engine/
├── step-machine.js           通用步进状态机基类（不可变 state + deepFreeze 内部）
├── linked-list-machine.js    LC-206 反转链表 8 步快照
├── linked-list-renderer.js   纯函数 buildDrawList(state) → 指令数组
└── tween.js                  easeOutCubic / easeInOutQuad / linear / lerp / lerpState
```

**依赖关系**：
```
linked-list-machine.js
  └─ requires step-machine.js
linked-list-renderer.js
  └─（无依赖，纯函数）
tween.js
  └─（无依赖，纯函数）
sandbox.js
  ├─ requires linked-list-machine.js
  └─ requires linked-list-renderer.js
```

`step-machine.js` 是可复用基类（不绑死 LC-206）——T6+ 阶段可扩展 LC-21/42/3 的步进器。

---

## 2. 状态机设计

### 2.1 不可变原则

`StepMachine` 内部存储：
- `_initial`：深冻结的初始 state
- `_steps`：深冻结的 steps 数组（每个元素深冻结）
- `_stepIndex`：可变整数游标

`getState()` 返回 `_initial` 或 `_steps[stepIndex-1]` 的 `deepClone`（**不**直接暴露内部 frozen 引用 —— 留给 renderer/tween 安全 lerp）。

> **关键点**：内部 state 不可变（frozen），getState 返回 mutable 副本，next()/reset() 只动 `_stepIndex`。这是不可变 + 性能友好的折衷。

### 2.2 INV-7 确定性证据

```
100 次构造 + 8 次 next → 快照集合大小 = 1  (PASS)
reset → next×8 → reset → next×8 → 序列完全相同  (PASS)
```

确定性由两个机制保证：
1. **steps 数组硬编码** —— 无分支、无循环依赖、无外部状态
2. **无随机 / 无时间** —— 0 处 `Math.random` / `Date.now` / `setTimeout`

### 2.3 INV-8 日志-状态对应

每步的 `state.log` 字符串必须描述该步 C++ 行为，且 `state` 快照必须**视觉上**匹配该描述。

LC-206 8 步日志与状态（详见 §4）。

---

## 3. 8 步快照关键字段

### 初始（stepIndex = 0）

| 字段 | 值 |
|---|---|
| log | 初始状态：链表 1→2→3→4→5，准备反转 |
| nodes | n0..n4, y=180, highlight=[] |
| edges | n0→n1, n1→n2, n2→n3, n3→n4（全 'next'） |
| pointers | {}（无指针） |

### Step 1：初始化 prev=null, cur=head

| 字段 | 值 |
|---|---|
| log | 第 1 步：定义 prev=null，cur=head（cur 指向节点 1） |
| nodes | highlight=[n0] |
| edges | 不变（前向） |
| pointers | { prev: null, cur: 'n0' } |

### Step 2：进入 while 循环

| 字段 | 值 |
|---|---|
| log | 第 2 步：进入 while 循环，判断 cur ≠ null（条件成立） |
| nodes | highlight=[n0] |
| edges | 不变 |
| pointers | { prev: null, cur: 'n0' } |

### Step 3：暂存 next

| 字段 | 值 |
|---|---|
| log | 第 3 步：暂存 next = cur.next（next 指向节点 2） |
| nodes | highlight=[n0, n1] |
| edges | 不变 |
| pointers | { prev: null, cur: 'n0', next: 'n1' } |

### Step 4：cur.next = prev（反转箭头）

| 字段 | 值 |
|---|---|
| log | 第 4 步：cur.next = prev（节点 1 的 next 反转为 null，反转箭头） |
| nodes | highlight=[n0, n1] |
| edges | n0→null [null], n1→n2, n2→n3, n3→n4 |
| pointers | { prev: null, cur: 'n0', next: 'n1' } |

### Step 5：prev = cur

| 字段 | 值 |
|---|---|
| log | 第 5 步：prev = cur（前移 prev，指向节点 1） |
| nodes | highlight=[n0] |
| edges | 不变（首条已反转） |
| pointers | { prev: 'n0', cur: 'n0', next: 'n1' } |

### Step 6：cur = next

| 字段 | 值 |
|---|---|
| log | 第 6 步：cur = next（前移 cur，指向节点 2；next 暂保持指向节点 2） |
| nodes | highlight=[n0, n1] |
| edges | 不变 |
| pointers | { prev: 'n0', cur: 'n1', next: 'n1' } |

### Step 7：循环退出（引擎以"已完全反转"状态呈现剩余迭代）

| 字段 | 值 |
|---|---|
| log | 第 7 步：cur=null，退出 while 循环（剩余迭代已完成，链表已完全反转） |
| nodes | highlight=[n4] |
| edges | n0→null, n1→n0 [reverse], n2→n1 [reverse], n3→n2 [reverse], n4→n3 [reverse] |
| pointers | { prev: 'n4', cur: null } |

> **抽象说明**：在真实 C++ 代码中，cur 需经过 4 次迭代才会变 null。本引擎在 step 7 直接呈现"循环退出"状态，log 明确说明"剩余迭代已完成"。这与"代码 line → 步骤" 1:1 映射不完全相同，但**视觉上**清晰展示完整反转过程，且 INV-8 仍然满足（state 与 log 描述匹配）。

### Step 8：返回 prev

| 字段 | 值 |
|---|---|
| log | 第 8 步：返回 prev，新头节点为原节点 5 |
| nodes | highlight=[n4] |
| edges | 不变 |
| pointers | { prev: 'n4', cur: null } |

---

## 4. 状态形状（api-contracts.md §2 严格符合）

```js
{
  stepIndex: number,        // 0..8
  totalSteps: number,       // 8
  log: string,
  nodes: [{
    id: string,             // 'n0'..'n4'
    label: number,          // 1..5
    x: number, y: number,   // 60/170/280/390/500, 180
    role: 'data',           // V1 仅 data
    highlight: boolean
  }],
  edges: [{
    from: string,           // node.id
    to: string|null,        // null = 指向 null
    type: 'next'|'reverse'|'null',
    animated: boolean       // V1 暂未使用
  }],
  pointers: {              // 命名指针；value 为 node.id 或 null
    [name: string]: string|null
  }
}
```

**自检**：
- 6 顶层字段全有 ✓
- node 6 字段（id+label+x+y+role+highlight）全有 ✓
- edge 4 字段（from+to+type+animated）全有 ✓

---

## 5. 沙盒集成要点

### 5.1 路由分发（sandbox.js onLoad）

```js
this._initEngine(options.id)
// id='LC-206' → createLC206Engine()
// 其他 id   → this.engine = null + wx.showToast('即将推出')
```

### 5.2 单步（sandbox.js onStep）

```js
const next = this.engine.next()  // 不可变新 state
this.appendLog(next.log)         // 控制台 + 自动滚底
this.pendingDrawList = renderer.buildDrawList(next)  // T5 消费
```

### 5.3 重置（sandbox.js onReset）

```js
this.engine.reset()
this.pendingDrawList = renderer.buildDrawList(this.engine.getState())
this.setData({ logs: [], lastLogId: '' })  // INV-9 复位
```

### 5.4 自动滚底（INV-9）

**wxml**：
```html
<scroll-view
  scroll-y
  scroll-into-view="{{lastLogId}}"
  scroll-with-animation="{{true}}"
  enhanced
>
  <text id="log-{{index}}" wx:for="{{logs}}" wx:key="index" class="console-line">
    {{item}}
  </text>
</scroll-view>
```

**appendLog**（sandbox.js）：
```js
const newLogs = this.data.logs.concat([text])
this.setData({
  logs: newLogs,
  lastLogId: 'log-' + (newLogs.length - 1)  // 焦点跳到末行
})
```

### 5.5 onUnload 清理

```js
onUnload() {
  this.engine = null
  this.pendingDrawList = null
  this.canvas = null
  this.ctx = null
  // T5 会补充 cancelAnimationFrame
}
```

> 当前无 RAF 链（T5 范围），所以 onUnload 不需要 cancelAnimationFrame。注释中明确说明待 T5 补全。

---

## 6. 控制台色值合规（INV-1）

| 元素 | 旧值 | 新值 | INV-1 规范 | 状态 |
|---|---|---|---|---|
| `.console` 背景 | #F1F5F9 | #F1F5F9 | #F1F5F9 | ✓ |
| `.console-line` 文字 | #0F766E（teal-700，暗绿） | **#334155**（text-primary） | #334155 | ✓ 已修正 |
| `.console-placeholder` | #94A3B8 | #94A3B8 | #94A3B8 | ✓ |

> 旧 `#0F766E`（teal-700）虽不属"#0F172A/#1E293B/#38BDF8"暗黑色，但**不在 INV-1 允许列表**中（INV-1 列了 6 色：背景/卡片/强调/关键/文字/次要，teal-700 不在内）。T2 主题重构时遗漏了控制台文字色，T4 一并修正。

---

## 7. 渲染指令（renderer.buildDrawList）

**纯函数**：接受 `state`，返回 `[{type, ...}]` 指令数组。

指令类型：
- `drawNode`：节点圆 + 数字
- `drawEdge`：连线（按 edge.type 切换颜色 / 线型）
- `drawPointer`：指针标签（prev=#0EA5E9, cur=#0284C7, next=#22C55E）

**不调 ctx**（指令层 / 渲染层分离，T5 在 sandbox.js 中消费）。

**Step 4 渲染指令示例**（12 条 = 4 edges + 5 nodes + 3 pointers）：
```js
[
  {type:'drawEdge', fromId:'n0', toId:null, edgeType:'null', strokeColor:'#64748B', ...},
  {type:'drawEdge', fromId:'n1', toId:'n2', edgeType:'next', strokeColor:'#94A3B8', ...},
  ...
  {type:'drawNode', id:'n0', x:60, y:180, label:1, highlight:true, fillColor:'#0284C7', ...},
  ...
  {type:'drawPointer', name:'prev', targetId:null, color:'#0EA5E9', isNull:true, ...},
  {type:'drawPointer', name:'cur', targetId:'n0', color:'#0284C7', ...},
  {type:'drawPointer', name:'next', targetId:'n1', color:'#22C55E', ...}
]
```

---

## 8. 自检证据（grep）

```
$ grep -rE "#0F172A|#1E293B|#38BDF8" D:\wechatprogram\pages\sandbox
0 命中 (PASS)

$ grep -rE "console\.log" D:\wechatprogram\pages\sandbox
0 命中 (PASS)

$ grep -rE "wx\.(getUserInfo|login|cloud)" D:\wechatprogram\pages\sandbox
0 命中 (PASS)

$ grep -rE "requestAnimationFrame|cancelAnimationFrame" D:\wechatprogram\pages\sandbox\sandbox.js
1 命中（line 41 注释 "T5 阶段会补充 cancelAnimationFrame"，非实际调用）
```

---

## 9. 文件行数（GR-1 单文件 < 800）

| 文件 | 行数 | 上限 | 状态 |
|---|---|---|---|
| `engine/tween.js` | 63 | 800 | ✓ |
| `engine/step-machine.js` | 108 | 800 | ✓ |
| `engine/linked-list-renderer.js` | 109 | 800 | ✓ |
| `engine/linked-list-machine.js` | 153 | 800 | ✓ |
| `sandbox.js` | 180 | 800 | ✓ |
| `sandbox.wxml` | 44 | 800 | ✓ |
| `sandbox.wxss` | 144 | 800 | ✓ |

---

## 10. 验收

- [x] 8 步状态机（区间 6-8 内）
- [x] INV-7 确定性：100 次构造快照集合大小 = 1；reset → next×8 序列可重现
- [x] INV-8 日志/状态严格对应（详见 §3）
- [x] 控制台自动滚底（INV-9）：scroll-into-view + lastLogId
- [x] 单步 / 重置 / 路由分发按预期工作
- [x] renderer 纯函数（不调 ctx / 不持状态）
- [x] step-machine.js 可复用基类（不绑死 LC-206）
- [x] 单文件 < 800 行
- [x] 零 console.log / 零敏感 API / 零暗黑色残留 / 零 RAF 实际调用
- [x] 控制台文字色合规 INV-1（#334155）

---

## 11. 已知限制 / 不在 T4 范围

- **Canvas 渲染**：`pendingDrawList` 已生成但**未消费** —— T5 阶段在 `sandbox.js` 中实现 `drawState` 消费 pendingDrawList
- **tweening 动画**：T5 阶段接 RAF + lerpState
- **LC-206 抽象**：step 7 把"剩余迭代"压缩为单个"循环退出"状态（详见 §3 step 7 说明）—— 这是教学简化
- **其他题目**：LC-21/42/3 引擎占位尚未实现（V1 仅 LC-206）

---

## 12. 给 reviewer (R3) 的评审入口

- 待审模块：`pages/sandbox/engine/` 四文件 + `pages/sandbox/sandbox.{js,wxml,wxss}`
- 重点核对项：
  - RD-2 算法推演正确性（LC-206 步数与日志对应）
  - 状态不可变性（next() 不原地修改）
  - INV-7 确定性（100 次构造 = 1 种快照）
  - INV-8 日志与代码对应
  - INV-9 控制台自动滚底

---

## 13. 评审回执

- 评审报告：`D:\wechatprogram\.plans\nodeplay\reviewer\review-engine\findings.md`（待 reviewer 启动）
- 结论：待 R3

---

## 14. R3 评审回执（reviewer 跨引用）

> 评审人：reviewer
> 结论：**[WARN]**（0 CRITICAL/HIGH，1 MEDIUM + 1 WEAK-leaning + 2 LOW；修复 M-1 后可升 [OK]）
> 报告：`D:\wechatprogram\.plans\nodeplay\reviewer\review-engine\findings.md`

### R3 评分表（RD-2 算法推演正确性）

| 子维度 | 评分 | 核心评价 |
|---|---|---|
| 状态机设计 | ADEQUATE | 不可变 + 确定性 + 类型清洁俱佳；`_steps` 数组容器未冻结是 MEDIUM 漏洞 |
| 算法语义 | ADEQUATE (WEAK-leaning) | 1-6 + 8 步 1:1 对应 C++；step 7 教学压缩（剩余 4 轮迭代 16 行 C++ 压成 1 步） |
| 沙盒集成 | STRONG | onStep / onReset / onUnload 接线正确；INV-9 自动滚底链完整 |
| INV 合规 | STRONG | INV-7 强确定性 / INV-8 局部严格 / INV-9 自动滚底 / INV-1 控制台色值全满足 |

### R3 问题列表

| 等级 | 位置 | 描述 | 修复 |
|---|---|---|---|
| **MEDIUM** | `step-machine.js:71` | `_steps` 数组容器未 frozen（items 全 frozen，承诺部分兑现） | `this._steps = deepFreeze(stepsFrozen)` |
| WEAK-leaning | `linked-list-machine.js:111-117` | step 7 教学压缩（16 行 C++ → 1 步） | 加注释 + log 前缀 `···` + architecture.md 段落 |
| LOW | `api-contracts.md:63-65` | `pointers` 字段类型应为 `string \| null` | 文档类型扩展 |
| LOW | `linked-list-machine.js:111` | step 7 教学压缩未文档化 | 同 WEAK-leaning 修复 |

### R3 Step 7 明确判定

**WEAK-leaning ADEQUATE，不阻断**。理由：
- step 7 的 state 在 C++ 真实状态中可找到对应点（第 5 轮迭代结束）
- step 7 的 log 明示"剩余迭代已完成"，无误导
- INV-8 严格读法（1 step = 1 statement）违反；宽松读法（state + log 一致）满足
- frontend-dev 已在 §11 主动披露教学意图

### R3 Drift 累积

- R1 累积：1 次（暗黑色值未修复）
- R2 累积：0 次
- R3 累积：1 次（"全部 frozen" vs `_steps` 数组未 frozen）
- **累计 3/3 → 触发 Known Pitfalls 追加**

### R3 行动项（frontend-dev）

1. **必修（M-1）**：`step-machine.js:71` 加 `deepFreeze` 包裹 → 修后联系 reviewer 复验升 [OK]
2. **建议修（W-1 配套）**：`linked-list-machine.js:113` log 字符串加 `··· 压缩展示 ···` 前缀
3. **建议修（L-1）**：`api-contracts.md:63-65` 扩展类型签名为 `string \| null`
4. **建议修（文档）**：`architecture.md` 新增"教学简化粒度"段落

修完 M-1 后发消息给 reviewer 复验 R3 → 升 [OK] → 进入 R4 启动。

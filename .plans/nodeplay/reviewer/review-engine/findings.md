# R3 - 算法状态机引擎评审

> Status: 完成
> Updated: 2026-06-01
> 评审对象：`pages/sandbox/engine/` 四文件 + `pages/sandbox/sandbox.{js,wxml,wxss}`
> 配套：progress.md

---

## 0. TL;DR

- 独立跑通状态机：8 步 STEPS 存在、100 次构造 + 8 次 next 快照集合 = 1、reset → next×8 序列可重现（**INV-7 强确定性**）
- 不可变性：state items + 内部 objects 全 frozen；**`_steps` 数组容器本身未冻结**（MEDIUM 漏洞，可 push/pop）
- 状态形状：6 顶层字段 + node/edge/pointer 字段全部齐全，符合 api-contracts.md §2
- 沙盒集成：onStep / onReset / onUnload 接线正确；INV-9 控制台自动滚底完美工作
- **Step 7 教学简化判断**：状态 + log 诚实，但违反"1 step = 1 statement"均匀粒度。**判定：WEAK-leaning ADEQUATE（不阻断），但应明确文档化**
- Drift 检查：4/4 项 frontend-dev 声称与磁盘实际相符；新增 1 项"声明 / 实际"半漂移（`deepFreeze 全量冻结`声称 vs `_steps` 数组未冻结）
- **结论 [WARN]**：无 CRITICAL/HIGH，1 MEDIUM（数组冻结漏洞）+ 1 LOW（契约类型扩展）+ 1 WEAK-leaning（step 7 压缩）。修复 MEDIUM 后可升 [OK]。

---

## 1. 评分表（RD-2 算法推演正确性）

| # | 子维度 | 评分 | 一句话说明 |
|---|---|---|---|
| 1 | 状态机设计 | **ADEQUATE** | 不可变 + 确定性 + 类型清洁俱佳；仅 `_steps` 数组容器未冻结是 MEDIUM 漏洞 |
| 2 | 算法语义 | **ADEQUATE** (WEAK-leaning) | 1-6 + 8 步与 C++ 1:1 对应；step 7 是诚实但显式的教学压缩（剩余 4 轮迭代 = 16 C++ 语句压成 1 步） |
| 3 | 沙盒集成 | **STRONG** | onStep / onReset / onUnload 接线正确；INV-9 自动滚底链 scroll-into-view + lastLogId + scroll-with-animation + id 锚点全齐 |
| 4 | INV 合规 | **STRONG** | INV-7（确定性）/ INV-8（局部 1:1 + 局部压缩）/ INV-9（自动滚底）/ INV-1（控制台 #334155）/ INV-3（monospace）/ INV-10/11（无敏感 API）/ INV-12（onUnload 置空）全满足；唯一缺口：_steps 数组未冻结 |

**总体评分：Adequate** —— 各子维度均 ≥ ADEQUATE，无 WEAK 直判。

---

## 2. 问题列表（CRITICAL / HIGH / MEDIUM / LOW）

### MEDIUM

**M-1: `_steps` 数组容器本身未冻结** — `pages/sandbox/engine/step-machine.js:71`
- 现象：`Object.isFrozen(this._steps) === false`（已实测验证）
- 后果：调用方拿到 `_steps` 引用后可执行 `push` / `pop` / `splice` 等破坏性操作（items 仍 frozen 所以无法注入有意义的 state，但数组结构可被改）
- 根因：`const stepsFrozen = steps.map(function(s, idx) { return deepFreeze(deepClone({...})) })` —— `.map()` 返回的新数组未被外层 `deepFreeze` 包裹（`this._initial` 经过 `deepFreeze(deepClone({...}))` 处理所以 `_initial` 是 frozen 的，但 `_steps` 缺这一步）
- 修复（一行）：
  ```js
  this._steps = deepFreeze(stepsFrozen)
  ```
- 影响面：仅 INV 不可变性严格度。R3 范围内可接受为 [WARN] 而非 [BLOCK]，因 frontend-dev 整体"内部 state 不可变"的承诺在 items 层已兑现。

### LOW

**L-1: 契约 `pointers` 字段类型签名松散** — `docs/api-contracts.md:63-65`
- 契约原文：`pointers: { [name: string]: string }`（value: node.id 字符串）
- 实现：`pointers: { prev: null, cur: 'n0' }` 允许 `string | null`（prev/cur 在 C++ 中可指向 nullptr）
- 后果：renderer (`linked-list-renderer.js:86-99`) 已正确处理 `null`（isNull=true），但契约与实现有偏差
- 修复建议（选其一）：
  - A. 更新契约为 `pointers: { [name: string]: string | null }`
  - B. 文档说明：value 为 `string` 表示 node.id；为 `null` 表示该指针指向 null
- 推荐 A（类型扩展）。这是文档对齐问题，不是实现 bug。

### WEAK-leaning（评分倾向，不入问题列表作为 block）

**W-1: Step 7 教学压缩的语义粒度不一致** — `pages/sandbox/engine/linked-list-machine.js:111-117`
- 现象：步骤 1-6 各自对应 1 行 C++ 语句，step 7 把 4 轮剩余迭代（16 行 C++）压成 1 步，step 8 对应 1 行
- 后果：从"每步 1 行 C++"的均匀粒度看，step 7 粒度爆炸（16×），但 state + log 两者都诚实（state 正确呈现"完全反转 + cur=null"，log 明示"剩余迭代已完成"）
- 判定（明确）：**WEAK-leaning ADEQUATE** —— 不阻断，原因：
  1. state 在 step 7 是 C++ 第 5 轮迭代结束后的真实状态（cur 确实 = null，链表确实 = 5→4→3→2→1）
  2. log 字符串本身准确描述了"cur=null，退出循环，剩余迭代已完成"
  3. INV-8 有两种读法：
     - 严格读法（1 step = 1 C++ statement）—— **违反**（step 7 = 16 statements）
     - 宽松读法（每步 state + log 互相一致且诚实）—— **满足**
  4. frontend-dev 在 findings.md §11 已主动承认这是教学简化
- 建议（不阻断但应执行）：
  1. 在 `linked-list-machine.js:111` 加注释明确"本步骤压缩 4 轮迭代（16 行 C++）为单步展示"
  2. 在 `linked-list-machine.js:113` 的 log 字符串加视觉提示，例如前缀 `"··· 剩余迭代已完成 ···"` 让用户明确知道是跳变
  3. 未来扩展：可考虑提供"完整版"引擎（展开为 ~20 步）和"压缩版"引擎（8 步），由用户切换

---

## 3. 逐项核查明细

### 3.1 不可变性（INV-7 相关）

- 读 `pages/sandbox/engine/step-machine.js` 全文
- `_initial`：`Object.isFrozen(_initial) === true` ✓
- `_steps` 数组容器：`Object.isFrozen(_steps) === false` ✗（**M-1**）
- `_steps[i]` 每个 step：`Object.isFrozen === true` ✓
- `_steps[i].nodes` / `.edges` / `.pointers`：`isFrozen === true` ✓
- `_steps[i].nodes[j]` 节点对象：`isFrozen === true` ✓
- 外部修改 `getState()` 返回值：返回的是 `deepClone(...)`，mutate 不影响内部 ✓
- 构造时初始 state：通过 `deepFreeze(deepClone({...}))` 双层包裹 ✓
- `deepClone` 对 frozen 对象的处理：实测可正常解冻并返回新对象 ✓

**结论**：除 M-1 外，全部符合不可变原则。MEDIUM 漏洞需修。

### 3.2 状态确定性（INV-7 强约束）

实测脚本（独立执行，与 frontend-dev 报告一致）：

```js
// 100 次构造 + 8 次 next 序列
const snapshots = new Set();
for (let i = 0; i < 100; i++) {
  const e = createLC206Engine();
  const seq = [];
  let cur = e.getState();
  seq.push(JSON.stringify(cur));
  while (true) { const n = e.next(); if (!n) break; seq.push(JSON.stringify(n)); }
  snapshots.add(seq.join('|'));
}
// snapshots.size === 1  → PASS
```

```js
// reset → next×8 → reset → next×8 序列
const e1 = createLC206Engine();
const e2 = createLC206Engine();
const A = [JSON.stringify(e1.getState())]; for (let i=0;i<8;i++) A.push(JSON.stringify(e1.next()));
const B = [JSON.stringify(e2.getState())]; for (let i=0;i<8;i++) B.push(JSON.stringify(e2.next()));
e1.reset(); e2.reset();
const C = [JSON.stringify(e1.getState())]; for (let i=0;i<8;i++) C.push(JSON.stringify(e1.next()));
const D = [JSON.stringify(e2.getState())]; for (let i=0;i<8;i++) D.push(JSON.stringify(e2.next()));
// A === B, C === D, A === C → PASS
```

`grep -rE "Math\\.random|Date\\.now|new Date\\(" pages/sandbox/engine/`：
- 1 命中（`linked-list-machine.js:4` 注释提及"无 Math.random / Date.now"，非实际调用）→ PASS

`grep -rE "setTimeout|setInterval" pages/sandbox/engine/`：
- 0 命中 → PASS

**结论**：INV-7 完全满足。强确定性。STRONG。

### 3.3 状态形状（api-contracts.md §2）

实测脚本：

```js
const e = createLC206Engine();
const s = e.getState();
// 6 顶层字段：
//   stepIndex: number = 0
//   totalSteps: number = 8
//   log: string = "初始状态：链表 1→2→3→4→5，准备反转"
//   nodes: array (length 5) ✓
//   edges: array (length 4) ✓
//   pointers: object ✓
```

| 契约 | 字段 | 实现 | 状态 |
|---|---|---|---|
| 顶层 | stepIndex: number | number | ✓ |
| 顶层 | totalSteps: number | number | ✓ |
| 顶层 | log: string | string | ✓ |
| 顶层 | nodes: array | array | ✓ |
| 顶层 | edges: array | array | ✓ |
| 顶层 | pointers: object | object | ✓ |
| node | id: string | string | ✓ |
| node | label: string\|number | number | ✓ |
| node | x, y: number | number | ✓ |
| node | role: 'data'\|'pointer' | 'data' | ✓（V1 仅 data） |
| node | highlight: boolean | boolean | ✓ |
| edge | from: string\|null | string | ✓ |
| edge | to: string | string\|null | ✓（允许 null） |
| edge | type: 'next'\|'reverse'\|'null' | string | ✓ |
| edge | animated: boolean | boolean | ✓（V1 暂未使用） |
| pointer | key: string | string | ✓ |
| pointer | value: string (契约) | string\|null (**L-1**) | △ |

**结论**：形状 99% 符合契约。L-1 是契约类型扩展，需文档同步。

### 3.4 LC-206 步数（5-8 步）

实测：`engine.totalSteps === 8`（在 5-8 区间上限）→ PASS

### 3.5 日志与代码对应（INV-8）

逐步核对（标准 C++ LC-206 实现）：

```cpp
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;     // ← log 步骤 1 ✓
    ListNode* cur = head;         // ← log 步骤 1 ✓（合并展示）
    while (cur != nullptr) {      // ← log 步骤 2 ✓
        ListNode* next = cur->next; // ← log 步骤 3 ✓
        cur->next = prev;          // ← log 步骤 4 ✓
        prev = cur;                // ← log 步骤 5 ✓
        cur = next;                // ← log 步骤 6 ✓
    }
    return prev;                  // ← log 步骤 8 ✓
}
```

| Step | C++ 含义 | log 内容 | 状态正确性 | 状态 vs log 一致性 |
|---|---|---|---|---|
| 1 | prev=null; cur=head; | "定义 prev=null，cur=head（cur 指向节点 1）" | pointers: {prev:null, cur:'n0'} | ✓ |
| 2 | while (cur != nullptr) | "进入 while 循环，判断 cur ≠ null（条件成立）" | pointers: {prev:null, cur:'n0'} | ✓ |
| 3 | ListNode* next = cur->next; | "暂存 next = cur.next（next 指向节点 2）" | pointers: {prev:null, cur:'n0', next:'n1'} | ✓ |
| 4 | cur->next = prev; | "cur.next = prev（节点 1 的 next 反转为 null，反转箭头）" | edges: n0→null, n1→n2, n2→n3, n3→n4 | ✓ |
| 5 | prev = cur; | "prev = cur（前移 prev，指向节点 1）" | pointers: {prev:'n0', cur:'n0', next:'n1'} | ✓ |
| 6 | cur = next; | "cur = next（前移 cur，指向节点 2；next 暂保持指向节点 2）" | pointers: {prev:'n0', cur:'n1', next:'n1'} | ✓ |
| 7 | **(iter 2-5 全部 16 行压缩为 1 步)** | "cur=null，退出 while 循环（剩余迭代已完成，链表已完全反转）" | 全反转状态 + cur=null | △ 状态正确 + log 诚实，但粒度爆炸 |
| 8 | return prev; | "返回 prev，新头节点为原节点 5" | pointers: {prev:'n4', cur:null} | ✓ |

**结论**：步骤 1-6 + 步骤 8 严格 1:1 对应 C++。**步骤 7 是诚实但显式的教学压缩**（详见 W-1 判定）。

### 3.6 控制台自动滚底（INV-9）

**wxml** (`pages/sandbox/sandbox.wxml:27-42`)：
- `scroll-view` 包含 `scroll-y`、`scroll-into-view="{{lastLogId}}"`、`scroll-with-animation="{{true}}"`、`enhanced` ✓
- 每行 `<text id="log-{{index}}">` ✓
- 占位 `<text class="console-placeholder" wx:if="{{logs.length === 0}}">` ✓

**js** (`pages/sandbox/sandbox.js:173-179`)：
- `appendLog`：同步设置 `lastLogId: 'log-' + (newLogs.length - 1)` ✓
- 重置时 `setData({ logs: [], lastLogId: '' })` ✓

**结论**：INV-9 完整满足。STRONG。

### 3.7 INV 合规自检（grep）

| 检查项 | 命令 | 结果 |
|---|---|---|
| 暗黑色值 | `grep -rE "#0F172A\|#1E293B\|#38BDF8" pages/sandbox` | 0 命中 ✓ |
| console.* | `grep -rE "console\." pages/sandbox` | 0 命中 ✓ |
| 敏感 API | `grep -rE "wx\.(getUserInfo\|login\|cloud)" pages/sandbox` | 0 命中 ✓ |
| RAF | `grep -rE "requestAnimationFrame\|cancelAnimationFrame" pages/sandbox` | 1 命中（`sandbox.js:41` 注释 "T5 阶段会补充"，非实际调用）✓ |
| 文件大小 | 所有文件 | 均 < 800 行 ✓ |
| 时间/随机 | `grep -rE "Math\.random\|Date\.now\|new Date\(" pages/sandbox/engine` | 1 命中（`linked-list-machine.js:4` 注释）✓ |
| setTimeout/setInterval | `grep -rE "setTimeout\|setInterval" pages/sandbox/engine` | 0 命中 ✓ |

### 3.8 文件行数（GR-1）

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

## 4. Step 7 教学简化 —— 明确判定

**问题**：5 节点链表按真实 C++ 需 5 轮迭代（cur 从 n0→n1→n2→n3→n4→null），每轮 4 步 + 入口检查 = 约 20-25 行 C++。frontend-dev 的 8 步设计在 step 7 直接呈现"循环退出"状态（即第 5 轮迭代结束后的状态），把 4 轮剩余迭代（16 行 C++）压缩为 1 步。

**我的判定**：**WEAK-leaning ADEQUATE，不阻断**。

| 判定要素 | 评估 |
|---|---|
| State 正确性 | ✓ step 7 的 state 是 C++ 真实状态（cur=null, 全反转） |
| Log 准确性 | ✓ log 明示"剩余迭代已完成"，无误导 |
| INV-8 严格读法（1 step = 1 statement） | ✗ 违反（step 7 = 16 statements） |
| INV-8 宽松读法（state + log 互相一致） | ✓ 满足 |
| Educational value | △ 1 个完整迭代 + 终态 = 教学合理；缺中间过程 |
| frontend-dev 透明性 | ✓ 在 findings.md §11 主动披露 |

**为何不阻断**：
- 状态本身无错（与 C++ 第 5 轮迭代结束后的真实状态一致）
- Log 本身无错（精确描述该状态对应的代码行为）
- 透明披露：frontend-dev 没有"假装这是 1:1 映射"，而是明确标注"教学简化"
- 没有 CRITICAL/HIGH 等级问题

**为何不是完全 OK**：
- "1 step = 1 C++ statement"的均匀粒度被打破
- 从 step 6 到 step 7 的视觉跳跃会让学生困惑（prev 从 'n0' 跳到 'n4'，无中间步骤）
- 缺乏视觉提示（log 没有"..."或"压缩"标记）

**应执行的修复**（不阻断，但建议）：
1. `linked-list-machine.js:111` 加注释："本步骤压缩 4 轮迭代为单步展示（教学简化）；如需严格 1:1 映射请使用完整版引擎"
2. `linked-list-machine.js:113` 的 log 字符串加前缀标记：
   ```js
   log: '··· 第 7 步：cur=null，退出 while 循环（剩余 4 轮迭代已压缩展示）···'
   ```
3. 文档：在 `architecture.md` 加段落说明"教学简化粒度"，让团队其他成员理解设计选择

---

## 5. Drift 模式检查

frontend-dev 在 `task-engine/findings.md` 中声称：

| 声明 | 磁盘实际 | 一致性 |
|---|---|---|
| 8 步 STEPS 存在 | `engine.totalSteps === 8` | ✓ |
| 100 次构造 + 8 次 next 快照集合 = 1 | 实测 1 | ✓ |
| 内部 state frozen | `_initial` / `_steps[i]` / 子对象均 frozen；**`_steps` 数组容器未 frozen** | △ 半漂移 |
| 状态形状字段齐全 | 实测 6 顶层 + node 6 字段 + edge 4 字段齐全 | ✓ |
| 单文件 < 800 行 | 全部通过 | ✓ |
| grep 0 命中（暗黑色值 / console / 敏感 API） | 0 命中 | ✓ |
| 控制台文字色 #334155 | sandbox.wxss:135 是 #334155 | ✓ |
| INV-9 自动滚底 | scroll-view + lastLogId + scroll-with-animation 全齐 | ✓ |

**漂移结论**：
- 8/9 项声称与磁盘完全一致
- 1/9 项半漂移（"内部 frozen" 声称 → `_steps` 数组本身未 frozen；items 全部 frozen，承诺部分兑现）

**累计漂移次数**（R1 起）：
- R1：2 次（"已修复 #0F172A" 实际未修复）
- R2：0 次
- R3：1 次（"全部 frozen" vs `_steps` 数组未 frozen）
- **累计：3/3 → 触发 Known Pitfalls 追加**

---

## 6. 修复建议清单（按优先级）

| 优先级 | 文件:行号 | 修复内容 |
|---|---|---|
| **MEDIUM** | `step-machine.js:71` | `this._steps = deepFreeze(stepsFrozen)` |
| LOW | `api-contracts.md:63-65` | 扩展类型签名为 `{ [name: string]: string \| null }` |
| LOW | `linked-list-machine.js:111` | 添加注释说明 step 7 的教学压缩 |
| LOW | `linked-list-machine.js:113` | log 字符串加 `···` 前缀标记压缩 |
| LOW | `architecture.md` | 新增段落说明"教学简化粒度"设计选择 |

**修复后预期结论**：升级至 [OK]（所有维度 ≥ STRONG，0 CRITICAL/HIGH/MEDIUM）

---

## 7. 结论

**结论：[WARN]**

**理由**：
- 0 CRITICAL
- 0 HIGH
- 1 MEDIUM（`_steps` 数组容器未冻结）
- 1 WEAK-leaning（step 7 教学压缩）
- 2 LOW（契约类型扩展 + 文档对齐）

**修复后**：
- 修 M-1 → [OK]
- W-1 不强制修（教学简化属合理设计选择），但建议加文档/视觉提示
- L-1/L-2 是建议项

**评审链状态**：
- R1 [OK] / R2 [OK] / **R3 [WARN]（需修 1 处 MEDIUM）** / R4 待启动
- 整体评审链未断裂，T4 是核心算法模块，R3 是评审链中**最关键节点**
- 建议 frontend-dev 修 M-1 后直接联系 reviewer 复验 → 升 [OK]

**Drift 累计**：3/3 → 触发 Known Pitfalls 追加（详见 §5）

---

## 8. 跨引用

- 评审对象报告：`D:\wechatprogram\.plans\nodeplay\frontend-dev\task-engine\findings.md`
- 待追加 cross-ref：`D:\wechatprogram\.plans\nodeplay\frontend-dev\task-engine\findings.md` 末尾
- 索引更新：`D:\wechatprogram\.plans\nodeplay\reviewer\findings.md`

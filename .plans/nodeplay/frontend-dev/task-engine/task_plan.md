# T4 - 算法状态机引擎（task-engine/）

> Role: frontend-dev
> Status: 进行中 → 完成
> 模式：可读写 D:\wechatprogram\pages\sandbox\*
> 依据：T2 浅蓝白主题就位；api-contracts.md §2 状态形状；invariants.md INV-7/8/9；research-canvas-tween/findings.md §tweening 骨架

---

## 1. 目标

实现 LC-206 反转链表的单步状态机引擎——不可变 state、6-8 步步进、状态确定性、控制台中文日志自动滚底。

## 2. 改动文件清单

| 路径 | 改动类型 | 行数 |
|---|---|---|
| `pages/sandbox/engine/step-machine.js` | 新建（基类） | 108 |
| `pages/sandbox/engine/linked-list-machine.js` | 新建（LC-206） | 153 |
| `pages/sandbox/engine/linked-list-renderer.js` | 新建（渲染指令） | 109 |
| `pages/sandbox/engine/tween.js` | 新建（缓动工具） | 63 |
| `pages/sandbox/sandbox.js` | 改造（接入引擎 + INV-9 自动滚底） | 180 |
| `pages/sandbox/sandbox.wxml` | 改造（scroll-into-view + id） | 44 |
| `pages/sandbox/sandbox.wxss` | 改造（控制台色值合规 INV-1） | 144 |

合计：新建 4 文件 + 改造 3 文件；单文件最大 180 行（sandbox.js）< GR-1 800 行上限。

## 3. 验收清单

### 3.1 状态机正确性
- [x] StepMachine 基类：next() 返回新 state（deepClone），不原地修改
- [x] LC-206 步数 8 步（在 6-8 区间）
- [x] INV-7 确定性：100 次构造 + 8 次 next 集合大小 = 1；reset → next×8 → reset → next×8 序列完全相同
- [x] INV-8 日志与代码严格对应（每步 log 描述的 C++ 行为真实发生 / 状态匹配 log 描述）

### 3.2 沙盒集成
- [x] onStep 调 engine.next，logs 增 1 行
- [x] onReset 调 engine.reset，logs 清空，stepIndex 归 0
- [x] 控制台自动滚底：每次 appendLog 同步更新 lastLogId
- [x] 接收 id=LC-206 正确初始化；其他 id 弹 toast"即将推出" + 引擎 null

### 3.3 INV 合规
- [x] 0 处 console.log 残留
- [x] 0 处敏感 API（wx.getUserInfo/login/cloud）
- [x] 单文件 < 800 行（最大 180）
- [x] 不调 RAF / cancelAnimationFrame（T5 范围，注释中说明）
- [x] 暗黑色值（#0F172A / #1E293B / #38BDF8）0 命中
- [x] 控制台文字色 #334155（INV-1 text-primary），背景 #F1F5F9（INV-1 console-bg）

### 3.4 架构合规
- [x] 状态形状严格符合 api-contracts.md §2（6 顶层字段；node 6 字段；edge 4 字段）
- [x] renderer 是纯函数（不调 ctx / 不持状态）
- [x] step-machine.js 是可复用基类（不绑死 LC-206）

## 4. 完成条件

- [x] engine/ 四文件创建完成
- [x] sandbox.js / sandbox.wxml / sandbox.wxss 改造完成
- [x] grep 自检通过（暗黑色 0；console.log 0；敏感 API 0；RAF 实际调用 0）
- [x] 行数校验（单文件均 < 800）
- [x] INV-7 强验证（100 次构造快照集合大小 = 1）
- [x] 状态形状自检（api-contracts.md §2 全字段存在）
- [x] findings.md / progress.md / task_plan.md 三件套写入
- [x] 根 findings.md / progress.md 索引更新
- [ ] 通知 reviewer R3（frontend-dev 完成后发请求；如无 SendMessage 通道则在最终消息中明确）

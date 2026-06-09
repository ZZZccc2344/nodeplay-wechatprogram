# R4 - Canvas 渲染 + tweening 评审工作日志

> 用于上下文恢复。压缩/重启后先读这个文件。

---

## 2026-06-01 — R4 启动与执行

### 启动
- 接收 team-lead 派单 R4（V1 终审）
- 阅读 `frontend-dev/task-canvas/findings.md`（348 行 T5 改造自检报告）
- 阅读 `frontend-dev/task-canvas/progress.md`（决策记录）
- 阅读 `frontend-dev/task-canvas/test-canvas.js`（Node 模拟测试）
- 阅读 reviewer 已有 progress.md（R1/R2 记录）

### 执行

#### 步骤 1：读全部相关源文件
- `pages/sandbox/sandbox.js`（348 行，T5 主体）
- `pages/sandbox/engine/tween.js`（63 行）
- `pages/sandbox/engine/step-machine.js`（108 行）
- `pages/sandbox/engine/linked-list-machine.js`（153 行）
- `pages/sandbox/engine/linked-list-renderer.js`（109 行）
- `pages/sandbox/sandbox.wxml`（44 行）
- `pages/sandbox/sandbox.wxss`（144 行）
- `docs/api-contracts.md`（状态形状契约）
- `docs/invariants.md`（INV-1~12 不变量）
- `docs/architecture.md`（架构总览）
- `researcher/research-canvas-tween/findings.md`（T1 调研参考）
- `reviewer/review-engine/findings.md`（R3 评审，状态机基线）
- `reviewer/review-home/findings.md`（R2 评审，drift 模式参考）

#### 步骤 2：grep 自检
- `#0F172A|#1E293B|#38BDF8` 暗黑色值 → 0 命中 ✅
- `console.*` → 0 命中 ✅
- `wx\.(getUserInfo|login|cloud)` 敏感 API → 0 命中 ✅
- `secret|token|api[_-]?key|password` 敏感字段 → 0 命中 ✅
- `requestAnimationFrame|cancelAnimationFrame` → 4 命中（onUnload:77 / onReset:305 / _startRaf 启:335 / tick 续:337）✅
- `Math.random|Date.now|new Date(` 在 engine/ → 1 命中（注释，非实际调用）✅
- `setTimeout|setInterval` 在 engine/ → 0 命中 ✅

#### 步骤 3：行数与函数长度
- `wc -l` 验证：sandbox.js 348 / engine/tween.js 63 / engine/step-machine.js 108 / engine/linked-list-machine.js 153 / engine/linked-list-renderer.js 109 / sandbox.wxml 44 / sandbox.wxss 144
- 全部 < 800（GR-1）✅
- 函数行数分析（Node 解析函数头）：最长 _drawEdge @ L176 = 28 行（**frontend-dev 声称 25 行，轻微漂移**）

#### 步骤 4：Node 独立模拟
- 重跑 `test-canvas.js`：INV-7 确定性 / 状态形状 / drawState 集成 / 8 步 drawList 分布 全部 PASS
- 独立验证：8 步 drawList 总计 38+45+20=103 ops 与 frontend-dev 声称完全一致
- 独立验证：easeOutCubic 公式（7 采样点）全部精确
- 独立验证：lerpState x/y 插值（3 采样点）全部精确
- 独立验证：R3 修复后 _steps 数组 frozen 状态（`_initial` / `_steps` / `_steps[0]` 全部 frozen）✅

#### 步骤 5：关键代码段验证
- **INV-4 DPR 缩放**（sandbox.js:99-121）：exec 回调中 `canvas.width = cssW * dpr` L112 → `ctx.scale(dpr, dpr)` L114 顺序正确
- **INV-5/12 内存安全**（sandbox.js:74-85）：onUnload 清空 6 引用（_rafId / _tween / _currentRenderState / canvas / ctx / engine），顺序为 RAF→tween→state→canvas/ctx/engine
- **INV-6 单步响应**（sandbox.js:272-295）：onStep 同步路径 0 阻塞，首帧 ~17ms << 100ms
- **重置不走 tween**（sandbox.js:298-312）：engine.reset() + _tween=null + cancelAnimationFrame + 同步 _drawState
- **状态形状**（linked-list-machine.js:128-149）：6 顶层 + node 6 + edge 4 字段齐全

#### 步骤 6：spec 引用核查
- frontend-dev 声称 "#7C3AED 和 #22C55E 是 spec §e 明确允许的例外"
- 实际 `docs/` 三个文件（api-contracts.md / invariants.md / architecture.md）**均无 §e 节**
- 实际依据：INV-1 末尾 "硬编码色值仅允许在 app.wxss 注释 + 极少数 canvas 内部" 隐含允许 Canvas 内部色值
- 结论：spec 引用错位（LOW），不构成实质违反

### 决策记录

1. **3 维度全部 STRONG** —— INV-4/5/6/12 + RD-1 视觉 + RD-2 算法 全部命中
2. **0 CRITICAL/HIGH/MEDIUM** —— 2 项 LOW 均为"声明精度"差异（函数行数 / spec 引用）
3. **drift 累计 4 次**（R1:2 + R3:1 + R4:1）—— R4 漂移均属"声明精度"非实质违反
4. **KP-1 不升级** —— 3-strike 协议按"实质违反次数"计算，R4 漂移属声明精度
5. **V1 终审 [OK]** —— 4 评审链全部闭合，V1 功能链完整可演示

### 验收

- ✅ INV-4 DPR 缩放在 onReady exec 回调中按正确顺序执行
- ✅ INV-5/12 RAF 在 onUnload/onReset 注销，6 引用清理
- ✅ INV-6 onStep 同步路径 0 阻塞，首帧 ~17ms
- ✅ INV-7 状态确定性（沿用 R3 验证）
- ✅ INV-8 步进日志（沿用 R3 验证）
- ✅ INV-9 控制台自动滚底（沿用 R3 验证）
- ✅ INV-1 视觉规范（4 要素 + 规范色 + 0 暗黑色值）
- ✅ 0 console.log / 0 敏感 API / 0 硬编码密钥
- ✅ 全部 INV 命中

### 下一步
- 跨引用到 `frontend-dev/task-canvas/findings.md` 末尾
- 更新 reviewer 根 `findings.md` 加 R4 索引
- 给 team-lead 发最终报告

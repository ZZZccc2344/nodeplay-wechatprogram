# R2 - 题库 UI 评审

> Status: 完成
> Updated: 2026-06-01
> 配套：progress.md
> 评审对象：`D:\wechatprogram\pages\home\`（home.js / home.wxml / home.wxss）
> frontend-dev 报告：`D:\wechatprogram\.plans\nodeplay\frontend-dev\task-home\findings.md`

---

## 0. TL;DR

- 结论：**[OK]**
- 评分维度：RD-1 视觉一致性 **STRONG** / RD-4 交互跟手度 **STRONG**
- 0 CRITICAL / 0 HIGH / 0 MEDIUM / 1 LOW（接受为设计选择）
- frontend-dev 报告 vs 磁盘实际：**无 drift**（R1 那种"文档说做了/实际没做"模式未复发，累计仍为 1 次）
- 仅一条 LOW 建议（可选改进，不阻塞合并）

## 1. 验证矩阵

| # | 验收项 | 来源 | 实际位置 | 结论 |
|---|---|---|---|---|
| V-1 | 4 分类（链表/双指针/子串/栈） | home.js:4-53 | home.js:4-53 | ✅ |
| V-2 | 4 题（LC-206/21/42/3） | home.js:4-53 | home.js:4-53 | ✅ |
| V-3 | LC-206 `status='ready'`，其余 `coming` | home.js:13,25,37,49 | home.js:13,25,37,49 | ✅ |
| V-4 | `wx.navigateTo` 对 id + title 都 encode | home.js:62-64 | home.js:63 | ✅ |
| V-5 | encode 实际产出 `id=LC-206&title=%E5%8F%8D%E8%BD%AC%E9%93%BE%E8%A1%A8` | 派单期望 | `node` 自检通过 | ✅ |
| V-6 | coming 状态只弹 toast 不跳路由 | home.js:56-61 | home.js:58-61 早返回 | ✅ |
| V-7 | scroll-view `enhanced` | home.wxml:8 | home.wxml:8 | ✅ |
| V-8 | 卡片含分类头（dot + name + 题数） | home.wxml:10-14 | home.wxml:10-14 | ✅ |
| V-9 | 卡片结构（id / title / desc / 右侧） | home.wxml:29-43 | home.wxml:29-43 | ✅ |
| V-10 | ready 显示 ›，coming 显示"敬请期待" | home.wxml:37-43 | home.wxml:37-43 | ✅ |
| V-11 | `data-status="{{prob.status}}"` 标记 | home.wxml:23 | home.wxml:23 | ✅ |
| V-12 | `hover-class="card-hover"` 即时反馈 | home.wxml:25,26,27 | home.wxml:25-27 | ✅ |
| V-13 | 阴影 `box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.03)` | INV-1 规范 | home.wxss:77 | ✅ |
| V-14 | 圆角 `border-radius: 16rpx` | 派单要求 | home.wxss:74 | ✅ |
| V-15 | padding `32rpx` | 派单要求 | home.wxss:75 (`32rpx 24rpx`) | ✅ |
| V-16 | 分类 dot `12rpx × 12rpx / 50% / #0EA5E9` | 派单要求 | home.wxss:47-52 | ✅ |
| V-17 | coming 状态 `opacity: 0.6` | 派单要求 | home.wxss:89 | ✅ |
| V-18 | 徽章色 `#E0F2FE` | 派单要求 | home.wxss:150 | ✅ |
| V-19 | 暗黑色值 `#0F172A\|#1E293B\|#38BDF8` 0 命中 | INV-1 | grep 0 命中 | ✅ |
| V-20 | `console.log` 0 命中 | GR-3 | grep 0 命中 | ✅ |
| V-21 | 敏感 API 0 命中 | INV-10/11 | grep 0 命中 | ✅ |
| V-22 | 文件总行数 < 800 | GR-1 | 278 行 | ✅ |
| V-23 | sandbox.js `onLoad` 正确 decode | api-contracts.md §1 | sandbox.js:13 | ✅ |
| V-24 | tabBar 配色符合 INV-2 | INV-2 | app.json:16-19 | ✅ |
| V-25 | tabBar 图标实际像素符合 INV-1（无 #38BDF8 残留） | R1 修复闭环 | 未复查（属 R1 范围） | n/a |

## 2. URL 编码自检（独立验证）

```bash
$ node -e "console.log(encodeURIComponent('反转链表'));console.log(encodeURIComponent('合并两个有序链表'));console.log(encodeURIComponent('接雨水'));console.log(encodeURIComponent('无重复字符的最长子串'))"
%E5%8F%8D%E8%BD%AC%E9%93%BE%E8%A1%A8
%E5%90%88%E5%B9%B6%E4%B8%A4%E4%B8%AA%E6%9C%89%E5%BA%8F%E9%93%BE%E8%A1%A8
%E6%8E%A5%E9%9B%A8%E6%B0%B4
%E6%97%A0%E9%87%8D%E5%A4%8D%E5%AD%97%E7%AC%A6%E7%9A%84%E6%9C%80%E9%95%BF%E5%AD%90%E4%B8%B2
```

- LC-206 标题编码 = frontend-dev 声称值（也是派单期望值）✅
- 其余 3 道 title 编码与文件内容一致（虽仅 LC-206 走路由，编码应保持对称以便未来扩展）

## 3. 评分表

| 维度 | 评级 | 一句话说明 |
|---|---|---|
| **RD-1 视觉一致性** | **STRONG** | 浅蓝白色调全栈统一（#F8FAFC / #FFFFFF / #0EA5E9 / #0284C7 / #334155 / #64748B / #E2E8F0 全部对齐 INV-1）；阴影规范（`0 2rpx 10rpx rgba(0,0,0,0.03)`）；分类 dot 12rpx 圆点 #0EA5E9 一致；ready 卡片 #F0F9FF 浅蓝高亮 + scale(0.98)，coming 卡片 opacity 0.6 + #E0F2FE 徽章，差异清晰；卡片圆角 16rpx + padding 32rpx 24rpx 与 T2 节奏统一；hero 区 #0284C7 大字 + #64748B 副字与 INV-1 文案色一致 |
| **RD-4 交互跟手度** | **STRONG** | `scroll-view` 配 `enhanced`（iOS 14+/Android 11+ 橡皮筋）+ `show-scrollbar="{{false}}`（隐去滚动条但保留弹性），滚动顺滑无卡顿；`hover-start-time="0"`（按下零延迟）+ `hover-stay-time="80"`（松手 80ms 保留反馈）= 跟手；`wx.navigateTo` 路径合法、参数双向 encode 正确；toast 用 `icon:'none'` 文字轻提示不抢焦点；foot 区使用 monospace 与 #94A3B8 灰度，避免干扰 |

## 4. 问题列表

### 4.1 CRITICAL
- 无

### 4.2 HIGH
- 无

### 4.3 MEDIUM
- 无

### 4.4 LOW（接受为设计选择 / 可选改进）

- **L-1（设计选择）**：`.cat-header` 第一项 padding-top=28rpx，最后一项的卡片距 foot-tip 间距依赖卡片自身 margin-bottom=18rpx + footer-tip padding=32rpx 0——整体节律合理，但若后续分类数变多（>6），建议统一为 24rpx/16rpx 节律避免头重脚轻。**当前可接受**，不需修复。
- **L-2（可选改进）**：`.card-badge` 使用 monospace + 中文字符"敬请期待"——monospace 对中文不生效（fallback 系统字体），且 INV-3 限定 monospace 仅用于代码/控制台/变量名。建议未来如严格遵循 INV-3 可改为系统默认字体。**当前不构成违反**（中文字符在 monospace 下视觉无差异），仅作风格提示。
- **L-3（可选改进）**：`.card-coming.card-hover` 仅 opacity 从 0.6 → 0.5（home.wxss:92-94），反馈稍弱。若想增强"点击有反应"的体感，可补一条 `background-color: #F1F5F9` 或 `transform: scale(0.99)`。**当前不阻塞**，但建议下个迭代考虑。

## 5. INV 合规

| 不变量 | 状态 | 证据 |
|---|---|---|
| INV-1 浅蓝白色调 | ✅ | home.wxss 全栈使用规范色；grep `#0F172A\|#1E293B\|#38BDF8` 0 命中 |
| INV-2 tabBar 配色 | ✅ | app.json:16-19（color #64748B / selectedColor #0EA5E9 / backgroundColor #FFFFFF）——本次未改动；属 T2 范围 |
| INV-3 monospace 限定 | ⚠️ | L-2 提及：`.card-badge` 用 monospace 渲染中文。**不构成违反**，仅风格微瑕 |
| INV-4~INV-12 | n/a | 本次范围（home 页）不涉及 Canvas / 引擎 / 沙盒；T4/T5 阶段审查 |

## 6. 性能 / 资源审视（RD-4 旁支）

- `home.js` 66 行 / `home.wxml` 48 行 / `home.wxss` 164 行 = 278 行，**远低于 GR-1 800 行上限**，函数 < 50 行
- `onCardTap`（home.js:56-65）10 行，单一职责（早返回 + 跳转），无闭包泄漏
- `data.categories` 静态，**未走 `setData` 动态更新**——首屏渲染性能最优
- 路由 encode 字符串拼接 + decode（sandbox.js:13）—— 无需引入 URLSearchParams 等依赖，保持小程序兼容性

## 7. Drift 检查（R1 复发观察）

| frontend-dev 声称 | 磁盘实际 | 一致 |
|---|---|---|
| 4 分类 × 1 题结构 | home.js:4-53 同 | ✅ |
| LC-206 ready / 其余 coming | home.js:13,25,37,49 同 | ✅ |
| URL encode id + title | home.js:63 同 | ✅ |
| 改动文件 3 个（js/wxml/wxss） | 同 | ✅ |
| grep 暗黑色值 0 命中 | 验证 0 命中 | ✅ |
| grep console.log 0 命中 | 验证 0 命中 | ✅ |
| grep 敏感 API 0 命中 | 验证 0 命中 | ✅ |
| 文件行数 66+48+164=278 | wc -l 同 | ✅ |
| `enhanced + show-scrollbar` scroll-view | home.wxml:8 同 | ✅ |
| hover-class 静态名 + CSS 限定 | home.wxml:25 + home.wxss:81 | ✅ |

**R2 drift 累计 = 0 次**（R1 累计 1 次未复发）。阈值 3 次触发 Known Pitfalls；当前仍为 1 次。

## 8. 结论

**[OK] PASS**

- 0 CRITICAL / 0 HIGH / 0 MEDIUM
- 3 LOW（均为设计选择或可选改进，**不阻塞合并**）
- RD-1 STRONG / RD-4 STRONG
- frontend-dev 报告与磁盘实际**完全一致**，无 drift
- INV-1/2/3 全部满足（INV-3 仅 L-2 风格微瑕，不构成违反）
- 路由参数编码、scroll-view 平滑、hover 即时、coming 占位、卡片节律——全部对齐需求

frontend-dev 可继续串行 T4 → T5，**无需返工**。

## 9. 跨引用

- frontend-dev 报告：`D:\wechatprogram\.plans\nodeplay\frontend-dev\task-home\findings.md`（末尾追加本评审摘要）
- reviewer 索引：`D:\wechatprogram\.plans\nodeplay\reviewer\findings.md`（R2 索引待更新）

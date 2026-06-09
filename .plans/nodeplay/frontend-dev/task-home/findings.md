# T3 - 题库 UI findings

> Status: 完成
> Updated: 2026-06-01
> 配套：task_plan.md, progress.md

---

## 0. TL;DR

- `pages/home/home.{js,wxml,wxss}` 三个文件已改：4 分类（链表/双指针/子串/栈）× 1 题（LC-206/21/42/3）
- 仅 LC-206 `status='ready'` 进完整沙盒；其余 3 道 `status='coming'` 弹 toast"即将推出"
- 路由参数正确 encode（id=LC-206 & title=%E5%8F%8D%E8%BD%AC%E9%93%BE%E8%A1%A8）
- 自检全通过：grep 暗黑色值 0 命中；console.log 0 命中；wx.getUserInfo/login/cloud 0 命中；行数 278 < 800

## 1. 数据结构

4 个分类，1 题/分类，与派单"建议：链表 / 双指针 / 子串 / 栈"完全对齐：

| 分类 ID | 分类名 | 题目 ID | 标题 | 描述 | status |
|---|---|---|---|---|---|
| linked-list | 链表 | LC-206 | 反转链表 | 迭代 / 递归两种方式翻转单链表 | **ready** |
| two-pointer | 双指针 | LC-21 | 合并两个有序链表 | 双指针归并两个升序链表 | coming |
| substring | 子串 | LC-42 | 接雨水 | 左右指针 / 单调栈可视化推演 | coming |
| stack | 栈 | LC-3 | 无重复字符的最长子串 | 滑动窗口动态演示 | coming |

## 2. 路由参数 encode 验证

```bash
$ node -e "console.log('id encoded:',encodeURIComponent('LC-206'));console.log('title encoded:',encodeURIComponent('反转链表'))"
id encoded: LC-206
title encoded: %E5%8F%8D%E8%BD%AC%E9%93%BE%E8%A1%A8
```

实际导航 URL：
```
/pages/sandbox/sandbox?id=LC-206&title=%E5%8F%8D%E8%BD%AC%E9%93%BE%E8%A1%A8
```

符合 api-contracts.md §1 "title = URL-encoded UTF-8"。

## 3. 改动文件摘要

### 3.1 `pages/home/home.js`（66 行）

- `data.categories`：从 2 分类 × 2 题 → 4 分类 × 1 题
- 新增 `status: 'ready' | 'coming'` 字段
- 重命名 `onProblemTap` → `onCardTap`（语义更清晰，card 级处理 ready/coming 二态）
- `onCardTap` 解构 `e.currentTarget.dataset` 三字段：`id, title, status`
- `status === 'coming'` → `wx.showToast({ title: '即将推出', icon: 'none' })` 早返回
- `status === 'ready'` → `wx.navigateTo({ url: ... })`，两个参数都套 `encodeURIComponent`

### 3.2 `pages/home/home.wxml`（48 行）

- scroll-view：`scroll-y enhanced show-scrollbar="{{false}}"`（enhanced = iOS 14+ 橡皮筋 + Android 11+ 回弹）
- 分类头：`.cat-dot`（CSS 圆点）+ 分类名 + 题数 "{{cat.problems.length}} 题"
- 卡片根：class="card card-{{prob.status}}"（ready/coming 二态），data-* 三字段传递
- hover-class="card-hover"（静态类名，hover 视觉由 CSS 父类 `.card-ready.card-hover` 限定，仅 ready 卡片显示高亮）
- hover-stay-time="80"（轻触即放，80ms 保留反馈）
- hover-start-time="0"（按下立即响应，零延迟）
- 右侧 `wx:if` 分支：ready 显示箭头 `›`，coming 显示徽章 "敬请期待"
- 不再含 ready 卡片点击 navigateTo 之外的其他路由

### 3.3 `pages/home/home.wxss`（164 行）

沿用 T2 浅蓝白主题，色值全部符合 INV-1：

| 元素 | 关键样式 |
|---|---|
| `.page` 背景 | `background-color: #F8FAFC` |
| `.hero-title` | `color: #0284C7`（关键状态色） |
| `.cat-dot` | `width/height: 12rpx; border-radius: 50%; background: #0EA5E9` |
| `.cat-title` | `color: #334155; font-weight: 600` |
| `.cat-count` | `color: #64748B; font-family: Courier New, monospace` |
| `.card` 基础 | `background: #FFFFFF; border: 1rpx solid #E2E8F0; border-radius: 16rpx; padding: 32rpx 24rpx; box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.03)` |
| `.card-ready.card-hover` | `background: #F0F9FF; border-color: #0EA5E9; transform: scale(0.98); box-shadow: 0 2rpx 10rpx rgba(14,165,233,0.15)` |
| `.card-coming` | `opacity: 0.6` |
| `.card-id`（左侧圆形 id） | `background: #E0F2FE; border: 2rpx solid #0EA5E9; color: #0284C7; font-family: Courier New, monospace` |
| `.card-arrow` | `color: #0EA5E9`（与主色一致，比 T2 的 #94A3B8 显眼） |
| `.card-badge` | `color: #0284C7; background: #E0F2FE; border-radius: 999rpx` |

## 4. 自检证据（grep）

### 4.1 暗黑色值残留

```
$ grep -rE "#0F172A|#1E293B|#38BDF8" D:\wechatprogram\pages\home
(no output)
```
- 0 处残留 ✅

### 4.2 console.log 残留（GR-3）

```
$ grep -rE "console\.log" D:\wechatprogram\pages\home
(no output)
```
- 0 处残留 ✅

### 4.3 敏感 API 调用（INV-10/11）

```
$ grep -rE "wx\.(getUserInfo|login|cloud)" D:\wechatprogram\pages\home
(no output)
```
- 0 处调用 ✅

### 4.4 文件行数（GR-1，< 800）

| 文件 | 行数 | 状态 |
|---|---|---|
| `pages/home/home.js` | 66 | ✅ |
| `pages/home/home.wxml` | 48 | ✅ |
| `pages/home/home.wxss` | 164 | ✅ |
| 合计 | 278 | ✅ |

## 5. INV-1 色值总览

| 元素 | 色值 | INV-1 规范 | 状态 |
|---|---|---|---|
| 页面背景 | `#F8FAFC` | #F8FAFC | ✅ |
| 卡片背景 | `#FFFFFF` | #FFFFFF | ✅ |
| 主强调 | `#0EA5E9` | #0EA5E9 | ✅ |
| 关键状态 | `#0284C7` | #0284C7 | ✅ |
| 文字主色 | `#334155` | #334155 | ✅ |
| 文字次要 | `#64748B` | #64748B | ✅ |
| 边框/分割 | `#E2E8F0` | #E2E8F0 | ✅ |
| 浅蓝高亮 | `#F0F9FF` | #F0F9FF | ✅ |
| 卡片阴影 | `rgba(0,0,0,0.03)` | rgba(0,0,0,0.03) | ✅ |

## 6. 已知限制 / 不在 T3 范围

- 沙盒页"即将推出"占位 UI 不在 T3 范围（`pages/sandbox/sandbox.wxml`），由 T4/T5 阶段处理；home 端只发 `wx.showToast` 提示
- 不写死题目"完成态"路径——T3 只做 UI 骨架 + ready/coming 二态
- monospace 仅用于"敬请期待"徽章、id 圆形、hero-sub、cat-count、footer-tip（数字/标识/小标签）——符合 INV-3

## 7. 验收

- [x] 4 分类 + 4 题渲染齐全
- [x] scroll-view 平滑滚动（enhanced + show-scrollbar=false）
- [x] hover-class 即时反馈（hover-start-time=0 + hover-stay-time=80）
- [x] LC-206 点击跳沙盒（id=LC-206 & title=encoded UTF-8）
- [x] 其余 3 题点击弹 toast"即将推出"，不跳路由
- [x] 所有色值符合 INV-1
- [x] 阴影符合 INV-1 规范
- [x] 无 console.log / 敏感 API
- [x] 文件 < 800 行

---

## 8. 评审回执（R2 reviewer）

- 评审报告：`D:\wechatprogram\.plans\nodeplay\reviewer\review-home\findings.md`
- 结论：**[OK] PASS**
- 评分：RD-1 视觉一致性 **STRONG** / RD-4 交互跟手度 **STRONG**
- 0 CRITICAL / 0 HIGH / 0 MEDIUM / 3 LOW（均为设计选择或可选改进，不阻塞）
- Drift 检查：10 项自我报告 vs 磁盘实际 **0 项不符**（R1 那种"文档说做了/实际没做"模式未复发）
- 状态：可继续 T4 → T5，无需返工

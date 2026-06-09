# T3 - 题库 UI（task-home/）

> Role: frontend-dev
> Status: 进行中 → 完成
> 模式：可读写 D:\wechatprogram\pages\home\*
> 依据：T2 浅蓝白主题已就位；INV-1 色值；api-contracts.md §1 路由契约

---

## 1. 目标

扩展 `pages/home/` 实现完整题库骨架——4 个分类卡片，4 道题目（LC-206/21/42/3），仅 LC-206 进完整沙盒，其余 sandbox 显示"即将推出"。

## 2. 改动文件清单

| 路径 | 改动 |
|---|---|
| `pages/home/home.js` | data.categories 重构为 4 分类 × 1 题；新增 `status` 字段；`onCardTap` 处理 ready/coming 二态 |
| `pages/home/home.wxml` | scroll-view（enhanced + show-scrollbar=false）；分类头（dot + 名称 + 题数）；卡片（icon + 标题/描述 + 箭头/徽章）；data-status 标记 |
| `pages/home/home.wxss` | 浅蓝白规范色；卡片圆角 16rpx、padding 32rpx、阴影 rgba(0,0,0,0.03)；hover 浅蓝高亮 + scale 0.98；coming 态 opacity 0.6 + 徽章 #E0F2FE |

## 3. 验收清单

- [x] 4 个分类 + 4 道题目渲染齐全
- [x] scroll-view 平滑滚动（enhanced 在 iOS 14+/Android 11+ 启用橡皮筋）
- [x] hover-class 反馈即时（点按有视觉响应）
- [x] LC-206 卡片点击跳沙盒，URL 参数正确编码（id + 编码 title）
- [x] 其余 3 张卡片点击弹 toast"即将推出"，不跳路由
- [x] 所有色值符合 INV-1（#F8FAFC/#FFFFFF/#0EA5E9/#334155/#64748B 等）
- [x] 阴影符合 INV-1 规范
- [x] 无 console.log 残留（GR-3）
- [x] 单文件 < 800 行（GR-1）
- [x] 不调 wx.getUserInfo / wx.login / 云函数（INV-10/11）

## 4. 完成条件

- [x] home.js / home.wxml / home.wxss 三文件改动完成
- [x] grep 自检通过（#0F172A|#1E293B|#38BDF8 零命中；console.log 零命中；wx.getUserInfo/login/cloud 零命中）
- [x] 行数校验（66+48+164=278，全部 <800）
- [x] URL encode 自检（LC-206 + %E5%8F%8D%E8%BD%AC%E9%93%BE%E8%A1%A8）
- [x] findings.md / progress.md / task_plan.md 三件套写入
- [x] 根 findings.md / progress.md 索引更新

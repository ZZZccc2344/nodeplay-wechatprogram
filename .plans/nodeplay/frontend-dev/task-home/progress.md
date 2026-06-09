# T3 - 题库 UI 工作日志

> 用于上下文恢复。

---

## 2026-06-01

### 启动
- T2 主题重构已通过，浅蓝白规范色就位
- 派单 T3 题库 UI，范围严格限定 `pages/home/*` 三文件

### 执行
- 步骤 1：改 `pages/home/home.js` — 4 分类 × 1 题结构；新增 `status` 字段；`onCardTap` 处理 ready/coming 二态
- 步骤 2：改 `pages/home/home.wxml` — scroll-view enhanced + show-scrollbar；分类头（dot + 名称 + 题数）；卡片结构（icon + 中部 + 箭头/徽章）；`data-status` 标记
- 步骤 3：改 `pages/home/home.wxss` — 浅蓝白色调；卡片圆角 16rpx、padding 32rpx、阴影 rgba(0,0,0,0.03)；hover 高亮 + scale 0.98；coming opacity 0.6 + 徽章
- 步骤 4：grep 自检 — #0F172A|#1E293B|#38BDF8 = 0；console.log = 0；wx.getUserInfo/login/cloud = 0
- 步骤 5：行数校验 — 66+48+164=278，远 < 800
- 步骤 6：URL encode 自检 — id=LC-206 & title=%E5%8F%8D%E8%BD%AC%E9%93%BE%E8%A1%A8

### 决策记录
- **hover-class 用静态名** — WeChat 小程序 hover-class 对 `{{}}` 插值支持不一，最稳是用静态 `hover-class="card-hover"`，让 CSS `.card-ready.card-hover` 限定视觉生效范围
- **onProblemTap 改名 onCardTap** — 配合"card 级 ready/coming 二态处理"语义，更准确
- **4 分类用派单建议名** — 链表 / 双指针 / 子串 / 栈，1 题/分类，4 题覆盖 4 类（不沿用 T2 的"链表/数组与双指针" 2 分类 × 2 题结构）
- **右侧分支用 wx:if** — 而不是 CSS 显隐；ready 箭头 vs coming 徽章是结构性差异，wx:if 更清晰

### 异常
- 无

### 验收
- ✅ 4 分类 + 4 题渲染齐全
- ✅ LC-206 路由 encode 正确
- ✅ 其余 3 题弹 toast 不跳路由
- ✅ 色值全部符合 INV-1
- ✅ 行数 < 800
- ✅ 零 console.log / 零敏感 API

### 下一步
- 待 reviewer R2 评审（review-home）
- 通过后串行 T4 → T5

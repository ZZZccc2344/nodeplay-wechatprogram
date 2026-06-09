# NodePlay - 系统不变量

> 不可违反的系统边界。违反 = CRITICAL 缺陷。

## 视觉一致性

- **INV-1: 浅蓝白主题色单一来源** — 硬编码色值仅允许在 app.wxss 注释 + 极少数 canvas 内部。页面 wxss 必须使用规范色值（#F8FAFC 背景 / #FFFFFF 卡片 / #0EA5E9 强调 / #0284C7 关键状态 / #334155 文字 / #64748B 次要文字 / #F1F5F9 控制台背景）
  - Status: Manual check（reviewer 评审时校对）
  
- **INV-2: tabBar 配色与新主题一致** — app.json 的 tabBar.color=#64748B, selectedColor=#0EA5E9, backgroundColor=#FFFFFF
  - Status: Manual check
  
- **INV-3: 等宽字体仅用于代码/控制台/变量名** — 涉及代码、底部日志、控制台标题使用 monospace；正文使用系统默认
  - Status: Manual check

## Canvas 性能

- **INV-4: Canvas DPR 缩放必须在 onReady 中执行** — 必须用 `wx.getSystemInfoSync().pixelRatio` 拿到 dpr，设置 `canvas.width = cssWidth * dpr; canvas.height = cssHeight * dpr; ctx.scale(dpr, dpr)`。缺失将导致 Retina 屏幕线条/文字模糊
  - Status: Manual check
  
- **INV-5: requestAnimationFrame 必须在 onUnload 中注销** — 防止页面销毁后 RAF 仍在跑，节点对象持有导致内存泄漏
  - Status: Manual check
  
- **INV-6: 单步响应延迟 < 100ms** — 用户点"单步执行"到画布开始重绘的时间
  - Status: Manual check（reviewer 在小程序中实测）

## 算法语义

- **INV-7: 步进状态机确定性** — 同一初始输入 + 同一 stepIndex = 完全相同的状态快照（无随机数、无外部状态依赖）
  - Status: Manual check + reviewer 代码审计
  
- **INV-8: 步进日志必须与代码逻辑严格对应** — 每个 step 的 log 字符串必须准确描述该步的代码行为（如"暂存 next 指针"对应 C++ `ListNode* next = cur->next;`）
  - Status: Manual check（reviewer 校对）

## 交互

- **INV-9: 控制台 scroll-view 必须在新增日志时自动滚底** — 降低用户视线转移认知负荷（需求 3.2）
  - Status: Manual check

## 安全

- **INV-10: 零敏感数据收集** — 不调用 wx.getUserInfo、不上报任何用户标识（需求 3.4）。仅 wx.login 也不调用
  - Status: Manual check（reviewer 检查无网络请求、无云函数引用）
  
- **INV-11: 无第三方在线服务/营销内容** — 不嵌入在线课程链接、不引导关注公众号
  - Status: Manual check

## 生命周期

- **INV-12: 沙盒返回时必须销毁 Canvas 实例与 RAF** — onUnload 钩子必含 cancelAnimationFrame + canvas 引用置空
  - Status: Manual check

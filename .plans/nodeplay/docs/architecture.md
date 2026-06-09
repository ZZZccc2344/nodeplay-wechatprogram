# NodePlay - 架构

> 系统架构与关键设计决策。
> Updated by: team-lead, frontend-dev

## 系统总览

NodePlay 是一个单进程、单页面栈的微信小程序。无后端、无网络依赖。整个运行时包含三大子系统：

1. **导航子系统**：app.json 配置的 TabBar（题库 / 关于）+ wx.navigateTo 跳沙盒
2. **题库子系统**：home 页的分类卡片数据 + 路由传参
3. **算法推演子系统**：sandbox 页 + 算法状态机引擎 + Canvas 渲染器 + 控制台

## 组件图

```
App
├── pages/home/         题库页（分类卡片 + scroll-view）
│   ├── categories[]    题目数据
│   └── onProblemTap    路由跳沙盒
│
├── pages/sandbox/      沙盒页（核心）
│   ├── Canvas          type="2d" 画布
│   ├── Top Bar         题目标题 + 单步/重置按钮
│   └── Console         scroll-view 日志
│
├── pages/about/        关于页（静态）
│
└── components/navigation-bar/   顶部自定义导航（白底黑字）
```

**算法引擎**（pages/sandbox/ 内部模块）：
- `engine/step-machine.js`：单步状态机 + 步进生成器（LC-206 等）
- `engine/linked-list-renderer.js`：链表节点/连线渲染指令生成
- `engine/tween.js`：缓动函数与插值

**Canvas 渲染管线**：
```
Step Click → stepMachine.next()
           → emits TargetState (next)
           → interpolation layer (RAF loop) blends CurrentState → TargetState
           → renderer draws CurrentState each frame
           → when blend complete → stop RAF
```

## 数据流

**题库 → 沙盒路由**：
1. home 页 onProblemTap 读 `e.currentTarget.dataset.{id, title}`
2. `wx.navigateTo({ url: '/pages/sandbox/sandbox?id=...&title=...' })`
3. sandbox onLoad 读 options，setData 标题，setNavigationBarTitle
4. onReady 初始化 Canvas + 引擎实例

**单步执行**：
1. 用户点"单步执行" → onStep()
2. engine.next() 推进一步，emit {nodes, edges, highlights, log}
3. setData 更新 logs（scroll-view 自动滚底）
4. RAF 启动：每帧用 tween 插值 CurrentState 向 TargetState 接近
5. 完成时 cancelAnimationFrame

**重置**：
1. onReset() → engine.reset() → emit InitialState
2. 清空 logs
3. drawScene() 立即重画（无需 tween）

## 技术栈

- 框架：微信小程序原生（无 Wepy/Taro/Uni-app）
- 画布：原生 `<canvas type="2d">` + Canvas 2D API
- 动画：`requestAnimationFrame` + 自实现缓动（easeOutCubic）
- 状态：页面级 `data` + 模块级单例（sandbox 页面内部 require）
- 字体：monospace 通用等宽
- 主题：硬编码色值（项目规模小，暂不抽 tokens）

## 目录结构

```
D:\wechatprogram\
├── app.js / app.json / app.wxss       应用入口与全局样式
├── project.config.json                 微信开发者工具配置
├── pages/
│   ├── home/                           题库
│   ├── sandbox/                        沙盒（核心）
│   │   ├── engine/                     算法引擎模块
│   │   │   ├── step-machine.js         状态机基类 + LC-206 实现
│   │   │   ├── linked-list-renderer.js 链表渲染指令
│   │   │   └── tween.js                缓动函数
│   │   ├── sandbox.js
│   │   ├── sandbox.wxml
│   │   └── sandbox.wxss
│   └── about/                          关于
├── components/
│   └── navigation-bar/                 自定义导航
├── images/
│   └── tab/                            tabBar 图标
├── tools/
│   └── gen_icons.py                    图标生成脚本（已存在）
├── scripts/                            团队 CI 脚本
│   ├── golden_rules.py
│   └── run_ci.py
├── .plans/nodeplay/                    团队规划
└── CLAUDE.md                           团队操作指南（auto-loaded）
```

## 关键设计决策（详见 decisions.md）

- **状态机模式**：算法以"步进生成器"形式定义，next() 返回下一个不可变状态快照；UI 只负责"渲染当前状态"
- **tweening 即插即用**：状态机产出 Target State，渲染层在 Current/Target 间插值；引擎与渲染解耦
- **零外部依赖**：无 npm，无构建工具，原生 WXML/WXSS/JS

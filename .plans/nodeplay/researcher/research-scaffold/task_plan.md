# T0 - 现有脚手架调研

> Role: researcher
> Status: 进行中
> Mode: read-only on D:\wechatprogram
> 范围：盘点现有脚手架，标注主题重构冲突点，产出"主题重构 checklist"

---

## 1. 目标

1. 读 D:\wechatprogram 全部现有文件，理清当前架构
2. 标注与新需求（浅蓝白主题）冲突的关键位置
3. 列出"主题重构"必须改动的文件清单
4. 标注哪些现有逻辑可复用

## 2. 输入

- 项目根：D:\wechatprogram
- 主题规范：D:\wechatprogram\.plans\nodeplay\docs\invariants.md (INV-1, INV-2, INV-3)
- 主计划：D:\wechatprogram\.plans\nodeplay\task_plan.md §3 阶段

## 3. 方法

- 遍历项目根所有 .js / .json / .wxml / .wxss / .py 文件
- 提取每个文件中的硬编码色值与冲突位置（文件:行号）
- 交叉对照 INV-1 规范色值，给出应改色
- 标注"可复用 vs 需重写"

## 4. 输出

- findings.md — 含完整颜色冲突表 + 文件改动清单 + 可复用清单
- "主题重构 checklist"（frontend-dev 拿了就用，按文件路径组织）

## 5. 完成条件

- [x] 读完全部源码
- [x] 冲突表覆盖所有 wxss / wxml / json 文件
- [x] checklist 按文件路径组织（每个文件说明改什么）
- [x] 进度同步到根 progress.md

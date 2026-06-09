# NodePlay - 路由与状态契约

> 内部接口定义（无后端 API）。
> 前后端同构（单代理），所以契约重在"路由参数命名"和"状态形状"。

---

## 路由契约

### home → sandbox

| 参数 | 类型 | 必填 | 单位/格式 | 说明 |
|---|---|---|---|---|
| id | string | 是 | LeetCode 编号（如 LC-206） | 题目唯一标识 |
| title | string | 是 | URL-encoded UTF-8 | 题目中文标题 |
| category | string | 否 | kebab-case | 分类 ID（暂未使用，预留） |

跳转代码：
```js
wx.navigateTo({
  url: `/pages/sandbox/sandbox?id=${encodeURIComponent(id)}&title=${encodeURIComponent(title)}`
})
```

接收：
```js
// sandbox.js onLoad
onLoad(options) {
  const id = options.id || ''
  const title = decodeURIComponent(options.title || '未命名题目')
  // ...
}
```

---

## 状态契约：算法引擎 Step Output

每个 stepMachine.next() 必须返回 **不可变快照**：

```js
{
  stepIndex: number,          // 当前步号（0-based）
  totalSteps: number,         // 总步数（reset 后固定）
  log: string,                // 该步代码逻辑解析（中文）
  nodes: [                    // 虚拟节点池
    {
      id: string,             // 稳定 ID，如 'n0','n1'
      label: string|number,   // 显示值
      x: number, y: number,   // 逻辑坐标（CSS 像素）
      role: 'data'|'pointer', // 节点角色
      highlight: boolean      // 是否高亮
    }
  ],
  edges: [                    // 节点间连线
    {
      from: string,           // node.id 或 null（null 指针）
      to: string,
      type: 'next'|'reverse'|'null',
      animated: boolean
    }
  ],
  pointers: {                 // 命名指针
    [name: string]: string    // key=指针名, value=node.id
  }
}
```

> **不可变原则**：next() 必须返回新对象，不允许原地修改。状态机 = `(state) → state'` 纯函数链。

---

## 状态契约：Canvas 渲染输入

renderer.draw(ctx, state) 接受上述快照，产出绘制指令。所有绘制使用逻辑坐标（CSS 像素），DPR 缩放在 onReady 中通过 ctx.scale 一次完成。

// 验证 x 336 → 336 是不是 toFixed 误报
import { findNearestFreeX } from '../utils/draw.js'

const state = {
  nodes: [
    { id: 'sd', x: 50,           y: 141, listId: 'small' },
    { id: 'n0', x: 138.67,       y: 141, listId: 'small' },
    { id: 'n3', x: 227.33,       y: 141, listId: 'small' },
    { id: 'n5', x: 316,          y: 141, listId: 'small' },
    { id: 'n1', x: 138.67,       y: 320, listId: 'large' },
    { id: 'n2', x: 227.33,       y: 320, listId: 'large' },
    { id: 'n4', x: 316,          y: 320, listId: 'large' }
  ]
}
const padding = 30

// 拖到 336
const r1 = findNearestFreeX(state, 'n0', 336, padding, 366 - padding)
console.log(`target=336 → ${r1}`)
console.log(`toFixed(0): before='${336}' after='${r1.toFixed(0)}' 字符串比较: ${'336' !== r1.toFixed(0)}`)

// 用浮点 335.5
const r2 = findNearestFreeX(state, 'n0', 335.5, padding, 366 - padding)
console.log(`target=335.5 → ${r2} | toFixed(0): '${r2.toFixed(0)}'`)

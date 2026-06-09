// pages/sandbox/engine/scenarios.js
// 所有 sandbox 题目的新版场景定义。逻辑数据与页面/渲染完全解耦。

import { createNode as N, edge as E, chain } from './core.js'

const MAIN5 = [
  N('n0', 1), N('n1', 2), N('n2', 3), N('n3', 4), N('n4', 5)
]
const WITH_DUMMY5 = [
  N('d', 'd', { role: 'dummy' }),
  N('n0', 1), N('n1', 2), N('n2', 3), N('n3', 4), N('n4', 5)
]
const line = (text) => text
const stackItem = (nodeId, label, highlight) => ({ id: `s-${nodeId}`, nodeId, label, highlight: !!highlight })
const heapItem = (nodeId, label, highlight) => ({ id: nodeId, nodeId, label, highlight: !!highlight })

const LC206 = {
  id: 'LC-206',
  title: '反转链表',
  difficulty: 'Easy',
  summary: '用 prev / cur / next 三指针原地改向。',
  nodes: MAIN5,
  steps: [
    { phase: 'init', headline: '初始化链表', log: line('初始：1→2→3→4→5→null，cur 指向 head，prev 为空。'), codeLine: 'ListNode* prev = nullptr; ListNode* cur = head;', edges: chain(['n0','n1','n2','n3','n4']), pointers: { prev: null, cur: 'n0' }, highlight: ['n0'] },
    { phase: 'cache', headline: '暂存 next', log: line('第 1 轮：next 先记住 2，避免断链后找不到后续节点。'), codeLine: 'ListNode* next = cur->next;', edges: chain(['n0','n1','n2','n3','n4']), pointers: { prev: null, cur: 'n0', next: 'n1' }, highlight: ['n0','n1'] },
    { phase: 'reverse', headline: '翻转 1 的 next', log: line('执行 1→null，prev 移到 1，cur 移到 2。'), codeLine: 'cur->next = prev; prev = cur; cur = next;', edges: [E('n0', null, 'cut'), ...chain(['n1','n2','n3','n4'])], pointers: { prev: 'n0', cur: 'n1' }, highlight: ['n0','n1'] },
    { phase: 'reverse', headline: '翻转 2 的 next', log: line('执行 2→1，反转段变为 2→1→null。'), codeLine: 'cur->next = prev; prev = cur; cur = next;', edges: [E('n0', null, 'cut'), E('n1', 'n0', 'reverse'), ...chain(['n2','n3','n4'])], pointers: { prev: 'n1', cur: 'n2' }, highlight: ['n1','n2'] },
    { phase: 'reverse', headline: '翻转 3 的 next', log: line('执行 3→2，未处理段还保持 4→5。'), codeLine: 'cur->next = prev; prev = cur; cur = next;', edges: [E('n0', null, 'cut'), E('n1','n0','reverse'), E('n2','n1','reverse'), ...chain(['n3','n4'])], pointers: { prev: 'n2', cur: 'n3' }, highlight: ['n2','n3'] },
    { phase: 'reverse', headline: '翻转 4 的 next', log: line('执行 4→3，cur 前进到 5。'), codeLine: 'cur->next = prev; prev = cur; cur = next;', edges: [E('n0', null, 'cut'), E('n1','n0','reverse'), E('n2','n1','reverse'), E('n3','n2','reverse'), E('n4', null)], pointers: { prev: 'n3', cur: 'n4' }, highlight: ['n3','n4'] },
    { phase: 'finish', headline: '翻转最后一个节点', log: line('执行 5→4，cur 变为 null，循环结束。'), codeLine: 'return prev;', edges: [E('n0', null, 'cut'), E('n1','n0','reverse'), E('n2','n1','reverse'), E('n3','n2','reverse'), E('n4','n3','reverse')], pointers: { prev: 'n4', cur: null }, highlight: ['n4'] }
  ]
}

const LC876 = {
  id: 'LC-876',
  title: '链表的中间结点',
  difficulty: 'Easy',
  summary: 'slow 每次一步，fast 每次两步；fast 到尾时 slow 在中点。',
  nodes: MAIN5,
  steps: [
    { phase: 'init', headline: '快慢指针起步', log: 'slow=fast=head=1。', codeLine: 'ListNode *slow=head, *fast=head;', edges: chain(['n0','n1','n2','n3','n4']), pointers: { slow: 'n0', fast: 'n0' }, highlight: ['n0'] },
    { phase: 'walk', headline: '第 1 次推进', log: 'slow→2，fast→3。', codeLine: 'slow = slow->next; fast = fast->next->next;', edges: chain(['n0','n1','n2','n3','n4']), pointers: { slow: 'n1', fast: 'n2' }, highlight: ['n1','n2'] },
    { phase: 'walk', headline: '第 2 次推进', log: 'slow→3，fast→5。', codeLine: 'slow = slow->next; fast = fast->next->next;', edges: chain(['n0','n1','n2','n3','n4']), pointers: { slow: 'n2', fast: 'n4' }, highlight: ['n2','n4'] },
    { phase: 'finish', headline: '返回 slow', log: 'fast 已不能再走两步，slow=3 是中间结点。', codeLine: 'return slow;', edges: chain(['n0','n1','n2','n3','n4']), pointers: { slow: 'n2' }, highlight: ['n2'] }
  ]
}

const LC19 = {
  id: 'LC-19',
  title: '删除链表的倒数第N个结点',
  difficulty: 'Medium',
  summary: 'dummy + fast 先走 n+1 步，slow 停在删除节点前驱。',
  nodes: WITH_DUMMY5,
  steps: [
    { phase: 'init', headline: '加虚拟头', log: 'd→1→2→3→4→5，n=2，fast/slow 都在 d。', codeLine: 'ListNode dummy(0); fast=slow=&dummy;', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { fast: 'd', slow: 'd' }, highlight: ['d'] },
    { phase: 'gap', headline: 'fast 先走 1 步', log: 'fast 从 d 走到 1。', codeLine: 'for (i=0; i<=n; i++) fast=fast->next;', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { fast: 'n0', slow: 'd' }, highlight: ['n0'] },
    { phase: 'gap', headline: 'fast 先走 2 步', log: 'fast 走到 2，继续保持 slow 在 d。', codeLine: 'for (i=0; i<=n; i++) fast=fast->next;', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { fast: 'n1', slow: 'd' }, highlight: ['n1'] },
    { phase: 'gap', headline: '间距建立完成', log: 'fast 走到 3，fast 与 slow 间隔 n+1。', codeLine: 'for (i=0; i<=n; i++) fast=fast->next;', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { fast: 'n2', slow: 'd' }, highlight: ['n2','d'] },
    { phase: 'walk', headline: '同步推进', log: 'fast→4，slow→1。', codeLine: 'while (fast) { fast=fast->next; slow=slow->next; }', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { fast: 'n3', slow: 'n0' }, highlight: ['n3','n0'] },
    { phase: 'walk', headline: '继续同步推进', log: 'fast→5，slow→2。', codeLine: 'while (fast) { fast=fast->next; slow=slow->next; }', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { fast: 'n4', slow: 'n1' }, highlight: ['n4','n1'] },
    { phase: 'walk', headline: 'fast 到 null', log: 'fast 走出链表，slow 正好停在 3，即待删节点 4 的前驱。', codeLine: 'while (fast) ...', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { fast: null, slow: 'n2', victim: 'n3' }, highlight: ['n2','n3'] },
    { phase: 'delete', headline: '绕过待删节点', log: '执行 slow->next = slow->next->next，3 直接指向 5。', codeLine: 'slow->next = slow->next->next;', edges: [E('d','n0'),E('n0','n1'),E('n1','n2'),E('n2','n4','patch'),E('n3','n4','removed'),E('n4',null)], pointers: { slow: 'n2' }, highlight: ['n2','n3','n4'], muted: ['n3'] },
    { phase: 'finish', headline: '返回 dummy.next', log: '结果为 1→2→3→5，节点 4 已脱链。', codeLine: 'return dummy.next;', edges: chain(['d','n0','n1','n2','n4']), pointers: {}, highlight: ['d','n4'], muted: ['n3'] }
  ]
}

const LC21_NODES = [
  N('d', 'd', { role: 'dummy', listId: 'merged' }),
  N('a0', 1, { listId: 'a' }), N('a1', 2, { listId: 'a' }), N('a2', 4, { listId: 'a' }),
  N('b0', 1, { listId: 'b' }), N('b1', 3, { listId: 'b' }), N('b2', 4, { listId: 'b' })
]
const LC21 = {
  id: 'LC-21',
  title: '合并两个有序链表',
  difficulty: 'Easy',
  summary: '虚拟头节点 p 逐个接入较小节点，最终复用原节点形成新链。',
  nodes: LC21_NODES,
  regions: [{ text: 'list1', listId: 'a' }, { text: 'list2', listId: 'b' }, { text: 'merged', listId: 'merged' }],
  steps: [
    { phase: 'init', headline: '两条输入链', log: 'list1=1→2→4，list2=1→3→4，p 指向虚拟头 d。', codeLine: 'ListNode head(0); ListNode* p=&head;', edges: [...chain(['a0','a1','a2']), ...chain(['b0','b1','b2']), E('d', null)], pointers: { p: 'd', list1: 'a0', list2: 'b0' }, highlight: ['d','a0','b0'] },
    { phase: 'pick', headline: '选择 list1 的 1', log: '1 <= 1，先把 a0 接到 p 后面。', codeLine: 'p->next = list1; list1 = list1->next;', edges: [E('d','a0','patch'),E('a0',null), ...chain(['a1','a2']), ...chain(['b0','b1','b2'])], pointers: { p: 'a0', list1: 'a1', list2: 'b0' }, highlight: ['a0'], listId: { a0: 'merged' } },
    { phase: 'pick', headline: '选择 list2 的 1', log: 'b0 更小或相等，把 b0 接入结果。', codeLine: 'p->next = list2; list2 = list2->next;', edges: [E('d','a0'),E('a0','b0','patch'),E('b0',null), ...chain(['a1','a2']), ...chain(['b1','b2'])], pointers: { p: 'b0', list1: 'a1', list2: 'b1' }, highlight: ['b0'], listId: { a0: 'merged', b0: 'merged' } },
    { phase: 'pick', headline: '选择 list1 的 2', log: '2 < 3，把 a1 接到结果尾部。', codeLine: 'p->next = list1;', edges: [E('d','a0'),E('a0','b0'),E('b0','a1','patch'),E('a1',null),E('a2',null), ...chain(['b1','b2'])], pointers: { p: 'a1', list1: 'a2', list2: 'b1' }, highlight: ['a1'], listId: { a0: 'merged', b0: 'merged', a1: 'merged' } },
    { phase: 'pick', headline: '选择 list2 的 3', log: '3 < 4，把 b1 接入结果。', codeLine: 'p->next = list2;', edges: [E('d','a0'),E('a0','b0'),E('b0','a1'),E('a1','b1','patch'),E('b1',null),E('a2',null),E('b2',null)], pointers: { p: 'b1', list1: 'a2', list2: 'b2' }, highlight: ['b1'], listId: { a0: 'merged', b0: 'merged', a1: 'merged', b1: 'merged' } },
    { phase: 'pick', headline: '选择 list1 的 4', log: '4 <= 4，把 a2 接入结果。', codeLine: 'p->next = list1;', edges: [E('d','a0'),E('a0','b0'),E('b0','a1'),E('a1','b1'),E('b1','a2','patch'),E('a2',null),E('b2',null)], pointers: { p: 'a2', list1: null, list2: 'b2' }, highlight: ['a2'], listId: { a0: 'merged', b0: 'merged', a1: 'merged', b1: 'merged', a2: 'merged' } },
    { phase: 'finish', headline: '接上剩余链', log: 'list1 为空，直接把 list2 剩余 b2 接到尾部。', codeLine: 'if (list1 == nullptr) p->next = list2;', edges: chain(['d','a0','b0','a1','b1','a2','b2']), pointers: { p: 'b2' }, highlight: ['b2'], listId: { a0: 'merged', b0: 'merged', a1: 'merged', b1: 'merged', a2: 'merged', b2: 'merged' } }
  ]
}

const LC24 = {
  id: 'LC-24',
  title: '两两交换链表中的节点',
  difficulty: 'Medium',
  summary: 'dummy 站在每组前方，重连 a/b 两个相邻节点。',
  nodes: WITH_DUMMY5,
  steps: [
    { phase: 'init', headline: '定位第一组', log: 'pre=d，准备交换 1 和 2。', codeLine: 'pre=&dummy;', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { pre: 'd', a: 'n0', b: 'n1' }, highlight: ['d','n0','n1'] },
    { phase: 'swap', headline: '交换 1/2', log: 'd→2，2→1，1→3，第一组完成。', codeLine: 'pre->next=b; a->next=b->next; b->next=a;', edges: [E('d','n1','patch'),E('n1','n0','patch'),E('n0','n2','patch'),E('n2','n3'),E('n3','n4'),E('n4',null)], pointers: { pre: 'n0', a: 'n2', b: 'n3' }, highlight: ['n0','n1'] },
    { phase: 'swap', headline: '定位第二组', log: 'pre 移到 1，准备交换 3 和 4。', codeLine: 'pre = a;', edges: [E('d','n1'),E('n1','n0'),E('n0','n2'),E('n2','n3'),E('n3','n4'),E('n4',null)], pointers: { pre: 'n0', a: 'n2', b: 'n3' }, highlight: ['n0','n2','n3'] },
    { phase: 'swap', headline: '交换 3/4', log: '1→4，4→3，3→5，第二组完成。', codeLine: 'pre->next=b; a->next=b->next; b->next=a;', edges: [E('d','n1'),E('n1','n0'),E('n0','n3','patch'),E('n3','n2','patch'),E('n2','n4','patch'),E('n4',null)], pointers: { pre: 'n2', a: 'n4', b: null }, highlight: ['n2','n3'] },
    { phase: 'finish', headline: '不足两节点，结束', log: '剩余节点 5 不需要交换，返回 d.next。', codeLine: 'return dummy.next;', edges: chain(['d','n1','n0','n3','n2','n4']), pointers: {}, highlight: ['d','n4'] }
  ]
}

const LC25 = {
  id: 'LC-25',
  title: 'K 个一组翻转链表',
  difficulty: 'Hard',
  summary: '每次先检查是否够 k 个，再在局部区间内翻转并接回。',
  nodes: WITH_DUMMY5,
  steps: [
    { phase: 'init', headline: 'k=2，检查第一组', log: 'p=d，guard 向后探 2 步，确认 1/2 可翻。', codeLine: 'for (i=0; i<k; i++) guard=guard->next;', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { p: 'd', guard: 'n1' }, highlight: ['n0','n1'] },
    { phase: 'reverse', headline: '翻第一组内部', log: '先断 1，再让 2→1。', codeLine: 'reverse [p->next, guard]', edges: [E('d','n0'),E('n0',null,'cut'),E('n1','n0','reverse'),E('n2','n3'),E('n3','n4'),E('n4',null)], pointers: { p: 'd', pre: 'n1', cur: 'n2' }, highlight: ['n0','n1'] },
    { phase: 'stitch', headline: '第一组接回主链', log: 'd→2，1→3，p 移到第一组尾部 1。', codeLine: 'tail->next=next; p->next=pre; p=tail;', edges: [E('d','n1','patch'),E('n1','n0','reverse'),E('n0','n2','patch'),E('n2','n3'),E('n3','n4'),E('n4',null)], pointers: { p: 'n0' }, highlight: ['d','n0','n1'] },
    { phase: 'guard', headline: '检查第二组', log: '从 p=1 开始探测，3/4 足够组成一组。', codeLine: 'guard = p; advance k steps;', edges: [E('d','n1'),E('n1','n0'),E('n0','n2'),E('n2','n3'),E('n3','n4'),E('n4',null)], pointers: { p: 'n0', guard: 'n3' }, highlight: ['n2','n3'] },
    { phase: 'reverse', headline: '翻第二组内部', log: '让 4→3，暂时断开 3 的 next。', codeLine: 'reverse current group;', edges: [E('d','n1'),E('n1','n0'),E('n0','n2'),E('n2',null,'cut'),E('n3','n2','reverse'),E('n4',null)], pointers: { p: 'n0', pre: 'n3', cur: 'n4' }, highlight: ['n2','n3'] },
    { phase: 'stitch', headline: '第二组接回主链', log: '1→4，3→5，p 移到 3。', codeLine: 'tail->next=next; p->next=pre;', edges: [E('d','n1'),E('n1','n0'),E('n0','n3','patch'),E('n3','n2','reverse'),E('n2','n4','patch'),E('n4',null)], pointers: { p: 'n2' }, highlight: ['n0','n2','n3'] },
    { phase: 'finish', headline: '尾部不足 k 个', log: '剩余 5 不足一组，保持原样，结果 2→1→4→3→5。', codeLine: 'break; return dummy.next;', edges: chain(['d','n1','n0','n3','n2','n4']), pointers: {}, highlight: ['n4'] }
  ]
}

const LC86_NODES = [
  N('sd', 'sd', { role: 'dummy', listId: 'small' }), N('ld', 'ld', { role: 'dummy', listId: 'large' }),
  N('n0', 1, { listId: 'input' }), N('n1', 4, { listId: 'input' }), N('n2', 3, { listId: 'input' }),
  N('n3', 2, { listId: 'input' }), N('n4', 5, { listId: 'input' }), N('n5', 2, { listId: 'input' })
]
function lc86ListId(smallIds, largeIds) {
  const out = { sd: 'small', ld: 'large' }
  smallIds.forEach((id) => { out[id] = 'small' })
  largeIds.forEach((id) => { out[id] = 'large' })
  return out
}
const LC86 = {
  id: 'LC-86',
  title: '分隔链表',
  difficulty: 'Medium',
  summary: '小于 x 的节点进 small 链，其余进 large 链，最后拼接。',
  nodes: LC86_NODES,
  regions: [{ text: '< x', listId: 'small' }, { text: '≥ x', listId: 'large' }, { text: 'input', listId: 'input' }],
  steps: [
    { phase: 'init', headline: '准备双桶', log: 'x=3，sd/ld 分别作为小链和大链虚拟头。', codeLine: 'ListNode smallDummy, largeDummy;', edges: [E('sd',null),E('ld',null), ...chain(['n0','n1','n2','n3','n4','n5'])], pointers: { p: 'sd', q: 'ld', head: 'n0' }, highlight: ['sd','ld','n0'] },
    { phase: 'bucket', headline: '1 进入 small', log: '1 < 3，接到 small 尾部。', codeLine: 'p->next=head; p=p->next;', edges: [E('sd','n0','patch'),E('n0',null),E('ld',null), ...chain(['n1','n2','n3','n4','n5'])], pointers: { p: 'n0', q: 'ld', head: 'n1' }, highlight: ['n0'], listId: lc86ListId(['n0'], []) },
    { phase: 'bucket', headline: '4 进入 large', log: '4 ≥ 3，接到 large 尾部。', codeLine: 'q->next=head; q=q->next;', edges: [E('sd','n0'),E('n0',null),E('ld','n1','patch'),E('n1',null),...chain(['n2','n3','n4','n5'])], pointers: { p: 'n0', q: 'n1', head: 'n2' }, highlight: ['n1'], listId: lc86ListId(['n0'], ['n1']) },
    { phase: 'bucket', headline: '3 进入 large', log: '3 ≥ 3，接到 large 尾部。', codeLine: 'q->next=head; q=q->next;', edges: [E('sd','n0'),E('n0',null),E('ld','n1'),E('n1','n2','patch'),E('n2',null),...chain(['n3','n4','n5'])], pointers: { p: 'n0', q: 'n2', head: 'n3' }, highlight: ['n2'], listId: lc86ListId(['n0'], ['n1','n2']) },
    { phase: 'bucket', headline: '2 进入 small', log: '2 < 3，接到 small 尾部。', codeLine: 'p->next=head; p=p->next;', edges: [E('sd','n0'),E('n0','n3','patch'),E('n3',null),E('ld','n1'),E('n1','n2'),E('n2',null),E('n4','n5'),E('n5',null)], pointers: { p: 'n3', q: 'n2', head: 'n4' }, highlight: ['n3'], listId: lc86ListId(['n0','n3'], ['n1','n2']) },
    { phase: 'bucket', headline: '5 进入 large', log: '5 ≥ 3，接到 large 尾部。', codeLine: 'q->next=head; q=q->next;', edges: [E('sd','n0'),E('n0','n3'),E('n3',null),E('ld','n1'),E('n1','n2'),E('n2','n4','patch'),E('n4',null),E('n5',null)], pointers: { p: 'n3', q: 'n4', head: 'n5' }, highlight: ['n4'], listId: lc86ListId(['n0','n3'], ['n1','n2','n4']) },
    { phase: 'bucket', headline: '最后一个 2 进入 small', log: '2 < 3，接到 small 尾部，输入扫描结束。', codeLine: 'p->next=head; p=p->next;', edges: [E('sd','n0'),E('n0','n3'),E('n3','n5','patch'),E('n5',null),E('ld','n1'),E('n1','n2'),E('n2','n4'),E('n4',null)], pointers: { p: 'n5', q: 'n4', head: null }, highlight: ['n5'], listId: lc86ListId(['n0','n3','n5'], ['n1','n2','n4']) },
    { phase: 'seal', headline: 'large 尾部置空', log: 'q->next = null，防止旧 next 造成环或脏连接。', codeLine: 'q->next = nullptr;', edges: [E('sd','n0'),E('n0','n3'),E('n3','n5'),E('n5',null),E('ld','n1'),E('n1','n2'),E('n2','n4'),E('n4',null,'cut')], pointers: { p: 'n5', q: 'n4' }, highlight: ['n4'], listId: lc86ListId(['n0','n3','n5'], ['n1','n2','n4']) },
    { phase: 'stitch', headline: '拼接 small + large', log: 'p->next = ld.next，把 large 接到 small 尾部。', codeLine: 'p->next = largeDummy.next;', edges: [E('sd','n0'),E('n0','n3'),E('n3','n5'),E('n5','n1','patch'),E('ld','n1'),E('n1','n2'),E('n2','n4'),E('n4',null)], pointers: { p: 'n5' }, highlight: ['n5','n1'], listId: lc86ListId(['n0','n3','n5'], ['n1','n2','n4']) },
    { phase: 'finish', headline: '返回 smallDummy.next', log: '结果：1→2→2→4→3→5。', codeLine: 'return smallDummy.next;', edges: chain(['sd','n0','n3','n5','n1','n2','n4']), pointers: {}, highlight: ['sd'], listId: lc86ListId(['n0','n3','n5'], ['n1','n2','n4']) }
  ]
}

const LC92 = {
  id: 'LC-92',
  title: '反转链表 II',
  difficulty: 'Medium',
  summary: '只反转 left..right 区间，并把区间首尾重新接回。',
  nodes: WITH_DUMMY5,
  steps: [
    { phase: 'init', headline: '定位区间前驱', log: 'left=2，right=4，先找到区间前驱 a=d。', codeLine: 'a = node before left;', edges: chain(['d','n0','n1','n2','n3','n4']), pointers: { a92: 'd', start: 'n0', q: 'n1' }, highlight: ['d','n0','n1'] },
    { phase: 'reverse', headline: '头插 2', log: '把 2 反向指向 1，p 移到 2。', codeLine: 'q->next = p; p = q; q = r;', edges: [E('d','n0'),E('n0',null,'cut'),E('n1','n0','reverse'),E('n2','n3'),E('n3','n4'),E('n4',null)], pointers: { a92: 'd', start: 'n0', p: 'n1', q: 'n2' }, highlight: ['n0','n1'] },
    { phase: 'reverse', headline: '头插 3', log: '把 3 反向指向 2，反转段为 3→2→1。', codeLine: 'q->next = p; p = q; q = r;', edges: [E('d','n0'),E('n0',null),E('n1','n0','reverse'),E('n2','n1','reverse'),E('n3','n4'),E('n4',null)], pointers: { a92: 'd', start: 'n0', p: 'n2', q: 'n3' }, highlight: ['n1','n2'] },
    { phase: 'reverse', headline: '头插 4', log: '把 4 反向指向 3，区间 [2,4] 反转完成。', codeLine: 'q->next = p; p = q;', edges: [E('d','n0'),E('n0',null),E('n1','n0','reverse'),E('n2','n1','reverse'),E('n3','n2','reverse'),E('n4',null)], pointers: { a92: 'd', start: 'n0', p: 'n3', q: 'n4' }, highlight: ['n2','n3'] },
    { phase: 'stitch', headline: '区间接回', log: 'start(1)->next=5，a(d)->next=4。', codeLine: 'start->next = q; a->next = p;', edges: [E('d','n0'),E('n0','n3','patch'),E('n3','n2','reverse'),E('n2','n1','reverse'),E('n1','n4','patch'),E('n4',null)], pointers: { start: 'n0' }, highlight: ['d','n0','n3','n4'] },
    { phase: 'finish', headline: '完成区间反转', log: '结果：1→4→3→2→5。', codeLine: 'return dummy.next;', edges: chain(['d','n0','n3','n2','n1','n4']), pointers: {}, highlight: ['n3','n2','n1'] }
  ]
}

const LC234_NODES = [N('n0', 1), N('n1', 2), N('n2', 2), N('n3', 1)]
const LC234 = {
  id: 'LC-234',
  title: '回文链表',
  difficulty: 'Easy',
  summary: '前半段压栈，后半段逐个与栈顶比较。',
  nodes: LC234_NODES,
  hasStack: true,
  steps: [
    { phase: 'init', headline: '扫描长度', log: '链表 1→2→2→1，长度为 4。', codeLine: 'int len = getLength(head);', edges: chain(['n0','n1','n2','n3']), pointers: { p: 'n0' }, stack: [], highlight: ['n0'] },
    { phase: 'push', headline: '前半段第 1 个入栈', log: 'push 1，栈保存左半边用于后续反向比较。', codeLine: 'st.push(p->val); p = p->next;', edges: chain(['n0','n1','n2','n3']), pointers: { p: 'n1' }, stack: [stackItem('n0', 1, true)], links: [{ from: 's-n0', to: 'n0', kind: 'source', label: '来自' }], highlight: ['n0','n1'] },
    { phase: 'push', headline: '前半段第 2 个入栈', log: 'push 2，p 移到后半段第一个 2。', codeLine: 'st.push(p->val); p = p->next;', edges: chain(['n0','n1','n2','n3']), pointers: { p: 'n2', top: 's-n1' }, stack: [stackItem('n0',1), stackItem('n1',2,true)], links: [{ from: 's-n0', to: 'n0', kind: 'source' }, { from: 's-n1', to: 'n1', kind: 'source', label: '来自' }], highlight: ['n1','n2'] },
    { phase: 'compare', headline: '栈顶 2 对比当前 2', log: 'stack.top=2 与 p=2 相等，pop 后继续。', codeLine: 'if (st.top() != p->val) return false; st.pop();', edges: chain(['n0','n1','n2','n3']), pointers: { p: 'n2', top: 's-n1' }, stack: [stackItem('n0',1), stackItem('n1',2,true)], links: [{ from: 's-n1', to: 'n2', kind: 'compare', label: '2 == 2' }], highlight: ['n2'] },
    { phase: 'compare', headline: '栈顶 1 对比当前 1', log: 'pop 2 后，栈顶 1 与 p=1 相等。', codeLine: 'st.pop(); p = p->next;', edges: chain(['n0','n1','n2','n3']), pointers: { p: 'n3', top: 's-n0' }, stack: [stackItem('n0',1,true)], links: [{ from: 's-n0', to: 'n3', kind: 'compare', label: '1 == 1' }], highlight: ['n3'] },
    { phase: 'finish', headline: '栈清空，回文成立', log: '所有比较都相等，返回 true。', codeLine: 'return true;', edges: chain(['n0','n1','n2','n3']), pointers: {}, stack: [], highlight: ['n0','n3'] }
  ]
}

const LC23_NODES = [
  N('d', 'd', { role: 'dummy', listId: 'merged' }),
  N('a0', 1, { listId: 'a' }), N('a1', 4, { listId: 'a' }), N('a2', 5, { listId: 'a' }),
  N('b0', 1, { listId: 'b' }), N('b1', 3, { listId: 'b' }), N('b2', 4, { listId: 'b' }),
  N('c0', 2, { listId: 'c' }), N('c1', 6, { listId: 'c' })
]
function lc23ListId(merged) {
  const out = { d: 'merged' }
  ;(merged || []).forEach((id) => { out[id] = 'merged' })
  return out
}
const LC23 = {
  id: 'LC-23',
  title: '合并 K 个升序链表',
  difficulty: 'Hard',
  summary: '小顶堆保存每条链当前头；每弹出一个节点就把它的 next 入堆。',
  nodes: LC23_NODES,
  hasHeap: true,
  regions: [{ text: 'list A', listId: 'a' }, { text: 'list B', listId: 'b' }, { text: 'list C', listId: 'c' }, { text: 'merged', listId: 'merged' }],
  steps: [
    { phase: 'init', headline: '初始化小顶堆', log: '把三条链的头节点 a0,b0,c0 入堆；堆顶是最小值 1。', codeLine: 'for head in lists: pq.push(head);', edges: [...chain(['a0','a1','a2']), ...chain(['b0','b1','b2']), ...chain(['c0','c1']), E('d', null)], pointers: { p: 'd' }, heap: [heapItem('a0',1,true), heapItem('b0',1), heapItem('c0',2)], links: [{ from: 'a0', to: 'a0', kind: 'heap' }, { from: 'b0', to: 'b0', kind: 'heap' }, { from: 'c0', to: 'c0', kind: 'heap' }] },
    { phase: 'pop', headline: '弹出 a0=1', log: 'a0 接入结果，a0.next=a1 重新入堆。', codeLine: 'min=pq.top(); pq.pop(); p->next=min;', edges: [E('d','a0','patch'),E('a0',null),E('a1','a2'),E('a2',null),...chain(['b0','b1','b2']),...chain(['c0','c1'])], pointers: { p: 'a0' }, heap: [heapItem('b0',1,true), heapItem('c0',2), heapItem('a1',4)], highlight: ['a0'], listId: lc23ListId(['a0']) },
    { phase: 'pop', headline: '弹出 b0=1', log: 'b0 接到 a0 后，b1=3 入堆。', codeLine: 'if (min->next) pq.push(min->next);', edges: [E('d','a0'),E('a0','b0','patch'),E('b0',null),E('a1','a2'),E('a2',null),E('b1','b2'),E('b2',null),...chain(['c0','c1'])], pointers: { p: 'b0' }, heap: [heapItem('c0',2,true), heapItem('b1',3), heapItem('a1',4)], highlight: ['b0'], listId: lc23ListId(['a0','b0']) },
    { phase: 'pop', headline: '弹出 c0=2', log: 'c0 接入结果，c1=6 入堆。', codeLine: 'pop min and push next;', edges: [E('d','a0'),E('a0','b0'),E('b0','c0','patch'),E('c0',null),E('a1','a2'),E('a2',null),E('b1','b2'),E('b2',null),E('c1',null)], pointers: { p: 'c0' }, heap: [heapItem('b1',3,true), heapItem('a1',4), heapItem('c1',6)], highlight: ['c0'], listId: lc23ListId(['a0','b0','c0']) },
    { phase: 'pop', headline: '弹出 b1=3', log: 'b1 接入结果，b2=4 入堆。', codeLine: 'pop min and push next;', edges: [E('d','a0'),E('a0','b0'),E('b0','c0'),E('c0','b1','patch'),E('b1',null),E('a1','a2'),E('a2',null),E('b2',null),E('c1',null)], pointers: { p: 'b1' }, heap: [heapItem('a1',4,true), heapItem('b2',4), heapItem('c1',6)], highlight: ['b1'], listId: lc23ListId(['a0','b0','c0','b1']) },
    { phase: 'pop', headline: '弹出 a1=4', log: 'a1 接入结果，a2=5 入堆。', codeLine: 'pop min and push next;', edges: [E('d','a0'),E('a0','b0'),E('b0','c0'),E('c0','b1'),E('b1','a1','patch'),E('a1',null),E('a2',null),E('b2',null),E('c1',null)], pointers: { p: 'a1' }, heap: [heapItem('b2',4,true), heapItem('a2',5), heapItem('c1',6)], highlight: ['a1'], listId: lc23ListId(['a0','b0','c0','b1','a1']) },
    { phase: 'pop', headline: '弹出 b2=4', log: 'b2 接入结果，B 链耗尽。', codeLine: 'min->next is null, no push;', edges: [E('d','a0'),E('a0','b0'),E('b0','c0'),E('c0','b1'),E('b1','a1'),E('a1','b2','patch'),E('b2',null),E('a2',null),E('c1',null)], pointers: { p: 'b2' }, heap: [heapItem('a2',5,true), heapItem('c1',6)], highlight: ['b2'], listId: lc23ListId(['a0','b0','c0','b1','a1','b2']) },
    { phase: 'pop', headline: '弹出 a2=5', log: 'a2 接入结果，A 链耗尽。', codeLine: 'continue while pq not empty;', edges: [E('d','a0'),E('a0','b0'),E('b0','c0'),E('c0','b1'),E('b1','a1'),E('a1','b2'),E('b2','a2','patch'),E('a2',null),E('c1',null)], pointers: { p: 'a2' }, heap: [heapItem('c1',6,true)], highlight: ['a2'], listId: lc23ListId(['a0','b0','c0','b1','a1','b2','a2']) },
    { phase: 'finish', headline: '弹出 c1=6，堆清空', log: '最后接入 c1，得到完整有序链。', codeLine: 'return dummy.next;', edges: chain(['d','a0','b0','c0','b1','a1','b2','a2','c1']), pointers: { p: 'c1' }, heap: [], highlight: ['c1'], listId: lc23ListId(['a0','b0','c0','b1','a1','b2','a2','c1']) }
  ]
}

const LC160_NODES = [
  N('a0', 4, { listId: 'a' }), N('a1', 1, { listId: 'a' }),
  N('b0', 5, { listId: 'b' }), N('b1', 6, { listId: 'b' }), N('b2', 1, { listId: 'b' }),
  N('i0', 8, { listId: 'shared' }), N('i1', 4, { listId: 'shared' }), N('i2', 5, { listId: 'shared' })
]
const LC160_EDGES = [E('a0','a1'),E('a1','i0'),E('b0','b1'),E('b1','b2'),E('b2','i0'),E('i0','i1'),E('i1','i2'),E('i2',null)]
const LC160 = {
  id: 'LC-160',
  title: '相交链表',
  difficulty: 'Easy',
  summary: '先对齐长度，再让两个指针同步走；第一次相等就是相交节点。',
  nodes: LC160_NODES,
  regions: [{ text: 'A 独有', listId: 'a' }, { text: 'B 独有', listId: 'b' }, { text: '共享尾部', listId: 'shared' }],
  steps: [
    { phase: 'init', headline: '两条链共享尾部', log: 'A=4→1→8→4→5，B=5→6→1→8→4→5。', codeLine: 'lenA=5; lenB=6;', edges: LC160_EDGES, pointers: { a: 'a0', b: 'b0' }, highlight: ['a0','b0'] },
    { phase: 'align', headline: 'B 更长，先走一步', log: 'lenB 比 lenA 多 1，让 b 从 5 走到 6。', codeLine: 'while (lenB > lenA) b = b->next;', edges: LC160_EDGES, pointers: { a: 'a0', b: 'b1' }, highlight: ['b1'] },
    { phase: 'walk', headline: '同步比较第 1 轮', log: 'a=4，b=6，不是同一节点，继续前进。', codeLine: 'while (a != b) { a=a->next; b=b->next; }', edges: LC160_EDGES, pointers: { a: 'a0', b: 'b1' }, highlight: ['a0','b1'] },
    { phase: 'walk', headline: '同步比较第 2 轮', log: 'a=1，b=1，值相同但节点不同，继续前进。', codeLine: 'compare by pointer identity, not value;', edges: LC160_EDGES, pointers: { a: 'a1', b: 'b2' }, highlight: ['a1','b2'] },
    { phase: 'hit', headline: '找到相交节点', log: 'a 和 b 同时到达 i0，这是同一个节点，返回 8。', codeLine: 'return a;', edges: LC160_EDGES, pointers: { a: 'i0', b: 'i0' }, highlight: ['i0'] }
  ]
}


// ─── 多类型可视化场景：数组 / 二叉树 / 图 / 动态规划 ─────────────────────
function A(values, opts) {
  const o = opts || {}
  return Object.assign({ id: o.id || 'nums', label: o.label || 'nums', values }, o)
}
function V(name, value) { return { name, value } }
function barValues(values, active, answer, pointerMap) {
  const p = pointerMap || {}
  return values.map((value, index) => ({ value, index, active: (active || []).indexOf(index) >= 0, answer: (answer || []).indexOf(index) >= 0, pointer: p[index] || '' }))
}
function tNode(id, label, depth, active, done, muted) { return { id, label, depth, active: !!active, done: !!done, muted: !!muted } }
function tEdge(from, to, label) { return { from, to, label: label || '' } }
function gNode(id, label, active, visited, queued) { return { id, label, active: !!active, visited: !!visited, queued: !!queued } }
function gEdge(from, to, active, label, directed) { return { from, to, active: !!active, label: label || '', directed: !!directed } }

const LC1 = { id: 'LC-1', title: '两数之和', difficulty: 'Easy', kind: 'array', summary: '一边扫描，一边把已见过的值放入哈希表。', nodes: [], steps: [
  { phase:'init', headline:'初始化哈希表', log:'target=9，map 记录“值 → 下标”。', reason:'两数之和需要快速知道 complement 是否已经出现。', effect:'map 为空，准备从左到右扫描。', codeLine:'const seen = new Map()', arrays:[A([2,7,11,15], { pointers:{ i:0 }, highlight:[0] })], variables:[V('target',9),V('need','?'),V('seen','{}')] },
  { phase:'scan', headline:'扫描 2', log:'need=7，哈希表里还没有 7，把 2 放进去。', reason:'当前数 2 需要另一个数 7 才能凑成 target。', effect:'seen={2:0}，继续扫描下一个元素。', codeLine:'seen.set(nums[i], i)', arrays:[A([2,7,11,15], { pointers:{ i:0 }, highlight:[0] })], variables:[V('target',9),V('need',7),V('seen','{2:0}')] },
  { phase:'hit', headline:'扫描 7，命中答案', log:'need=2，seen 中存在 2，下标为 0。', reason:'nums[0] + nums[1] = 2 + 7 = 9。', effect:'答案下标为 [0,1]。', codeLine:'return [seen.get(need), i]', arrays:[A([2,7,11,15], { pointers:{ i:1 }, highlight:[1], answer:[0,1] })], variables:[V('target',9),V('need',2),V('seen','{2:0}'),V('ans','[0,1]')], answer:'[0, 1]' }
] }

const LC283 = { id:'LC-283', title:'移动零', difficulty:'Easy', kind:'array', summary:'读指针扫描，写指针覆盖非零元素，最后补零。', nodes:[], steps:[
  { phase:'init', headline:'读写指针起步', log:'write 表示下一个非零元素要写入的位置。', reason:'稳定移动零不能打乱非零元素相对顺序。', effect:'read=0, write=0。', codeLine:'let write = 0', arrays:[A([0,1,0,3,12], { pointers:{ read:0, write:0 }, highlight:[0] })], variables:[V('write',0)] },
  { phase:'skip', headline:'遇到 0，read 后移', log:'nums[0]=0，不写入，等待后面的非零值。', reason:'0 最终会被放到数组尾部。', effect:'write 保持 0。', codeLine:'if (nums[read] !== 0) nums[write++] = nums[read]', arrays:[A([0,1,0,3,12], { pointers:{ read:0, write:0 }, muted:[0] })], variables:[V('read',0),V('write',0)] },
  { phase:'write', headline:'写入 1', log:'nums[1]=1，把它写到 write=0 的位置。', reason:'非零元素要向前压缩。', effect:'数组前缀变成 [1]，write=1。', codeLine:'nums[write++] = nums[read]', arrays:[A([1,1,0,3,12], { pointers:{ read:1, write:1 }, highlight:[0,1] })], variables:[V('read',1),V('write',1)] },
  { phase:'write', headline:'继续写入 3 和 12', log:'跳过第二个 0 后，3 和 12 依次被写到前面。', reason:'read 只负责扫描，write 只负责紧凑写入。', effect:'非零前缀为 [1,3,12]。', codeLine:'for read in nums: if nonzero write', arrays:[A([1,3,12,3,12], { pointers:{ read:4, write:3 }, highlight:[0,1,2] })], variables:[V('write',3)] },
  { phase:'finish', headline:'尾部补零', log:'write 后面的所有位置都填 0。', reason:'非零元素已经稳定移动到前面。', effect:'最终结果 [1,3,12,0,0]。', codeLine:'while (write < n) nums[write++] = 0', arrays:[A([1,3,12,0,0], { pointers:{ write:3 }, answer:[0,1,2,3,4] })], answer:'[1,3,12,0,0]' }
] }

const LC11 = { id:'LC-11', title:'盛最多水的容器', difficulty:'Medium', kind:'bars', summary:'左右夹逼，每次移动短板。', nodes:[], steps:[
  { phase:'init', headline:'左右指针包住全局', log:'left=0, right=8，面积由较短边决定。', reason:'最宽的容器从两端开始。', effect:'area=min(1,7)*8=8。', codeLine:'while (left < right)', bars:barValues([1,8,6,2,5,4,8,3,7],[0,8],[],{0:'L',8:'R'}), variables:[V('best',8)] },
  { phase:'move', headline:'移动短板 left', log:'height[left]=1 比右边短，左指针右移。', reason:'移动长板只会变窄且短板不变，不可能更优。', effect:'left=1。', codeLine:'if (h[left] < h[right]) left++', bars:barValues([1,8,6,2,5,4,8,3,7],[1,8],[],{1:'L',8:'R'}), variables:[V('area','min(8,7)*7=49'),V('best',49)] },
  { phase:'best', headline:'发现当前最优', log:'left=1, right=8，面积为 49。', reason:'宽度 7，短板高度 7。', effect:'best 更新为 49。', codeLine:'best = Math.max(best, area)', bars:barValues([1,8,6,2,5,4,8,3,7],[1,8],[1,8],{1:'L',8:'R'}), answer:'49', variables:[V('best',49)] },
  { phase:'finish', headline:'继续夹逼直到收敛', log:'后续移动都无法超过 49。', reason:'搜索空间持续缩小，同时不会漏掉可能更优的短板组合。', effect:'答案保持 49。', codeLine:'return best', bars:barValues([1,8,6,2,5,4,8,3,7],[],[1,8],{}), answer:'49' }
] }

const LC42 = { id:'LC-42', title:'接雨水', difficulty:'Hard', kind:'bars', summary:'维护左右最高柱，短边决定当前可接水量。', nodes:[], steps:[
  { phase:'init', headline:'双指针从两端出发', log:'height=[0,1,0,2,1,0,1,3,2,1,2,1]，left=0，right=11。', reason:'短边一侧的水量可以被确定，长边不用急着移动。', effect:'leftMax=0, rightMax=0, water=0。', codeLine:'while (left < right)', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[0,11],[],{0:'L',11:'R'}), variables:[V('leftMax',0),V('rightMax',0),V('water',0)] },
  { phase:'scan', headline:'处理左侧 index=0', log:'height[0]=0，不能接水，leftMax 仍为 0。', reason:'当前柱子等于左侧最高边界，水深为 0。', effect:'left 右移到 1。', codeLine:'leftMax = max(leftMax, height[left]); left++', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[1,11],[],{1:'L',11:'R'}), variables:[V('leftMax',1),V('rightMax',0),V('water',0)] },
  { phase:'scan', headline:'处理右侧 index=11', log:'height[11]=1，建立 rightMax=1。', reason:'两侧相等时可以先更新右边界，让后续短边判断更明确。', effect:'right 左移到 10。', codeLine:'rightMax = max(rightMax, height[right]); right--', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[1,10],[],{1:'L',10:'R'}), variables:[V('leftMax',1),V('rightMax',1),V('water',0)] },
  { phase:'water', headline:'index=2 接到 1 格水', log:'height[2]=0，左侧最高为 1，右侧边界足够高。', reason:'当前位置的水深 = leftMax - height[2] = 1。', effect:'water=1。', codeLine:'water += leftMax - height[left]', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[2,10],[2],{2:'L',10:'R'}).map(b=>Object.assign(b,{waterDepth:({2:1})[b.index]||0})), variables:[V('leftMax',1),V('rightMax',2),V('water',1)] },
  { phase:'wall', headline:'index=3 升高左边界', log:'height[3]=2，高于 leftMax=1，形成新的左墙。', reason:'柱子本身高于边界时不能接水，只更新 leftMax。', effect:'leftMax=2，left=4。', codeLine:'leftMax = height[left]', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[3,10],[],{3:'L',10:'R'}), variables:[V('leftMax',2),V('rightMax',2),V('water',1)] },
  { phase:'water', headline:'index=4 接 1 格，index=5 接 2 格', log:'height[4]=1 能接 1；height[5]=0 能接 2。', reason:'左墙高度为 2，右侧仍有不低于 2 的边界。', effect:'water 从 1 累加到 4。', codeLine:'water += leftMax - height[left]', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[5,10],[2,4,5],{5:'L',10:'R'}).map(b=>Object.assign(b,{waterDepth:({2:1,4:1,5:2})[b.index]||0})), variables:[V('leftMax',2),V('rightMax',2),V('water',4)] },
  { phase:'water', headline:'index=6 再接 1 格水', log:'height[6]=1，仍低于 leftMax=2。', reason:'这个凹槽的水深为 1。', effect:'water=5，left 移向最高柱 3。', codeLine:'water += leftMax - height[left]', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[6,10],[2,4,5,6],{6:'L',10:'R'}).map(b=>Object.assign(b,{waterDepth:({2:1,4:1,5:2,6:1})[b.index]||0})), variables:[V('leftMax',2),V('rightMax',2),V('water',5)] },
  { phase:'right', headline:'右侧 index=9 接 1 格水', log:'最高柱 3 已经在中间，右侧短边开始处理 index=9。', reason:'rightMax=2，height[9]=1，因此水深为 1。', effect:'water=6。', codeLine:'water += rightMax - height[right]', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[7,9],[2,4,5,6,9],{7:'L',9:'R'}).map(b=>Object.assign(b,{waterDepth:({2:1,4:1,5:2,6:1,9:1})[b.index]||0})), variables:[V('leftMax',3),V('rightMax',2),V('water',6)] },
  { phase:'finish', headline:'所有位置处理完成', log:'双指针相遇，每个位置只计算一次。', reason:'对每个位置，较短边界一旦确定，水量就不会再变化。', effect:'最终答案 water=6。', codeLine:'return water', bars:barValues([0,1,0,2,1,0,1,3,2,1,2,1],[],[2,4,5,6,9],{}).map(b=>Object.assign(b,{waterDepth:({2:1,4:1,5:2,6:1,9:1})[b.index]||0})), answer:'6', variables:[V('water',6)] }
] }

const LC3 = { id:'LC-3', title:'无重复字符的最长子串', difficulty:'Medium', kind:'array', summary:'滑动窗口维护无重复字符。', nodes:[], steps:[
  { phase:'init', headline:'窗口从空开始', log:'字符串 abcabcbb，left=0，right 从左到右扫描。', reason:'窗口内必须保持字符不重复。', effect:'seen={}，best=0。', codeLine:'while (right < s.length)', arrays:[A(['a','b','c','a','b','c','b','b'], { label:'s', pointers:{ left:0, right:0 }, window:{left:0,right:0,label:'window'} })], variables:[V('seen','{}'),V('best',0)] },
  { phase:'expand', headline:'扩张到 abc', log:'a、b、c 都不重复，窗口长度变成 3。', reason:'没有冲突时持续右扩。', effect:'best=3。', codeLine:'right++; best = max(best, right-left)', arrays:[A(['a','b','c','a','b','c','b','b'], { label:'s', pointers:{ left:0, right:2 }, window:{left:0,right:2,label:'unique'}, answer:[0,1,2] })], variables:[V('seen','{a,b,c}'),V('best',3)] },
  { phase:'shrink', headline:'遇到重复 a，左边界右移', log:'right=3 又遇到 a，需要移除旧的 a。', reason:'窗口不能包含两个 a。', effect:'left 从 0 移到 1。', codeLine:'while (window[c] > 1) left++', arrays:[A(['a','b','c','a','b','c','b','b'], { label:'s', pointers:{ left:1, right:3 }, muted:[0], highlight:[3], window:{left:1,right:3,label:'shrink'} })], variables:[V('best',3)] },
  { phase:'finish', headline:'扫描结束', log:'所有右端点处理完成，最长无重复子串长度为 3。', reason:'每个字符最多进出窗口一次。', effect:'答案为 3。', codeLine:'return best', arrays:[A(['a','b','c','a','b','c','b','b'], { label:'s', answer:[0,1,2] })], answer:'3' }
] }

const LC560 = { id:'LC-560', title:'和为 K 的子数组', difficulty:'Medium', kind:'array', summary:'前缀和 + 哈希计数。', nodes:[], steps:[
  { phase:'init', headline:'prefix 计数初始化', log:'k=2，count[0]=1 表示空前缀。', reason:'如果当前 prefix 本身等于 k，也能被统计。', effect:'sum=0, ans=0。', codeLine:'map.set(0, 1)', arrays:[A([1,1,1], { label:'nums' }), A([0], { id:'prefix', label:'prefix seen', highlight:[0] })], variables:[V('k',2),V('sum',0),V('ans',0),V('map','{0:1}')] },
  { phase:'scan', headline:'处理第 1 个 1', log:'sum=1，需要找 sum-k=-1，找不到。', reason:'没有旧前缀能和当前前缀形成区间和 2。', effect:'map={0:1,1:1}。', codeLine:'ans += map.get(sum-k) || 0', arrays:[A([1,1,1], { label:'nums', pointers:{ i:0 }, highlight:[0] }), A([0,1], { id:'prefix', label:'prefix seen', highlight:[1] })], variables:[V('sum',1),V('ans',0),V('map','{0:1,1:1}')] },
  { phase:'hit', headline:'处理第 2 个 1，找到一个区间', log:'sum=2，需要找 0，map[0]=1。', reason:'prefix[2] - prefix[0] = 2。', effect:'ans=1。', codeLine:'ans += map.get(0)', arrays:[A([1,1,1], { label:'nums', pointers:{ i:1 }, answer:[0,1] }), A([0,1,2], { id:'prefix', label:'prefix seen', highlight:[0,2] })], variables:[V('sum',2),V('ans',1)] },
  { phase:'finish', headline:'处理第 3 个 1，答案变 2', log:'sum=3，需要找 1，map[1]=1。', reason:'区间 [1,2] 的和也是 2。', effect:'ans=2。', codeLine:'return ans', arrays:[A([1,1,1], { label:'nums', answer:[0,1,2] }), A([0,1,2,3], { id:'prefix', label:'prefix seen' })], variables:[V('ans',2)], answer:'2' }
] }

const LC739 = { id:'LC-739', title:'每日温度', difficulty:'Medium', kind:'array', summary:'单调递减栈保存等待更暖天的下标。', nodes:[], steps:[
  { phase:'init', headline:'栈保存等待更暖的下标', log:'T=[73,74,75,71,69,72,76,73]，ans 初始化为全 0。', reason:'还没找到更暖天的下标先入栈等待。', effect:'stack=[]，i=0。', codeLine:'const stack = []', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', pointers:{ i:0 }, highlight:[0] }), A([0,0,0,0,0,0,0,0], { id:'ans', label:'ans' })], stack:[], hasStack:true, variables:[V('i',0),V('stack','[]')] },
  { phase:'pop', headline:'74 结算 73', log:'74 > 73，说明第 0 天等了 1 天。', reason:'新温度是栈顶下标右侧第一个更高温。', effect:'ans[0]=1，然后 1 入栈。', codeLine:'ans[j] = i - j', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', pointers:{ i:1 }, answer:[0], highlight:[1] }), A([1,0,0,0,0,0,0,0], { id:'ans', label:'ans', answer:[0] })], stack:[{id:'s1',label:'1:74',highlight:true}], hasStack:true, variables:[V('ans[0]',1)] },
  { phase:'pop', headline:'75 继续结算 74', log:'75 > 74，index 1 也等到了更暖的一天。', reason:'单调栈栈顶被更高温打破时弹出。', effect:'ans[1]=1，2:75 入栈。', codeLine:'while (T[i] > T[stack.top()]) pop', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', pointers:{ i:2 }, answer:[0,1], highlight:[2] }), A([1,1,0,0,0,0,0,0], { id:'ans', label:'ans', answer:[0,1] })], stack:[{id:'s2',label:'2:75',highlight:true}], hasStack:true },
  { phase:'push', headline:'71、69 暂时入栈等待', log:'71 和 69 都低于栈顶 75，无法结算 75。', reason:'栈保持从底到顶温度递减：75,71,69。', effect:'stack=[2,3,4]。', codeLine:'stack.push(i)', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', pointers:{ i:4 }, highlight:[3,4] }), A([1,1,0,0,0,0,0,0], { id:'ans', label:'ans' })], stack:[{id:'s2',label:'2:75'},{id:'s3',label:'3:71'},{id:'s4',label:'4:69',highlight:true}], hasStack:true, variables:[V('stack','[2,3,4]')] },
  { phase:'pop', headline:'72 连续结算 69 和 71', log:'72 > 69，弹出 4；72 > 71，继续弹出 3。', reason:'一次新高温可能解决多个较低等待项。', effect:'ans[4]=1，ans[3]=2。', codeLine:'while (T[i] > T[stack.top()]) pop', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', pointers:{ i:5 }, answer:[3,4], highlight:[5] }), A([1,1,0,2,1,0,0,0], { id:'ans', label:'ans', answer:[3,4] })], stack:[{id:'s2',label:'2:75'},{id:'s5',label:'5:72',highlight:true}], hasStack:true, variables:[V('ans[3]',2),V('ans[4]',1)] },
  { phase:'pop', headline:'76 结算 72 和 75', log:'76 > 72，弹出 5；76 > 75，弹出 2。', reason:'76 是目前遇到的最高温，解决所有比它低的等待项。', effect:'ans[5]=1，ans[2]=4。', codeLine:'ans[j] = i - j', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', pointers:{ i:6 }, answer:[2,5], highlight:[6] }), A([1,1,4,2,1,1,0,0], { id:'ans', label:'ans', answer:[2,5] })], stack:[{id:'s6',label:'6:76',highlight:true}], hasStack:true, variables:[V('ans[2]',4),V('ans[5]',1)] },
  { phase:'push', headline:'73 入栈但无法结算 76', log:'最后一天 73 低于 76，只能入栈。', reason:'右侧已经没有更高温，栈中剩余下标答案保持 0。', effect:'stack=[6,7]。', codeLine:'stack.push(i)', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', pointers:{ i:7 }, highlight:[7] }), A([1,1,4,2,1,1,0,0], { id:'ans', label:'ans' })], stack:[{id:'s6',label:'6:76'},{id:'s7',label:'7:73',highlight:true}], hasStack:true },
  { phase:'finish', headline:'剩余下标没有更暖天', log:'6 和 7 右侧没有更高温，答案保持 0。', reason:'扫描结束后还在栈里的下标都没有等待到更暖的一天。', effect:'ans=[1,1,4,2,1,1,0,0]。', codeLine:'return ans', arrays:[A([73,74,75,71,69,72,76,73], { label:'T', answer:[0,1,2,3,4,5,6,7] }), A([1,1,4,2,1,1,0,0], { id:'ans', label:'ans', answer:[0,1,2,3,4,5,6,7] })], stack:[], hasStack:true, answer:'[1,1,4,2,1,1,0,0]' }
] }

const LC75 = { id:'LC-75', title:'颜色分类', difficulty:'Medium', kind:'array', summary:'荷兰国旗：0 放左边，2 放右边，1 留中间。', nodes:[], steps:[
  { phase:'init', headline:'三指针划分区域', log:'low 左侧都是 0，high 右侧都是 2，i 扫描未知区。', reason:'每次交换都会扩大一个确定区域。', effect:'low=0,i=0,high=5。', codeLine:'let low=0, i=0, high=n-1', arrays:[A([2,0,2,1,1,0], { pointers:{ low:0, i:0, high:5 }, highlight:[0,5] })] },
  { phase:'swap2', headline:'遇到 2，交换到右侧', log:'nums[i]=2，与 high 位置交换，high 左移。', reason:'2 应该属于右侧区域。', effect:'数组变为 [0,0,2,1,1,2]，high=4，i 不动继续检查。', codeLine:'swap(nums[i], nums[high--])', arrays:[A([0,0,2,1,1,2], { pointers:{ low:0, i:0, high:4 }, answer:[5], highlight:[0] })] },
  { phase:'swap0', headline:'遇到 0，交换到左侧', log:'nums[i]=0，与 low 交换，low 和 i 同时右移。', reason:'0 应该属于左侧区域。', effect:'左侧确定两个 0。', codeLine:'swap(nums[i++], nums[low++])', arrays:[A([0,0,2,1,1,2], { pointers:{ low:2, i:2, high:4 }, answer:[0,1,5] })] },
  { phase:'finish', headline:'中间自然都是 1', log:'剩余交换把 2 放到右侧，中间留下 1。', reason:'三段区域最终覆盖整个数组。', effect:'排序完成。', codeLine:'return nums', arrays:[A([0,0,1,1,2,2], { answer:[0,1,2,3,4,5] })], answer:'[0,0,1,1,2,2]' }
] }

const LC35 = { id:'LC-35', title:'搜索插入位置', difficulty:'Easy', kind:'array', summary:'lower_bound 二分：找第一个 >= target 的位置。', nodes:[], steps:[
  { phase:'init', headline:'定义左闭右闭区间', log:'target=5，left=0,right=3。', reason:'每一步排除一半搜索空间。', effect:'mid=(0+3)//2=1。', codeLine:'while (left <= right)', arrays:[A([1,3,5,6], { pointers:{ left:0, mid:1, right:3 }, highlight:[1] })], variables:[V('target',5)] },
  { phase:'right', headline:'nums[mid]=3 小于 target', log:'3 < 5，答案不可能在 mid 左边。', reason:'数组有序，mid 及其左侧都太小。', effect:'left=2。', codeLine:'left = mid + 1', arrays:[A([1,3,5,6], { pointers:{ left:2, mid:2, right:3 }, muted:[0,1], highlight:[2] })] },
  { phase:'hit', headline:'命中 target', log:'nums[2]=5，返回 2。', reason:'找到等于 target 的位置。', effect:'插入位置就是当前下标。', codeLine:'return mid', arrays:[A([1,3,5,6], { pointers:{ mid:2 }, answer:[2] })], answer:'2' }
] }

const LC53 = { id:'LC-53', title:'最大子数组和', difficulty:'Medium', kind:'array', summary:'Kadane：当前和为负就重开。', nodes:[], steps:[
  { phase:'init', headline:'定义 dp', log:'cur 表示以当前位置结尾的最大子数组和。', reason:'每个位置只有“接上前面”或“从自己重开”两种选择。', effect:'cur=best=nums[0]=-2。', codeLine:'cur = best = nums[0]', arrays:[A([-2,1,-3,4,-1,2,1,-5,4], { pointers:{ i:0 }, highlight:[0] })], variables:[V('cur',-2),V('best',-2)] },
  { phase:'restart', headline:'在 1 处重开', log:'max(1, -2+1)=1。', reason:'前面的负数会拖累当前子数组。', effect:'cur=1,best=1。', codeLine:'cur = max(nums[i], cur + nums[i])', arrays:[A([-2,1,-3,4,-1,2,1,-5,4], { pointers:{ i:1 }, answer:[1] })], variables:[V('cur',1),V('best',1)] },
  { phase:'extend', headline:'从 4 开始形成最佳段', log:'在 4 处重开，随后接上 -1,2,1。', reason:'这段累积达到最大 6。', effect:'best=6。', codeLine:'best = max(best, cur)', arrays:[A([-2,1,-3,4,-1,2,1,-5,4], { pointers:{ i:6 }, answer:[3,4,5,6] })], variables:[V('cur',6),V('best',6)] },
  { phase:'finish', headline:'返回最大和', log:'后续 -5 会降低 cur，最后 4 也不能超过 6。', reason:'best 已记录全局最优。', effect:'答案 6。', codeLine:'return best', arrays:[A([-2,1,-3,4,-1,2,1,-5,4], { answer:[3,4,5,6] })], answer:'6' }
] }

const LC238 = { id:'LC-238', title:'除自身以外数组的乘积', difficulty:'Medium', kind:'array', summary:'前缀乘积 × 后缀乘积，不能用除法。', nodes:[], steps:[
  { phase:'left', headline:'左乘积扫描', log:'answer[i] 先存 i 左侧所有数的乘积。', reason:'每个位置需要排除自己，只能拆成左侧和右侧两部分。', effect:'left pass 得到 [1,1,2,6]。', codeLine:'ans[i] = prefix; prefix *= nums[i]', arrays:[A([1,2,3,4], { label:'nums' }), A([1,1,2,6], { id:'ans', label:'ans left', highlight:[0,1,2,3] })], variables:[V('prefix','24 after pass')] },
  { phase:'right', headline:'右乘积回扫', log:'从右向左维护 suffix，并乘进 ans[i]。', reason:'ans[i] 左侧乘积 × 右侧乘积。', effect:'处理 i=3 后 suffix=4。', codeLine:'ans[i] *= suffix; suffix *= nums[i]', arrays:[A([1,2,3,4], { label:'nums', pointers:{ i:3 }, highlight:[3] }), A([1,1,2,6], { id:'ans', label:'ans', highlight:[3] })], variables:[V('suffix',4)] },
  { phase:'finish', headline:'得到完整结果', log:'两趟扫描后答案为 [24,12,8,6]。', reason:'每个位置都同时拿到了左右两侧乘积。', effect:'返回 ans。', codeLine:'return ans', arrays:[A([1,2,3,4], { label:'nums' }), A([24,12,8,6], { id:'ans', label:'ans', answer:[0,1,2,3] })], answer:'[24,12,8,6]' }
] }

const LC239 = { id:'LC-239', title:'滑动窗口最大值', difficulty:'Hard', kind:'array', summary:'单调队列保存窗口内可能成为最大值的下标。', nodes:[], steps:[
  { phase:'init', headline:'窗口大小 k=3', log:'队列从大到小保存候选下标。', reason:'队首永远是当前窗口最大值。', effect:'准备扫描 nums。', codeLine:'deque = []', arrays:[A([1,3,-1,-3,5,3,6,7], { pointers:{ i:0 }, window:{left:0,right:0,label:'k=3'} })], queue:[] },
  { phase:'push', headline:'3 淘汰 1', log:'3 比队尾 1 大，1 不可能再成为最大值。', reason:'更靠右且更大的元素会支配旧元素。', effect:'deque=[1]。', codeLine:'while deque tail < nums[i] pop', arrays:[A([1,3,-1,-3,5,3,6,7], { pointers:{ i:1 }, highlight:[1], window:{left:0,right:1,label:'building'} })], queue:['1:3'] },
  { phase:'output', headline:'第一个窗口输出 3', log:'窗口 [1,3,-1] 形成，队首为 3。', reason:'队首是单调队列最大值。', effect:'ans=[3]。', codeLine:'ans.push(nums[deque[0]])', arrays:[A([1,3,-1,-3,5,3,6,7], { pointers:{ i:2 }, window:{left:0,right:2,label:'window'}, answer:[1] })], queue:['1:3','2:-1'], variables:[V('ans','[3]')] },
  { phase:'finish', headline:'持续滑动', log:'5、6、7 会依次淘汰较小候选。', reason:'每个元素最多进队出队一次。', effect:'最终答案 [3,3,5,5,6,7]。', codeLine:'return ans', arrays:[A([1,3,-1,-3,5,3,6,7], { answer:[1,1,4,4,6,7] }), A([3,3,5,5,6,7], { id:'ans', label:'ans', answer:[0,1,2,3,4,5] })], answer:'[3,3,5,5,6,7]' }
] }

const TREE_BASE = {
  nodes:[tNode('4',4,0),tNode('2',2,1),tNode('7',7,1),tNode('1',1,2),tNode('3',3,2),tNode('6',6,2),tNode('9',9,2)],
  edges:[tEdge('4','2','L'),tEdge('4','7','R'),tEdge('2','1','L'),tEdge('2','3','R'),tEdge('7','6','L'),tEdge('7','9','R')]
}
const LC94 = { id:'LC-94', title:'二叉树的中序遍历', difficulty:'Easy', kind:'tree', summary:'左子树 → 根 → 右子树。', nodes:[], steps:[
  { phase:'call', headline:'递归进入根节点 4', log:'中序遍历先处理左子树。', reason:'BST 的中序结果会递增。', effect:'递归栈压入 inorder(4)。', codeLine:'inorder(root.left)', tree:{nodes:[tNode('4',4,0,true),tNode('2',2,1),tNode('7',7,1),tNode('1',1,2),tNode('3',3,2),tNode('6',6,2),tNode('9',9,2)],edges:TREE_BASE.edges}, callStack:['inorder(4)'] },
  { phase:'left', headline:'一路向左到 1', log:'访问 4 的左 2，再访问 2 的左 1。', reason:'中序的第一个输出来自最左节点。', effect:'当前 active=1。', codeLine:'inorder(node.left)', tree:{nodes:[tNode('4',4,0),tNode('2',2,1,true),tNode('7',7,1),tNode('1',1,2,true),tNode('3',3,2),tNode('6',6,2),tNode('9',9,2)],edges:TREE_BASE.edges}, callStack:['inorder(4)','inorder(2)','inorder(1)'] },
  { phase:'visit', headline:'输出 1、2、3', log:'1 没有左子树，访问 1；回到 2，访问 2；再访问右子树 3。', reason:'递归返回点就是“根”的访问时机。', effect:'ans=[1,2,3]。', codeLine:'ans.push(node.val)', tree:{nodes:[tNode('4',4,0),tNode('2',2,1,true,true),tNode('7',7,1),tNode('1',1,2,false,true),tNode('3',3,2,false,true),tNode('6',6,2),tNode('9',9,2)],edges:TREE_BASE.edges}, answer:'[1,2,3]', callStack:['inorder(4)'] },
  { phase:'finish', headline:'访问根和右子树', log:'访问 4 后，再按同样规则遍历 7 的左、根、右。', reason:'中序规则递归适用于每棵子树。', effect:'ans=[1,2,3,4,6,7,9]。', codeLine:'return ans', tree:{nodes:[tNode('4',4,0,false,true),tNode('2',2,1,false,true),tNode('7',7,1,false,true),tNode('1',1,2,false,true),tNode('3',3,2,false,true),tNode('6',6,2,false,true),tNode('9',9,2,false,true)],edges:TREE_BASE.edges}, answer:'[1,2,3,4,6,7,9]' }
] }
const LC104 = { id:'LC-104', title:'二叉树的最大深度', difficulty:'Easy', kind:'tree', summary:'深度 = max(左子树深度, 右子树深度) + 1。', nodes:[], steps:[
  { phase:'define', headline:'定义递归函数', log:'maxDepth(node) 返回以 node 为根的最大深度。', reason:'先把函数语义定义清楚，递归才不会乱。', effect:'空节点返回 0。', codeLine:'if (!root) return 0', tree:TREE_BASE, callStack:['maxDepth(4)'] },
  { phase:'bottom', headline:'叶子节点深度为 1', log:'1、3、6、9 都没有子节点。', reason:'max(0,0)+1=1。', effect:'叶子层标记完成。', codeLine:'return max(left, right) + 1', tree:{nodes:TREE_BASE.nodes.map(n=>Object.assign({},n,{done:n.depth===2})),edges:TREE_BASE.edges}, variables:[V('leaf depth',1)] },
  { phase:'merge', headline:'合并到父节点', log:'2 的左右深度都是 1，所以 2 的深度为 2。', reason:'父节点深度取左右较大值再加 1。', effect:'2 和 7 的深度为 2。', codeLine:'max(1,1)+1', tree:{nodes:TREE_BASE.nodes.map(n=>Object.assign({},n,{done:n.depth>=1,active:n.id==='2'})),edges:TREE_BASE.edges}, variables:[V('depth(2)',2),V('depth(7)',2)] },
  { phase:'finish', headline:'根节点得到答案', log:'根 4 的左右深度都是 2。', reason:'max(2,2)+1=3。', effect:'最大深度为 3。', codeLine:'return 3', tree:{nodes:TREE_BASE.nodes.map(n=>Object.assign({},n,{done:true})),edges:TREE_BASE.edges}, answer:'3' }
] }
const LC226 = { id:'LC-226', title:'翻转二叉树', difficulty:'Easy', kind:'tree', summary:'每个节点交换左右子树。', nodes:[], steps:[
  { phase:'enter', headline:'进入根节点 4', log:'先看根节点，再递归处理左右子树。', reason:'翻转二叉树可以用前序递归：先交换当前节点的左右孩子。', effect:'调用栈 push invert(4)。', codeLine:'TreeNode* invertTree(TreeNode* root)', tree:{nodes:[tNode('4',4,0,true),tNode('2',2,1),tNode('7',7,1),tNode('1',1,2),tNode('3',3,2),tNode('6',6,2),tNode('9',9,2)],edges:TREE_BASE.edges}, callStack:['invert(4)'] },
  { phase:'swap', headline:'交换根节点左右孩子', log:'4 的左子树 2 和右子树 7 互换。', reason:'当前节点交换完成后，整棵树的左右大方向已经翻转。', effect:'4.left=7，4.right=2。', codeLine:'swap(root.left, root.right)', tree:{nodes:[tNode('4',4,0,true),tNode('7',7,1),tNode('2',2,1),tNode('9',9,2),tNode('6',6,2),tNode('3',3,2),tNode('1',1,2)],edges:[tEdge('4','7'),tEdge('4','2'),tEdge('7','9'),tEdge('7','6'),tEdge('2','3'),tEdge('2','1')]}, callStack:['invert(4)'] },
  { phase:'left', headline:'递归处理新的左子树 7', log:'进入节点 7，交换 9 和 6。', reason:'每棵子树仍然是同一个问题。', effect:'7.left=9，7.right=6。', codeLine:'invertTree(root.left)', tree:{nodes:[tNode('4',4,0),tNode('7',7,1,true),tNode('2',2,1),tNode('9',9,2),tNode('6',6,2),tNode('3',3,2),tNode('1',1,2)],edges:[tEdge('4','7'),tEdge('4','2'),tEdge('7','9'),tEdge('7','6'),tEdge('2','3'),tEdge('2','1')]}, callStack:['invert(4)','invert(7)'] },
  { phase:'leaf', headline:'叶子 9 和 6 返回', log:'9、6 没有孩子，交换空指针后直接返回。', reason:'空节点或叶子节点是递归的终止条件。', effect:'节点 7 的子树完成。', codeLine:'if (!root) return nullptr', tree:{nodes:[tNode('4',4,0),tNode('7',7,1,false,true),tNode('2',2,1),tNode('9',9,2,false,true),tNode('6',6,2,false,true),tNode('3',3,2),tNode('1',1,2)],edges:[tEdge('4','7'),tEdge('4','2'),tEdge('7','9'),tEdge('7','6'),tEdge('2','3'),tEdge('2','1')]}, callStack:['invert(4)'] },
  { phase:'right', headline:'递归处理新的右子树 2', log:'进入节点 2，交换 3 和 1。', reason:'右子树也独立执行同样的交换逻辑。', effect:'2.left=3，2.right=1。', codeLine:'invertTree(root.right)', tree:{nodes:[tNode('4',4,0),tNode('7',7,1,false,true),tNode('2',2,1,true),tNode('9',9,2,false,true),tNode('6',6,2,false,true),tNode('3',3,2),tNode('1',1,2)],edges:[tEdge('4','7'),tEdge('4','2'),tEdge('7','9'),tEdge('7','6'),tEdge('2','3'),tEdge('2','1')]}, callStack:['invert(4)','invert(2)'] },
  { phase:'return', headline:'子树全部返回到根', log:'2 的叶子 3、1 返回后，根节点 4 的左右子树都翻转完成。', reason:'后序返回时，每棵子树都已经满足翻转定义。', effect:'整棵树完成。', codeLine:'return root', tree:{nodes:[tNode('4',4,0,true,true),tNode('7',7,1,false,true),tNode('2',2,1,false,true),tNode('9',9,2,false,true),tNode('6',6,2,false,true),tNode('3',3,2,false,true),tNode('1',1,2,false,true)],edges:[tEdge('4','7'),tEdge('4','2'),tEdge('7','9'),tEdge('7','6'),tEdge('2','3'),tEdge('2','1')]}, callStack:['invert(4)'] },
  { phase:'finish', headline:'翻转完成', log:'最终结构：4 的左边是 7，右边是 2；每个子节点也左右互换。', reason:'递归覆盖所有非空节点。', effect:'返回新的根 4。', codeLine:'return root', tree:{nodes:[tNode('4',4,0,false,true),tNode('7',7,1,false,true),tNode('2',2,1,false,true),tNode('9',9,2,false,true),tNode('6',6,2,false,true),tNode('3',3,2,false,true),tNode('1',1,2,false,true)],edges:[tEdge('4','7'),tEdge('4','2'),tEdge('7','9'),tEdge('7','6'),tEdge('2','3'),tEdge('2','1')]}, answer:'root=4' }
] }

const LC102 = { id:'LC-102', title:'二叉树的层序遍历', difficulty:'Medium', kind:'tree', summary:'BFS 队列逐层出队。', nodes:[], steps:[
  { phase:'init', headline:'根节点入队', log:'从根 4 开始，队列保存下一批待访问节点。', reason:'层序遍历天然使用队列。', effect:'queue=[4]。', codeLine:'queue.push(root)', tree:{nodes:TREE_BASE.nodes.map(n=>Object.assign({},n,{queued:n.id==='4'})),edges:TREE_BASE.edges}, queue:['4'] },
  { phase:'level', headline:'处理第 0 层', log:'弹出 4，并把 2、7 入队。', reason:'一层的长度在循环开始时固定。', effect:'ans=[[4]], queue=[2,7]。', codeLine:'for size in queue.length', tree:{nodes:TREE_BASE.nodes.map(n=>Object.assign({},n,{active:n.id==='4',queued:n.depth===1,done:n.id==='4'})),edges:TREE_BASE.edges}, queue:['2','7'], answer:'[[4]]' },
  { phase:'level', headline:'处理第 1 层', log:'弹出 2 和 7，把下一层节点入队。', reason:'按层批量处理可以自然分组。', effect:'ans=[[4],[2,7]]。', codeLine:'level.push(node.val)', tree:{nodes:TREE_BASE.nodes.map(n=>Object.assign({},n,{done:n.depth<=1,queued:n.depth===2})),edges:TREE_BASE.edges}, queue:['1','3','6','9'], answer:'[[4],[2,7]]' },
  { phase:'finish', headline:'处理叶子层', log:'最后一层全部出队后队列为空。', reason:'所有节点都被访问一次。', effect:'层序遍历完成。', codeLine:'return ans', tree:{nodes:TREE_BASE.nodes.map(n=>Object.assign({},n,{done:true})),edges:TREE_BASE.edges}, answer:'[[4],[2,7],[1,3,6,9]]' }
] }

const LC200 = { id:'LC-200', title:'岛屿数量', difficulty:'Medium', kind:'graph', summary:'网格 DFS/BFS，把相连陆地染色。', nodes:[], steps:[
  { phase:'scan', headline:'扫描网格寻找陆地', log:'遇到第一个 1，岛屿数量 +1。', reason:'每次从未访问陆地出发，会覆盖一个完整连通块。', effect:'islands=1。', codeLine:'if grid[r][c] == 1: dfs(r,c)', matrix:{label:'grid', rows:[[1,1,0,0],[1,0,0,1],[0,0,1,1]], active:['0:0']}, variables:[V('islands',1)] },
  { phase:'flood', headline:'DFS 淹没相邻陆地', log:'从 (0,0) 扩展到 (0,1)、(1,0)。', reason:'上下左右相邻的 1 属于同一个岛。', effect:'第一座岛标记完成。', codeLine:'grid[r][c] = 0; dfs(neighbor)', matrix:{label:'grid', rows:[[1,1,0,0],[1,0,0,1],[0,0,1,1]], visited:['0:0','0:1','1:0']}, callStack:['dfs(0,0)','dfs(0,1)','dfs(1,0)'], variables:[V('islands',1)] },
  { phase:'scan', headline:'发现第二座岛', log:'继续扫描，在右侧发现新的未访问陆地。', reason:'它与第一座岛不相连。', effect:'islands=2。', codeLine:'count++', matrix:{label:'grid', rows:[[1,1,0,0],[1,0,0,1],[0,0,1,1]], visited:['0:0','0:1','1:0'], active:['1:3']}, variables:[V('islands',2)] },
  { phase:'finish', headline:'扫描结束', log:'右侧连通块全部标记，最终岛屿数为 2。', reason:'每块陆地只会被访问一次。', effect:'返回 2。', codeLine:'return islands', matrix:{label:'grid', rows:[[1,1,0,0],[1,0,0,1],[0,0,1,1]], visited:['0:0','0:1','1:0','1:3','2:2','2:3']}, answer:'2' }
] }
const LC994 = { id:'LC-994', title:'腐烂的橘子', difficulty:'Medium', kind:'graph', summary:'多源 BFS 按分钟扩散腐烂。', nodes:[], steps:[
  { phase:'init', headline:'所有腐烂橘子入队', log:'值 2 是腐烂源，值 1 是新鲜橘子。', reason:'多源 BFS 保证最早腐烂时间。', effect:'queue=[(0,0)]。', codeLine:'queue.push(all rotten)', matrix:{label:'grid', rows:[[2,1,1],[1,1,0],[0,1,1]], active:['0:0']}, queue:['(0,0)'], variables:[V('minute',0)] },
  { phase:'spread', headline:'第 1 分钟扩散', log:'(0,0) 使 (0,1)、(1,0) 腐烂。', reason:'同一层的扩散都发生在同一分钟。', effect:'minute=1。', codeLine:'for current level: rot neighbors', matrix:{label:'grid', rows:[[2,2,1],[2,1,0],[0,1,1]], active:['0:1','1:0'], visited:['0:0']}, queue:['(0,1)','(1,0)'], variables:[V('minute',1)] },
  { phase:'spread', headline:'继续按层扩散', log:'新的腐烂橘子继续感染相邻新鲜橘子。', reason:'BFS 层数就是分钟数。', effect:'minute 增长。', codeLine:'minutes++', matrix:{label:'grid', rows:[[2,2,2],[2,2,0],[0,1,1]], active:['0:2','1:1'], visited:['0:0','0:1','1:0']}, queue:['(0,2)','(1,1)'], variables:[V('minute',2)] },
  { phase:'finish', headline:'所有橘子腐烂', log:'最后一批新鲜橘子也被感染。', reason:'没有剩余 1，返回分钟数。', effect:'答案 4。', codeLine:'return fresh == 0 ? minutes : -1', matrix:{label:'grid', rows:[[2,2,2],[2,2,0],[0,2,2]], visited:['0:0','0:1','0:2','1:0','1:1','2:1','2:2']}, answer:'4' }
] }
const LC207 = { id:'LC-207', title:'课程表', difficulty:'Medium', kind:'graph', summary:'拓扑排序：入度为 0 的课程可以先学。', nodes:[], steps:[
  { phase:'init', headline:'建立依赖图和入度', log:'示例包含 5 门课：0 可以先学，1→2→3→1 构成一个隐藏环。', reason:'拓扑排序用队列保存入度为 0 的课程。', effect:'queue=[0]，learned=0。', codeLine:'indegree[next]++', graph:{nodes:[gNode('0','0',false,false,true),gNode('1','1'),gNode('2','2'),gNode('3','3'),gNode('4','4')],edges:[gEdge('0','1',false,'',true),gEdge('0','4',false,'',true),gEdge('1','2',false,'',true),gEdge('2','3',false,'',true),gEdge('3','1',false,'cycle',true)]}, queue:['0'], variables:[V('indegree','[0,2,1,1,1]'),V('learned',0)] },
  { phase:'pop', headline:'学习课程 0', log:'弹出 0，降低 1 和 4 的入度。', reason:'只有学完前置课，后续课程的入度才能减少。', effect:'4 入度降到 0，1 仍然还有来自 3 的依赖。', codeLine:'for next of graph[cur]: indegree[next]--', graph:{nodes:[gNode('0','0',true,true),gNode('1','1'),gNode('2','2'),gNode('3','3'),gNode('4','4',false,false,true)],edges:[gEdge('0','1',true,'',true),gEdge('0','4',true,'',true),gEdge('1','2',false,'',true),gEdge('2','3',false,'',true),gEdge('3','1',false,'cycle',true)]}, queue:['4'], variables:[V('indegree','[0,1,1,1,0]'),V('learned',1)] },
  { phase:'pop', headline:'学习课程 4', log:'4 没有后续课程，队列变空。', reason:'没有新节点入队时，需要检查是否还有未学课程。', effect:'learned=2。', codeLine:'cur = queue.shift()', graph:{nodes:[gNode('0','0',false,true),gNode('1','1'),gNode('2','2'),gNode('3','3'),gNode('4','4',true,true)],edges:[gEdge('0','1',false,'',true),gEdge('0','4',false,'',true),gEdge('1','2',false,'',true),gEdge('2','3',false,'',true),gEdge('3','1',false,'cycle',true)]}, queue:[], variables:[V('indegree','[0,1,1,1,0]'),V('learned',2)] },
  { phase:'stuck', headline:'队列为空但还有课程未学', log:'课程 1、2、3 的入度都不是 0，拓扑排序卡住。', reason:'如果图中存在环，环内节点永远等不到入度降为 0。', effect:'检测到 1→2→3→1 环。', codeLine:'while queue not empty ...', graph:{nodes:[gNode('0','0',false,true),gNode('1','1',true,false),gNode('2','2',true,false),gNode('3','3',true,false),gNode('4','4',false,true)],edges:[gEdge('0','1',false,'',true),gEdge('0','4',false,'',true),gEdge('1','2',true,'cycle',true),gEdge('2','3',true,'cycle',true),gEdge('3','1',true,'cycle',true)]}, queue:[], variables:[V('remaining','1,2,3'),V('learned',2)] },
  { phase:'finish', headline:'无法完成所有课程', log:'learned=2，小于 numCourses=5。', reason:'拓扑排序没有访问完所有节点，说明课程依赖存在环。', effect:'返回 false。', codeLine:'return learned == numCourses', graph:{nodes:[gNode('0','0',false,true),gNode('1','1',true,false),gNode('2','2',true,false),gNode('3','3',true,false),gNode('4','4',false,true)],edges:[gEdge('0','1',false,'',true),gEdge('0','4',false,'',true),gEdge('1','2',true,'cycle',true),gEdge('2','3',true,'cycle',true),gEdge('3','1',true,'cycle',true)]}, answer:'false', variables:[V('learned',2),V('numCourses',5)] }
] }

const LC70 = { id:'LC-70', title:'爬楼梯', difficulty:'Easy', kind:'dp', summary:'dp[i] = dp[i-1] + dp[i-2]。', nodes:[], steps:[
  { phase:'base', headline:'定义 base case', log:'到第 0 阶有 1 种方式，到第 1 阶有 1 种方式。', reason:'状态定义：dp[i] 表示到达第 i 阶的方法数。', effect:'dp[0]=1, dp[1]=1。', codeLine:'dp[0]=1; dp[1]=1', arrays:[A([1,1,0,0,0,0], { id:'dp', label:'dp', highlight:[0,1] })] },
  { phase:'transition', headline:'计算 dp[2]', log:'到第 2 阶可以从第 1 阶跨 1 步，或从第 0 阶跨 2 步。', reason:'最后一步只有 1 或 2 两种选择。', effect:'dp[2]=2。', codeLine:'dp[i] = dp[i-1] + dp[i-2]', arrays:[A([1,1,2,0,0,0], { id:'dp', label:'dp', highlight:[0,1,2] })] },
  { phase:'finish', headline:'滚动计算到 n=5', log:'依次得到 3、5、8。', reason:'每一格只依赖前两格。', effect:'答案 dp[5]=8。', codeLine:'return dp[n]', arrays:[A([1,1,2,3,5,8], { id:'dp', label:'dp', answer:[5] })], answer:'8' }
] }
const LC198 = { id:'LC-198', title:'打家劫舍', difficulty:'Medium', kind:'dp', summary:'每间房选择偷或不偷。', nodes:[], steps:[
  { phase:'define', headline:'定义状态', log:'dp[i] 表示偷到第 i 间时能拿到的最大金额。', reason:'相邻房间不能同时偷。', effect:'每一步比较偷当前 vs 不偷当前。', codeLine:'dp[i] = max(dp[i-1], dp[i-2] + nums[i])', arrays:[A([2,7,9,3,1], { label:'money' }), A([2,7,0,0,0], { id:'dp', label:'dp', highlight:[0,1] })] },
  { phase:'choose', headline:'处理金额 9', log:'不偷 9 得 7；偷 9 得 2+9=11。', reason:'当前房间和前一间冲突，只能接 dp[i-2]。', effect:'dp[2]=11。', codeLine:'max(7, 2 + 9)', arrays:[A([2,7,9,3,1], { label:'money', pointers:{ i:2 }, highlight:[2] }), A([2,7,11,0,0], { id:'dp', label:'dp', highlight:[0,1,2] })], variables:[V('choose',11)] },
  { phase:'finish', headline:'最终最大金额', log:'继续处理 3 和 1，最大值保持/更新。', reason:'每一步都继承最优子结构。', effect:'dp=[2,7,11,11,12]。', codeLine:'return dp[n-1]', arrays:[A([2,7,9,3,1], { label:'money', answer:[0,2,4] }), A([2,7,11,11,12], { id:'dp', label:'dp', answer:[4] })], answer:'12' }
] }
const LC322 = { id:'LC-322', title:'零钱兑换', difficulty:'Medium', kind:'dp', summary:'完全背包：dp[amount] = min(dp[amount-coin] + 1)。', nodes:[], steps:[
  { phase:'init', headline:'初始化 dp 数组', log:'dp[0]=0，其余先设为无穷大。', reason:'凑出金额 0 不需要硬币。', effect:'准备处理 coins=[1,2,5]。', codeLine:'dp[0]=0; others=INF', arrays:[A([0,'∞','∞','∞','∞','∞','∞'], { id:'dp', label:'amount 0..6', highlight:[0] })], variables:[V('coins','1,2,5')] },
  { phase:'coin1', headline:'使用硬币 1', log:'金额 1..6 都可以由前一格 +1 得到。', reason:'硬币 1 让每个金额都有可行解。', effect:'dp=[0,1,2,3,4,5,6]。', codeLine:'dp[x] = min(dp[x], dp[x-1]+1)', arrays:[A([0,1,2,3,4,5,6], { id:'dp', label:'dp', highlight:[1,2,3,4,5,6] })] },
  { phase:'coin2', headline:'使用硬币 2 改善答案', log:'金额 2、4、6 用 2 元硬币更少。', reason:'完全背包允许同一硬币重复使用。', effect:'dp[2]=1, dp[4]=2, dp[6]=3。', codeLine:'for x from coin to amount', arrays:[A([0,1,1,2,2,3,3], { id:'dp', label:'dp', answer:[2,4,6] })] },
  { phase:'finish', headline:'硬币 5 进一步优化', log:'金额 5 可用一枚 5，金额 6 可用 5+1。', reason:'所有硬币都处理后，dp[amount] 即最优。', effect:'dp[6]=2。', codeLine:'return dp[amount]', arrays:[A([0,1,1,2,2,1,2], { id:'dp', label:'dp', answer:[6] })], answer:'2' }
] }
const LC300 = { id:'LC-300', title:'最长递增子序列', difficulty:'Medium', kind:'dp', summary:'dp[i] 表示以 nums[i] 结尾的 LIS 长度。', nodes:[], steps:[
  { phase:'define', headline:'每个位置至少长度为 1', log:'单独一个元素就是一个递增子序列。', reason:'状态以当前位置结尾，便于枚举前驱。', effect:'dp 全部初始化为 1。', codeLine:'dp.fill(1)', arrays:[A([10,9,2,5,3,7,101,18], { label:'nums' }), A([1,1,1,1,1,1,1,1], { id:'dp', label:'dp' })] },
  { phase:'update', headline:'用 2 更新 5', log:'2 < 5，所以以 5 结尾的长度可以是 dp[2]+1=2。', reason:'前面更小的数都可以接到当前数前面。', effect:'dp[3]=2。', codeLine:'if nums[j] < nums[i] dp[i]=max(dp[i],dp[j]+1)', arrays:[A([10,9,2,5,3,7,101,18], { label:'nums', pointers:{ j:2, i:3 }, answer:[2,3] }), A([1,1,1,2,1,1,1,1], { id:'dp', label:'dp', highlight:[2,3] })] },
  { phase:'best', headline:'构造长度 4 的序列', log:'2,3,7,101 形成长度 4。', reason:'dp[6] 能从 dp[5] 转移而来。', effect:'best=4。', codeLine:'best = max(best, dp[i])', arrays:[A([10,9,2,5,3,7,101,18], { label:'nums', answer:[2,4,5,6] }), A([1,1,1,2,2,3,4,4], { id:'dp', label:'dp', answer:[6,7] })], answer:'4' }
] }
const LC62 = { id:'LC-62', title:'不同路径', difficulty:'Medium', kind:'dp', summary:'网格 DP：从上方或左方到达当前格。', nodes:[], steps:[
  { phase:'base', headline:'定义状态并填 base case', log:'dp[r][c] 表示从左上角走到 (r,c) 的路径数。', reason:'首行只能一直向右，首列只能一直向下，所以都是 1。', effect:'4x5 表格的边界已填好。', codeLine:'dp[0][*]=1; dp[*][0]=1', dpTable:{label:'dp 4x5', rows:[[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]], active:['0:0','0:1','0:2','0:3','0:4','1:0','2:0','3:0']}, variables:[V('m x n','4 x 5')] },
  { phase:'transition', headline:'计算 dp[1][1]', log:'到 (1,1) 只能从上方 (0,1) 或左方 (1,0) 来。', reason:'机器人只能向右或向下走。', effect:'dp[1][1]=1+1=2。', codeLine:'dp[r][c]=dp[r-1][c]+dp[r][c-1]', dpTable:{label:'dp 4x5', rows:[[1,1,1,1,1],[1,2,0,0,0],[1,0,0,0,0],[1,0,0,0,0]], active:['1:1'], source:['0:1','1:0']}, variables:[V('from top',1),V('from left',1)] },
  { phase:'row', headline:'填完第 1 行内部格子', log:'dp[1][2]=3，dp[1][3]=4，dp[1][4]=5。', reason:'每一格都继承上方路径和左方路径。', effect:'第 1 行形成 1,2,3,4,5。', codeLine:'for c from 1 to n-1', dpTable:{label:'dp 4x5', rows:[[1,1,1,1,1],[1,2,3,4,5],[1,0,0,0,0],[1,0,0,0,0]], active:['1:4'], source:['0:4','1:3']} },
  { phase:'row', headline:'填完第 2 行', log:'dp[2][2]=6，dp[2][3]=10，dp[2][4]=15。', reason:'越往右下，路径数累积得越多。', effect:'第 2 行完成。', codeLine:'dp[r][c]=top+left', dpTable:{label:'dp 4x5', rows:[[1,1,1,1,1],[1,2,3,4,5],[1,3,6,10,15],[1,0,0,0,0]], active:['2:4'], source:['1:4','2:3']}, variables:[V('dp[2][4]',15)] },
  { phase:'target', headline:'计算终点前一格依赖', log:'终点 (3,4) 依赖上方 dp[2][4]=15 和左方 dp[3][3]=20。', reason:'只要依赖项已知，就能得到当前格。', effect:'即将得到最终答案。', codeLine:'dp[3][4] = dp[2][4] + dp[3][3]', dpTable:{label:'dp 4x5', rows:[[1,1,1,1,1],[1,2,3,4,5],[1,3,6,10,15],[1,4,10,20,0]], active:['3:4'], source:['2:4','3:3']}, variables:[V('top',15),V('left',20)] },
  { phase:'finish', headline:'右下角就是答案', log:'dp[3][4]=15+20=35。', reason:'终点格累计了所有从左上角到右下角的合法路径。', effect:'返回 35。', codeLine:'return dp[m-1][n-1]', dpTable:{label:'dp 4x5', rows:[[1,1,1,1,1],[1,2,3,4,5],[1,3,6,10,15],[1,4,10,20,35]], active:['3:4'], source:['2:4','3:3']}, answer:'35', variables:[V('paths',35)] }
] }



const VISUAL_SCENARIOS = {
  'LC-1': LC1, 'LC-283': LC283, 'LC-11': LC11, 'LC-42': LC42, 'LC-3': LC3,
  'LC-560': LC560, 'LC-739': LC739, 'LC-75': LC75, 'LC-35': LC35, 'LC-53': LC53,
  'LC-238': LC238, 'LC-239': LC239,
  'LC-94': LC94, 'LC-104': LC104, 'LC-226': LC226, 'LC-102': LC102,
  'LC-200': LC200, 'LC-994': LC994, 'LC-207': LC207,
  'LC-70': LC70, 'LC-198': LC198, 'LC-322': LC322, 'LC-300': LC300, 'LC-62': LC62
}

const SCENARIOS = {
  ...VISUAL_SCENARIOS,
  'LC-206': LC206,
  'LC-876': LC876,
  'LC-19': LC19,
  'LC-21': LC21,
  'LC-24': LC24,
  'LC-25': LC25,
  'LC-86': LC86,
  'LC-92': LC92,
  'LC-234': LC234,
  'LC-23': LC23,
  'LC-160': LC160
}

export { SCENARIOS }

// pages/detail/detail.js
import { buildGenericDetail, findProblem } from '../../data/problem-data.js'
// 题目详情页：展示题面、源码、输入输出示例，并支持跳转沙盒推演

const PROBLEMS = {
  'LC-206': {
    title: '反转链表',
    difficulty: 'Easy',
    tags: ['链表', '迭代', '递归'],
    description: '给你单链表的头节点 head ，请你反转链表，并返回反转后的链表。',
    sourceCode: `ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* cur = head;
    while (cur != nullptr) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}`,
    inputExample: 'head = [1, 2, 3, 4, 5]',
    outputExample: '[5, 4, 3, 2, 1]',
    explain: '初始链表：1 → 2 → 3 → 4 → 5\n反转之后：5 → 4 → 3 → 2 → 1'
  },
  'LC-19': {
    title: '删除链表的倒数第N个结点',
    difficulty: 'Medium',
    tags: ['链表', '双指针'],
    description: '给你一个链表，删除链表的倒数第 n 个结点，并且返回链表的头结点。\n进阶：你能尝试使用一趟扫描实现吗？',
    sourceCode: `ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode* fast = &dummy;
    ListNode* slow = &dummy;
    for (int i = 0; i <= n; i++) fast = fast->next;
    while (fast != nullptr) {
        fast = fast->next;
        slow = slow->next;
    }
    ListNode* tmp = slow->next;
    slow->next = tmp->next;
    delete tmp;
    return dummy.next;
}`,
    inputExample: 'head = [1, 2, 3, 4, 5], n = 2',
    outputExample: '[1, 2, 3, 5]',
    explain: '快指针先走 n+1 步，使两指针间距恒为 n+1。\n当 fast 走到 null 时，slow 正好指向被删节点的前驱。\n删除：slow->next = slow->next->next'
  },
  'LC-21': {
    title: '合并两个有序链表',
    difficulty: 'Easy',
    tags: ['链表', '双指针', '归并'],
    description: '将两个升序链表合并为一个新的升序链表并返回。新链表是通过拼接给定的两个链表的所有节点组成的。',
    sourceCode: `ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
    ListNode head(0);
    ListNode* p = &head;
    while (list1 != nullptr || list2 != nullptr) {
        if (list1 == nullptr) { p->next = list2; break; }
        else if (list2 == nullptr) { p->next = list1; break; }
        else {
            if (list1->val <= list2->val) {
                p->next = list1;
                p = p->next;
                list1 = list1->next;
            } else {
                p->next = list2;
                p = p->next;
                list2 = list2->next;
            }
        }
    }
    return head.next;
}`,
    inputExample: 'list1 = [1, 2, 4], list2 = [1, 3, 4]',
    outputExample: '[1, 1, 2, 3, 4, 4]',
    explain: '虚拟头节点 head + 游标 p：每次取 list1/list2 中较小者接到 p->next，\n对应链表后移，p 也后移。任一链表耗尽则把另一条剩余部分接上。'
  },
  'LC-23': {
    title: '合并 K 个升序链表',
    difficulty: 'Hard',
    tags: ['链表', '分治', '堆', '归并排序'],
    description: '给你一个链表数组，每个链表都已经按升序排列。请你将所有链表合并到一个升序链表中，返回合并后的链表。',
    sourceCode: `struct cmp { bool operator()(ListNode* a, ListNode* b) { return a->val > b->val; } };
priority_queue<ListNode*, vector<ListNode*>, cmp> pq;

ListNode* mergeKLists(vector<ListNode*>& lists) {
    for (auto head : lists) if (head != NULL) pq.push(head);
    ListNode dummy(0);
    ListNode* p = &dummy;
    while (!pq.empty()) {
        ListNode* min = pq.top(); pq.pop();
        p->next = min;
        p = p->next;
        if (min->next != NULL) pq.push(min->next);
    }
    return dummy.next;
}`,
    inputExample: 'lists = [[1, 4, 5], [1, 3, 4], [2, 6]]',
    outputExample: '[1, 1, 2, 3, 4, 4, 5, 6]',
    explain: '小顶堆始终维护每条链表当前头节点。每次弹出最小值接到结果后，\n把弹出节点的 next 重新入堆，直到堆空。'
  },
  'LC-24': {
    title: '两两交换链表中的节点',
    difficulty: 'Medium',
    tags: ['链表', '迭代'],
    description: '给你一个链表，两两交换其中相邻的节点，并返回交换后链表的头节点。你必须在不修改节点内部的值的情况下完成本题（即只能进行节点交换）。',
    sourceCode: `ListNode* swapPairs(ListNode* head) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode* a = &dummy;
    while (a->next != NULL && a->next->next != NULL) {
        ListNode* b = a->next;          // 第 1 个
        ListNode* c = a->next->next;    // 第 2 个
        ListNode* d = c->next;          // 剩余
        a->next = c;
        c->next = b;
        b->next = d;
        a = b;
    }
    return dummy.next;
}`,
    inputExample: 'head = [1, 2, 3, 4]',
    outputExample: '[2, 1, 4, 3]',
    explain: '虚拟头节点 dummy，a 永远指向"准备交换的对"的前驱。\n抓取 b/c/d 三个局部变量，按 a→c→b→d 重新连接，a 走到 b 继续。'
  },
  'LC-25': {
    title: 'K 个一组翻转链表',
    difficulty: 'Hard',
    tags: ['链表', '迭代', '递归'],
    description: '给你链表的头节点 head ，每 k 个节点一组进行翻转，请你返回修改后的链表。k 是一个正整数，它的值小于或等于链表的长度。如果节点总数不是 k 的整数倍，那么请将最后剩余的节点保持原有顺序。',
    sourceCode: `ListNode* reverseKGroup(ListNode* head, int k) {
    if (k == 1 || head == NULL) return head;
    ListNode dummy(0);
    dummy.next = head;
    ListNode* p = &dummy;
    while (1) {
        ListNode* guard = p;
        for (int i = 0; i < k && guard != NULL; i++) guard = guard->next;
        if (guard == NULL) break;          // 剩余不足 k
        ListNode* pre = NULL;
        ListNode* cur = p->next;
        ListNode* next = NULL;
        for (int i = 0; i < k; i++) {
            next = cur->next;
            cur->next = pre;
            pre = cur;
            cur = next;
        }
        ListNode* tail = p->next;
        tail->next = cur;
        p->next = pre;
        p = tail;
    }
    return dummy.next;
}`,
    inputExample: 'head = [1, 2, 3, 4, 5], k = 2',
    outputExample: '[2, 1, 4, 3, 5]',
    explain: '虚拟头节点 + 哨兵 guard：先走 k 步判断剩余是否够翻。\n若够，用 pre/cur/next 三指针段内翻转后接回；p 移到 tail 继续下一段。'
  },
  'LC-86': {
    title: '分隔链表',
    difficulty: 'Medium',
    tags: ['链表', '双指针'],
    description: '给你一个链表的头节点 head 和一个特定值 x ，请你对链表进行分隔，使得所有 小于 x 的节点都出现在 大于或等于 x 的节点之前。你应当 保留 两个分区中每个节点的初始相对位置。',
    sourceCode: `ListNode* partition(ListNode* head, int x) {
    ListNode smallhead(0);
    ListNode laregehead(0);
    ListNode* p = &smallhead;
    ListNode* q = &laregehead;
    while (head != NULL) {
        if (head->val < x) { p->next = head; p = head; }
        else               { q->next = head; q = head; }
        head = head->next;
    }
    q->next = NULL;
    p->next = laregehead.next;
    return smallhead.next;
}`,
    inputExample: 'head = [1, 4, 3, 2, 5, 2], x = 3',
    outputExample: '[1, 2, 2, 4, 3, 5]',
    explain: '双虚拟头节点：smallhead 接 < x，laregehead 接 ≥ x。\n最后大链表尾置空避免成环，小链表尾接到大链表头。'
  },
  'LC-92': {
    title: '反转链表 II',
    difficulty: 'Medium',
    tags: ['链表'],
    description: '给你单链表的头指针 head 和两个整数 left 和 right ，其中 left <= right 。请你反转从位置 left 到位置 right 的链表节点，返回 反转后的链表。\n进阶：你可以使用一趟扫描完成反转吗？',
    sourceCode: `ListNode* reverseBetween(ListNode* head, int left, int right) {
    if (left == right) return head;
    ListNode dummy(0);
    dummy.next = head;
    ListNode* p = &dummy;
    int count = 0;
    ListNode *a, *start, *q = p->next, *r;
    while (p != NULL) {
        if (count == left - 1) { a = p; start = a->next; }
        else if (count > left) {
            r = q->next;
            q->next = p;
            if (count == right) {
                start->next = r;
                a->next = q;
                break;
            }
            p = q;
            q = r;
        }
        else { p = q; q = q->next; }
        count++;
    }
    return dummy.next;
}`,
    inputExample: 'head = [1, 2, 3, 4, 5], left = 2, right = 4',
    outputExample: '[1, 4, 3, 2, 5]',
    explain: '一趟扫描 + 穿针引线：p 初始指向 dummy。\n- count == left-1：记录 a(前驱) 与 start(反转段首)\n- count > left：把 q 用头插法接到 p 后\n- count == right：start->next 接 r，a->next 接 q，结束'
  },
  'LC-160': {
    title: '相交链表',
    difficulty: 'Easy',
    tags: ['链表', '双指针', '哈希表'],
    description: '给你两个单链表的头节点 headA 和 headB ，请你找出并返回两个单链表相交的起始节点。如果两个链表不存在相交节点，返回 null 。\n题目数据 保证 整个链式结构中不存在环。注意，函数返回结果后，链表必须 保持其原始结构 。\n进阶：你能否设计一个时间复杂度 O(m + n) 、仅用 O(1) 内存的解决方案？',
    sourceCode: `ListNode *getIntersectionNode(ListNode *headA, ListNode *headB) {
    int lenA = 0, lenB = 0;
    ListNode* a = headA, * b = headB;
    while (a != NULL) { lenA++; a = a->next; }
    while (b != NULL) { lenB++; b = b->next; }
    int count = lenA - lenB;
    a = headA; b = headB;
    while (count != 0) {
        if (count > 0) { a = a->next; count--; }
        else           { b = b->next; count++; }
    }
    while (a != NULL) {
        if (a == b) return a;
        a = a->next;
        b = b->next;
    }
    return NULL;
}`,
    inputExample: 'listA = [4, 1, 8, 4, 5], listB = [5, 6, 1, 8, 4, 5]',
    outputExample: 'Intersected at 8',
    explain: '先分别求两链表长度，记差值 |lenA - lenB|。\n让较长链指针先走 |count| 步对齐末端，再同步推进，\n首次 a == b 即为交点，否则返回 null。'
  },
  'LC-234': {
    title: '回文链表',
    difficulty: 'Easy',
    tags: ['链表', '栈', '双指针'],
    description: '给你一个单链表的头节点 head ，请你判断该链表是否为回文链表。如果是，返回 true ；否则，返回 false 。\n进阶：你能否用 O(n) 时间复杂度和 O(1) 空间复杂度解决此题？',
    sourceCode: `bool isPalindrome(ListNode* head) {
    ListNode* p = head;
    int len = 0;
    while (p != NULL) { len++; p = p->next; }
    if (len == 0 || len == 1) return true;
    int count = len / 2;
    p = head;
    for (int i = 0; i < count; i++) {
        stack.push(p->val);
        p = p->next;
    }
    if (len % 2 == 1) p = p->next;     // 奇数跳过正中间
    for (int i = 0; i < count; i++) {
        if (stack.top() != p->val) return false;
        stack.pop();
        p = p->next;
    }
    return true;
}`,
    inputExample: 'head = [1, 2, 2, 1]',
    outputExample: 'true',
    explain: '先遍历求长度 len。前 len/2 个节点依次入栈，\n若 len 为奇数则跳过正中间节点。再出栈与后半段逐个比较。'
  },
  'LC-876': {
    title: '链表的中间结点',
    difficulty: 'Easy',
    tags: ['链表', '双指针'],
    description: '给你单链表的头结点 head ，请你找出并返回链表的中间结点。如果有两个中间结点，则返回第二个中间结点。',
    sourceCode: `ListNode* middleNode(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}`,
    inputExample: 'head = [1, 2, 3, 4, 5]',
    outputExample: '[3, 4, 5]',
    explain: '快慢指针：slow 每次走 1 步，fast 每次走 2 步。\n当 fast 走到链表尾时，slow 恰好指向中点（偶数长度返回第二个中间结点）。'
  }
}

function mergeProblem(id, specific) {
  const generic = buildGenericDetail(id)
  const base = specific || generic
  if (!base) return null
  const catalog = findProblem(id) || {}
  const merged = Object.assign({}, generic || {}, specific || {})
  merged.id = id
  merged.hasSandbox = !!catalog.hasSandbox
  merged.categoryName = catalog.categoryName || merged.categoryName || '专题题库'
  merged.frameworkName = merged.frameworkName || (generic && generic.frameworkName) || (merged.tags && merged.tags[0]) || '算法框架'
  merged.framework = merged.framework || (generic && generic.framework) || '先定义状态和不变量，再用单步日志说明每一次变量变化。'
  merged.complexity = merged.complexity || (generic && generic.complexity) || '时间和空间复杂度取决于所选框架。'
  merged.consoleGuide = merged.consoleGuide || (generic && generic.consoleGuide) || 'Console 应按“操作、原因、变量变化、答案更新”组织说明。'
  return merged
}

Page({
  data: {
    problemId: '',
    problem: null
  },

  onLoad(options) {
    const id = (options && options.id) || ''
    const problem = mergeProblem(id, PROBLEMS[id])
    wx.setNavigationBarTitle({ title: problem ? problem.title : '题目详情' })
    this.setData({ problemId: id, problem: problem, hasSandbox: !!(problem && problem.hasSandbox) })
  },

  onEnterSandbox() {
    const { problemId, problem, hasSandbox } = this.data
    if (!hasSandbox) {
      wx.showToast({ title: '该题 Sandbox 正在规划中', icon: 'none' })
      return
    }
    const title = problem ? problem.title : '未命名题目'
    wx.navigateTo({
      url: '/pages/sandbox/sandbox?id=' + encodeURIComponent(problemId) + '&title=' + encodeURIComponent(title)
    })
  }
})

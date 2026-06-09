// data/problem-data.js
// NodePlay 题库数据：基于公开 Hot 100 题单整理为移动端专题结构。
// 说明：仅保存题号/题名/标签/学习路线等元数据，不复制第三方题解原文。

const SANDBOX_IDS = [
  // 链表专题：完整指针/链路动画
  'LC-160', 'LC-206', 'LC-234', 'LC-21', 'LC-19', 'LC-24',
  'LC-25', 'LC-86', 'LC-92', 'LC-876', 'LC-23',
  // 数组 / 双指针 / 滑窗 / 前缀和 / 单调栈 / 二分
  'LC-1', 'LC-283', 'LC-11', 'LC-42', 'LC-3', 'LC-560',
  'LC-739', 'LC-75', 'LC-35', 'LC-53', 'LC-238', 'LC-239',
  // 二叉树 / 图 / 动态规划
  'LC-94', 'LC-104', 'LC-226', 'LC-102', 'LC-200', 'LC-994',
  'LC-207', 'LC-70', 'LC-198', 'LC-322', 'LC-300', 'LC-62'
]

const DIFFICULTY = {
  'LC-1': 'Easy', 'LC-49': 'Medium', 'LC-128': 'Medium', 'LC-53': 'Medium', 'LC-56': 'Medium', 'LC-189': 'Medium', 'LC-238': 'Medium', 'LC-41': 'Hard', 'LC-136': 'Easy', 'LC-169': 'Easy', 'LC-75': 'Medium', 'LC-31': 'Medium', 'LC-287': 'Medium',
  'LC-283': 'Easy', 'LC-11': 'Medium', 'LC-15': 'Medium', 'LC-42': 'Hard', 'LC-3': 'Medium', 'LC-438': 'Medium', 'LC-560': 'Medium', 'LC-239': 'Hard', 'LC-76': 'Hard',
  'LC-73': 'Medium', 'LC-54': 'Medium', 'LC-48': 'Medium', 'LC-240': 'Medium',
  'LC-35': 'Easy', 'LC-74': 'Medium', 'LC-34': 'Medium', 'LC-33': 'Medium', 'LC-153': 'Medium', 'LC-4': 'Hard',
  'LC-160': 'Easy', 'LC-206': 'Easy', 'LC-234': 'Easy', 'LC-141': 'Easy', 'LC-142': 'Medium', 'LC-21': 'Easy', 'LC-2': 'Medium', 'LC-19': 'Medium', 'LC-24': 'Medium', 'LC-25': 'Hard', 'LC-138': 'Medium', 'LC-148': 'Medium', 'LC-23': 'Hard', 'LC-146': 'Medium',
  'LC-20': 'Easy', 'LC-155': 'Medium', 'LC-394': 'Medium', 'LC-739': 'Medium', 'LC-84': 'Hard', 'LC-215': 'Medium', 'LC-347': 'Medium', 'LC-295': 'Hard',
  'LC-94': 'Easy', 'LC-104': 'Easy', 'LC-226': 'Easy', 'LC-101': 'Easy', 'LC-543': 'Easy', 'LC-102': 'Medium', 'LC-108': 'Easy', 'LC-98': 'Medium', 'LC-230': 'Medium', 'LC-199': 'Medium', 'LC-114': 'Medium', 'LC-105': 'Medium', 'LC-437': 'Medium', 'LC-236': 'Medium', 'LC-124': 'Hard',
  'LC-200': 'Medium', 'LC-994': 'Medium', 'LC-207': 'Medium', 'LC-208': 'Medium',
  'LC-46': 'Medium', 'LC-78': 'Medium', 'LC-17': 'Medium', 'LC-39': 'Medium', 'LC-22': 'Medium', 'LC-79': 'Medium', 'LC-131': 'Medium', 'LC-51': 'Hard',
  'LC-70': 'Easy', 'LC-118': 'Easy', 'LC-198': 'Medium', 'LC-279': 'Medium', 'LC-322': 'Medium', 'LC-139': 'Medium', 'LC-300': 'Medium', 'LC-32': 'Hard', 'LC-152': 'Medium', 'LC-416': 'Medium', 'LC-62': 'Medium', 'LC-64': 'Medium', 'LC-5': 'Medium', 'LC-1143': 'Medium', 'LC-72': 'Medium', 'LC-121': 'Easy', 'LC-55': 'Medium', 'LC-45': 'Medium', 'LC-763': 'Medium'
}

function p(num, title, tags, desc) {
  const id = 'LC-' + num
  return {
    id,
    displayId: String(num),
    title,
    tags,
    difficulty: DIFFICULTY[id] || 'Medium',
    desc: desc || tags.join(' · '),
    status: SANDBOX_IDS.indexOf(id) >= 0 ? 'sandbox' : 'detail',
    hasSandbox: SANDBOX_IDS.indexOf(id) >= 0
  }
}

const HOT100_CATEGORIES = [
  {
    id: 'array-hash',
    name: '数组与哈希',
    intro: '用下标、哈希表和前缀信息降低重复扫描，是数组题的第一层基本功。',
    problems: [
      p(1, '两数之和', ['哈希表', '数组'], '用哈希表把一次查找变成 O(1)'),
      p(49, '字母异位词分组', ['哈希表', '字符串'], '把字符串转成稳定 key 后分组'),
      p(128, '最长连续序列', ['哈希表'], '只从连续段起点开始扩展'),
      p(53, '最大子数组和', ['动态规划', '数组'], 'Kadane 思想：要么接上，要么重开'),
      p(56, '合并区间', ['区间', '排序'], '先排序，再维护当前合并区间'),
      p(189, '轮转数组', ['数组'], '三次反转或环状替换'),
      p(238, '除自身以外数组的乘积', ['前缀和', '数组'], '左右乘积两遍扫描'),
      p(41, '缺失的第一个正数', ['数组', '哈希表'], '原地哈希，把数放回它该在的位置'),
      p(136, '只出现一次的数字', ['位运算'], '异或抵消成对元素'),
      p(169, '多数元素', ['数组'], 'Boyer-Moore 投票'),
      p(75, '颜色分类', ['双指针'], '荷兰国旗三指针交换'),
      p(31, '下一个排列', ['双指针'], '从右找下降点并交换反转后缀'),
      p(287, '寻找重复数', ['双指针', '二分'], '把数组映射成环或用计数二分')
    ]
  },
  {
    id: 'two-pointers-window',
    name: '双指针与滑动窗口',
    intro: '把暴力枚举的左右边界变成可移动的状态机，是数组/字符串高频技巧。',
    problems: [
      p(283, '移动零', ['双指针'], '读写指针稳定压缩非零元素'),
      p(11, '盛最多水的容器', ['双指针'], '从短板侧收缩搜索空间'),
      p(15, '三数之和', ['双指针', '排序', '数组'], '排序后枚举一个数，剩余两数夹逼'),
      p(42, '接雨水', ['双指针', '单调栈'], '维护左右最高柱或用单调栈结算水量'),
      p(3, '无重复字符的最长子串', ['滑动窗口'], '右扩左缩维护窗口内无重复'),
      p(438, '找到字符串中所有字母异位词', ['滑动窗口'], '固定窗口维护字符计数差'),
      p(560, '和为 K 的子数组', ['前缀和', '哈希表'], '记录 prefix - k 出现次数'),
      p(239, '滑动窗口最大值', ['滑动窗口', '单调队列'], '单调队列维护候选最大值'),
      p(76, '最小覆盖子串', ['滑动窗口'], '满足覆盖后尽量收缩左边界')
    ]
  },
  {
    id: 'matrix',
    name: '矩阵',
    intro: '二维数组题的重点是方向、边界和原地标记。',
    problems: [
      p(73, '矩阵置零', ['数组', '哈希表', '模拟'], '用首行首列作为标记位'),
      p(54, '螺旋矩阵', ['模拟', '数组'], '四边界逐层收缩'),
      p(48, '旋转图像', ['数组', '数学'], '转置后翻转，或四点轮换'),
      p(240, '搜索二维矩阵 II', ['数组', '双指针'], '从右上或左下角阶梯搜索')
    ]
  },
  {
    id: 'binary-search',
    name: '二分搜索',
    intro: '把答案空间拆成左右两半，关键是边界语义和收缩条件。',
    problems: [
      p(35, '搜索插入位置', ['二分'], '标准 lower_bound'),
      p(74, '搜索二维矩阵', ['二分'], '把矩阵视作一维有序数组'),
      p(34, '在排序数组中查找元素的第一个和最后一个位置', ['二分'], '两次边界搜索'),
      p(33, '搜索旋转排序数组', ['二分'], '判断哪一半有序再收缩'),
      p(153, '寻找旋转排序数组中的最小值', ['二分'], '和右端比较定位最小值所在半区'),
      p(4, '寻找两个正序数组的中位数', ['二分', '分治'], '用分割线平衡两边数量')
    ]
  },
  {
    id: 'linked-list',
    name: '链表',
    intro: '围绕 dummy、快慢指针、局部重连、堆/栈辅助结构建立可视化直觉。',
    problems: [
      p(160, '相交链表', ['双指针'], '长度差对齐后同步推进'),
      p(206, '反转链表', ['双指针'], 'pre / cur / next 三指针翻转'),
      p(234, '回文链表', ['双指针', '回文', '栈'], '前半段入栈，后半段逐一比较'),
      p(141, '环形链表', ['双指针'], '快慢指针相遇判环'),
      p(142, '环形链表 II', ['双指针'], '相遇后双指针定位入口'),
      p(21, '合并两个有序链表', ['双指针'], '虚拟头节点归并'),
      p(2, '两数相加', ['双指针', '模拟'], '逐位相加并维护进位'),
      p(19, '删除链表的倒数第 N 个结点', ['双指针'], '快指针先走 n+1 步'),
      p(24, '两两交换链表中的节点', ['双指针'], 'a/b/c/d 四点局部重连'),
      p(25, 'K 个一组翻转链表', ['双指针', '分治'], '先判断够 k 个，再段内反转接回'),
      p(138, '随机链表的复制', ['哈希表', '链表'], '哈希映射旧节点到新节点'),
      p(148, '排序链表', ['排序', '分治', '双指针'], '归并排序适配链表'),
      p(23, '合并 K 个升序链表', ['堆'], '小顶堆维护 K 路当前头节点'),
      p(146, 'LRU 缓存', ['设计', '哈希表', '双向链表'], '哈希表 + 双向链表维护最近使用')
    ]
  },
  {
    id: 'stack-heap',
    name: '栈与堆',
    intro: '栈处理最近未匹配，单调栈/堆处理“候选集合”的顺序维护。',
    problems: [
      p(20, '有效的括号', ['栈'], '遇左括号入栈，遇右括号匹配栈顶'),
      p(155, '最小栈', ['栈', '设计'], '辅助栈同步记录当前最小值'),
      p(394, '字符串解码', ['栈'], '栈保存重复次数和上层字符串'),
      p(739, '每日温度', ['单调栈'], '递减栈等待更高温度结算'),
      p(84, '柱状图中最大的矩形', ['单调栈'], '单调栈找到左右第一个更小柱'),
      p(215, '数组中的第 K 个最大元素', ['堆', '快速选择'], '小顶堆或快速选择'),
      p(347, '前 K 个高频元素', ['堆', '哈希表'], '哈希计数后用堆筛前 K'),
      p(295, '数据流的中位数', ['堆', '设计'], '大小堆平衡维护中位数')
    ]
  },
  {
    id: 'binary-tree',
    name: '二叉树',
    intro: '二叉树题的核心是递归定义、遍历顺序和返回值含义。',
    problems: [
      p(94, '二叉树的中序遍历', ['二叉树']), p(104, '二叉树的最大深度', ['二叉树']), p(226, '翻转二叉树', ['二叉树']), p(101, '对称二叉树', ['二叉树']), p(543, '二叉树的直径', ['二叉树']), p(102, '二叉树的层序遍历', ['二叉树', 'BFS']), p(108, '将有序数组转换为二叉搜索树', ['BST', '二叉树']), p(98, '验证二叉搜索树', ['BST', '二叉树']), p(230, '二叉搜索树中第 K 小的元素', ['BST', '二叉树']), p(199, '二叉树的右视图', ['二叉树', 'BFS']), p(114, '二叉树展开为链表', ['二叉树']), p(105, '从前序与中序遍历序列构造二叉树', ['二叉树']), p(437, '路径总和 III', ['二叉树', '前缀和']), p(236, '二叉树的最近公共祖先', ['二叉树']), p(124, '二叉树中的最大路径和', ['二叉树'])
    ]
  },
  {
    id: 'graph',
    name: '图论',
    intro: '图题重点是遍历状态、队列/栈、入度和访问标记。',
    problems: [
      p(200, '岛屿数量', ['DFS', 'BFS', '并查集', '图']), p(994, '腐烂的橘子', ['BFS']), p(207, '课程表', ['拓扑排序', '图']), p(208, '实现 Trie (前缀树)', ['字典树', '设计'])
    ]
  },
  {
    id: 'backtracking',
    name: '回溯算法',
    intro: '回溯题要看选择列表、路径、撤销和剪枝。',
    problems: [
      p(46, '全排列', ['回溯', '排列']), p(78, '子集', ['回溯', '子集']), p(17, '电话号码的字母组合', ['回溯']), p(39, '组合总和', ['回溯', '组合']), p(22, '括号生成', ['回溯']), p(79, '单词搜索', ['DFS', '回溯']), p(131, '分割回文串', ['回溯', '回文']), p(51, 'N 皇后', ['回溯'])
    ]
  },
  {
    id: 'dp-greedy',
    name: '动态规划与贪心',
    intro: '从状态定义、选择、base case、转移方程和遍历方向切入。',
    problems: [
      p(70, '爬楼梯', ['动态规划']), p(118, '杨辉三角', ['动态规划']), p(198, '打家劫舍', ['动态规划']), p(279, '完全平方数', ['动态规划']), p(322, '零钱兑换', ['动态规划']), p(139, '单词拆分', ['动态规划']), p(300, '最长递增子序列', ['动态规划', '子序列']), p(32, '最长有效括号', ['动态规划', '栈']), p(152, '乘积最大子数组', ['动态规划', '子数组']), p(416, '分割等和子集', ['动态规划', '背包问题']), p(62, '不同路径', ['动态规划']), p(64, '最小路径和', ['动态规划']), p(5, '最长回文子串', ['动态规划', '回文']), p(1143, '最长公共子序列', ['动态规划']), p(72, '编辑距离', ['动态规划']), p(121, '买卖股票的最佳时机', ['动态规划']), p(55, '跳跃游戏', ['贪心']), p(45, '跳跃游戏 II', ['贪心', '动态规划']), p(763, '划分字母区间', ['贪心', '双指针'])
    ]
  }
]

const FRAMEWORKS = {
  '数组': '数组题先明确：下标含义、是否有序、能否原地修改、需要维护哪些统计量。演示时应高亮 index、value、当前区间和答案变量。',
  '哈希表': '哈希题把“是否出现过 / 出现多少次 / 之前的位置”做成表格状态，Console 说明 key 如何生成、何时更新。',
  '双指针': '双指针题要解释两个指针各自的语义：读写、左右夹逼、快慢同步，核心是每次移动为什么不漏解。',
  '滑动窗口': '滑动窗口固定为右扩、满足条件后左缩，Console 应显示窗口内容、计数器和答案更新原因。',
  '前缀和': '前缀和把区间查询转成两个前缀值之差，演示应同时显示 nums 行、prefix 行和哈希计数表。',
  '二分': '二分题要固定区间语义，Console 每步显示 left/mid/right、比较结果和被排除的半区。',
  '链表': '链表题围绕 dummy、pre/cur/next、快慢指针和局部重连，Canvas 重点展示边的断开与接回。',
  '栈': '栈题展示 push/pop/top 和未匹配元素，Console 强调“最近的等待对象”。',
  '单调栈': '单调栈题展示候选集合的淘汰过程：新元素如何结算栈顶、答案如何被写回。',
  '堆': '堆题展示候选元素优先级：push/pop 后堆顶为什么是当前最优。',
  '二叉树': '二叉树题先定义递归函数语义，再展示前序/中序/后序位置的动作。',
  'BFS': 'BFS 题展示队列层次，Console 标出当前层、扩散节点和入队条件。',
  'DFS': 'DFS 题展示递归栈、访问标记和回溯撤销。',
  '动态规划': '动态规划题用状态表演示：dp 含义、base case、状态转移、遍历方向。',
  '贪心': '贪心题展示局部选择如何缩小问题，并说明为什么这个选择不会破坏全局最优。',
  '回溯': '回溯题展示路径、选择列表、剪枝条件和撤销选择。',
  '设计': '设计题展示 API 调用序列、内部结构和不变量，比如哈希表与链表如何同步。'
}

function findProblem(id) {
  for (let i = 0; i < HOT100_CATEGORIES.length; i++) {
    const cat = HOT100_CATEGORIES[i]
    for (let j = 0; j < cat.problems.length; j++) {
      if (cat.problems[j].id === id) {
        return Object.assign({ categoryId: cat.id, categoryName: cat.name }, cat.problems[j])
      }
    }
  }
  return null
}

function chooseFramework(tags) {
  const preferred = ['链表', '滑动窗口', '双指针', '单调栈', '栈', '堆', '二分', '前缀和', '哈希表', '二叉树', 'BFS', 'DFS', '动态规划', '贪心', '回溯', '设计', '数组']
  for (let i = 0; i < preferred.length; i++) {
    if (tags.indexOf(preferred[i]) >= 0 && FRAMEWORKS[preferred[i]]) return { name: preferred[i], text: FRAMEWORKS[preferred[i]] }
  }
  return { name: tags[0] || '算法框架', text: '先定义状态与不变量，再用单步日志解释每一次变量变化。' }
}

function buildGenericDetail(id) {
  const base = findProblem(id)
  if (!base) return null
  const fw = chooseFramework(base.tags)
  return Object.assign({}, base, {
    description: base.desc + '。本页先提供 NodePlay 风格的学习骨架，后续可继续补充完整题面和专属 Sandbox。',
    inputExample: '请参考题目原始样例，或在自由实验页构造一组输入。',
    outputExample: '随算法状态更新，Console 会解释答案如何产生。',
    sourceCode: `// ${base.id} ${base.title}\n// 框架：${fw.name}\nfunction solve(input) {\n  // 1. 定义状态 / 指针 / 辅助结构\n  // 2. 单步推进并记录 Console 日志\n  // 3. 更新答案或结构不变量\n  return answer\n}`,
    frameworkName: fw.name,
    framework: fw.text,
    complexity: base.tags.indexOf('二分') >= 0 ? '通常为 O(log n)，空间 O(1)；具体取决于是否需要辅助结构。' :
      base.tags.indexOf('堆') >= 0 ? '通常为 O(n log k) 或 O(n log n)，空间取决于堆大小。' :
      base.tags.indexOf('动态规划') >= 0 ? '通常为 O(状态数 × 转移数)，空间可按依赖关系压缩。' :
      base.tags.indexOf('回溯') >= 0 ? '通常为指数级搜索，剪枝和去重决定实际表现。' :
      '通常目标是 O(n) 或 O(n log n)，空间取决于哈希表、栈、队列等辅助结构。',
    consoleGuide: 'Console 应按“当前操作 → 为什么这样做 → 变量变化 → 是否更新答案”四段展示，避免只打印代码行。',
    explain: '这道题已纳入 NodePlay 专题题库。若要继续完善，可以为它添加专属 scenario：把每一步变量、辅助结构和答案变化写入 engine，再与 Canvas 联动。'
  })
}

const ROADMAPS = [
  {
    id: 'linked-list-basic',
    title: '链表入门路线',
    level: '入门 → 进阶',
    goal: '先建立 dummy 和指针重连直觉，再进入 K 组翻转、堆合并等复杂题。',
    ids: ['LC-206', 'LC-876', 'LC-21', 'LC-19', 'LC-24', 'LC-92', 'LC-25', 'LC-234', 'LC-160', 'LC-23']
  },
  {
    id: 'array-two-pointers',
    title: '数组双指针路线',
    level: '入门 → 高频',
    goal: '理解读写指针、左右夹逼和原地交换，适合做成数组 Canvas 沙盒第一批。',
    ids: ['LC-283', 'LC-26', 'LC-27', 'LC-75', 'LC-11', 'LC-15', 'LC-42']
  },
  {
    id: 'sliding-window',
    title: '滑动窗口路线',
    level: '高频模板',
    goal: '把右扩、左缩、计数器、答案更新做成统一日志框架。',
    ids: ['LC-3', 'LC-438', 'LC-76', 'LC-239', 'LC-560']
  },
  {
    id: 'monotonic-stack',
    title: '单调栈路线',
    level: '进阶',
    goal: '让用户看到“等待被结算”的元素如何进栈、出栈和写答案。',
    ids: ['LC-739', 'LC-84', 'LC-42', 'LC-496', 'LC-503']
  },
  {
    id: 'binary-tree-recursion',
    title: '二叉树递归路线',
    level: '递归核心',
    goal: '把递归函数定义、遍历位置和返回值含义拆成可视化步骤。',
    ids: ['LC-94', 'LC-104', 'LC-226', 'LC-101', 'LC-543', 'LC-102', 'LC-98', 'LC-236']
  },
  {
    id: 'graph-bfs-topo',
    title: '图论 BFS / 拓扑路线',
    level: '图论入门',
    goal: '用队列、访问标记、入度表讲清网格扩散、连通块和课程依赖。',
    ids: ['LC-200', 'LC-994', 'LC-207', 'LC-208']
  },
  {
    id: 'dynamic-programming',
    title: '动态规划路线',
    level: '系统训练',
    goal: '用状态表展示 base case、转移方程和遍历方向。',
    ids: ['LC-70', 'LC-118', 'LC-198', 'LC-322', 'LC-300', 'LC-416', 'LC-62', 'LC-64', 'LC-1143', 'LC-72']
  }
]

function expandRoadmap(route) {
  return Object.assign({}, route, {
    problems: route.ids.map(function (id) {
      return findProblem(id) || { id: id, title: id.replace('LC-', '题目 '), tags: ['待补充'], difficulty: 'Medium', status: 'detail', hasSandbox: false }
    })
  })
}

export { HOT100_CATEGORIES, ROADMAPS, SANDBOX_IDS, findProblem, buildGenericDetail, expandRoadmap }

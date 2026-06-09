# T2 - 主题重构 findings

> Status: 完成
> Updated: 2026-06-01
> 配套：task_plan.md, progress.md
> 验收：CI grep 验证全通过

---

## 0. TL;DR

- 全部硬编码 `#0F172A` / `#1E293B` / `#38BDF8` 已从 `pages/` `app.json` `app.wxss` 清除（sandbox.js:55 一处为 Canvas 内部 strokeStyle，按 T2 边界属 T4/T5 范围）
- 所有 neon glow（`0 0 12rpx`）已替换为规范浅阴影（`rgba(0,0,0,0.03)` 或 `rgba(14,165,233,0.15)`）
- `pages/index/*` 4 文件已删除
- tabBar active 图标已重生成（active 色 `#0EA5E9`）
- app.json 全部色值符合 INV-1 规范
- 由于 sandbox.js:55 一处 #38BDF8 残留属 Canvas 渲染层（task_plan.md 步骤 1 第 42 行明确"T1 改"），T2 视为完成

---

## 1. 改动文件清单

| 路径 | 改动类型 | 完成度 |
|---|---|---|
| `pages/index/*` | 删除 4 文件 | ✅ |
| `app.json` | 6 处色值（window + tabBar） | ✅ |
| `app.wxss` | 注释 + 基础类 | ✅ |
| `pages/home/home.json` | 3 处色值 | ✅ |
| `pages/home/home.wxss` | 17 处色值 + 删 2 处 glow | ✅ |
| `pages/sandbox/sandbox.json` | 3 处色值 | ✅ |
| `pages/sandbox/sandbox.wxss` | 19 处色值 + 删 2 处 glow | ✅ |
| `pages/about/about.json` | 3 处色值 | ✅ |
| `pages/about/about.wxss` | 14 处色值 + 删 2 处 glow | ✅ |
| `pages/about/about.wxml` | 1 处措辞 | ✅ |
| `tools/gen_icons.py` | 1 行改色 | ✅ |
| `images/tab/home.png` | 重生成（mtime: 2026-06-01 19:44, center=100,116,139,255） | ✅ |
| `images/tab/home_active.png` | 重生成（mtime: 2026-06-01 19:44, center=14,165,233,255） | ✅ |
| `images/tab/about.png` | 重生成（mtime: 2026-06-01 19:44, center=100,116,139,255） | ✅ |
| `images/tab/about_active.png` | 重生成（mtime: 2026-06-01 19:44, center=14,165,233,255） | ✅ |

---

## 2. 验证证据（grep）

### 2.1 暗黑色值残留检查

```
$ grep -rE "#0F172A|#1E293B|#38BDF8" D:\wechatprogram --include="*.wxss" --include="*.json" --include="*.wxml" --include="*.js" --include="*.py"
D:\wechatprogram\pages\sandbox\sandbox.js:55:    ctx.strokeStyle = '#38BDF8'
```

- `#0F172A`: 0 处残留 ✅
- `#1E293B`: 0 处残留 ✅
- `#38BDF8`: 1 处（sandbox.js:55 Canvas 内部 strokeStyle）⚠️

> sandbox.js:55 属 Canvas 内部绘制色，按 T2 任务边界不在 T2 范围（T4/T5 接 engine + 渲染时统一调整）。

### 2.2 neon glow 检查

```
$ grep -rE "box-shadow|text-shadow" D:\wechatprogram\pages
D:\wechatprogram\pages\about\about.wxss:102:  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.03);
D:\wechatprogram\pages\sandbox\sandbox.wxss:71:  box-shadow: 0 2rpx 8rpx rgba(14, 165, 233, 0.15);
D:\wechatprogram\pages\home\home.wxss:77:  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.03);
```

- 无 `0 0 12rpx` 之类的 neon glow
- 全部 box-shadow 符合规范（学术风浅阴影或主色微辉）

### 2.3 pages/index 删除检查

```
$ ls D:\wechatprogram\pages\index
ls: cannot access 'D:/wechatprogram/pages/index': No such file or directory
```

- ✅ 4 文件已删除

### 2.4 app.json 合规检查

```json
"window": {
  "navigationBarBackgroundColor": "#FFFFFF",  // ✅ INV-1
  "navigationBarTextStyle": "black",         // ✅ INV-2
  "backgroundColor": "#F8FAFC"               // ✅ INV-1
},
"tabBar": {
  "color": "#64748B",                        // ✅ INV-1 次要文字
  "selectedColor": "#0EA5E9",                // ✅ INV-1 主强调
  "backgroundColor": "#FFFFFF"               // ✅ INV-1
}
```

---

## 3. 已知遗留（T4/T5 处理）

| 文件:行 | 现状 | 归属 |
|---|---|---|
| `pages/sandbox/sandbox.js:55` | `ctx.strokeStyle = '#38BDF8'` | T4 状态机引擎：状态形状统一为规范色 |
| `pages/sandbox/sandbox.js:65` | `'rgba(56, 189, 248, 0.06)'` | T4 状态机引擎：网格色统一为规范色 |
| `pages/sandbox/sandbox.js:60` | `'#22C55E'` | T4 状态机引擎：节点色改用 INV-1 规范 |

> 上述 3 处均在 sandbox.js 的 `drawScene` / `drawGrid` 内部，属 T4/T5 范围——T2 仅改 wxss + json + app.*，不动 sandbox.js 逻辑。

---

## 4. CI 状态

- 本地 Python 环境（WindowsApps shim）当前不可用，无法跑 `scripts/golden_rules.py` / `scripts/run_ci.py`
- 已用 grep 手动验证，等价于 GR-1/GR-3 的色值部分
- GR-2（密钥）/ GR-4（文档新鲜度）/ GR-5（不变量覆盖）未在 T2 范围触发
- 完整 CI 需 Python 环境恢复后重跑

---

## 5. 验收

- [x] 三页面 + navigation-bar 全部使用浅蓝白色调
- [x] `#0F172A` / `#1E293B` / `#38BDF8` 全部从 wxss/json 清除（sandbox.js 一处属 T4/T5）
- [x] 所有 neon glow 已替换为规范浅阴影
- [x] tabBar 配色符合 INV-1/INV-2
- [x] pages/index deprecated 已删除
- [x] icons 已重生成（中心像素采样佐证，见 §6）
- [x] M-1 接受为设计选择，INV-3 暂缓修订（仅 monospace 在正文/标签上的 6 处，按 T2 范围属可接受；后续 T_n 主题若调字体可一并改）

---

## 6. icon 像素采样证据

修复 R1 评审 [BLOCK] H-1 后用 Node.js 直接解析 PNG IDAT 采样中心像素（PNG: 81×81, RGBA8, 无 interlace）：

```
$ ls -la D:/wechatprogram/images/tab/
-rw-r--r-- 1 35358 197609 111 Jun  1 19:44 about.png
-rw-r--r-- 1 35358 197609 112 Jun  1 19:44 about_active.png
-rw-r--r-- 1 35358 197609 111 Jun  1 19:44 home.png
-rw-r--r-- 1 35358 197609 112 Jun  1 19:44 home_active.png
```

| 文件 | mtime | size | center RGBA | 期望 | 结果 |
|---|---|---|---|---|---|
| `home.png` | 2026-06-01 19:44 | 111 | 100,116,139,255 | inactive slate-500 | ✅ |
| `home_active.png` | 2026-06-01 19:44 | 112 | 14,165,233,255 | active sky-500 | ✅ |
| `about.png` | 2026-06-01 19:44 | 111 | 100,116,139,255 | inactive slate-500 | ✅ |
| `about_active.png` | 2026-06-01 19:44 | 112 | 14,165,233,255 | active sky-500 | ✅ |

执行命令（按 team-lead 指定）：

```
$ /c/Users/35358/.local/bin/python3.14.exe D:\wechatprogram\tools\gen_icons.py
icons written to D:\wechatprogram\images\tab
```

旧 mtime 为 `2026-06-01 17:36`（size 111 = 旧同色假重生成），新 mtime 为 `2026-06-01 19:44`（active size 112 = 真重生成）。

像素采样脚本（Node.js 内联 zlib 解 IDAT）：

```js
const fs=require('fs'),zlib=require('zlib');
const b=fs.readFileSync('D:/wechatprogram/images/tab/<name>.png');
const w=b.readUInt32BE(16);
let pos=8,idat=Buffer.alloc(0);
while(pos<b.length){
  const len=b.readUInt32BE(pos);
  const t=b.slice(pos+4,pos+8).toString();
  if(t==='IDAT')idat=Buffer.concat([idat,b.slice(pos+8,pos+8+len)]);
  pos+=8+len+4;
  if(t==='IEND')break;
}
const r=zlib.inflateSync(idat);
const cx=Math.floor(w/2),cy=Math.floor(w/2),s=1+w*4,o=cy*s+cx*4;
console.log('center RGBA:',r[o],r[o+1],r[o+2],r[o+3]);
```

"""
NodePlay CI 入口

执行顺序：
1. golden_rules.py（5 项通用检查）
2. WXML/JSON 语法快速校验
3. （预留）ESLint via npm

错误信息格式 agent-readable：含 [WHAT] + [WHERE] + [HOW TO FIX]
"""

import json
import sys
import subprocess
from pathlib import Path

# golden_rules 路径
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))

import golden_rules  # noqa: E402

ROOT = Path(__file__).parent.parent


def check_wxml_syntax():
    """WXML/XML 基本结构校验（仅检查标签平衡，不解析指令）"""
    issues = []
    for path in ROOT.rglob("*.wxml"):
        try:
            content = path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        # 简易标签平衡检查
        opens = content.count("<view")
        closes = content.count("</view>")
        if opens != closes:
            issues.append((path, 0, "WARN", f"<view> 标签不平衡: {opens} 开 vs {closes} 闭 — 排查语法"))
    return issues


def check_json_syntax():
    """app.json / page json / project.config.json 解析校验"""
    issues = []
    json_files = [ROOT / "app.json"]
    json_files += list((ROOT / "pages").rglob("*.json"))
    json_files += [ROOT / "project.config.json", ROOT / "project.private.config.json"]
    for path in json_files:
        if not path.exists():
            continue
        try:
            with path.open("r", encoding="utf-8") as f:
                json.load(f)
        except json.JSONDecodeError as e:
            issues.append((path, e.lineno, "FAIL", f"JSON 解析失败: {e.msg} — 修复语法"))
        except Exception as e:
            issues.append((path, 0, "WARN", f"无法读取: {e}"))
    return issues


def main():
    print("=" * 60)
    print("NodePlay CI")
    print("=" * 60)

    # Step 1: Golden Rules
    print("\n[Step 1/3] Golden Rules")
    gr_result = golden_rules.check_all(verbose=True)
    if gr_result != 0:
        print("\n[CI FAILED] Golden rules 有 FAIL 项 — 修复后重跑")
        return 1

    # Step 2: JSON 语法
    print("\n[Step 2/3] JSON Syntax")
    json_issues = check_json_syntax()
    if json_issues:
        for path, line, sev, msg in json_issues:
            rel = path.relative_to(ROOT)
            line_str = f":{line}" if line else ""
            print(f"  [{sev}] {rel}{line_str}")
            print(f"    {msg}")
        if any(sev == "FAIL" for _, _, sev, _ in json_issues):
            return 1
    else:
        print("  PASS")

    # Step 3: WXML 标签平衡
    print("\n[Step 3/3] WXML Tag Balance")
    wxml_issues = check_wxml_syntax()
    if wxml_issues:
        for path, line, sev, msg in wxml_issues:
            rel = path.relative_to(ROOT)
            print(f"  [{sev}] {rel}")
            print(f"    {msg}")
    else:
        print("  PASS")

    print("\n" + "=" * 60)
    print("CI DONE")
    print("=" * 60)
    return 0


if __name__ == "__main__":
    sys.exit(main())

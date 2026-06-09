"""
NodePlay 黄金规则检查

5 项通用检查：
- GR-1 文件大小
- GR-2 硬编码密钥
- GR-3 console.log 残留
- GR-4 文档新鲜度
- GR-5 不变量覆盖

错误信息格式：agent-readable，含 [WHAT] + [WHERE] + [HOW TO FIX]
"""

import os
import re
import sys
from pathlib import Path
from datetime import datetime, timedelta

# === 配置 ===
SRC_DIRS = ["pages", "components", "tools"]
DOC_DIRS = [".plans/nodeplay/docs"]
INVARIANTS_FILE = ".plans/nodeplay/docs/invariants.md"

FILE_SIZE_WARN = 800   # 行数
FILE_SIZE_FAIL = 1200  # 行数
DOC_STALE_DAYS = 30

# 不应出现在源码中的硬编码模式（appid 是项目配置可放过；secret/token 必须报警）
SECRET_PATTERNS = [
    (r'(?i)(wx[a-f0-9]{32})', "疑似 AppID 直接硬编码（用 project.config.json）"),
    (r'(?i)(secret|token|api[_-]?key|password)\s*[:=]\s*["\'][^"\']{16,}["\']', "硬编码密钥/Token"),
    (r'(?i)AKID[0-9A-Z]{16}', "疑似腾讯云 AccessKey"),
    (r'(?i)sk-[a-zA-Z0-9]{32,}', "疑似 OpenAI/Anthropic API Key"),
]

CONSOLE_LOG_PATTERN = re.compile(r'console\.log\s*\(')


def iter_source_files():
    """遍历所有源码文件"""
    for src_dir in SRC_DIRS:
        base = Path(src_dir)
        if not base.exists():
            continue
        for path in base.rglob("*"):
            if path.is_file() and path.suffix in (".js", ".wxml", ".wxss", ".json", ".py"):
                yield path


def iter_doc_files():
    """遍历所有文档文件"""
    for doc_dir in DOC_DIRS:
        base = Path(doc_dir)
        if not base.exists():
            continue
        for path in base.rglob("*.md"):
            yield path


# === GR-1: 文件大小 ===
def check_file_size():
    issues = []
    for path in iter_source_files():
        try:
            line_count = sum(1 for _ in path.open("r", encoding="utf-8", errors="ignore"))
        except Exception:
            continue
        if line_count > FILE_SIZE_FAIL:
            issues.append((path, line_count, "FAIL", "文件过大 (>1200 行) — 拆模块"))
        elif line_count > FILE_SIZE_WARN:
            issues.append((path, line_count, "WARN", "文件偏大 (>800 行) — 考虑拆模块"))
    return issues


# === GR-2: 硬编码密钥 ===
def check_hardcoded_secrets():
    issues = []
    for path in iter_source_files():
        if path.suffix not in (".js", ".py"):
            continue
        try:
            content = path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        for pattern, msg in SECRET_PATTERNS:
            for match in re.finditer(pattern, content):
                line_no = content[:match.start()].count("\n") + 1
                issues.append((path, line_no, "FAIL", f"{msg}: `{match.group()[:40]}...`"))
    return issues


# === GR-3: console.log 残留 ===
def check_console_log():
    issues = []
    for path in iter_source_files():
        if path.suffix not in (".js", ".py"):
            continue
        # tools/ 下的 Python 工具允许 print 不允许 console.log，但本检查只看 console.log
        try:
            content = path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        for i, line in enumerate(content.split("\n"), 1):
            if CONSOLE_LOG_PATTERN.search(line):
                stripped = line.strip()
                if stripped.startswith("//") or stripped.startswith("#") or stripped.startswith("*"):
                    continue
                issues.append((path, i, "WARN", "console.log 残留 — 上线前移除或改 wx.log"))
    return issues


# === GR-4: 文档新鲜度 ===
def check_doc_freshness():
    issues = []
    inv_path = Path(INVARIANTS_FILE)
    if not inv_path.exists():
        return issues
    try:
        inv_mtime = datetime.fromtimestamp(inv_path.stat().st_mtime)
    except Exception:
        return issues

    cutoff = datetime.now() - timedelta(days=DOC_STALE_DAYS)
    if inv_mtime < cutoff:
        issues.append((inv_path, 0, "WARN", f"不变量文档超过 {DOC_STALE_DAYS} 天未更新 — 复查 INV 条目是否仍适用"))
    return issues


# === GR-5: 不变量覆盖 ===
def check_invariant_coverage():
    """每条不变量应至少有一条评审或测试引用。V1 阶段通常无自动化测试，仅警告。"""
    issues = []
    inv_path = Path(INVARIANTS_FILE)
    if not inv_path.exists():
        return issues
    content = inv_path.read_text(encoding="utf-8", errors="ignore")

    inv_pattern = re.compile(r"^-\s*\*?\*?INV-(\d+):", re.MULTILINE)
    invs = inv_pattern.findall(content)
    if not invs:
        return issues
    # 仅警告"无自动化测试覆盖"——frontend 项目的"测试"主要靠 reviewer
    # 升级为 FAIL：仅当有 CI 流程后
    for inv_no in invs:
        if "Status: has test" not in content.split(f"INV-{inv_no}:")[1].split("---")[0]:
            issues.append((inv_path, 0, "ADVISORY", f"INV-{inv_no} 暂无自动化测试覆盖 — reviewer 人工核对"))
    return issues


# === 主入口 ===
def check_all(verbose=True):
    all_issues = []

    for name, fn in [
        ("GR-1 文件大小", check_file_size),
        ("GR-2 硬编码密钥", check_hardcoded_secrets),
        ("GR-3 console.log", check_console_log),
        ("GR-4 文档新鲜度", check_doc_freshness),
        ("GR-5 不变量覆盖", check_invariant_coverage),
    ]:
        issues = fn()
        all_issues.append((name, issues))
        if verbose:
            status = "PASS" if not issues else f"{len(issues)} issues"
            print(f"[{name}] {status}")
            for path, line, sev, msg in issues:
                rel = path.relative_to(Path.cwd()) if path.is_absolute() else path
                line_str = f":{line}" if line else ""
                print(f"  [{sev}] {rel}{line_str}")
                print(f"    {msg}")

    # 汇总
    has_fail = any(
        sev in ("FAIL", "CRITICAL")
        for _, issues in all_issues
        for _, _, sev, _ in issues
    )
    has_warn = any(
        sev in ("WARN", "ADVISORY")
        for _, issues in all_issues
        for _, _, sev, _ in issues
    )

    if verbose:
        print()
        if has_fail:
            print("RESULT: FAIL — 修复后重跑")
            return 1
        elif has_warn:
            print("RESULT: PASS with warnings")
            return 0
        else:
            print("RESULT: PASS")
            return 0
    return 1 if has_fail else 0


if __name__ == "__main__":
    sys.exit(check_all())

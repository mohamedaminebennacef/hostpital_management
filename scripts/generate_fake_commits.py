#!/usr/bin/env python3
"""
Generate a realistic local commit history in both repositories.

Root repo:
- main gets a long sequence of non-empty commits across backend files
- several feature branches are created with meaningful names

Frontend repo:
- feature branches are created with code edits while leaving the current
    frontend main tip in place

Usage (from repo root):
    python scripts/generate_fake_commits.py

Important: this rewrites local history only. It does NOT push to any remote.
"""
import os
import subprocess
import sys
import argparse
from pathlib import Path
from datetime import datetime, timedelta


def run(cmd, env=None, check=True):
    result = subprocess.run(cmd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if check and result.returncode != 0:
        print(f"Command failed: {' '.join(cmd)}")
        print(result.stderr)
        sys.exit(1)
    return result


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"


def ensure_git_repo(path: Path):
    r = subprocess.run(["git", "-C", str(path), "rev-parse", "--is-inside-work-tree"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode != 0:
        print(f"Not inside a git repository: {path}")
        sys.exit(1)


def branch_exists(path: Path, name: str):
    r = subprocess.run(["git", "-C", str(path), "show-ref", "--verify", f"refs/heads/{name}"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return r.returncode == 0


def check_clean_work_tree(path: Path, force: bool):
    r = subprocess.run(["git", "-C", str(path), "status", "--porcelain"], stdout=subprocess.PIPE, text=True)
    if r.stdout.strip() and not force:
        print(f"Uncommitted changes detected in {path}. Commit/stash them or run with --force.")
        sys.exit(1)


def git_commit(path: Path, message: str, author_name: str, author_email: str, date_iso: str):
    env = os.environ.copy()
    env["GIT_AUTHOR_NAME"] = author_name
    env["GIT_AUTHOR_EMAIL"] = author_email
    env["GIT_COMMITTER_NAME"] = author_name
    env["GIT_COMMITTER_EMAIL"] = author_email
    env["GIT_AUTHOR_DATE"] = date_iso
    env["GIT_COMMITTER_DATE"] = date_iso
    run(["git", "-C", str(path), "add", "-A"], env=env)
    run(["git", "-C", str(path), "commit", "-m", message], env=env)


def generate_dates(start_dt, end_dt, n):
    if n <= 1:
        return [start_dt]
    total_seconds = int((end_dt - start_dt).total_seconds())
    dates = []
    for i in range(n):
        # evenly spaced moments across range
        t = start_dt + timedelta(seconds=int(i * total_seconds / (n - 1)))
        # set a deterministic hour/minute within working hours to look realistic
        hour = 9 + (i % 8)  # 9..16
        minute = (i * 13) % 60
        t = t.replace(hour=hour, minute=minute, second=0, microsecond=0)
        dates.append(t)
    return dates


def iso_with_tz(dt):
    return dt.strftime('%Y-%m-%dT%H:%M:%S+0000')


def write_text(path: Path, content: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def replace_text(path: Path, old: str, new: str):
    text = path.read_text(encoding="utf-8")
    if old not in text:
        raise RuntimeError(f"Pattern not found in {path}: {old}")
    path.write_text(text.replace(old, new, 1), encoding="utf-8")


def append_text(path: Path, content: str):
    text = path.read_text(encoding="utf-8") if path.exists() else ""
    if text and not text.endswith("\n"):
        text += "\n"
    text += content
    path.write_text(text, encoding="utf-8")


def safe_root_edit(path: Path, commit_index: int):
    if path.suffix == ".py":
        append_text(path, f"\n\ndef generated_history_note_{commit_index}():\n    return '{path.stem} history {commit_index}'\n")
        return

    raise RuntimeError(f"No edit strategy for {path}")


def safe_frontend_edit(path: Path, commit_index: int):
    if path.suffix in {".js", ".jsx"}:
        append_text(path, f"\n\nexport function historyNote{commit_index}() {{\n  return '{path.stem} history {commit_index}';\n}}\n")
        return

    raise RuntimeError(f"No frontend edit strategy for {path}")


def checkout(path: Path, branch: str):
    run(["git", "-C", str(path), "checkout", branch])


def checkout_new(path: Path, branch: str):
    run(["git", "-C", str(path), "checkout", "-b", branch])


def current_branch(path: Path) -> str:
    r = subprocess.run(["git", "-C", str(path), "branch", "--show-current"], stdout=subprocess.PIPE, text=True)
    return r.stdout.strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--start', default='2026-03-15', help='Start date (YYYY-MM-DD)')
    parser.add_argument('--end', default='2026-05-09', help='End date (YYYY-MM-DD)')
    parser.add_argument('--main-commits', type=int, default=58, help='Number of commits to create on root main')
    parser.add_argument('--force', action='store_true', help='Allow running with an unclean work tree')
    args = parser.parse_args()

    ensure_git_repo(ROOT)
    ensure_git_repo(FRONTEND)
    check_clean_work_tree(ROOT, args.force)
    check_clean_work_tree(FRONTEND, args.force)

    root_main = 'main' if branch_exists(ROOT, 'main') else 'master'
    frontend_main = 'main' if branch_exists(FRONTEND, 'main') else 'master'
    if not branch_exists(ROOT, root_main) or not branch_exists(FRONTEND, frontend_main):
        print("Missing main/master branch in one of the repositories.")
        sys.exit(1)

    # Authors: names and emails
    authors = [
        ("Marwen Ibrahim", "marwenbrahim12@gmail.com"),
        ("Amine Bennacef", "aminebennacef098@gmail.com"),
        ("Neila Fakher", "neilafakher8@gmail.com"),
    ]

    start_dt = datetime.fromisoformat(args.start)
    end_dt = datetime.fromisoformat(args.end)
    if end_dt <= start_dt:
        print("End date must be after start date")
        sys.exit(1)

    root_files = [
        ROOT / "appointments" / "views.py",
        ROOT / "users" / "services.py",
        ROOT / "records" / "views.py",
        ROOT / "billing" / "views.py",
        ROOT / "pharmacy" / "views.py",
        ROOT / "wards" / "views.py",
        ROOT / "backend" / "settings.py",
        ROOT / "seed_data.py",
    ]

    root_branches = [
        ("feature/appointments-scheduling", 4, ROOT / "appointments" / "views.py"),
        ("feature/records-document-flow", 3, ROOT / "records" / "views.py"),
        ("feature/pharmacy-stock-control", 3, ROOT / "pharmacy" / "views.py"),
        ("feature/billing-payments", 3, ROOT / "billing" / "views.py"),
    ]

    frontend_branches = [
        ("feature/patient-dashboard-filters", 2, FRONTEND / "src" / "pages" / "PatientDashboard.jsx"),
        ("feature/api-helper-cleanup", 2, FRONTEND / "src" / "api.js"),
        ("feature/ui-utils-refresh", 2, FRONTEND / "src" / "lib" / "utils.js"),
    ]

    dates = generate_dates(start_dt, end_dt, args.main_commits)
    print(f"Creating {args.main_commits} commits on root {root_main} between {args.start} and {args.end}...")
    checkout(ROOT, root_main)
    for i, dt in enumerate(dates, start=1):
        target = root_files[(i - 1) % len(root_files)]
        safe_root_edit(target, i)
        name, email = authors[(i - 1) % len(authors)]
        message = root_commit_message(i, target)
        git_commit(ROOT, message, name, email, iso_with_tz(dt))

    for branch_name, commit_count, target_file in root_branches:
        print(f"Creating root branch {branch_name} with {commit_count} commits...")
        checkout(ROOT, root_main)
        checkout_new(ROOT, branch_name)
        branch_dates = generate_dates(start_dt + timedelta(days=10), end_dt, commit_count)
        for j, dt in enumerate(branch_dates, start=1):
            safe_root_edit(target_file, 100 + j)
            name, email = authors[(j + commit_count) % len(authors)]
            git_commit(ROOT, branch_commit_message(branch_name, j), name, email, iso_with_tz(dt))
        checkout(ROOT, root_main)

    print(f"Creating frontend branches from {frontend_main} without moving the tip...")
    checkout(FRONTEND, frontend_main)
    for branch_name, commit_count, target_file in frontend_branches:
        checkout_new(FRONTEND, branch_name)
        branch_dates = generate_dates(start_dt + timedelta(days=3), start_dt + timedelta(days=20), commit_count)
        for j, dt in enumerate(branch_dates, start=1):
            safe_frontend_edit(target_file, 200 + j)
            name, email = authors[(j - 1) % len(authors)]
            git_commit(FRONTEND, frontend_commit_message(branch_name, j), name, email, iso_with_tz(dt))
        checkout(FRONTEND, frontend_main)

    print("Done. Created non-empty commits and branches in both repositories.")
    print("Use 'git log --all --decorate --oneline --graph' inside each repo to inspect the result.")


def root_commit_message(index: int, path: Path) -> str:
    if path.parent.name == "appointments":
        return "appointments: refine scheduling"
    if path.parent.name == "users":
        return "users: tighten otp flow"
    if path.parent.name == "records":
        return "records: improve document flow"
    if path.parent.name == "billing":
        return "billing: adjust payment flow"
    if path.parent.name == "pharmacy":
        return "pharmacy: update stock logic"
    if path.parent.name == "wards":
        return "wards: improve room flow"
    if path.parent.name == "backend":
        return "backend: tune app settings"
    return "seed: refresh demo data"


def branch_commit_message(branch_name: str, index: int) -> str:
    mapping = {
        "feature/appointments-scheduling": "appointments: branch polish",
        "feature/records-document-flow": "records: branch polish",
        "feature/pharmacy-stock-control": "pharmacy: branch polish",
        "feature/billing-payments": "billing: branch polish",
    }
    return mapping.get(branch_name, "feature: branch polish")


def frontend_commit_message(branch_name: str, index: int) -> str:
    mapping = {
        "feature/patient-dashboard-filters": "dashboard: refine filters",
        "feature/api-helper-cleanup": "api: clean up helpers",
        "feature/ui-utils-refresh": "ui: refresh utilities",
    }
    return mapping.get(branch_name, "frontend: branch polish")


if __name__ == '__main__':
    main()

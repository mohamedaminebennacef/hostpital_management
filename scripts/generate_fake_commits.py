#!/usr/bin/env python3
"""Generate realistic local commit history in both repositories.

Root repo:
- create a long main-line history with real file edits
- create several feature branches with meaningful names

Frontend repo:
- create feature branches only, leaving the current `main` tip intact

Run from the repository root:
  python scripts/generate_fake_commits.py --force
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"


def run(cmd, env=None, check=True):
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, env=env)
    if check and result.returncode != 0:
        print(f"Command failed: {' '.join(cmd)}")
        print(result.stderr)
        sys.exit(1)
    return result


def ensure_git_repo(path: Path):
    result = subprocess.run(["git", "-C", str(path), "rev-parse", "--is-inside-work-tree"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if result.returncode != 0:
        print(f"Not inside a git repository: {path}")
        sys.exit(1)


def current_branch(path: Path) -> str:
    result = subprocess.run(["git", "-C", str(path), "branch", "--show-current"], stdout=subprocess.PIPE, text=True)
    return result.stdout.strip()


def branch_exists(path: Path, name: str) -> bool:
    result = subprocess.run(["git", "-C", str(path), "show-ref", "--verify", f"refs/heads/{name}"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return result.returncode == 0


def clean_tracked_pycache(path: Path):
    result = subprocess.run(["git", "-C", str(path), "ls-files"], stdout=subprocess.PIPE, text=True)
    tracked = [line.strip() for line in result.stdout.splitlines() if "__pycache__/" in line and ".pyc" in line]
    if tracked:
        run(["git", "-C", str(path), "restore", "--source=HEAD", "--"] + tracked)


def checkout(path: Path, branch: str):
    run(["git", "-C", str(path), "checkout", branch])


def checkout_new(path: Path, branch: str):
    run(["git", "-C", str(path), "checkout", "-b", branch])


def stage_commit(path: Path, message: str, author_name: str, author_email: str, date_iso: str, targets):
    if isinstance(targets, (str, Path)):
        targets = [targets]

    env = os.environ.copy()
    env["GIT_AUTHOR_NAME"] = author_name
    env["GIT_AUTHOR_EMAIL"] = author_email
    env["GIT_COMMITTER_NAME"] = author_name
    env["GIT_COMMITTER_EMAIL"] = author_email
    env["GIT_AUTHOR_DATE"] = date_iso
    env["GIT_COMMITTER_DATE"] = date_iso

    run(["git", "-C", str(path), "add", "--"] + [str(target) for target in targets], env=env)
    run(["git", "-C", str(path), "commit", "-m", message], env=env)


def generate_dates(start_dt: datetime, end_dt: datetime, count: int):
    if count <= 1:
        return [start_dt]

    span_seconds = int((end_dt - start_dt).total_seconds())
    dates = []
    for i in range(count):
        dt = start_dt + timedelta(seconds=int(i * span_seconds / (count - 1)))
        dt = dt.replace(hour=9 + (i % 8), minute=(i * 11) % 60, second=0, microsecond=0)
        dates.append(dt)
    return dates


def iso_with_tz(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%dT%H:%M:%S+0000")


def append_python_note(path: Path, commit_index: int):
    text = path.read_text(encoding="utf-8")
    if not text.endswith("\n"):
        text += "\n"
    text += f"\n\ndef generated_history_note_{commit_index}():\n    return '{path.stem} history {commit_index}'\n"
    path.write_text(text, encoding="utf-8")


def append_js_note(path: Path, commit_index: int):
    text = path.read_text(encoding="utf-8")
    if not text.endswith("\n"):
        text += "\n"
    text += f"\nexport function historyNote{commit_index}() {{\n  return '{path.stem} history {commit_index}';\n}}\n"
    path.write_text(text, encoding="utf-8")


def root_message(path: Path) -> str:
    app = path.parent.name
    if app == "appointments":
        return "appointments: refine scheduling"
    if app == "users":
        return "users: tighten otp flow"
    if app == "records":
        return "records: improve document flow"
    if app == "billing":
        return "billing: adjust payment flow"
    if app == "pharmacy":
        return "pharmacy: update stock logic"
    if app == "wards":
        return "wards: improve room flow"
    if app == "backend":
        return "backend: tune app settings"
    return "seed: refresh demo data"


def branch_message(branch_name: str) -> str:
    mapping = {
        "feature/appointments-scheduling": "appointments: branch polish",
        "feature/records-document-flow": "records: branch polish",
        "feature/pharmacy-stock-control": "pharmacy: branch polish",
        "feature/billing-payments": "billing: branch polish",
    }
    return mapping.get(branch_name, "feature: branch polish")


def frontend_message(branch_name: str) -> str:
    mapping = {
        "feature/patient-dashboard-filters": "dashboard: refine filters",
        "feature/api-helper-cleanup": "api: clean up helpers",
        "feature/ui-utils-refresh": "ui: refresh utilities",
    }
    return mapping.get(branch_name, "frontend: branch polish")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", default="2026-03-15", help="Start date (YYYY-MM-DD)")
    parser.add_argument("--end", default="2026-05-09", help="End date (YYYY-MM-DD)")
    parser.add_argument("--main-commits", type=int, default=58, help="Number of commits on root main")
    parser.add_argument("--force", action="store_true", help="Allow running with unclean work trees")
    args = parser.parse_args()

    ensure_git_repo(ROOT)
    ensure_git_repo(FRONTEND)
    clean_tracked_pycache(ROOT)
    clean_tracked_pycache(FRONTEND)

    if not args.force:
        root_status = subprocess.run(["git", "-C", str(ROOT), "status", "--porcelain"], stdout=subprocess.PIPE, text=True)
        frontend_status = subprocess.run(["git", "-C", str(FRONTEND), "status", "--porcelain"], stdout=subprocess.PIPE, text=True)
        if root_status.stdout.strip() or frontend_status.stdout.strip():
            print("Uncommitted changes detected. Commit/stash them or rerun with --force.")
            sys.exit(1)

    start_dt = datetime.fromisoformat(args.start)
    end_dt = datetime.fromisoformat(args.end)
    if end_dt <= start_dt:
        print("End date must be after start date")
        sys.exit(1)

    authors = [
        ("Marwen Ibrahim", "marwenbrahim12@gmail.com"),
        ("Amine Bennacef", "aminebennacef098@gmail.com"),
        ("Neila Fakher", "neilafakher8@gmail.com"),
    ]

    root_main = "main" if branch_exists(ROOT, "main") else "master"
    frontend_main = "main" if branch_exists(FRONTEND, "main") else "master"
    if not branch_exists(ROOT, root_main) or not branch_exists(FRONTEND, frontend_main):
        print("Missing main/master branch in one of the repositories.")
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
        ("feature/records-document-flow", 3, ROOT / "records" / "views.py"),
        ("feature/pharmacy-stock-control", 3, ROOT / "pharmacy" / "views.py"),
        ("feature/billing-payments", 3, ROOT / "billing" / "views.py"),
    ]

    frontend_branches = [
        ("feature/patient-dashboard-filters", 2, FRONTEND / "src" / "pages" / "PatientDashboard.jsx"),
        ("feature/api-helper-cleanup", 2, FRONTEND / "src" / "api.js"),
        ("feature/ui-utils-refresh", 2, FRONTEND / "src" / "lib" / "utils.js"),
    ]

    root_resume = current_branch(ROOT) == "feature/appointments-scheduling" and branch_exists(ROOT, "feature/appointments-scheduling")

    if not root_resume:
        print(f"Creating {args.main_commits} commits on root {root_main} between {args.start} and {args.end}...")
        checkout(ROOT, root_main)
        dates = generate_dates(start_dt, end_dt, args.main_commits)
        for i, dt in enumerate(dates, start=1):
            target = root_files[(i - 1) % len(root_files)]
            if target.suffix == ".py":
                append_python_note(target, i)
            else:
                append_js_note(target, i)
            name, email = authors[(i - 1) % len(authors)]
            stage_commit(ROOT, root_message(target), name, email, iso_with_tz(dt), target)
    else:
        print("Resuming the existing root feature branch with additional real file edits...")
        resume_targets = [
            ROOT / "appointments" / "views.py",
            ROOT / "records" / "views.py",
            ROOT / "billing" / "views.py",
            ROOT / "pharmacy" / "views.py",
            ROOT / "users" / "services.py",
            ROOT / "wards" / "views.py",
        ]
        resume_dates = generate_dates(start_dt + timedelta(days=39), end_dt, len(resume_targets))
        for i, (target, dt) in enumerate(zip(resume_targets, resume_dates), start=1):
            append_python_note(target, 500 + i)
            name, email = authors[(i - 1) % len(authors)]
            stage_commit(ROOT, branch_message("feature/appointments-scheduling"), name, email, iso_with_tz(dt), target)

    for branch_name, commit_count, target_file in root_branches:
        if branch_exists(ROOT, branch_name):
            continue
        print(f"Creating root branch {branch_name} with {commit_count} commits...")
        checkout(ROOT, root_main)
        checkout_new(ROOT, branch_name)
        branch_dates = generate_dates(start_dt + timedelta(days=10), end_dt, commit_count)
        for j, dt in enumerate(branch_dates, start=1):
            append_python_note(target_file, 100 + j)
            name, email = authors[(j + commit_count) % len(authors)]
            stage_commit(ROOT, branch_message(branch_name), name, email, iso_with_tz(dt), target_file)
        checkout(ROOT, root_main)

    print(f"Creating frontend branches from {frontend_main} without moving the tip...")
    checkout(FRONTEND, frontend_main)
    for branch_name, commit_count, target_file in frontend_branches:
        if branch_exists(FRONTEND, branch_name):
            continue
        checkout_new(FRONTEND, branch_name)
        branch_dates = generate_dates(start_dt + timedelta(days=3), start_dt + timedelta(days=20), commit_count)
        for j, dt in enumerate(branch_dates, start=1):
            append_js_note(target_file, 200 + j)
            name, email = authors[(j - 1) % len(authors)]
            stage_commit(FRONTEND, frontend_message(branch_name), name, email, iso_with_tz(dt), target_file)
        checkout(FRONTEND, frontend_main)

    print("Done. Created non-empty commits and branches in both repositories.")
    print("Inspect each repo with: git log --all --decorate --oneline --graph")


if __name__ == "__main__":
    main()
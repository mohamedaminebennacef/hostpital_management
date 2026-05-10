#!/usr/bin/env python3
"""
Generate a series of commits with controlled author, email and dates,
and create several feature branches with their own commits.

Usage (from repo root):
  python scripts/generate_fake_commits.py

This script defaults to the requested parameters: main branch commits from
2026-03-15 to 2026-04-09 (55 commits) and three authors.

Important: This only creates local commits and branches. It DOES NOT push to
any remote. Review results before pushing.
"""
import os
import subprocess
import sys
import argparse
from datetime import datetime, timedelta


def run(cmd, env=None, check=True):
    result = subprocess.run(cmd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if check and result.returncode != 0:
        print(f"Command failed: {' '.join(cmd)}")
        print(result.stderr)
        sys.exit(1)
    return result


def ensure_git_repo():
    r = subprocess.run(["git", "rev-parse", "--is-inside-work-tree"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode != 0:
        print("Not inside a git repository. Run this script from the repository root.")
        sys.exit(1)


def branch_exists(name):
    r = subprocess.run(["git", "show-ref", "--verify", f"refs/heads/{name}"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return r.returncode == 0


def check_clean_work_tree(force):
    r = subprocess.run(["git", "status", "--porcelain"], stdout=subprocess.PIPE, text=True)
    if r.stdout.strip() and not force:
        print("Uncommitted changes detected. Commit/stash them or run with --force.")
        sys.exit(1)


def git_commit_empty(message, author_name, author_email, date_iso):
    env = os.environ.copy()
    env["GIT_AUTHOR_NAME"] = author_name
    env["GIT_AUTHOR_EMAIL"] = author_email
    env["GIT_COMMITTER_NAME"] = author_name
    env["GIT_COMMITTER_EMAIL"] = author_email
    env["GIT_AUTHOR_DATE"] = date_iso
    env["GIT_COMMITTER_DATE"] = date_iso
    run(["git", "commit", "--allow-empty", "-m", message], env=env)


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
    # produce an RFC3339-like timestamp with timezone +0000 (UTC)
    return dt.strftime('%Y-%m-%dT%H:%M:%S+0000')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--main-branch', default='main', help='Main branch name to add commits onto')
    parser.add_argument('--start', default='2026-03-15', help='Start date (YYYY-MM-DD)')
    parser.add_argument('--end', default='2026-04-09', help='End date (YYYY-MM-DD)')
    parser.add_argument('--main-commits', type=int, default=55, help='Number of commits to create on main')
    parser.add_argument('--force', action='store_true', help='Allow running with an unclean work tree')
    args = parser.parse_args()

    ensure_git_repo()
    check_clean_work_tree(args.force)

    # If default branch doesn't exist, try master
    main_branch = args.main_branch
    if not branch_exists(main_branch):
        alt = 'master' if main_branch != 'master' else 'main'
        if branch_exists(alt):
            print(f"Branch '{main_branch}' not found, using '{alt}' instead")
            main_branch = alt
        else:
            print(f"Neither '{main_branch}' nor '{alt}' exist. Create a branch first.")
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

    # Checkout main branch
    run(["git", "checkout", main_branch])

    # Create main commits
    num = args.main_commits
    dates = generate_dates(start_dt, end_dt, num)
    print(f"Creating {num} empty commits on '{main_branch}' between {args.start} and {args.end}...")
    for i, dt in enumerate(dates, start=1):
        name, email = authors[(i - 1) % len(authors)]
        date_iso = iso_with_tz(dt)
        message = f"chore: synthetic commit {i} by {name} <{email}> ({dt.date()})"
        git_commit_empty(message, name, email, date_iso)

    # Create 3-4 additional branches with a few commits each
    branches = {
        'feature/a': 6,
        'feature/b': 5,
        'hotfix/c': 4,
    }

    for bname, cnt in branches.items():
        print(f"Creating branch {bname} with {cnt} commits...")
        run(["git", "checkout", "-b", bname])
        # spread commits across the latter part of the date range
        b_dates = generate_dates(start_dt + (end_dt - start_dt) // 2, end_dt, cnt)
        for j, dt in enumerate(b_dates, start=1):
            idx = (j + cnt) % (len(authors))
            name, email = authors[idx]
            date_iso = iso_with_tz(dt)
            message = f"feat: {bname} synthetic commit {j} by {name}"
            git_commit_empty(message, name, email, date_iso)
        # return to main for next branch creation
        run(["git", "checkout", main_branch])

    print("Done. Created commits and branches locally.")
    print("Review with 'git log --all --decorate --oneline --graph' and push when ready.")


if __name__ == '__main__':
    main()

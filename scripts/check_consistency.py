#!/usr/bin/env python3
"""Consistency check between frontend/src/data/* and backend/knowledge_base.md."""

from __future__ import annotations

import os
import re
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATA_DIR = REPO_ROOT / "frontend" / "src" / "data"
DEFAULT_KB_PATH = REPO_ROOT / "backend" / "knowledge_base.md"
DEFAULT_BACKEND_MAIN = REPO_ROOT / "backend" / "main.py"
DEFAULT_BACKEND_ENV_EXAMPLE = REPO_ROOT / "backend" / ".env.example"

BANNED_PHRASES = [
    "x.com",
    "twitter",
    "koyeb",
    "loop-free",
    "dark-mode-first",
    "dark-first",
    "todo",
]


def extract_skills(skills_ts: str) -> list[str]:
    skills: list[str] = []
    for block in re.findall(r"skills:\s*\[([^\]]+)\]", skills_ts, flags=re.DOTALL):
        skills.extend(re.findall(r'["\']([^"\']+)["\']', block))
    return skills


def extract_projects(projects_ts: str) -> list[dict[str, object]]:
    projects: list[dict[str, object]] = []
    # Split on top-level project objects by matching id: "..."
    chunks = re.split(r'(?=\{\s*id:\s*["\'])', projects_ts)
    for chunk in chunks:
        title_m = re.search(r'title:\s*["\']([^"\']+)["\']', chunk)
        if not title_m:
            continue
        urls = re.findall(r'url:\s*["\'](https?://[^"\']+)["\']', chunk)
        projects.append({"title": title_m.group(1), "urls": urls})
    return projects


def extract_contact(contact_ts: str) -> dict[str, str]:
    email_m = re.search(r'email:\s*["\']([^"\']+)["\']', contact_ts)
    resume_m = re.search(r'resumeUrl:\s*["\']([^"\']+)["\']', contact_ts)
    linkedin_m = re.search(r'name:\s*["\']LinkedIn["\']\s*,\s*url:\s*["\']([^"\']+)["\']', contact_ts)
    github_m = re.search(r'name:\s*["\']GitHub["\']\s*,\s*url:\s*["\']([^"\']+)["\']', contact_ts)
    return {
        "email": email_m.group(1) if email_m else "",
        "resumeUrl": resume_m.group(1) if resume_m else "",
        "linkedin": linkedin_m.group(1) if linkedin_m else "",
        "github": github_m.group(1) if github_m else "",
    }


def extract_experiences(experience_ts: str) -> list[dict[str, object]]:
    experiences: list[dict[str, object]] = []
    chunks = re.split(r'(?=\{\s*id:\s*["\'])', experience_ts)
    for chunk in chunks:
        company_m = re.search(r'company:\s*["\']([^"\']+)["\']', chunk)
        ongoing_m = re.search(r'ongoing:\s*(true|false)', chunk)
        if not company_m or not ongoing_m:
            continue
        experiences.append(
            {
                "company": company_m.group(1),
                "ongoing": ongoing_m.group(1) == "true",
            }
        )
    return experiences


def extract_backend_env_vars(main_py: str) -> set[str]:
    vars_found = set(re.findall(r'os\.getenv\(\s*["\']([A-Z0-9_]+)["\']', main_py))
    vars_found.update(re.findall(r'os\.environ(?:\.get)?\(\s*["\']([A-Z0-9_]+)["\']', main_py))
    vars_found.update(re.findall(r'os\.environ\[\s*["\']([A-Z0-9_]+)["\']\s*\]', main_py))
    return vars_found


def extract_env_example_keys(env_example: str) -> set[str]:
    keys: set[str] = set()
    for line in env_example.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if "=" in stripped:
            keys.add(stripped.split("=", 1)[0].strip())
    return keys


def check_consistency(
    data_dir: Path = DEFAULT_DATA_DIR,
    kb_path: Path = DEFAULT_KB_PATH,
    backend_main_path: Path = DEFAULT_BACKEND_MAIN,
    backend_env_example_path: Path = DEFAULT_BACKEND_ENV_EXAMPLE,
) -> list[str]:
    errors: list[str] = []

    if not kb_path.exists():
        return [f"Knowledge base not found at {kb_path}"]

    kb_text = kb_path.read_text(encoding="utf-8")
    kb_lower = kb_text.lower()

    # 1. Skills check
    skills_ts = (data_dir / "skills.ts").read_text(encoding="utf-8")
    for skill in extract_skills(skills_ts):
        if skill.lower() not in kb_lower:
            errors.append(f"Skill '{skill}' from skills.ts is missing from knowledge_base.md")

    # 2. Projects check (title and links)
    projects_ts = (data_dir / "projects.ts").read_text(encoding="utf-8")
    for proj in extract_projects(projects_ts):
        title = str(proj["title"])
        if title.lower() not in kb_lower:
            errors.append(f"Project '{title}' from projects.ts is missing from knowledge_base.md")
        for url in proj["urls"]:  # type: ignore[attr-defined]
            normalized_url = str(url).rstrip("/")
            if normalized_url.lower() not in kb_lower:
                errors.append(f"Project link '{url}' for '{title}' is missing from knowledge_base.md")

    # 3. Contact check (email, LinkedIn, GitHub)
    contact_ts = (data_dir / "contact.ts").read_text(encoding="utf-8")
    contact = extract_contact(contact_ts)
    for key, val in contact.items():
        if not val:
            errors.append(f"Contact field '{key}' could not be parsed from contact.ts")
        elif val.lower() not in kb_lower:
            errors.append(f"Contact {key} '{val}' from contact.ts differs or is missing in knowledge_base.md")

    # 4. Experience ongoing/completed status check
    experience_ts = (data_dir / "experience.ts").read_text(encoding="utf-8")
    # Split KB experience section by ### headings
    exp_section_m = re.search(r"##\s*5\.\s*Professional Experience(.*?)(?:\n##\s*\d+\.|\Z)", kb_text, flags=re.DOTALL)
    exp_section = exp_section_m.group(1) if exp_section_m else kb_text
    role_blocks = re.split(r"(?=###\s*\d+\.)", exp_section)

    for exp in extract_experiences(experience_ts):
        company = str(exp["company"])
        short_name = company.split("(")[0].strip().lower()
        is_ongoing = bool(exp["ongoing"])
        if not is_ongoing:
            matching_blocks = [b for b in role_blocks if short_name in b.lower()]
            for block in matching_blocks:
                if re.search(r"\b(present|ongoing)\b", block, flags=re.IGNORECASE):
                    errors.append(
                        f"Role '{company}' is marked ongoing: false in experience.ts, "
                        "but knowledge_base.md mentions 'Present' or 'Ongoing' for it"
                    )

    # 5. Banned phrases and LSTM near SmartAQI
    for phrase in BANNED_PHRASES:
        if phrase in kb_lower:
            errors.append(f"Banned phrase '{phrase}' found in knowledge_base.md")

    for m in re.finditer(r"smartaqi", kb_lower):
        start = max(0, m.start() - 250)
        end = min(len(kb_lower), m.end() + 450)
        window = kb_lower[start:end]
        if "lstm" in window:
            errors.append("Banned term 'LSTM' found near 'SmartAQI' in knowledge_base.md")
            break

    # 6. Backend env example check
    if not backend_env_example_path.exists():
        errors.append(f"Backend env example not found at {backend_env_example_path}")
    elif backend_main_path.exists():
        main_py = backend_main_path.read_text(encoding="utf-8")
        env_example = backend_env_example_path.read_text(encoding="utf-8")
        expected_vars = extract_backend_env_vars(main_py)
        documented_vars = extract_env_example_keys(env_example)
        for var in sorted(expected_vars):
            if var not in documented_vars:
                errors.append(f"Backend env var '{var}' read in backend/main.py is missing from backend/.env.example")

    return errors


def main() -> int:
    kb_override = Path(os.environ["KB_PATH_OVERRIDE"]) if "KB_PATH_OVERRIDE" in os.environ else DEFAULT_KB_PATH
    errors = check_consistency(DEFAULT_DATA_DIR, kb_override)
    if errors:
        print("Consistency check FAILED:")
        for err in errors:
            print(f"  - {err}")
        return 1
    print("Consistency check PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

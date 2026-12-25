"""Build the Foundry package and a clean GitHub upload snapshot. Python 3.9+."""
import argparse
import json
import os
import re
import zipfile
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SYSTEM = ROOT / "arm4-atelier"
DIST = ROOT / "dist"


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def archive(path, files):
    with zipfile.ZipFile(path, "w") as out:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            out.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(path) as check:
        require(set(check.namelist()) == set(files), "Unexpected archive entries")
        for name, data in files.items():
            require(check.read(name) == data, "Invalid archive entry " + name)


def build():
    parser = argparse.ArgumentParser()
    target = parser.add_mutually_exclusive_group()
    target.add_argument("--repository", help="GitHub OWNER/REPO or https://github.com/OWNER/REPO")
    target.add_argument("--base-url", help="Static HTTPS directory containing system.json and vVERSION/arm4-atelier.zip")
    target.add_argument("--offline", action="store_true", help="Build without remote URLs")
    args = parser.parse_args()
    if not args.offline and args.base_url is None and args.repository is None:
        args.repository = "Lucitus80/arm4-atelier"
    manifest = json.loads((SYSTEM / "system.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    require(manifest["id"] == SYSTEM.name and re.fullmatch(r"[0-9]+[.][0-9]+[.][0-9]+", version), "Invalid system or version")
    tag = "v" + version
    if os.getenv("GITHUB_REF_TYPE") == "tag":
        require(os.getenv("GITHUB_REF_NAME") == tag, "Git tag must match " + tag)
    history = (ROOT / "changelog.md").read_text(encoding="utf-8")
    section = history.split("\n## ")[1].split("\n## ")[0]
    require(section.split()[0] == version, "Add this version at the top of changelog.md")
    package = "arm4-atelier.zip"
    if args.repository:
        repo = args.repository.rstrip("/").removeprefix("https://github.com/").removesuffix(".git")
        require(re.fullmatch(r"[a-zA-Z0-9-]+/[a-zA-Z0-9_.-]+", repo) and repo.split("/")[-1] not in (".",".."), "Expected GitHub OWNER/REPO")
        url = "https://github.com/" + repo
        manifest.update(url=url, manifest=url + "/releases/latest/download/system.json",
                        download=url + "/releases/download/" + tag + "/" + package)
    elif args.base_url:
        url = args.base_url.rstrip("/")
        parsed = urlsplit(url)
        require(parsed.scheme == "https" and parsed.hostname and not (parsed.username or parsed.password or parsed.query or parsed.fragment), "Use a clean HTTPS base URL")
        manifest.update(manifest=url + "/system.json", download=url + "/" + tag + "/" + package)
    files = {}
    for p in SYSTEM.rglob("*"):
        require(not p.is_symlink(), "Unexpected symlink " + str(p))
        if p.is_file() and p.name not in (".DS_Store", "Thumbs.db"):
            files[p.relative_to(SYSTEM).as_posix()] = p.read_bytes()
    for name in manifest["esmodules"] + manifest["styles"] + [lang["path"] for lang in manifest["languages"]]:
        require(name in files, "Missing " + name)
    for pack in manifest["packs"]:
        prefix = pack["path"] + "/"
        current = files[prefix + "CURRENT"].decode("ascii").strip()
        require(prefix + current in files and any(n.startswith(prefix) and n.endswith((".ldb",".sst")) for n in files), "Incomplete " + prefix)
    DIST.mkdir(exist_ok=True)
    snapshot = {SYSTEM.name + "/" + name: data for name, data in files.items()}
    for name in [".github/workflows/release.yml", ".gitignore", ".gitattributes", "tools/release.py",
                 "README.md", "changelog.md", "Spell-effects.md", "RELEASE.md"]:
        snapshot[name] = (ROOT / name).read_bytes()
    archive(DIST / ("git-upload-" + version + ".zip"), snapshot)
    for name, data in snapshot.items():
        dest = DIST / ("git-upload-" + version) / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
    files["system.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()
    output = DIST if args.repository else DIST / ("static" if args.base_url else "local")
    output.mkdir(exist_ok=True)
    path = output / tag if args.base_url else output
    path.mkdir(exist_ok=True)
    archive(path / package, files)
    (output / "system.json").write_bytes(files["system.json"])
    install = manifest.get("manifest", "Offline build. Run without --offline to enable updates.")
    (output / "notes.md").write_text("Foundry VTT · Game Systems · Install System\n\n" + install + "\n\n## " + section.strip() + "\n", encoding="utf-8")
    print(tag, len(files), "files,", len(manifest["packs"]), "packs verified")
    print(install)


if __name__ == "__main__":
    build()

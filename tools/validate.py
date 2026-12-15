import hashlib
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ID = re.compile(r"[a-z][a-z0-9.-]{1,79}\Z")


def https_url(value):
    assert isinstance(value, str) and len(value) <= 4096, "invalid URL"
    url = urlsplit(value)
    assert url.scheme == "https" and url.hostname and not url.username and not url.password, "HTTPS required"
    return url


def package(path):
    raw = path.read_bytes()
    assert len(raw) <= 524288, f"package too large: {path}"
    data = json.loads(raw.decode("utf-8"))
    manifest, code = data["manifest"], data["code"]
    assert ID.fullmatch(manifest["id"]), "invalid plugin id"
    assert isinstance(manifest["name"], str) and 0 < len(manifest["name"]) <= 100
    assert type(manifest["apiVersion"]) is int and manifest["apiVersion"] == 2
    assert type(manifest["version"]) is int and manifest["version"] > 0
    hosts = manifest["allowedHosts"]
    assert isinstance(hosts, list) and 0 < len(hosts) <= 20 and len(set(hosts)) == len(hosts)
    for host in hosts:
        assert isinstance(host, str) and re.fullmatch(r"[a-z0-9.-]+", host), "invalid host declaration"
        url = https_url("https://" + host + "/")
        assert url.hostname == host and url.path == "/" and url.port is None
    assert https_url(manifest["baseUrl"]).hostname in hosts, "base host not declared"
    caps = set(manifest["capabilities"])
    assert {"boards", "threads", "thread"} <= caps <= {"boards", "threads", "thread", "search"}
    assert isinstance(code, str) and code.strip() and len(code.encode("utf-8")) <= 262144
    subprocess.run(["node", "--check", "--input-type=commonjs"], input=code, text=True, check=True)
    return manifest, hashlib.sha256(raw).hexdigest()


def main():
    packages = {}
    for path in sorted(ROOT.glob("plugins/*.forum.json")):
        manifest, digest = package(path)
        assert path.name == manifest["id"] + ".forum.json", "filename must match id"
        assert manifest["id"] not in packages, "duplicate plugin id"
        packages[manifest["id"]] = (manifest, digest)
    for path in sorted(ROOT.glob("examples/*.forum.json")):
        package(path)
        source = path.with_name(path.name.removesuffix(".forum.json") + ".js")
        if source.exists():
            assert json.loads(path.read_text())["code"] == source.read_text(), "example source differs from package"
    index = json.loads((ROOT / "index.json").read_text())
    assert type(index["apiVersion"]) is int and index["apiVersion"] == 1
    assert len(index["plugins"]) <= 1000
    seen = set()
    for entry in index["plugins"]:
        key = entry["id"]
        assert key not in seen, "duplicate catalog id"
        seen.add(key)
        manifest, digest = packages[key]
        assert entry["name"] == manifest["name"] and entry["version"] == manifest["version"]
        assert entry["sha256"].lower() == digest, "SHA-256 mismatch"
        assert isinstance(entry.get("description", ""), str) and len(entry.get("description", "")) <= 2000
        https_url(entry["downloadUrl"])
    assert seen == packages.keys(), "every published plugin must be indexed"
    print(f"Validated {len(packages)} published plugins and example packages; no plugin code executed.")


if __name__ == "__main__":
    main()

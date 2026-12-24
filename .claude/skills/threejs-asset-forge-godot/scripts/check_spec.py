"""Validate the original Asset Forge planning contract; no dependencies."""
import json
import math
import sys
from pathlib import Path
import re

def validate(spec):
    errors = []
    def need(ok, message):
        if not ok:
            errors.append(message)
    def vec(v, positive=False):
        return isinstance(v, list) and len(v) == 3 and all(
            isinstance(n, (int, float)) and not isinstance(n, bool) and math.isfinite(n)
            and (not positive or n > 0) for n in v)
    def nonempty(v):
        return isinstance(v, str) and bool(v.strip())
    def ident(v):
        return isinstance(v, str) and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", v) is not None
    if not isinstance(spec, dict):
        return ["spec must be a JSON object"]
    need(ident(spec.get("id")), "invalid asset id")
    need(spec.get("kind") in ("character", "creature", "item", "prop", "equipment"), "unknown kind")
    for key in ("style", "unit"):
        need(nonempty(spec.get(key)), f"missing {key}")
    need(vec(spec.get("bounds"), True), "expected positive xyz bounds")
    need(spec.get("facing") in ("+X", "-X", "+Z", "-Z"), "invalid facing")
    need(spec.get("origin") in ("ground", "center", "grip", "custom"), "invalid origin")
    parts = spec.get("parts")
    if not isinstance(parts, list) or not parts:
        errors.append("parts must be nonempty list")
        parts = []
    parents = {}
    for i, part in enumerate(parts):
        if not isinstance(part, dict):
            errors.append(f"part {i} not object")
            continue
        name = part.get("id")
        if not ident(name):
            errors.append(f"part {i} invalid id")
            continue
        need(name not in parents, f"duplicate part {name}")
        parent = part.get("parent")
        if parent is not None and not ident(parent):
            errors.append(f"{name}: invalid parent")
            parent = None
        parents[name] = parent
        need(vec(part.get("size"), True), f"{name}: invalid size")
        need(vec(part.get("position")), f"{name}: invalid local position")
        need(nonempty(part.get("material")), f"{name}: missing material role")
    for name, parent in parents.items():
        need(parent is None or parent in parents, f"{name}: unknown parent {parent}")
        seen = set()
        cur = name
        while cur is not None and cur in parents:
            if cur in seen:
                errors.append(f"{name}: circular parent hierarchy")
                break
            seen.add(cur)
            cur = parents[cur]
    for key in ("sockets", "clips"):
        entries = spec.get(key)
        if not isinstance(entries, list):
            errors.append(f"{key} must be list")
            continue
        names = set()
        for i, entry in enumerate(entries):
            if not isinstance(entry, dict):
                errors.append(f"{key}[{i}] not object")
                continue
            name = entry.get("id" if key == "sockets" else "name")
            if not ident(name):
                errors.append(f"{key}[{i}] invalid name")
                continue
            need(name not in names, f"duplicate {key} {name}")
            names.add(name)
            if key == "sockets":
                parent = entry.get("parent")
                need(isinstance(parent, str) and parent in parents, f"{name}: unknown socket parent")
                need(vec(entry.get("position")), f"{name}: invalid local socket offset")
            else:
                d = entry.get("duration")
                need(isinstance(d, (float, int)) and not isinstance(d, bool) and math.isfinite(d) and d > 0, f"{name}: invalid duration")
                need(isinstance(entry.get("loop"), bool), f"{name}: loop must be boolean")
    if spec.get("kind") in ("character", "creature"):
        need(isinstance(spec.get("clips"), list) and bool(spec.get("clips")), "animated character/creature requires clips; document exceptions separately")
    budget = spec.get("budget")
    for k in ("triangles", "drawCalls"):
        v = budget.get(k) if isinstance(budget, dict) else None
        need(type(v) is int and v > 0, f"invalid budget {k}")
    a = spec.get("acceptance")
    need(isinstance(a, list) and bool(a) and all(nonempty(x) for x in a), "acceptance must be nonempty strings")
    return errors

def main():
    if len(sys.argv) != 2:
        print("Usage: python check_spec.py asset.json", file=sys.stderr)
        return 2
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))
    except (OSError, ValueError) as exc:
        print(f"Unable to read spec: {exc}", file=sys.stderr)
        return 2
    errors = validate(data)
    if errors:
        print("\n".join(errors))
        return 1
    print("Asset brief valid. Visual and runtime QA still required.")
    return 0

if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Draw direct skill dependencies from the Needs sections of SKILL.md files."""

import argparse
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "skills"
COLORS = {"workflows": "#cce4ff", "core": "#c6f2de", "internal": "#ffe5ba"}


def discover():
    layers, edges = {}, {}
    for path in sorted(ROOT.rglob("SKILL.md")):
        name = path.parent.name
        if name in layers:
            sys.exit(f"Duplicate skill name: {name}")
        layers[name] = path.relative_to(ROOT).parts[0]
        sections = re.split(r"^## Needs[ \t]*$", path.read_text(encoding="utf-8"), flags=re.M)
        needs = re.split(r"^##? ", sections[1], flags=re.M)[0] if len(sections) > 1 else ""
        edges[name] = set(re.findall(r"`([a-z0-9-]+)`", needs))

    for name, dependencies in edges.items():
        missing = dependencies - layers.keys()
        if missing:
            sys.exit(f"{name} needs unknown skills: {', '.join(sorted(missing))}")
    return layers, edges


def graph(layers, edges, start):
    visible = set()
    pending = [start] if start else list(layers)
    while pending:
        name = pending.pop()
        visible.add(name)
        pending.extend(edges[name] - visible)

    yield "digraph skills {"
    yield 'rankdir=LR; bgcolor="transparent"; ranksep=0.65; nodesep=0.18;'
    yield 'node [shape=box style="rounded,filled" fontname="Helvetica" fontsize=13 fontcolor="#172536" penwidth=0 height=0.39];'
    yield 'edge [color="#8292a5" arrowsize=0.65];'
    for layer, color in COLORS.items():
        yield "{ rank=same;"
        for name in sorted(visible):
            if layers[name] == layer:
                yield f'"{name}" [fillcolor="{color}"];'
        yield "}"
    for name in sorted(visible):
        for dependency in sorted(edges[name]):
            yield f'"{name}" -> "{dependency}";'
    yield "}"


def main():
    layers, edges = discover()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("skill", nargs="?", choices=sorted(layers), metavar="SKILL",
                        help="include only this skill and its recursive dependencies")
    parser.add_argument("--dot", action="store_true", help="print Graphviz source instead of SVG")
    args = parser.parse_args()
    source = "\n".join(graph(layers, edges, args.skill))
    if args.dot:
        print(source)
        return
    try:
        subprocess.run(["dot", "-Tsvg"], input=source, text=True, check=True)
    except FileNotFoundError:
        sys.exit("Install Graphviz to generate SVG, or use --dot for the source.")


if __name__ == "__main__":
    main()

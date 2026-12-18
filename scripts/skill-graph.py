#!/usr/bin/env python3
"""Draw direct skill dependencies from the Needs sections of SKILL.md files."""

import argparse
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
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
    yield 'rankdir=LR; bgcolor="transparent"; ranksep=0.88; nodesep=0.24;'
    yield 'node [shape=box style="rounded,filled" fontname="Helvetica" fontsize=13 fontcolor="#172536" penwidth=0 height=0.39];'
    yield 'edge [arrowsize=0.65 penwidth=1.35];'
    previous = []
    for layer, color in COLORS.items():
        members = sorted(name for name in visible if layers[name] == layer)
        if not members:
            continue
        # Keep adjacent layers separate even when every arrow skips a layer.
        if previous and not any(edges[n].intersection(members) for n in previous):
            yield f'"{previous[0]}" -> "{members[0]}" [style=invis];'
        yield "{ rank=same;"
        for name in members:
            yield f'"{name}" [fillcolor="{color}"];'
        yield "}"
        previous = members
    palette = ["#2563aa", "#803eb1", "#bd521c", "#087864"]
    callers = sorted(name for name in visible if edges[name])
    for i, name in enumerate(callers):
        color = palette[i % len(palette)]
        yield f'"{name}" [color="{color}" penwidth=1.6];'
        for dependency in sorted(edges[name]):
            yield f'"{name}" -> "{dependency}" [color="{color}"];'
    yield "}"


def label_columns(svg, layers):
    """Use dot's node centers to draw full-height lanes behind its layout."""
    ns = "http://www.w3.org/2000/svg"
    ET.register_namespace("", ns)
    root = ET.fromstring(svg)
    group = root.find(f"{{{ns}}}g")
    centers = {}
    for node in group.findall(f"{{{ns}}}g[@class='node']"):
        name = node.findtext(f"{{{ns}}}title")
        centers[layers[name]] = float(node.find(f"{{{ns}}}text").get("x"))

    _, _, width, height = map(float, root.get("viewBox").split())
    header = 46
    root.set("viewBox", f"-8 {-header} {width + 16} {height + header + 8}")
    root.set("width", f"{width + 16}pt")
    root.set("height", f"{height + header + 8}pt")
    background = ET.Element("g", {"font-family": "Helvetica, sans-serif"})
    root.insert(0, background)
    ET.SubElement(background, "rect", x="-8", y="-46", width=str(width + 16),
                  height=str(height + header + 8), fill="white", rx="10")
    columns = sorted(centers, key=centers.get)
    left = -8
    for i, layer in enumerate(columns):
        right = width + 8
        if i + 1 < len(columns):
            right = (centers[layer] + centers[columns[i + 1]]) / 2 + 4
        ET.SubElement(background, "rect", x=str(left + 3), y="-44",
                      width=str(right - left - 6), height=str(height + 50),
                      rx="10", fill="#f4f7fa")
        label = ET.SubElement(background, "text", x=str((left + right) / 2), y="-16",
                              fill="#172536", **{"font-size": "16", "font-weight": "bold",
                                                "text-anchor": "middle"})
        label.text = layer.title()
        left = right
    ET.indent(root)
    return ET.tostring(root, encoding="unicode")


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
        svg = subprocess.check_output(["dot", "-Tsvg"], input=source, text=True)
        print(label_columns(svg, layers))
    except FileNotFoundError:
        sys.exit("Install Graphviz to generate SVG, or use --dot for the source.")


if __name__ == "__main__":
    main()

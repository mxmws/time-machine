"""Validate and save the original standalone SVG illustrations."""
import json
import math
from pathlib import Path
import re
from xml.etree import ElementTree as ET

svg_ns = "http://www.w3.org/2000/svg"
xlink_ns = "http://www.w3.org/1999/xlink"
ET.register_namespace("", svg_ns)
ET.register_namespace("xlink", xlink_ns)
def svg_tag(name):
    return "{" + svg_ns + "}" + name
allowed_tags = {svg_tag(tag) for tag in """
svg defs linearGradient radialGradient stop g path rect circle ellipse line polyline polygon
clipPath text tspan pattern use title desc
""".split()}
allowed_attributes = set("""
viewBox width height x y x1 y1 x2 y2 xlink:href href id cx cy r rx ry fx fy fr d points
fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit
stroke-opacity stroke-dasharray stroke-dashoffset opacity transform gradientUnits gradientTransform
spreadMethod offset stop-color stop-opacity clip-path clip-rule clipPathUnits patternUnits
patternTransform patternContentUnits font-family font-weight font-style font-size letter-spacing
text-anchor dominant-baseline preserveAspectRatio textLength lengthAdjust dy dx vector-effect
""".split()) | {"{" + xlink_ns + "}href"}
asset_id = re.compile(r"[a-z0-9-]+")
local_ref = re.compile(r"url\(\s*#([\w-]+)\s*\)")

def validate(svg):
    assert "<!" not in svg and len(svg) <= 20000, "unexpected XML markup"
    root = ET.fromstring(svg)
    assert root.tag == svg_tag("svg"), "missing SVG root or namespace"
    nodes = list(root.iter())
    assert len(nodes) > 10, "illustration has too few shapes"
    box = [float(n) for n in re.split(r"[ ,]+", root.attrib["viewBox"].strip())]
    assert len(box) == 4 and all(math.isfinite(n) for n in box)
    assert all(20 <= n <= 1200 for n in box[2:])
    ids = {node.attrib["id"] for node in nodes if "id" in node.attrib}
    for node in nodes:
        assert node.tag in allowed_tags, node.tag
        for key, value in node.attrib.items():
            assert key in allowed_attributes, key
            if key.endswith("href"):
                assert value.startswith("#") and value[1:] in ids, value
            if "url(" in value.lower():
                for match in local_ref.findall(value):
                    assert match in ids, value
                assert "url(" not in local_ref.sub("", value).lower(), value
    return ET.tostring(root, encoding="unicode")

def prepare_gallery():
    source = Path(__file__).parent
    gallery = source.parents[2] / "styles" / "opus-assets"
    catalog = [asset for batch in json.loads((source / "catalog.json").read_text(encoding="utf-8"))
               for asset in batch]
    drawn = json.loads((source / "drawings.json").read_text(encoding="utf-8"))
    assert set(drawn) == {asset["id"] for asset in catalog}
    art = {}
    for asset in catalog:
        key = asset["id"]
        assert asset_id.fullmatch(key)
        try:
            art[key] = validate(drawn[key]["svg"])
        except (AssertionError, KeyError, ET.ParseError) as error:
            raise ValueError(f"{key}: {error}") from error
    folder = gallery / "svg"
    folder.mkdir(parents=True, exist_ok=True)
    for key, svg in art.items():
        (folder / f"{key}.svg").write_text(svg + "\n", encoding="utf-8")
    print("Validated", len(art), "standalone SVG drawings")

if __name__ == "__main__":
    prepare_gallery()

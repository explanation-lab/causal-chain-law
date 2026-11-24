"""Pack the three existing Blender casts for local-file and HTTP playback.

Only the neutral character rigs are needed. Drop story props, animation tracks,
and unused geometry, then package the GLB so file-mode needs no fetch.
"""
import base64
import copy
import gzip
import json
import struct
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "media" / "playground"
CASTS = {"practice": ("practice", ["Kit", "Jo", "Pip"]),
         "wagon": ("orchard", ["Leo", "Maya", "Sam"]),
         "blocks": ("blocks", ["Nora", "Eli", "June"]),
         "shelf": ("shelf", ["Ravi", "Tess", "Ben"]),
         "picnic": ("picnic", ["Ava","Finn","Zoe"]),
         "puddle": ("puddle", ["Omar","Ivy","Max"]),
         "steps": ("steps", ["Lina","Theo","Milo"])}
OMIT = {"Maya's phone", "Eli’s iPad", "Sam's scraped knee", "Open blue book", "Zoe’s picture book", "Ben’s picture book"}


def pack(context, filename, names):
    source = (HERE / (filename + ".glb")).read_bytes()
    length = struct.unpack_from("<I", source, 12)[0]
    doc = json.loads(source[20:20 + length])
    binary = source[28 + length:]
    result = {"asset": doc["asset"], "scene": 0, "nodes": [], "meshes": [],
              "accessors": [], "bufferViews": [], "materials": []}
    raw = bytearray()
    tables = {key: {} for key in ("meshes", "accessors", "bufferViews", "materials")}

    def transfer(key, index):
        if index in tables[key]:
            return tables[key][index]
        entry = copy.deepcopy(doc[key][index])
        if key == "bufferViews":
            start = entry.get("byteOffset", 0)
            raw.extend(bytes(-len(raw) % 4))
            entry["byteOffset"] = len(raw)
            raw.extend(binary[start:start + entry["byteLength"]])
        elif key == "accessors":
            entry["bufferView"] = transfer("bufferViews", entry["bufferView"])
        elif key == "meshes":
            for prim in entry["primitives"]:
                for attr in prim["attributes"]:
                    prim["attributes"][attr] = transfer("accessors", prim["attributes"][attr])
                prim["indices"] = transfer("accessors", prim["indices"])
                prim["material"] = transfer("materials", prim["material"])
        number = len(result[key])
        result[key].append(entry)
        tables[key][index] = number
        return number

    def node(index):
        entry = copy.deepcopy(doc["nodes"][index])
        if "mesh" in entry:
            entry["mesh"] = transfer("meshes", entry["mesh"])
        if "children" in entry:
            entry["children"] = [node(i) for i in entry["children"]
                                 if doc["nodes"][i]["name"] not in OMIT]
        number = len(result["nodes"])
        result["nodes"].append(entry)
        return number

    roots = [i for i in doc["scenes"][0]["nodes"] if doc["nodes"][i]["name"] in names]
    assert len(roots) == len(names)
    result["scenes"] = [{"nodes": [node(i) for i in roots]}]
    raw.extend(bytes(-len(raw) % 4))
    result["buffers"] = [{"byteLength": len(raw)}]
    manifest = json.dumps(result, separators=(",", ":")).encode()
    manifest += b" " * (-len(manifest) % 4)
    glb = struct.pack("<4sIIII", b"glTF", 2, 28 + len(raw) + len(manifest),
                      len(manifest), 0x4e4f534a) + manifest + struct.pack("<I4s", len(raw), b"BIN\x00") + raw
    payload = base64.b64encode(gzip.compress(glb, compresslevel=9, mtime=0)).decode()
    (OUTPUT / (context + ".js")).write_text(f'Playground3D.register("{context}","{payload}");\n')
    print(context, len(glb), "bytes in the GLB,", len(payload), "in the portable package")


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    for key, (name, cast) in CASTS.items():
        if not sys.argv[1:] or key in sys.argv[1:]:
            pack(key, name, cast)

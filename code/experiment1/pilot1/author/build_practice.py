"""Build three children who appear only at the town-square slide."""
import sys
from pathlib import Path
import bpy

here = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(here))
from models import make_person, ell, tube, box

for index, (name, skin, hair, shirt, pants, shoes) in enumerate([
    ("Kit", "925B43", "332728", "8654BE", "235D81", "E79B32"),
    ("Jo", "D99D79", "643C30", "DD5549", "314C82", "F7CE4B"),
    ("Pip", "BF825F", "352832", "008F83", "5D536E", "D96149"),
]):
    child = make_person(name, skin, hair, shirt, pants, shoes)
    head, body = child["head"], child["body"]
    if index == 0:
        for side in (-1, 1):
            ell("Round puff", (side*.194,.064,.30), (.11,.12,.12), hair, head)
    elif index == 1:
        for j in range(5):
            ell("Swept fringe", (-.14+.06*j,-.13,.28+.008*j), (.077,.062,.071), hair, head)
    else:
        ell("Top knot", (0,.06,.46), (.132,.127,.107), hair, head)
    for side in (-1,1):
        tube("Pocket seam",(side*.07,-.171,.05),(side*.18,-.135,.14),.009,"FBE6AA",body)
    box("Chest patch",(.107,-.142,.31),(.084,.021,.080),"FFF0B2",body,.013)

# Keep meshes for each joint batched, just as in the story casts.
groups = {}
for obj in list(bpy.context.scene.objects):
    if obj.type == "MESH":
        groups.setdefault(obj.parent, []).append(obj)
for parent, group in groups.items():
    if len(group)<2: continue
    bpy.ops.object.select_all(action='DESELECT')
    for obj in group: obj.select_set(True)
    bpy.context.view_layer.objects.active=group[0]
    bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=str(here/"practice.glb"),export_format="GLB",export_animations=False)

"""Create the editable two-slide scene from its photographed Three.js stage."""
import array
import base64
import json
import math
from pathlib import Path
import sys
import tempfile

import bpy
from mathutils import Vector

source = Path(sys.argv[sys.argv.index("--") + 1])
data = json.loads(source.read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_end = data["frames"]
scene.unit_settings.system = "METRIC"


def unpack(raw, kind="f"):
    result = array.array(kind)
    result.frombytes(base64.b64decode(raw))
    return result


def tuples(items, count):
    return list(zip(*[iter(items)] * count))


def make_material(info):
    material = bpy.data.materials.new(info["name"])
    rgb = (*info["color"], 1)
    material.diffuse_color = rgb
    material.use_nodes = True
    tree = material.node_tree
    bsdf = tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgb
    bsdf.inputs["Roughness"].default_value = info["roughness"]
    if info["paint"]:
        with tempfile.NamedTemporaryFile(suffix=".png") as image_file:
            image_file.write(base64.b64decode(info["paint"]))
            image_file.flush()
            image = bpy.data.images.load(image_file.name)
            image.name = "Painted footprints"
            image.pack()
        node = tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
        tree.links.new(node.outputs["Alpha"], bsdf.inputs["Alpha"])
    return material


mats = {key: make_material(m) for key, m in data["materials"].items()}
mesh_cache = {}


def make_mesh(obj):
    key = (obj["geometry"], tuple(obj["materials"]))
    if key in mesh_cache:
        return mesh_cache[key]
    geometry = data["geometries"][key[0]]
    verts = tuples(unpack(geometry["pos"]), 3)
    inds = unpack(geometry["index"], "I")
    mesh = bpy.data.meshes.new(obj["name"])
    mesh.from_pydata(verts, [], tuples(inds, 3))
    mesh.update()
    for m in key[1]:
        mesh.materials.append(mats[m])
    for group in geometry["groups"]:
        for i in range(group["start"] // 3, (group["start"] + group["count"]) // 3):
            mesh.polygons[i].material_index = min(len(mesh.materials) - 1, group["materialIndex"])
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.normals_split_custom_set_from_vertices(tuples(unpack(geometry["normal"]), 3))
    if geometry["uv"]:
        uv = tuples(unpack(geometry["uv"]), 2)
        mesh.uv_layers.new().data.foreach_set("uv", [coord for idx in inds for coord in uv[idx]])
    mesh_cache[key] = mesh
    return mesh


def obj_in_scene(name, datablock=None):
    obj = bpy.data.objects.new(name, datablock)
    scene.collection.objects.link(obj)
    return obj


root = obj_in_scene("Maplewood square • world axes")
root.rotation_euler.x = math.pi / 2
root.empty_display_size = .12
objects = []
for entry in data["objects"]:
    obj = obj_in_scene(entry["name"], make_mesh(entry) if "geometry" in entry else None)
    obj.parent = root if entry["parent"] is None else objects[entry["parent"]]
    obj.location = entry["position"]
    obj.scale = entry["scale"]
    qx, qy, qz, qw = entry["quaternion"]
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = (qw, qx, qy, qz)
    obj.empty_display_size = .06
    objects.append(obj)

for key, packed in data["animations"].items():
    obj = objects[int(key)]
    rows = tuples(unpack(packed), 7)
    # Identify static channels and preserve signed quaternion continuity.
    compatible = []
    previous = None
    for x, y, z, qx, qy, qz, qw in rows:
        q = (qw, qx, qy, qz)
        if previous and sum(a*b for a,b in zip(previous, q)) < 0:
            q = tuple(-a for a in q)
        previous = q
        compatible.append(((x, y, z), q))
    for channel, dimension in [("location", 0), ("rotation_quaternion", 1)]:
        if all(max(abs(a-b) for a,b in zip(frame[dimension], compatible[0][dimension])) < .000001 for frame in compatible):
            continue
        for frame, row in enumerate(compatible, 1):
            setattr(obj, channel, row[dimension])
            obj.keyframe_insert(data_path=channel, frame=frame, group=obj.name)
    if obj.animation_data:
        action = obj.animation_data.action
        action.name = "Square • "+obj.name
        for curve in action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation = "LINEAR"

for frame, name in data["markers"]:
    scene.timeline_markers.new(name, frame=frame)

bpy.ops.mesh.primitive_plane_add(size=200)
floor = bpy.context.object
floor.name = "Playground safety surface"
floor.data.materials.append(make_material({"name":"Rubber surface","color":[.26,.46,.36],"roughness":.88,"paint":None}))
world = bpy.data.worlds.new("Maplewood daylight")
world.use_nodes = True
world.node_tree.nodes.get("Background").inputs[0].default_value = (.74,.87,1,1)
world.node_tree.nodes.get("Background").inputs[1].default_value = .55
scene.world = world
sun = obj_in_scene("Afternoon sun", bpy.data.lights.new("Sunlight", "SUN"))
sun.data.energy = 2.7
sun.data.angle = math.radians(11)
sun.rotation_euler = Vector((3,4,-7)).to_track_quat("-Z","Y").to_euler()
camera = obj_in_scene("Both slides", bpy.data.cameras.new("Square camera"))
camera.data.type = "ORTHO"
camera.data.ortho_scale = 10
camera.location = (1.4,-12,6.2)
camera.rotation_euler = (Vector((0,-.65,1.05)) - camera.location).to_track_quat("-Z","Y").to_euler()
scene.camera = camera
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.render.resolution_x, scene.render.resolution_y = 1200, 900
scene.render.resolution_percentage = 100
scene.frame_set(1)
for area in bpy.context.screen.areas:
    if area.type=="VIEW_3D":
        area.spaces.active.region_3d.view_perspective = "CAMERA"
        area.spaces.active.overlay.show_overlays = False
        area.spaces.active.shading.color_type = "MATERIAL"
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name("Town Square Slides.blend")), compress=True)

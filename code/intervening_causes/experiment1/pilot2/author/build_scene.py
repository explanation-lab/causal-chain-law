"""Build Orchard Hill and its three editable takes in Blender 4.5 LTS."""
import bpy
import math
import random
from mathutils import Vector, Matrix
from pathlib import Path

OUT = Path(__file__).resolve().parent
FPS = 24
SECONDS = 24
CONDITIONS = ("Careless", "Accidental", "Intentional")
rad = math.radians
sin, cos, pi = math.sin, math.cos, math.pi
rng = random.Random(194)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Orchard Hill"
scene.render.fps = FPS
scene.frame_start = 0
scene.frame_end = FPS * SECONDS * len(CONDITIONS) - 1
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "Standard"
scene.world = bpy.data.worlds.new("Afternoon sky")
scene.world.color = (.50, .76, .95)
import sys
sys.path.insert(0,str(OUT))
sys.path.insert(1,str(OUT.parents[1]/"pilot1"/"author"))
import accident_props as effects
from models import (mat,objmesh,finish,pivot,ell,box,tube,form,lim,smooth,ease,mix,height,
                    make_person,pose,transform,hand_point,reach,blend_angles,curve,gait,travel,foot_angles,expression)

leo=make_person("Leo","DBA578","302927","008D82","293E53","A95631")
maya=make_person("Maya","935D47","38282D","FFAA3E","644063","533855")
sam=make_person("Sam","F1CBAF","8F442D","F2AD19","3B6C75","456678")
knee_mark=pivot("Sam's scraped knee",(0,-.075,-.005),sam['legs'][0][1])
ell("Scuff",(0,0,0),(.032,.013,.020),"C58371",knee_mark)
from models import handheld_screen
phone=handheld_screen("Maya's phone",maya)
# Hold the lower corners. The top of the portrait screen stays above both
# thumbs, angled between Maya and the visitor as she walks.
phone.location=(-.067,-.349,.365)
phone.rotation_euler.z=math.radians(45)
rock=ell("Loose stone",(0,0,0),(.21,.16,.115),"697887",facets=True)
# A hollow enameled wagon. The two brass bolts on each wheel expose rotation.
wagon=pivot("Red wagon")
box("Chassis",(0,0,.48),(1.56,.71,.12),"483E3C",wagon)
box("Bed",(0,0,.59),(1.64,.85,.10),"C74B36",wagon)
for s in (-1,1):
    box("Side panel",(0,s*.409,.735),(1.69,.077,.32),"E63C2D",wagon,.04)
    box("Rolled lip",(0,s*.421,.90),(1.75,.092,.072),"F45A35",wagon,.033)
    box("Side molding",(0,s*.451,.65),(1.59,.025,.028),"A63636",wagon,.01)
    for x in (-.69,.69):ell("Side rivet",(x,s*.453,.79),(.021,.009,.021),"F3C28B",wagon)
    box("End panel",(s*.80,0,.74),(.09,.82,.32),"D63227",wagon)
    box("End lip",(s*.837,0,.90),(.081,.88,.072),"F45A35",wagon,.035)
wheels=[]
for x in (-.56,.56):
    tube("Axle",(x,-.51,.275),(x,.51,.275),.045,"3B4142",wagon)
    for side in (-1,1):
        wh=pivot("Wheel "+str(x)+" "+str(side),(x,side*.483,.275),wagon);wheels.append(wh)
        tube("Tire",(0,-.079,0),(0,.079,0),.272,"343B43",wh)
        tube("Wheel rim",(0,side*.078,0),(0,side*.09,0),.182,"E5D5B4",wh)
        tube("Hub",(0,side*.092,0),(0,side*.105,0),.082,"4F7477",wh)
        for a in (0,pi/2,pi,pi*1.5):
            ell("Wheel bolt",(.12*cos(a),side*.095,.12*sin(a)),(.016,.009,.016),"8C8778",wh)
tow=pivot("Wagon drawbar",(-.80,.06,.51),wagon)
tube("Drawbar",(0,0,0),(-1.04,0,0),.032,"465054",tow)
tube("Handle grip",(-1.04,-.135,0),(-1.04,.135,0),.045,"363D43",tow)
# The road follows exactly the elevation sampled by wheels and feet.
def ground(x,y):
    return mix(height(x),.50,ease(4,21,y)) + ease(1.3,5.0,abs(y))*(.20*sin(.55*x+.74*y)+.20*cos(.57*y-.20*x)) - 4.5*ease(3,17,-y)
def path_center(x): return .15+.16*sin(.52*x)
land=pivot("Orchard and valley")
# A low cloud lies in Sam's line of sight throughout the ensemble shot.
for cx,cz,sx,sz in [(-.32,0,.37,.13),(0,.09,.38,.23),(.30,.025,.31,.15)]:
    ell("Sam's cloud",(1.72+cx,-3.00,3.93+cz),(sx,.21,sz),"FAF1DA",land)
xs=[-32+i*.38 for i in range(170)]
ys=[-22+i*.8 for i in range(71)]
# Use the triangulated surfaces that the renderer draws, including the edge
# of the mown strip. The analytic hill differs slightly between mesh samples.
from mathutils.bvhtree import BVHTree
from functools import lru_cache
landing_vertices=[];landing_faces=[]
def ribbon(name,grid,color):
    cols=len(grid[0])
    vertices=[p for row in grid for p in row]
    faces=[(i*cols+j,(i+1)*cols+j,(i+1)*cols+j+1,i*cols+j+1) for i in range(len(grid)-1) for j in range(cols-1)]
    for face in faces:
        corners=[vertices[i] for i in face]
        if max(p[0] for p in corners)<3 or min(p[0] for p in corners)>5.8:continue
        start=len(landing_vertices);landing_vertices.extend(corners)
        landing_faces.append(tuple(range(start,start+4)))
    ob=finish(objmesh(name,vertices,faces),name,(0,0,0),color,land)
    uv=ob.data.uv_layers.new(name="UVMap")
    for loop in ob.data.loops:
        x,y,_=vertices[loop.vertex_index];uv.data[loop.index].uv=(x*.72,y*.72)
    return ob
ribbon("Meadow", [[(x,y,ground(x,y)-.012) for y in ys] for x in xs],"60AB40")
for name,width,lift,clr in [("Soft trail edges",1.34,.01,"7FBD3C"),("Mown grass trail",1.18,.019,"AAD858")]:
    rows=[]
    for x in xs:
        edge=width+.06*sin(x*1.3)+.04*cos(2.1*x)
        yy=[path_center(x)+edge*j/3 for j in range(-3,4)]
        rows.append([(x,y,ground(x,y)+lift) for y in yy])
    ribbon(name,rows,clr)

landing_mesh=BVHTree.FromPolygons(landing_vertices,landing_faces)
def surface(x,y):
    point=landing_mesh.ray_cast((x,y,8),(0,0,-1))[0]
    return point.z if point is not None else ground(x,y)

# Sample actual sole and seat vertices in the joint's local space before batching.
bpy.context.view_layer.update()
def underside(objects,zlimit):
    points=[]
    for ob in objects:
        if ob.type!='MESH':continue
        for v in ob.data.vertices:
            p=ob.matrix_local@v.co
            if p.z<zlimit:points.append(p)
    return points
sole_points=underside(sam['ankles'][0].children,-.044)
seat_points=underside([o for o in sam['root'].children if o.name.startswith('Seat of trousers')],.62)
def resting_height(points,x,y,rotation):
    bottom=-100
    for p in points:
        d=rotation@p
        bottom=max(bottom,surface(x+d.x,y+d.y)-d.z)
    return bottom+.003

@lru_cache(maxsize=None)
def sam_landing(t):
    hit=ease(18.12,18.34,t);fall=ease(18.20,18.93,t);settle=ease(18.92,19.70,t)
    sx=3.71+.23*hit+.42*fall-.035*settle
    sy=-.685-.24*hit-.20*fall
    yaw=14+49*fall+4*settle
    rot=Matrix.Rotation(rad(yaw),3,'Z')
    seat=resting_height(seat_points,sx,sy,rot)
    pelvis=mix(surface(sx,sy)-.044,seat,fall)
    feet=[]
    for i,side in enumerate((-1,1)):
        forward=mix(-.151 if i==0 else 0,.335 if i==0 else .515,fall)
        forward+=(.09 if i else .025)*hit*(1-fall)
        d=rot@Vector((side*.107,-forward,0));x=sx+d.x;y=sy+d.y
        toe=rot@Vector((0,-.10,0))
        pitch=math.atan2(surface(x-toe.x,y-toe.y)-surface(x+toe.x,y+toe.y),.20)
        foot_rot=rot@Matrix.Rotation(pitch,3,'X')
        ankle=resting_height(sole_points,x,y,foot_rot)
        if i==1:ankle+=.048*math.sin(math.pi*fall)
        pelvis=min(pelvis,ankle-.715+math.sqrt(.6097**2-forward**2))
        feet.append((forward,ankle,pitch))
    pelvis=max(pelvis,seat)
    legs=[foot_angles(f,pelvis+.715-z) for f,z,_ in feet]
    ankles=[math.degrees(pitch)-sum(leg) for (_,_,pitch),leg in zip(feet,legs)]
    return (sx,sy,pelvis),yaw,legs,ankles

def tree(x,y,sz,kind):
    z=ground(x,y)
    if kind=="poplar":
        tube("Trunk",(x,y,z),(x+.04*sz,y,z+1.9*sz),.096*sz,"827258",land,.043*sz)
        for k in range(3):
            ell("Poplar leaves",(x+(k-1)*.13*sz,y+.06*k*sz,z+(1.35+.43*k)*sz),((.46-.06*k)*sz,.43*sz,(.91-.09*k)*sz),["459061","357E60","79AC63"][k],land)
    else:
        tube("Trunk",(x,y,z),(x,y,z+1.45*sz),.105*sz,"836D54",land,.06*sz)
        for k in range(3):
            a=k*2.1+.4
            dx,dy=cos(a)*.45*sz,sin(a)*.4*sz
            tube("Branch",(x,y,z+.75*sz),(x+dx,y+dy,z+1.36*sz),.063*sz,"836D54",land,.03*sz)
            for j in range(4):
                angle=a+j*1.55
                ell("Leaf cluster",(x+dx+.43*sz*cos(angle),y+dy+.28*sz*sin(angle),z+(1.68+.16*k+.12*sin(j*2))*sz),(.44*sz,.41*sz,.46*sz),["4C9D3D","66AA3C","8BBA40","689C58"][j],land)
            ell("Orchard canopy",(x+dx,y+dy,z+(1.63+.16*k)*sz),(.80*sz,.63*sz,.72*sz),["308B47","4AAB42","77BA41"][k],land)
for x,y,s,k in [(-10,4,1.12,"apple"),(-8,6,.87,"poplar"),(-5,8,1.3,"apple"),(-.4,7,.92,"poplar"),(.4,7.8,.78,"poplar"),(3,9,1.12,"apple"),(8.7,5.3,1.08,"apple"),(10.4,6.2,1.20,"poplar"),(12,7,.96,"poplar"),(-14,9,1.4,"apple")]:tree(x,y,s,k)
for i in range(19):
    x=-23+i*2.6
    y=rng.uniform(12,18)
    tree(x,y,rng.uniform(.55,.94),"poplar" if i%3 else "apple")
for i in range(12):
    x=-54+9.1*i;y=rng.uniform(23,35)
    ell("Distant ridge",(x,y,-2.05),(rng.uniform(8,14),rng.uniform(4,8),rng.uniform(4.0,7.2)),["75A8AD","6B9CA6","88B4AB"][i%3],land)
for x,y,z,s in [(-13,17,7.1,.86),(-2.1,18,5.2,1.05),(10,19,6.2,.88),(19,24,8.0,1.1),(-23,24,8.5,.94)]:
    for dx,dz,sx,sz in [(-1.15,0,.94,.27),(-.38,.18,.96,.46),(.28,.12,.82,.36),(.95,-.035,.79,.22)]:
        ell("Fair weather cloud",(x+dx*s,y,z+dz*s),(sx*s,.49*s,sz*s),"FAF1DA",land)
# Paint grass blades and small verge flowers in batches.
verts={}; faces={}
def poly(color,points):
    buf=verts.setdefault(color,[]);fc=faces.setdefault(color,[])
    fc.append(tuple(range(len(buf),len(buf)+len(points))));buf.extend(points)
for i in range(3900):
    x=rng.uniform(-18,20);y=rng.uniform(-6,12);dist=abs(y-path_center(x))
    if dist<1.38:continue
    h=rng.uniform(.038,.097)*(.66 if y<-1 else 1)
    for j in range(3):
        xx=x+j*.025; zz=ground(xx,y)
        poly(rng.choice(["91AB67","83A467","B8C783"]),[(xx-.012,y,zz),(xx+.012,y,zz),(xx+rng.uniform(-.08,.08),y+.022,zz+h*rng.uniform(.6,1.6))])
    if i%11==0 and dist<4.5:
        zz=ground(x,y)+.02;h=.135+rng.random()*.085
        poly("73965D",[(x-.011,y,zz),(x+.01,y,zz),(x+.009,y,zz+h),(x-.004,y,zz+h)])
        for j in range(5):
            a=2*pi*j/5;r=.049
            poly("F4E6B5" if i%3 else "F6CB6E",[(x,y,zz+h),(x+r*cos(a-.47),y-.004,zz+h+r*sin(a-.47)),(x+r*1.2*cos(a),y-.008,zz+h+r*1.2*sin(a)),(x+r*cos(a+.47),y-.004,zz+h+r*sin(a+.47))])
for i in range(750):
    x=rng.uniform(-15,14);y=path_center(x)+rng.choice([-1,1])*rng.uniform(.86,1.25)
    z=ground(x,y)+.027;w=rng.uniform(.012,.052)
    poly(rng.choice(["A0C06E","C6D992","9FBD68"]),[(x-w,y,z),(x-.2*w,y-w*.6,z),(x+w,y,z),(x+.1*w,y+w*.7,z)])
for c,points in verts.items():finish(objmesh("Meadow details "+c,points,faces[c]),"Meadow details "+c,(0,0,0),c,land,False)

# The hub and destination share one set. Travel uses continuous cameras between them.
town=pivot("Maplewood town")
def town_box(name,x,y,z,dims,col,bevel=.035):
    return box(name,(x,y,ground(x,y)+z),dims,col,town,bevel)
def roof(x,y,w,d,eave,rise,colour,gable="F1DCB7"):
    z=ground(x,y)+eave
    verts=[(x+sx*w/2,y+sy*d/2,z) for sy in (-1,1) for sx in (-1,1)]+[(x,y-d/2,z+rise),(x,y+d/2,z+rise)]
    ob=objmesh("Painted roof",verts,[(0,1,4),(2,5,3),(0,4,5,2),(4,1,3,5),(1,0,2,3)])
    finish(ob,"Painted roof",(0,0,0),colour,town,False)
    ob.data.materials.append(mat(gable))
    for f in ob.data.polygons[:2]:f.material_index=1
    for side in (-1,1):
        a=(x+side*w/2,y-d/2-.017,z);b=(x,y-d/2-.017,z+rise)
        tube("Gable trim",a,b,.038,"F4E5C6",town)
        for k in range(1,6):
            f=k/6
            xx=x+side*w/2*(1-f);zz=z+rise*f+.015
            tube("Standing roof seam",(xx,y-d/2,zz),(xx,y+d/2,zz),.015,colour,town)
def building(x,y,w,d,h,wall,top,door,school=False):
    room="school" if school else "library" if x==17.45 else None
    fy=y-d/2-.035
    base=ground(x,fy)
    if room:
        # Build a real opening and reveals. The room camera can cross the
        # threshold without passing through a solid building or a painted door.
        gap=1.13;top_z=1.91;wing=(w-gap)/2
        for side in (-1,1):
            box("Facade wing",(x+side*(gap+wing)/2,fy,base+h/2),(wing,.16,h),wall,town,.018)
            box("Side wall",(x+side*(w/2-.08),y,base+h/2),(.16,d,h),wall,town,.023)
        box("Door lintel",(x,fy,base+(h+top_z)/2),(gap+.02,.16,h-top_z),wall,town,.012)
        box("Back of building",(x,y+d/2-.08,base+h/2),(w,.16,h),wall,town)
        for side in (-1,1):
            box("Painted jamb",(x+side*.585,fy-.10,base+.99),(.093,.20,1.91),"FFF4D9",town,.013)
        box("Painted header",(x,fy-.10,base+1.94),(1.26,.20,.10),"FFF4D9",town,.012)
        pivot(room+" threshold",(x,fy-.09,base+.13),town)
        leaf=pivot(room+" door hinge",(x-.554,fy-.108,base+.135),town)
        box("Door leaf",(.550,0,.887),(1.095,.075,1.77),door,leaf,.022)
        box("Glazed panel",(.55,-.045,1.25),(.70,.021,.64),"6ABDD5",leaf,.022)
        for dx in (.22,.88):box("Door glazing bead",(dx,-.059,1.25),(.032,.024,.67),"FFE7AD",leaf,.004)
        for z in (.92,1.58):box("Door glazing bead",(.55,-.059,z),(.68,.024,.033),"FFE7AD",leaf,.004)
        ell("Lever rose",(.94,-.07,.76),(.040,.037,.044),"F5BB54",leaf)
        tube("Lever handle",(.95,-.105,.76),(.85,-.105,.76),.021,"F5BB54",leaf)
    else:
        town_box("Timber building",x,y,h/2,(w,d,h),wall,.075)
    roof(x,y,w+.42,d+.42,h-.025,.31*w,top)
    fy=y-d/2-.035
    for i in range(6):
        if not room:town_box("Painted siding",x,fy+.018,.27+i*.345,(w-.15,.033,.018),wall,.005)
        else:
            for side in (-1,1):
                width=(w-1.30)/2
                town_box("Painted siding",x+side*(.65+width/2),fy-.085,.27+i*.345,(width,.025,.017),wall,.003)
    town_box("Entrance step",x,fy-.32,.105,(1.30,.49,.15),"B5B9AC")
    town_box("Doorstep",x,fy-.49,.051,(1.47,.43,.08),"D4CFB8")
    for xx in (x-w*.32,x+w*.32):
        town_box("Window box",xx,fy-.18,h*.59-.54,(w*.23,.25,.15),"8EAB97")
        for j in range(8):
            px=xx+(j-3.5)*w*.025;py=fy-.19+.041*sin(j*3)
            ell("Window herbs",(px,py,ground(x,y)+h*.59-.40+.032*sin(j)),(.086,.075,.095),"599563",town)
            ell("Geranium",(px,py-.032,ground(x,y)+h*.59-.326+.032*sin(j)),(.039,.040,.043),"FB6C72" if j%3 else "F2C16E",town)
    for s in (-1,1):
        town_box("Corner trim",x+s*(w/2-.075),fy,h/2,(.135,.10,h),"F3E3BA")
    if not room:
        town_box("Base course",x,fy,.13,(w,.14,.24),"ADB3A3")
        town_box("Door surround",x,fy-.04,.75,(.96,.15,1.5),"F6E9CA")
        town_box("Painted door",x,fy-.13,.70,(.78,.09,1.38),door)
        town_box("Door window",x,fy-.19,1.06,(.52,.028,.40),"81BEC9")
        ell("Handle",(x+.24,fy-.225,ground(x,y)+.61),(.047,.038,.047),"DBAC64",town)
    for side in (-1,1):
        xx=x+side*w*.32
        town_box("Window frame",xx,fy-.05,h*.59,(w*.203,.14,.93),"F5E9CD")
        town_box("Window",xx,fy-.13,h*.59,(w*.17,.032,.75),"73ABB6")
        town_box("Mullion",xx,fy-.16,h*.59,(.05,.04,.76),"EFE5C8")
        town_box("Transom",xx,fy-.16,h*.60,(w*.17,.04,.045),"EFE5C8")
        town_box("Window sill",xx,fy-.14,h*.59-.48,(w*.22,.23,.085),"EBDBC0")
    if school:
        town_box("Bell tower",x,y-.36,h+1.40,(1.02,1.02,1.60),"F2D6A0")
        roof(x,y-.36,1.38,1.38,h+2.20,.64,top)
        face=ell("School clock",(x,y-.89,ground(x,y)+h+1.81),(.32,.042,.32),"FFEDD0",town)
        for end in [(.00,.18),(.13,-.03)]:
            tube("Clock hand",(x,y-.94,ground(x,y)+h+1.81),(x+end[0],y-.94,ground(x,y)+h+1.81+end[1]),.018,"3F5961",town)
    elif not room:
        town_box("Shop canopy",x,fy-.24,1.72,(1.42,.65,.12),door)
def bench(x,y):
    z=ground(x,y)
    for dx in (-.66,.66):
        box("Bench feet",(x+dx,y,z+.23),(.10,.53,.46),"487477",town)
        box("Bench support",(x+dx,y+.17,z+.47),(.10,.10,.84),"487477",town)
    for k in range(3):box("Bench slat",(x,y-.17+.17*k,z+.46),(1.74,.144,.10),"C99152",town)
    for k in range(2):box("Seat back",(x,y+.22,z+.68+.15*k),(1.74,.075,.11),"CC9A61",town)
building(11.5,6.7,4.35,3.05,2.45,"EB7952","275A87","008C8D",True)
building(17.45,8.4,3.70,2.9,2.35,"FFC44E","CA483C","007D89")
building(21.45,6.9,3.15,2.85,2.16,"47B9A3","4C768A","406F88")
building(25.8,6.1,2.92,2.6,2.04,"E6B98A","BC7058","638B80")
building(7.4,8.6,2.7,2.15,1.64,"E0BF8A","69878E","628E92")
# Recess Square has a blue slide, two swings, benches, and a painted hopscotch.
for j in range(4):
    for k in range(19):
        town_box("Square paving",11.70+k*.52+(j%2)*.24,-1.67+j*.42,.025,(.505,.406,.052),
                 ["D1D6C4","DBDCC7","CBD3BF","DFDEC9"][(k*3+j)%4],.016)
for x,y in [(10.35,1.55),(22.20,1.60)]:
    z=ground(x,y)
    box("Planter wall",(x,y,z+.19),(1.28,1.15,.38),"B0B5A5",town,.12)
    box("Soil",(x,y,z+.386),(1.14,1.01,.08),"745A43",town,.08)
    tube("Linden trunk",(x,y,z+.32),(x+.07,y,z+1.80),.11,"836D54",town,.073)
    for j in range(5):
        a=j*2*pi/5
        ell("Linden crown",(x+.44*cos(a),y+.35*sin(a),z+2.09+.23*sin(j*2)),(.68,.62,.69),"66AA3C" if j%2 else "4C9D3D",town)
    ell("Linden top",(x,y,z+2.65),(.65,.59,.58),"8BBA40",town)
town_box("Rubber play surface",17.20,1.40,.063,(5.30,2.92,.048),"59C6BA",.022)
for dx in (-1.18,1.18):
    for dy in (-.58,.58):
        tube("Swing frame",(16.85+dx,1.98+dy,.24),(16.85+dx,1.98,2.55),.066,"008D97",town)
tube("Swing crossbar",(15.55,1.98,2.55),(18.15,1.98,2.55),.08,"E4AE51",town)
for x in (16.31,17.39):
    for off in (-.215,.215):tube("Swing rope",(x+off,1.98,2.48),(x+off,1.88,.79),.016,"566D6A",town)
    box("Swing seat",(x,1.88,.79),(.53,.26,.079),"F8AD19",town,.028)
sx,sy=19.62,.68
for yy in (-.28,.28):
    tube("Slide ladder",(sx+1.0,sy+yy,.26),(sx+.59,sy+yy,1.66),.049,"DA9A42",town)
for j in range(5):
    t=j/5
    tube("Ladder rung",(sx+1-.39*t,sy-.28,.38+1.29*t),(sx+1-.39*t,sy+.28,.38+1.29*t),.038,"E9BC65",town)
box("Slide deck",(sx+.42,sy,1.45),(.62,.68,.09),"4F9CAB",town)
track=[(sx+.16,1.45),(sx-.1,1.36),(sx-.80,.63),(sx-1.22,.365),(sx-1.46,.345)]
for (x0,z0),(x1,z1) in zip(track,track[1:]):
    face=objmesh("Slide chute",[(x0,sy-.35,z0),(x0,sy+.35,z0),(x1,sy+.35,z1),(x1,sy-.35,z1)],[(0,1,2,3)])
    finish(face,"Slide chute",(0,0,0),"278FA7",town,False)
    for yy in (-.35,.35):tube("Slide rim",(x0,sy+yy,z0+.052),(x1,sy+yy,z1+.052),.052,"85D0D3",town)
for j in range(7):
    for dx in ((-.22,.22) if j in (2,4) else (0,)):
        x=14.1+dx;y=-1.72+j*.37
        town_box("Chalk square",x,y,.075,(.39,.33,.024),["E7C873","DE9E8B","BCD9CA"][j%3],.006)
bench(13.2,2.8);bench(20.8,3.8)
for x in (9.1,14.1,20.6,23.8):
    y=4.35;z=ground(x,y)
    tube("Lamppost",(x,y,z),(x,y,z+2.12),.05,"426365",town)
    ell("Milk glass lamp",(x,y,z+2.23),(.15,.15,.20),"F7E7BE",town)
for k in range(26):
    x=8.0+k*.72;y=3.92
    if 10.7<x<12.2 or 15.4<x<18.5:continue
    z=ground(x,y)
    box("Fence picket",(x,y,z+.39),(.09,.11,.76),"F0E4C6",town)
    box("Fence rail",(x+.29,y+.01,z+.52),(.66,.06,.07),"E5DABF",town)

def place_sign(label,x,y,width,ink,board):
    z=ground(x,y)
    for dx in (-width*.34,width*.34):
        box("Sign post",(x+dx,y,z+.61),(.10,.12,1.22),"836D54",town)
    box("Town wayfinding",(x,y-.045,z+1.05),(width,.12,.39),board,town,.065)
    letters=bpy.data.curves.new(label,"FONT");letters.body=label
    letters.align_x='CENTER';letters.align_y='CENTER';letters.size=.224;letters.extrude=.002
    ob=bpy.data.objects.new(label,letters);scene.collection.objects.link(ob)
    ob.parent=town;ob.location=(x,y-.114,z+1.055);ob.rotation_euler.x=pi/2
    ob.data.materials.append(mat(ink));bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH')
place_sign("Recess Square",12.83,-1.26,1.92,"FFF4D6","008C8D")
place_sign("Orchard Hill",7.75,.95,1.72,"F8F3D8","567D6A")

# A painted sign above each working doorway and a breeze in the square.
for label,x,y,colour in [("SCHOOL",11.5,5.135,"225A85"),("LIBRARY",17.45,6.905,"007987")]:
    z=ground(x,y)+2.14
    box("Enamel sign",(x,y-.16,z),(1.50,.065,.26),colour,town,.052)
    font=bpy.data.curves.new(label,'FONT');font.body=label;font.size=.177;font.align_x='CENTER';font.align_y='CENTER';font.extrude=.002
    ob=bpy.data.objects.new(label,font);scene.collection.objects.link(ob);ob.parent=town;ob.location=(x,y-.2,z);ob.rotation_euler.x=pi/2
    ob.data.materials.append(mat("FFF1CC"));bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH')
for i,(x,y) in enumerate([(12.7,3.88),(20.5,3.88)]):
    z=ground(x,y);tube("Pinwheel stake",(x,y,z),(x,y,z+1.80),.034,"EFA849",town)
    hub=pivot("Wind spinner "+str(i),(x,y-.065,z+1.73),town)
    for j,c in enumerate(["F35350","FFB82F","16A7AC","4F7DC5","F07C42","49AA69"]):
        blade=pivot("Folded paper blade",(0,0,0),hub);blade.rotation_euler.y=j*pi/3
        ob=objmesh("Pinwheel sail",[(.026,-.01,.015),(.12,-.067,.41),(-.143,.025,.345),(-.107,.016,.131)],[(0,1,2),(0,2,3)])
        finish(ob,"Pinwheel sail",(0,0,0),c,blade,False)
    ell("Pin", (0,-.06,0),(.052,.036,.052),"FFD576",hub)
# Join meshes that never move relative to one another. Joint pivots stay editable.
bpy.context.view_layer.update()
groups={}
for ob in list(scene.objects):
    if ob.type=='MESH' and ob!=rock:
        groups.setdefault(ob.parent,[]).append(ob)
for parent,items in groups.items():
    if len(items)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for ob in items:ob.select_set(True)
    bpy.context.view_layer.objects.active=items[0]
    bpy.ops.object.join()
    items[0].name=parent.name+" details" if parent else "Set details"

# Each actor faces local -Y. All acting angles below are in degrees.
def translate(x,y,lift=0):
    return (x,y,ground(x,y)+lift)

def plant_ankles(p,angles):
    for ankle,angle in zip(p['ankles'],angles):ankle.rotation_euler.x=rad(angle)

dog=effects.dog_model()
def act(t,condition):
    effects.run_dog(dog,t,condition=="Accidental",ground)
    # A single stage: the crest is at left, the waiting child is downhill at right.
    release= ease(4.1,4.62,t)
    pull=travel(t,[(0,.48),(.75,.08),(3.48,-2.43),(4.23,-2.89)])
    drift=.12*ease(4.42,5.18,t)-.018*ease(5.18,5.49,t)
    # Accelerate down the grade, brake at the glancing impact, then settle.
    impulse=travel(t,[(15.77,0),(16.10,.25),(16.58,.84),(17.25,2.22),(17.80,4.06),
                      (18.12,5.42),(18.21,5.65),(18.32,5.72),(18.48,5.70)])
    wx=pull+drift+impulse
    wagon.location=(wx,0,(height(wx-.56)+height(wx+.56))/2+.027)
    wagon.rotation_euler.y=math.atan2(height(wx-.56)-height(wx+.56),1.12)
    for wheel in wheels:wheel.rotation_euler.y=(wx-.48)/.272
    # Leo's travel after release is independent of the rolling wagon.
    moving=(1-ease(3.75,4.32,t))*ease(0,.47,t)
    turn=ease(4.35,5.17,t)
    depart=travel(t,[(4.74,0),(5.22,.22),(6.72,1.65),(7.18,1.81)])
    dx=-.49*depart;dy=.87*depart
    grade=(height(pull-1.76)-height(pull-1.56))/.2
    weight=moving+ease(4.74,5.12,t)*(1-ease(6.80,7.18,t))
    pelvis,legs,ankles,swing=gait(.48-pull+depart,weight,grade*(1-turn))
    yaw=-87-64*turn+115*ease(7.2,8.14,t)+68*ease(15.8,16.66,t)
    arms=blend_angles(((swing*.64,-19,6),(43,-14,4)),((swing*.63,-16,6),(-swing*.63,-16,6)),release)
    pose(leo,(0,0,0),yaw,4-3*turn,3,10*ease(16,17,t),0,arms,legs)
    ly=.19+dy
    attach=transform(wagon)@tow.location
    hand=hand_point(leo,1)
    lo,hi=pull-3.0,pull-.96
    for _ in range(14):
        lx=(lo+hi)/2
        palm=Vector(translate(lx,.19,pelvis))+hand
        if (palm-attach).length>1.04:lo=lx
        else:hi=lx
    # Carry the hand through release, then walk upstage to the side of the path.
    lx=mix(lx,-4.62,release)+dx
    leo['root'].location=translate(lx,ly,pelvis)
    plant_ankles(leo,ankles)
    v=transform(wagon).to_3x3().inverted()@(palm-attach)
    tow.rotation_euler=(0,mix(math.atan2(v.z,math.hypot(v.x,v.y)),rad(-29),release),
                         mix(math.atan2(-v.y,-v.x),rad(-49),release))

    # Sam tracks a cloud, then loses balance exactly as the front lip meets his legs.
    hit=ease(18.12,18.34,t);fall=ease(18.20,18.93,t);settle=ease(18.91,19.78,t)
    # The near front corner grazes Sam's outside leg. His balancing step and
    # seated pose carry him out of the wagon's path, with his shoes downhill.
    raised=blend_angles(((-4,-19,8),(3,-17,8)),((-48,-32,39),(-53,-25,37)),hit)
    resting=blend_angles(raised,((-24,-70,4),(-16,-45,6)),settle)
    loc,yaw,knees,ankles=sam_landing(min(19.79,max(18.12,t)))
    pose(sam,loc,yaw,-11*hit-11*fall+43*settle,
         -24+3*sin(.68*t)*(1-hit)+13*hit+29*settle,
         -14-24*hit+19*settle,0,resting,knees,6*hit-5*settle)
    plant_ankles(sam,ankles)
    mark=ease(18.54,18.83,t);knee_mark.scale=(mark,)*3
    knee=transform(sam['legs'][0][1])@Vector((0,-.035,.04))
    for i,side in enumerate((-1,1)):reach(sam,i,knee+Vector((side*.03,-.028,.09)),settle)

    # Maya keeps her walking speed through the toe catch. One leg trails in the
    # air, then she catches her weight on the rim and takes a recovery step.
    accident=condition=="Accidental"; using_phone=condition=="Careless"
    if condition=="Intentional":
        mx=travel(t,[(8.90,-6.85),(9.7,-6.68),(13.35,-4.53),(14.0,-4.18),(14.48,-4.12),(15.39,-4.12),(15.98,-3.88),(16.68,-3.76)])
    elif accident:
        mx=travel(t,[(8.90,-6.85),(12.80,-5.83),(13.63,-5.64),(14.28,-5.28),
                     (15.77,-3.63),(16.44,-2.64),(17.46,-1.41),(18.52,-.81),(19.36,-.72)])
    else:
        mx=travel(t,[(8.90,-6.85),(9.7,-6.68),(13.47,-5.36),(15.12,-4.57),
                     (15.43,-4.35),(15.82,-3.94),(16.09,-3.71),(16.48,-3.61),(17.28,-3.51)])
    progress=lim((mx+6.85)/2.65)
    my=mix(-2.42,-.44,progress)
    if accident:
        my=travel(t,[(8.90,-2.42),(13.63,-1.53),(15.43,-.84),(15.77,-.61),(15.96,-.78),
                     (16.30,-1.07),(17.46,-2.13),(19.36,-2.28)])
    if condition=="Intentional":my=mix(my,-.07,ease(13.0,14.5,t))
    yaw=mix(121,88,ease(12.8,15.15,t))
    distance=math.hypot(mx+6.85,my+2.42)
    weight=ease(8.9,9.65,t)*(1-ease(13.65 if condition=="Intentional" else 15.26,14.47 if condition=="Intentional" else 15.67,t))
    pelvis,legs,ankles,swing=gait(distance,weight,phase_offset=.16)
    pitch=4*weight;gaze=33 if using_phone else -2;turn=0;roll=0
    arms=((.64*swing,-18,7),(-.64*swing,-15,5))
    if using_phone:arms=((-31,-65,-9),(-32,-60,-8))
    if using_phone:
        catch=15.51
        u=t-catch
        # Reaction order is toe, pelvis, shoulders, then hands.
        pitch+=curve(u,[(0,0),(.13,7),(.34,24),(.54,40),(.71,36),(1.0,21),(1.52,7),(1.94,1)])*.75
        pelvis+=curve(u,[(0,0),(.14,-.024),(.39,-.086),(.64,-.158),(.85,-.119),(1.28,-.050),(1.86,0)])
        roll=curve(u,[(0,0),(.36,-5),(.69,-3),(.91,4),(1.55,0)])
        gaze+=curve(u,[(0,0),(.29,-10),(.53,-25),(.83,-12),(1.73,0)])
        # Trip choreography in world space. The caught foot lags behind the
        # pelvis. The other foot steps past it and accepts weight under the rim.
        fx=-4.13
        toe_step=ease(.35,1.04,u)
        second=ease(.01,.58,u)
        first_x=mix(fx,-3.71,toe_step)+.15*ease(1.26,1.86,u)
        second_x=mix(fx-.18,-3.78,second)+.34*ease(.99,1.59,u)
        pins=[(first_x,.075*math.sin(pi*toe_step)),(second_x,.148*math.sin(pi*second)+.082*math.sin(pi*ease(.99,1.59,u)))]
        blend=ease(-.075,.10,u)*(1-ease(1.65,2.12,u))
        for i,(pin,lift) in enumerate(pins):
            # Heel has its own contact plane as the hill starts to descend.
            h,k=foot_angles(pin-mx,.715+pelvis-.074-(height(pin)-height(mx))-lift)
            legs[i]=(mix(legs[i][0],h,blend),mix(legs[i][1],k,blend))
            ankles[i]=mix(ankles[i],-h-k+9*math.sin(pi*second)*(i==1),blend)
        catch_arms=((-52,-34,4),(-58,-31,14))
        arms=blend_angles(arms,catch_arms,ease(.095,.44,u))
        arms=blend_angles(arms,((-8,-18,8),(-13,-20,6)),ease(.85,2.18,u))
    elif condition=="Intentional":
        ready=ease(14.28,15.36,t);push=ease(15.45,16.01,t);letgo=ease(16.08,16.74,t)
        pelvis+=-.12*ready+.07*push+.05*letgo
        pitch+=12*ready+13*push-20*letgo;gaze+=10*ready-13*push
        legs=blend_angles(legs,((-23,36),(14,20)),ready*(1-.65*letgo))
        arms=blend_angles(arms,((-46,-50,7),(-46,-50,7)),ready)
        arms=blend_angles(arms,((-81,-8,5),(-79,-8,5)),push)
        arms=blend_angles(arms,((-8,-18,5),(-8,-18,5)),letgo)
    if accident:
        fright=ease(12.66,13.44,t)*(1-ease(15.42,16.05,t))
        run=ease(13.53,14.32,t)*(1-ease(17.48,19.29,t))
        pace=ease(8.93,9.67,t)*(1-ease(18.07,19.35,t))
        pelvis,legs,ankles,swing=gait(distance,pace,phase_offset=.82)
        yaw=108-25*ease(15.32,15.78,t)-37*ease(15.78,16.35,t)+28*ease(17.65,19.28,t)
        turn=-84*fright;pitch=3+12*run;gaze=6*fright
        graze=ease(15.56,15.77,t)*(1-ease(15.92,16.26,t))
        roll=-5*graze
        # Her far hip grazes the near corner mid-stride. Both elbows stay
        # bent and pump past it; no hand follows or touches the wagon.
        arms=((swing*.84,-27-61*run,8),(-swing*.84,-25-63*run,9))
        arms=blend_angles(arms,((22,-106,6),(-11,-95,8)),graze)
    pose(maya,translate(mx,my,pelvis),yaw,pitch,gaze,turn,0,arms,legs,roll)
    plant_ankles(maya,ankles)
    if condition!="Intentional" and 15.06<t<17.65:
        # Keep the soles above the slope and the actual stone. Sample across
        # the shoe so a free heel cannot pass through while the toe clears it.
        for i,(hip,knee) in enumerate(maya['legs']):
            shoe=transform(maya['ankles'][i])
            correction=0
            for across in (-.047,0,.047):
                for along in (-.175,-.105,-.035,.044):
                    sole=shoe @ Vector((across,along,-.065))
                    floor=ground(sole.x,sole.y)+.003
                    correction=max(correction,floor-sole.z)
            if correction>.001:
                a,b=hip.rotation_euler.x,knee.rotation_euler.x
                forward=-.29*sin(a)-.32*sin(a+b)
                down=.29*cos(a)+.32*cos(a+b)-correction
                h,k=foot_angles(forward,down)
                hip.rotation_euler.x=rad(h);knee.rotation_euler.x=rad(k)
                maya['ankles'][i].rotation_euler.x=rad(-h-k)
    if using_phone:
        phone.rotation_euler.x=rad(-61+9*ease(15.79,16.32,t))
        for i,side in enumerate((-1,1)):
            reach(maya,i,transform(phone)@Vector((side*.071,.089-.014*i,-.006)),1)
    elif accident:
        # Tuck her inside hand to her collar as she glances back. Neither
        # palm extends toward the wagon during the glancing contact.
        tucked=ease(14.86,15.43,t)*(1-ease(16.03,16.38,t))
        reach(maya,1,transform(maya['body'])@Vector((.12,-.17,.56)),tucked,elbow_pole=(-.15,.9,-.8))
    elif condition=="Intentional":
        for i,side in enumerate((-1,1)):reach(maya,i,transform(wagon)@Vector((-.86,side*.17,.84)),ready*(1-letgo))
    rock.location=(0,0,-20)
    rock.scale=(.226,.163,.146)
    phone.scale=(1,)*3 if using_phone else (.00001,)*3

cam_data=bpy.data.cameras.new("Orchard ensemble lens");cam_data.type='ORTHO';cam_data.ortho_scale=13.3
camera=bpy.data.objects.new("Story camera",cam_data);scene.collection.objects.link(camera);scene.camera=camera
target=Vector((-.95,-.16,2.58));camera.location=target+Vector((1.8,-16,4.0))
camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()

def light(name,location,energy,size):
    data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='DISK';data.size=size
    ob=bpy.data.objects.new(name,data);scene.collection.objects.link(ob)
    ob.location=location;ob.rotation_euler=(Vector((0,0,2))-ob.location).to_track_quat('-Z','Y').to_euler()
light("Sunlit softbox",(-7,-10,15),2400,9)
light("Sky fill",(4,4,12),1800,11)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
animated=[dog[0],dog[1],*dog[2],wagon,tow,phone,rock,knee_mark,*wheels]
for p in (leo,maya,sam):
    animated.extend([p['root'],p['body'],p['head'],*p['ankles'],*p['eyes'],p['mouth'],p['gasp']])
    for pair in p['arms']+p['legs']:animated.extend(pair)
# Store sparse linear transform curves. All three takes occupy the same set.
# Key both sides of every cut, and both ends of every constant interval.
last={}

for ci,condition in enumerate(CONDITIONS):
    start=ci*FPS*SECONDS
    for sec,label in [(0,"Leo pulls"),(4.1,"Release"),(8.9,"Maya walks"),(15.25,"Maya runs from the dog"),(15.77,"Contact"),(18.17,"Sam falls")]:
        scene.timeline_markers.new(condition+" | "+label,frame=start+round(sec*FPS))
    for f in range(FPS*SECONDS):
        t=f/FPS;frame=start+f
        act(t,condition)
        expression(leo,t,16.15,.13)
        expression(maya,t,15.28 if condition=="Accidental" else 15.76 if condition=="Careless" else 18.14,1.1)
        expression(sam,t,18.13,2.19,True)
        for ob in animated:
            for channel in ('location','rotation_euler','scale'):
                value=tuple(round(v,6) for v in getattr(ob,channel));key=(ob,channel)
                prev=last.get(key)
                if prev is None or prev[0]!=value or f in (0,FPS*SECONDS-1):
                    if prev and prev[2]>prev[1]:
                        current=getattr(ob,channel)[:]
                        setattr(ob,channel,prev[0]);ob.keyframe_insert(data_path=channel,frame=prev[2])
                        setattr(ob,channel,current)
                    ob.keyframe_insert(data_path=channel,frame=frame)
                    last[key]=(value,frame,frame)
                else:last[key]=(value,prev[1],frame)
scene.frame_set(0)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.shading.color_type='MATERIAL'
        area.spaces.active.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"Orchard Hill.blend"),compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT/"orchard.glb"),export_format='GLB',export_cameras=True,
    export_lights=False,export_animation_mode='ACTIVE_ACTIONS',export_merge_animation='NLA_TRACK',
    export_nla_strips_merged_animation_name="Three wagon stories",export_force_sampling=False,
    export_anim_slide_to_zero=False,export_optimize_animation_size=True,export_yup=True)

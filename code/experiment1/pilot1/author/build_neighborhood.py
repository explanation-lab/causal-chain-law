"""Build an editable 24 fps, three-take visit for each new Maplewood location."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
place = sys.argv[sys.argv.index("--") + 1]
casts = {
    "picnic": [("Ava","83513B","302024","D75C86","4F526E","965742","June"),
               ("Finn","F0BB96","A7552F","187EAF","425B69","C76932","Ravi"),
               ("Zoe","B07F5B","302C2A","F2AD35","42766A","694357","Maya")],
    "puddle": [("Omar","A87349","402F29","AB543D","294C69","5A6870","Ben"),
               ("Ivy","E5B08F","503B31","7963B6","3B6A70","C7684A","Tess"),
               ("Max","744833","302A26","138878","384E6E","BC8744","Eli")],
    "steps": [("Lina","E2AF8B","282A2A","147A87","535376","B75645","Nora"),
              ("Theo","AA7957","322D29","E38828","38597A","26766F","Eli"),
              ("Milo","E8B795","8D593C","53844B","3B556A","8C553D","Ravi")]
}
title = {"picnic":"Picnic Green","puddle":"School Hallway","steps":"Garden Steps"}[place]
bpy.ops.wm.read_factory_settings(use_empty=True)
from models import (box, ell, tube, pivot, objmesh, finish, mat, form, make_person, pose, reach,
                    travel, gait, foot_angles, expression, transform, ease, mix, lim, rad, blend_angles)

scene=bpy.context.scene
scene.name=title
scene.render.fps=24
duration=24
scene.frame_start=0
scene.frame_end=3*24*duration-1
scene.world=bpy.data.worlds.new("Maplewood daylight")
scene.world.color=(.75,.85,.94)
scene.view_settings.view_transform="Standard"
fixed=pivot(title+" scenery")
tracked=[]
def moving(name,loc=(0,0,0)):
    ob=pivot(name,loc);tracked.append(ob);return ob
def block(n,loc,dims,color,r=.025):
    return box(n,loc,dims,color,fixed,r)
def lettering(words,x,y,z,size,ink):
    data=bpy.data.curves.new(words,"FONT");data.body=words;data.align_x='CENTER';data.align_y='CENTER';data.size=size;data.extrude=.001
    ob=bpy.data.objects.new(words,data);scene.collection.objects.link(ob);ob.parent=fixed;ob.location=(x,y,z);ob.rotation_euler.x=math.pi/2;data.materials.append(mat(ink))
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH')
def railing(x1,x2,y,z):
    for j in range(2):tube("Painted fence rail",(x1,y,z+.29+j*.27),(x2,y,z+.29+j*.27),.04,"E9DFBB",fixed)
    for i in range(int((x2-x1)/.46)+1):
        x=x1+i*.46
        block("Rounded picket",(x,y,z+.37),(.095,.11,.73),"FFF0D1",.042)
def outdoors():
    block("Grass lawn",(0,7,-.22),(80,80,.42),"78B856",.04)
    for i in range(15):
        x=-13+i*1.86;y=5.7+(i%3)*1.4;h=2+.36*(i%4)
        tube("Tree trunk",(x,y,-.03),(x+.09,y,h-.42),.135,"8F694B",fixed,.078)
        for j in range(4):
            a=j*2.1
            ell("Tree crown",(x+.48*math.cos(a),y+.34*math.sin(a),h+.19*math.sin(i+j)),(.85,.67,.86),["61A65E","498F67","85B85C"][(i+j)%3],fixed)
    for x,y in [(-3.7,2.1),(3.42,1.8),(-4.7,1.3),(2.9,2.25)]:
        for j in range(6):
            px=x+.15*math.sin(j*2);py=y+.13*math.cos(j*2)
            tube("Flower stem",(px,py,0),(px+.017,py,.19),.009,"468157",fixed)
            for k in range(5):
                a=k*2*math.pi/5
                ell("Petal",(px+.037*math.cos(a),py+.037*math.sin(a),.20),(.04,.036,.023),"F7C960" if j%2 else "ECA6B0",fixed)
    for j in range(12):
        x=-8.5+j*1.45
        ell("Distant hedge",(x,4.32+.16*math.sin(j),.26),(.64,.43,.34),["81AD6A","87B366","78A668"][j%3],fixed)
    railing(-8,8,3.65,0)
def framed_panel(name,loc,w,h,base,trim):
    x,y,z=loc;block(name+" casing",(x,y,z),(w,.115,h),trim)
    block(name+" inset",(x,y-.067,z),(w-.10,.034,h-.11),base,.01)
def outfit(person,index):
    # Accessories stay attached to the same skeleton in the films and on the slides.
    name=person["root"].name
    if name=="Finn":
        for arm,elbow in person['arms']:
            form("Long blue sleeve",(0,0,0),[(-.159,.058,.057,0),(-.14,.066,.063,0),(-.04,.070,.066,0),(.024,.063,.062,0)],"187EAF",elbow)
            form("Folded overshirt cuff",(0,0,-.156),[(0,.067,.064,0),(.039,.073,.067,0)],"A4D5DD",elbow)
    if name in ("Max","Ava"):
        for side in (-1,1):
            pts=[(side*.094+.073*math.cos(j*math.pi/8),-.202+.011*abs(math.cos(j*math.pi/8)),.185+.057*math.sin(j*math.pi/8)) for j in range(17)]
            for a,b in zip(pts,pts[1:]):tube("Eyeglass rims",a,b,.007,"34445B",person['head'])
        tube("Eyeglass bridge",(-.032,-.206,.192),(.032,-.206,.192),.008,"34445B",person['head'])
    if name in ("Theo","Omar","Milo","Finn"):
        color={"Theo":"3D6980","Omar":"EAB454","Milo":"CDE1A0","Finn":"A4D5DD"}[name]
        box("Chest patch",(.108,-.144,.26),(.090,.018,.083),color,person['body'],.014)
    if name in ("Ivy","Lina"):
        for k in range(3):
            ell("Hair clip",(-.18+.006*k,-.091,.26+.017*k),(.040,.015,.009),"F7C44F",person['head'])
people=[make_person(*spec) for spec in casts[place]]
for i,p in enumerate(people):outfit(p,i)
maker,actor,hurt=people
def walk(p,x,y,floor,yaw,dist,weight,**kw):
    pelvis,legs,ankles,swing=gait(dist,weight)
    pose(p,(x,y,floor+pelvis),yaw,legs=legs,stride=swing,**kw)
    for ankle,a in zip(p['ankles'],ankles):ankle.rotation_euler.x=rad(a)
def fixed_feet(p,x,y,floor,yaw,depth,fore=(-.04,.08),**kw):
    drop=.61-depth
    legs=[foot_angles(v,depth) for v in fore]
    pose(p,(x,y,floor-.032-drop),yaw,legs=legs,**kw)
    for a,leg in zip(p['ankles'],legs):a.rotation_euler.x=rad(-sum(leg))
def sitting(p,x,y,floor,yaw,pitch,gaze,turn=0,protect=0,tying=0):
    # Bent knees, planted sneaker soles and a supported seat at ground level.
    legs=[(-109,56),(-106,50)]
    pose(p,(x,y,floor-.54),yaw,pitch=pitch,gaze=gaze,turn=turn,legs=legs,arms=((-19,-37,8),(-24,-38,8)))
    for a,leg in zip(p['ankles'],legs):a.rotation_euler.x=rad(-sum(leg))
    if tying:
        shoe=transform(p['ankles'][0])@Vector((0,-.09,.04))
        for i in (0,1):reach(p,i,shoe+Vector(((i-.5)*.06,-.002,.009)),tying)
    if protect:
        knee=transform(p['legs'][0][1])@Vector((0,-.06,-.005))
        for i in (0,1):reach(p,i,knee+Vector(((i-.5)*.08,-.018,.02)),protect)
def departed(t,cx,cy,cz,angle=-55):
    u=ease(4.25,7.15,t)
    walk(maker,cx-1.75*u,cy+1.03*u,cz,angle-67*ease(3.8,4.7,t)+147*ease(6.55,7.48,t),
         2.05*u,math.sin(math.pi*u)**.55,gaze=11*(1-u),turn=6*u)
def box_handle(parent,center,width,height,color):
    x,y,z=center
    points=[(x-width/2,y,z),(x-width/2,y,z+height*.65),(x-width*.36,y,z+height),(x+width*.36,y,z+height),(x+width/2,y,z+height*.65),(x+width/2,y,z)]
    for a,b in zip(points,points[1:]):tube("Carry handle",a,b,.018,color,parent)
def cloth_vertex(i,j,pull):
    u=i/24;v=j/10
    # The broad front-right flap turns toward the camera over the front
    # lip, so the checked weave stays visible between the hand and the path.
    flat_x=-1.05+1.66*u+.57*pull
    flat_y=-.308+.824*v-.54*u**3*(1-v)
    right=max(0,flat_x-.52);front=max(0,-.332-flat_y)
    x=.52+min(0,flat_x-.52)+right*(.35+.55*pull)
    y=max(flat_y,-.332)-front*(.52+.36*pull)-.086*pull*u
    z=.780-front*(.61-.32*pull)-right*(.36-.25*pull)
    z+=.006*math.sin(20*u+3*v)+.013*front*math.sin(23*u)
    return Vector((x,y,z))

def make_cloth():
    def verts(pull):
        return [cloth_vertex(i,j,pull) for i in range(25) for j in range(11)]
    faces=[(i*11+j,(i+1)*11+j,(i+1)*11+j+1,i*11+j+1) for i in range(24) for j in range(10)]
    ob=finish(objmesh("Gingham picnic cloth",verts(0),faces),"Gingham picnic cloth",(0,0,0),"ECF1D3",None,False)
    ob.data.materials.append(mat("168A8A"));ob.data.materials.append(mat("7BC6B5"))
    ob.data.materials.append(mat("E8B44A"))
    for face in ob.data.polygons:
        i,j=divmod(face.index,10)
        face.material_index=3 if j==0 and i%2==0 else [0,2,1][i%2+j%2]
    ob.shape_key_add(name="At rest");key=ob.shape_key_add(name="Cloth pulled")
    for v,co in zip(key.data,verts(1)):v.co=co
    return key
if place=='picnic':
    outdoors()
    # The grass where Zoe sits borders the garden path along the table.
    path=[]
    for i in range(29):
        x=-10+.72*i;mid=-.92+.18*math.sin(.48*x)
        for side in (-1,1):path.append((x,mid+side*(.55+.045*math.cos(i)),.003))
    finish(objmesh("Picnic path",path,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(28)]),"Picnic path",(0,0,0),"D9BD92",fixed,False)
    for j in range(23):
        x=-7+j*.61;y=-1.33+.20*math.sin(.48*x)
        ell("Embedded pebble",(x,y,.008),(.037+.017*(j%2),.024,.009),["BAA384","E5D5B1"][j%2],fixed)
    block("Picnic tabletop",(-.52,.12,.704),(2.08,.91,.12),"CC9867",.047)
    for x in (-1.31,.28):
        for s in (-1,1):tube("Splayed leg",(x,.12+s*.48,.03),(x,.12+s*.17,.67),.065,"627F71",fixed)
        tube("Table brace",(x,-.35,.28),(x,.61,.28),.047,"91A08A",fixed)
    block("Far picnic bench",(-.53,.82,.42),(2.19,.28,.08),"DEAB74",.03)
    for x in (-1.30,.24):block("Bench leg",(x,.81,.21),(.11,.14,.42),"627F71")
    cloth=make_cloth();basket=moving("Ava's wicker picnic basket")
    # Rounded willow body with a flared lip, alternating woven courses,
    # upright staves, a two-piece hinged lid and an arched bentwood handle.
    box("Woven basket body",(0,0,0),(.475,.304,.258),"B97A42",basket,.063)
    for j in range(6):
        z=-.111+j*.041
        box("Willow course",(0,0,z),(.477+.002*j,.308+.001*j,.027),
            ["DBA465","CE9255"][j%2],basket,.015)
    for side in (-1,1):
        for j in range(10):
            x=-.204+j*.045
            for row in range((j+1)%2,6,2):
                box("Woven crossing",(x,side*.158,-.112+row*.041),(.016,.011,.038),"EFBD7C",basket,.005)
    box("Bound upper rim",(0,0,.126),(.512,.337,.044),"9B6037",basket,.021)
    for side in (-1,1):
        box("Hinged wooden lid",(side*.124,0,.152),(.238,.314,.028),"E3AB69",basket,.013)
        box("Lid hinge",(side*.013,.088,.171),(.021,.049,.012),"875238",basket,.005)
    for j in range(20):
        a,b=j*math.pi/20,(j+1)*math.pi/20
        pt=lambda u:(.213*math.cos(u),0,.139+.190*math.sin(u))
        tube("Bent willow handle",pt(a),pt(b),.017,"865027",basket)
    for side in (-1,1):ell("Brass handle stud",(side*.218,-.006,.137),(.025,.020,.024),"F0BF62",basket)
    kite=moving("Yellow diamond kite")
    k=finish(objmesh("Kite",[(0,0,.40),(-.28,0,.06),(0,0,-.38),(.28,0,.06)],[(0,1,2),(0,2,3)]),"Kite",(0,0,0),"F4BF38",kite,False)
    k.data.materials.append(mat("EC6655"));k.data.polygons[1].material_index=1
    for j in range(4):
        tube("Kite ribbon",(.04*math.sin(j),0,-.36-.10*j),(.04*math.sin(j+1),0,-.46-.1*j),.009,"D8794E",kite)
    block("Park plaque",(-2.04,3.53,.92),(1.23,.09,.35),"357A71")
    lettering("Picnic Green",-2.04,3.472,.92,.143,"FFF0C4")
elif place=='puddle':
    block("Hall floor",(0,-9,-.096),(60,46,.18),"D1C6A6")
    for i in range(-7,8):
        for j in range(-9,4):block("Terrazzo tile",(i*.85,j*.85,-.017),(.843,.843,.034),"D8D4BC" if (i+j)%2 else "E2DBC7",.009)
    block("Hall back wall",(0,2.23,4.8),(50,.17,9.6),"FFE2A4")
    block("Hall dado",(0,2.10,.56),(17,.09,1.12),"65AFA6");block("Hall rail",(0,2.02,1.1),(17,.06,.07),"FFF2CF")
    # The side room opens onto the same corridor in every take. The wall
    # between Ivy and the spill is continuous up to the door jamb.
    for x,w in [(-4.82,3.40),(-1.78,.32)]:
        block("Classroom front wall",(x,.69,1.52),(w,.18,3.04),"FFE2A4")
        block("Classroom wainscot",(x,.585,.54),(w,.05,1.08),"65AFA6")
        block("Wall cap",(x,.55,1.06),(w,.046,.065),"FFF1CF")
    for x in (-3.08,-1.98):block("Door jamb",(x,.68,1.09),(.10,.24,2.18),"417D7D")
    block("Door lintel",(-2.53,.69,2.22),(1.20,.24,.13),"417D7D")
    block("Wall above door",(-2.53,.69,2.67),(1.21,.18,.77),"FFE2A4")
    block("Classroom side wall",(-1.69,1.47,1.52),(.15,1.62,3.04),"F2D99D")
    block("Open classroom door",(-3.02,1.19,1.07),(.07,.94,2.14),"67A69A")
    framed_panel("Sailboat picture",(-3.60,.53,1.65),.86,.69,"77BDCF","A4754C")
    def paper(n,xz,col):
        pts=[(a,.439,b) for a,b in xz]
        finish(objmesh(n,pts,[tuple(reversed(range(len(pts))))]),n,(0,0,0),col,fixed,False)
    paper("Blue sea",[(-3.95,1.46),(-3.26,1.46),(-3.26,1.40),(-3.95,1.40)],"288EAA")
    paper("Boat hull",[(-3.85,1.53),(-3.37,1.53),(-3.46,1.44),(-3.76,1.44)],"A14F36")
    paper("Red sail",[(-3.62,1.55),(-3.62,1.88),(-3.80,1.55)],"C4513E")
    paper("Cream sail",[(-3.59,1.55),(-3.59,1.83),(-3.40,1.55)],"FFF0C2")
    for i in range(5):
        x=.54+i*.46;framed_panel("Locker",(x,2.015,1.12),.45,1.77,["69A9B4","80B9B9"][i%2],"44818C")
        for j in range(3):block("Locker vent",(x,1.92,1.76-j*.041),(.21,.012,.012),"397582",.005)
        block("Latch",(x+.12,1.912,1.05),(.029,.025,.13),"F9D187",.01)
    framed_panel("Display board",(-1.07,2.02,1.80),1.48,.78,"326F71","BF946B");lettering("Art Hall",-1.07,1.932,1.80,.21,"FFF1CB")
    wet=moving("Wet floor");vs=[(0,0,0)]+[(.89*math.cos(a*.15325)*(1+.06*math.sin(a*.62)),.41*math.sin(a*.15325)*(1+.085*math.sin(a*.76)),0) for a in range(41)]
    face=finish(objmesh("Puddle surface",vs,[(0,i+1,(i+1)%41+1) for i in range(41)]),"Puddle surface",(0,0,.006),"66B9C1",wet)
    for j,(x,y) in enumerate([(-.24,.13),(.31,-.16)]):
        ell("Window reflected in water",(x,y,.013),(.154,.023,.005),"B6E5DF",wet)
    cup=moving("Uncapped blue bottle")
    from models import form
    form("Water bottle",(0,0,0),[(-.15,.063,.064,0),(-.12,.077,.076,0),(.07,.077,.076,0),(.11,.049,.05,0),(.151,.037,.038,0)],"397BAB",cup)
    form("Open rim",(0,0,.145),[(0,.040,.040,0),(.017,.040,.040,0)],"ACDDE2",cup)
    stream=moving("Spilled water");tube("Water stream",(0,0,0),(0,0,.80),.022,"70C6D3",stream,.009)
else:
    outdoors()
    block("Garden paving",(0,.5,-.058),(8.5,4,.115),"D5C5A7")
    for i in range(3):
        edge=.05+i*.46;h=.22*(3-i);left=-3.14
        block("Stone course",((left+edge)/2,.32,h/2),(edge-left,1.65,h),"A8A888",.015)
        block("Sandstone tread",((left+edge)/2,.32,h-.021),(edge-left+.01,1.68,.043),"E3C99A",.015)
    block("Pavilion foundation",(-1.98,2.08,.31),(3.98,2.40,.62),"BCAB87")
    block("Interior floor",(-1.98,2.08,.637),(3.98,2.40,.046),"DAAD77")
    for x,w in [(-2.80,2.34),(-.28,.61)]:
        block("Garden pavilion front",(x,1.13,1.80),(w,.18,2.28),"E9D9B7")
        block("Wall base",(x,1.02,.89),(w,.074,.43),"91AB91")
    for x in (-1.59,-.62):block("Garden doorpost",(x,1.10,1.66),(.115,.23,2.0),"427B6D")
    block("Header",(-1.105,1.10,2.67),(1.09,.23,.15),"427B6D")
    block("Wall over doorway",(-1.105,1.14,2.85),(1.10,.18,.21),"E9D9B7")
    block("Threshold",(-1.105,1.035,.686),(1.02,.27,.052),"AA7A4E",.014)
    block("Pavilion rear wall",(-1.98,3.20,1.80),(3.98,.17,2.28),"ABD2BF")
    for x in (-3.91,-.05):block("Pavilion return",(x,2.10,1.80),(.16,2.20,2.28),"E5D3AB")
    block("Pavilion roof",(-1.98,2.14,3.00),(4.20,2.62,.17),"507A67",.035)
    for j in range(8):block("Open garden door",(-1.55,1.28+j*.10,1.62),(.065,.106,1.89),"508D7D",.012)
    framed_panel("Interior window",(-1.10,3.08,1.88),1.18,.74,"85CAD8","F1DEAE")
    block("Window muntin",(-1.10,2.96,1.88),(.049,.036,.65),"F6E7C8")
    # Each post begins on its own tread, all top joints meet the same rail.
    for x,floor in [(-.10,.66),(.26,.44),(.72,.22),(1.16,0)]:
        z=1.34-(x+.10)*.46
        block("Rail post shoe",(x,.83,floor+.024),(.117,.117,.047),"52756D",.012)
        tube("Baluster",(x,.83,floor+.035),(x,.83,z),.033,"508676",fixed)
    tube("Continuous step rail",(-.18,.83,1.377),(1.25,.83,.719),.05,"518273",fixed)
    # A pinwheel just outside the doorway gives the distracted walker a
    # specific visible target behind and to the side of the ball.
    tube("Pinwheel stick",(-1.89,.74,.66),(-1.89,.74,1.96),.017,"AE754B",fixed)
    rotor=moving("Turning pinwheel",(-1.89,.73,1.95))
    for j,col in enumerate(("F08D45","C84A63","3EABB0","F3C24D")):
        a=j*math.pi/2
        def blade(x,z):return (x*math.cos(a)-z*math.sin(a),-.015,x*math.sin(a)+z*math.cos(a))
        finish(objmesh("Folded pinwheel blade",[blade(0,0),blade(.23,.07),blade(.23,.23),blade(.07,.23)],[(0,1,2),(0,2,3)]),"Folded pinwheel blade",(0,0,0),col,rotor,False)
    ell("Pinwheel hub",(0,-.041,0),(.040,.031,.04),"FFDA64",rotor)
    ball=moving("Striped playground ball");ell("Ball shell",(0,0,0),(.237,.237,.237),"F4B132",ball)
    for lat in (-.70,-.57,.57,.70):
        z=.237*math.sin(lat);r=.237*math.cos(lat)
        for j in range(36):
            a,b=j*math.pi/18,(j+1)*math.pi/18
            tube("Ball stripe",(r*math.cos(a),r*math.sin(a),z),(r*math.cos(b),r*math.sin(b),z),.007,"257E98",ball)
    block("Garden sign",(-2.73,1.005,1.95),(1.14,.075,.29),"477C70")
    lettering("Garden Steps",-2.73,.956,1.95,.135,"FFF2CD")

def picnic_story(t,c):
    carry=ease(.15,2.33,t);lift=ease(1.31,3.48,t);pull=ease(17.58,18.72,t)
    cloth.value=pull
    # Carry on the outside of the left leg. Lift above the near edge before
    # moving inward; the handle and the palm share one world-space landmark.
    if t<4.25:
        x=-.94+1.16*carry;y=-.745+.226*ease(1.54,2.88,t)
        yaw=77+84*ease(1.38,2.83,t)
        walk(maker,x,y,0,yaw,1.18*carry,math.sin(math.pi*carry)**.55,
             pitch=3+13*lift*(1-ease(3.52,4.25,t)),gaze=9+10*lift)
        home=transform(maker['root'])@Vector((-.382,-.038,.747))
        grip=home.lerp(Vector((.501,-.172,1.240)),lift)
        grip.z+=.096*math.sin(lift*math.pi)
        basket.location=grip-Vector((0,0,.329));basket.rotation_euler=(0,0,0)
        reach(maker,0,grip,1-ease(3.55,4.13,t),elbow_pole=(-1,-.25,-1))
    else:
        leave=ease(4.25,7.23,t)
        walk(maker,.22-2.26*leave,-.519+.15*leave,0,161+111*ease(4.25,4.92,t)+55*ease(6.56,7.44,t),
             2.27*leave,math.sin(math.pi*leave)**.55)
        u=ease(17.78,18.84,t);v=lim((t-18.84)/.66);land=ease(19.50,20.24,t)
        basket.location=(.501+.258*u+.239*v-.20*land,-.172+.06*u-.022*v-.30*land,
                         .911-.10*u-.424*v*v-.151*land)
        basket.rotation_euler=(.10*v,.41*u+.65*v+.46*land,-.05*land)
    # Finn waits around the bend in the path until Ava has left.
    if c==0:
        x=travel(t,[(9.25,-5.25),(12.07,-3.35),(15.29,-1.10),(17.58,.34),(18.72,.88),(20.01,1.36),(21.18,1.60)])
        away=ease(18.18,20.69,t)
        y=-.68-.98*away
        weight=ease(9.25,9.96,t)*(1-ease(20.06,21.18,t))
        # The cuff carries the corner past the lip during an ordinary arm
        # swing. Both hands stay loose, and his eyes follow the kite.
        walk(actor,x,y,0,80-53*away,x+5.25+.13*away,weight,
             pitch=3,gaze=-35*ease(11.32,13.1,t)*(1-ease(19.26,20.45,t)),
             turn=65*ease(11.25,13.10,t)*(1-ease(19.28,20.6,t)))
    elif c==1:
        stumble=ease(15.39,16.27,t);recover=ease(18.63,20.12,t)
        x=travel(t,[(9.25,-5.25),(13.22,-2.60),(15.44,-.86),(15.85,-.76),(16.55,-.19),(17.60,.21),(18.75,.77),(20.14,.88)])
        y=-.715-.54*recover
        w=ease(9.25,10,t)*(1-ease(16.55,17.18,t))
        pelvis,legs,ankles,swing=gait(x+5.25,w)
        off=stumble*(1-recover)
        legs=blend_angles(legs,((-32,58),(29,49)),off)
        pose(actor,(x,y,pelvis-.142*off),76-30*stumble,pitch=4+37*off,gaze=-8*off,
             roll=12*off,legs=legs,arms=blend_angles(((swing*.6,-18,5),(-swing*.6,-19,6)),
             ((-55,-31,32),(-48,-25,19)),off))
        for a,q,l in zip(actor['ankles'],ankles,legs):a.rotation_euler.x=rad(mix(q,-sum(l),off))
        grip=cloth_vertex(23,2,0).lerp(cloth_vertex(23,2,1),pull)
        reach(actor,1,grip,ease(16.8,17.56,t)*(1-ease(18.64,19.03,t)))
    else:
        arrive=ease(9.25,15.8,t);plant=ease(14.93,15.96,t)
        x=mix(-5.25,.70,arrive);y=-.66
        ready=ease(16.08,17.23,t)*(1-ease(18.83,19.86,t))
        pelvis,legs,ankles,swing=gait(x+5.25,math.sin(math.pi*arrive)**.53)
        feet=[foot_angles(v,.608-.124*ready) for v in (-.059,.087)]
        legs=blend_angles(legs,feet,plant)
        pose(actor,(x,y,mix(pelvis,-.032-.124*ready,plant)),78+97*plant,
             pitch=4+32*ready,gaze=27*plant-7*pull,roll=-10*pull*ready,
             stride=swing,legs=legs)
        for a,q,l in zip(actor['ankles'],ankles,legs):a.rotation_euler.x=rad(mix(q,-sum(l),plant))
        grip=cloth_vertex(23,2,0).lerp(cloth_vertex(23,2,1),pull)
        reach(actor,0,grip,ease(16.20,17.15,t)*(1-ease(18.76,19.28,t)))
    hit=ease(19.45,19.79,t);settle=ease(19.79,20.82,t)
    sitting(hurt,1.31,.04,0,-73,-3-10*hit+31*settle,4+13*settle,-9+8*hit,settle)
    kite.location=(.99+.10*math.sin(.7*t),1.13,2.39+.08*math.sin(.64*t))
    kite.rotation_euler.y=.12*math.sin(.78*t)
def hallway_story(t,c):
    spill=ease(1.37,2.58,t);depart=ease(5.05,7.80,t)
    x=-.28+2.67*depart;y=.40+.97*depart
    drop=lim((t-.91)/.48);notice=ease(1.08,1.83,t)*(1-depart)
    walk(maker,x,y,0,11+120*ease(4.6,5.58,t)-159*ease(7.1,8.13,t),2.85*depart,
         math.sin(math.pi*depart)**.5,pitch=11*notice,gaze=33*notice)
    # His fingers lose the bottle. It hits the tiles and rolls onto its
    # side before the water spreads. His later departure is a separate beat.
    grip=Vector((-.015,.115,.974));grip.z+=.022*math.sin(math.pi*ease(.44,.92,t))
    cup.location=grip.lerp(Vector((.082,-.02,.081)),drop*drop)
    cup.location.x+=.105*ease(1.39,1.90,t)
    cup.rotation_euler=(1.68*ease(.91,1.51,t)-.09*ease(1.54,1.90,t),0,.04)
    reach(maker,1,grip+Vector((-.03,-.05,-.15*notice)),1-ease(1.61,2.47,t))
    nozzle=transform(cup)@Vector((0,0,.155));stream.location=(nozzle.x,nozzle.y,.014)
    f=ease(1.28,1.40,t)*(1-ease(2.11,2.48,t))
    stream.scale=(max(.001,f),max(.001,f),max(.001,(nozzle.z-.014)/.8*f))
    wet.location=(0,-.18,0);wet.scale=(max(.001,spill),max(.001,spill),max(.001,spill))
    # Initially inside the side room, with a wall across her line of sight.
    ax=travel(t,[(10.9,-3.66),(12.16,-2.54),(13.57,-2.52),(14.65,-2.05),(16.36,-1.00),(16.69,-.85),(17.30,-.53),(18.53,.25),(19.14,.60),(19.79,.49)])
    ay=travel(t,[(10.9,1.68),(12.16,1.30),(13.57,.25),(14.65,-.26),(16.36,-.265),(19.18,-.28)])
    skating=ease(16.40 if c==0 else 16.55,17.35,t)*(1-ease(19.19,20.62,t))
    energy=ease(10.9,11.54,t)*(1-ease(16.45,17.43,t))
    dist=(ax+3.66)+(1.68-ay)
    pelvis,legs,ankles,swing=gait(dist*(1.26 if c==0 else 1),energy)
    run=ease(12.8,14.20,t)*(1-ease(16.48,17.18,t)) if c==0 else 0
    pulse=math.sin(dist*10.3)
    pelvis+=.062*abs(pulse)*run
    legs=[(hip-6*run,knee+max(0,side*pulse)*42*run) for (hip,knee),side in zip(legs,(-1,1))]
    lunge=((-62,40),(20,44)) if c!=2 else ((-35,49),(21,29))
    legs=blend_angles(legs,lunge,skating)
    looking=ease(12.8,14.6,t)*(1-ease(17.18,18.28,t)) if c==0 else 0
    spot=ease(14.62,15.70,t)*(1-ease(18.42,19.16,t)) if c==2 else 0
    yaw=5+78*ease(13.10,15.25,t)-23*skating*(c==2)
    pose(actor,(ax,ay,pelvis-.113*skating),yaw,pitch=7*energy+(-24 if c==1 else 7)*skating,
         gaze=25*spot-7*looking,turn=91*looking,roll=(14 if c==1 else 4)*skating,stride=swing,legs=legs,
         arms=blend_angles(((swing*.8,-26,6),(-swing*.8,-25,6)),((-48,-26,27),(19,-33,29)),skating))
    actor['body'].rotation_euler.z+=rad(39*looking)
    for a,leg,q in zip(actor['ankles'],legs,ankles):a.rotation_euler.x=rad(mix(q,-sum(leg),skating))
    # Ivy's upper arm meets Max's near arm in profile. He yields on the
    # contact exposure, before her head can travel into his silhouette.
    bump=ease(18.83,19.13,t)*(1-ease(19.16,19.48,t))
    actor['arms'][1][0].rotation_euler.x-=rad(19*bump)
    fall=ease(19.09,19.90,t);settle=ease(19.88,21.03,t)
    legs=blend_angles(((0,0),(0,0)),((-109,56),(-106,50)),fall)
    pose(hurt,(1.04+.60*fall,.023,-.032-.508*fall),-70-7*fall,
         pitch=-18*fall+39*settle,gaze=5+22*settle,legs=legs,
         arms=blend_angles(((-5,-17,4),(-8,-20,5)),((-49,-32,25),(-56,-22,26)),fall))
    for a,l in zip(hurt['ankles'],legs):a.rotation_euler.x=rad(-sum(l))
    for i in (0,1):
        reach(hurt,i,transform(hurt['legs'][0][1])@Vector((.04*(i-.5),-.069,.005)),settle)
def steps_story(t,c):
    top=.66;setdown=ease(.62,3.65,t);getup=ease(3.78,4.78,t);depart=ease(4.74,7.88,t)
    bx=mix(-.49,-.176,setdown);by=mix(.18,-.02,setdown)
    bz=top+mix(.91,.237,setdown)
    if t>=17.81:
        # Flight segments join at physical tread heights. The first short roll
        # brings the ball to the edge; each later apex is lower than the last.
        marks=[(17.81,-.176,.897),(18.14,.07,.893),(18.58,.50,.678),(19.02,.954,.458),(19.48,1.33,.237),(19.95,1.54,.276),(20.40,1.47,.237),(21.32,1.35,.237)]
        arcs=[0,.045,.137,.122,.10,.065,0]
        for i,((ta,xa,za),(tb,xb,zb)) in enumerate(zip(marks,marks[1:])):
            if t<=tb:
                u=lim((t-ta)/(tb-ta));bx=mix(xa,xb,u);bz=mix(za,zb,u)+4*arcs[i]*u*(1-u);break
        else:bx,bz=1.35,.237
    ball.location=(bx,by-.12*ease(17.81,19.93,t)-.43*ease(19.93,21.3,t),bz)
    ball.rotation_euler=(.32,2.1*(bx+.176),.28)
    if t<4.73:
        crouch=setdown*(1-getup)
        fixed_feet(maker,-.42,.365,top,15,.61-.38*crouch,fore=(-.095*crouch,.18*crouch),
                   pitch=42*crouch,gaze=19+9*crouch)
        for i,s in enumerate((-1,1)):
            reach(maker,i,ball.location+Vector((s*.146,.112,-.053)),1-ease(3.68,4.22,t))
    else:
        walk(maker,-.42-2.45*depart,.365-.37*depart,top,15-108*ease(4.64,5.55,t)+120*ease(7.20,8.25,t),
             2.48*depart,math.sin(math.pi*depart)**.5,gaze=6)
    rotor.rotation_euler.y=.95*t
    # The doorway and the threshold are on the same level as the top step.
    # Theo emerges only after Lina has walked away and the ball has settled.
    ax=travel(t,[(11.04,-1.93),(12.78,-1.10),(14.46,-1.07),(15.43,-.90),(16.56,-.67),(17.81,-.38),(18.72,-.37)])
    ay=travel(t,[(11.04,1.83),(12.78,1.61),(14.46,1.08),(15.43,.80),(16.56,.41),(17.81,.13),(18.72,-.13)])
    if c==0:
        ax-=.075*ease(15.2,17.88,t);ay-=.31*ease(15.33,17.81,t)-.19*ease(17.90,18.69,t)
    if c==2:
        ax-=.14*ease(15.33,17.42,t);ay-=.10*ease(16.2,17.35,t)
    weight=ease(11.04,11.82,t)*(1-ease(16.64 if c==2 else 17.90,17.35 if c==2 else 18.74,t))
    dist=(ax+1.93)+(1.83-ay);pelvis,legs,ankles,swing=gait(dist,weight)
    caught=ease(14.30,14.98,t)*(1-ease(17.81,19.12,t)) if c==1 else 0
    gaze=ease(13.54,14.79,t)*(1-ease(18.16,19.08,t))
    yaw=67-65*ease(12.0,13.20,t)+22*ease(15.28,17.45,t)
    if c==2:yaw+=47*ease(15.3,17.1,t)
    tap=ease(17.36,17.81,t)*(1-ease(17.86,18.57,t))
    if c==0:
        # The leading foot is already past the ball. The rear shoe grazes
        # it on the inside of the swing, without stopping for a kick.
        legs=blend_angles(legs,((-15,25),(28,23)),tap)
    elif c==1:
        legs=blend_angles(legs,((20,56),(-25,41)),caught)
        legs=blend_angles(legs,((17,52),(-35,21)),tap)
    else:
        wind=ease(16.62,17.13,t)*(1-ease(17.18,17.67,t))
        legs=blend_angles(legs,((0,9),(22,29)),wind)
        legs=blend_angles(legs,((0,8),(-23,15)),tap)
    pose(actor,(ax,ay,top+pelvis-.083*caught),yaw,pitch=3+31*caught+4*tap,
         gaze=(-14 if c==0 else 27 if c==2 else -7)*gaze,turn=(-75 if c==0 else 0)*gaze,
         arms=blend_angles(((swing*.58,-20,6),(-swing*.58,-19,7)),((-66,-21,27),(-51,-19,30)),caught),legs=legs)
    for a,l,q in zip(actor['ankles'],legs,ankles):a.rotation_euler.x=rad(mix(q,-sum(l),max(tap,caught)))
    for ankle in actor['ankles']:
        sole=transform(ankle)@Vector((0,-.046,-.079))
        if sole.z<top:
            actor['root'].location.z+=top-sole.z
    hit=ease(19.89,20.24,t);rest=ease(20.22,21.22,t)
    sitting(hurt,2.18,-.08,0,-77,31-44*hit+32*rest,18-24*hit+21*rest,tying=1-hit,protect=rest)

# Keep fixed scenery batched and each movable joint or prop independently editable.
bpy.context.view_layer.update()
meshes={}
for ob in list(scene.objects):
    if ob.type=='MESH' and not ob.data.shape_keys:meshes.setdefault(ob.parent,[]).append(ob)
for parent,items in meshes.items():
    if len(items)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for ob in items:ob.select_set(True)
    bpy.context.view_layer.objects.active=items[0];bpy.ops.object.join()
    if parent:items[0].name=parent.name+" details"
camdata=bpy.data.cameras.new("Full cast lens");camdata.type='ORTHO';camdata.ortho_scale=6.75
cam=bpy.data.objects.new("Story camera",camdata);scene.collection.objects.link(cam);scene.camera=cam
aim=Vector((-.10,.23,1.15));cam.location=aim+Vector((1.43,-10,3.15));cam.rotation_euler=(aim-cam.location).to_track_quat('-Z','Y').to_euler()
for name,loc,energy in [('Afternoon sun',(-4,-5,6),1050),('Sky fill',(3,1,5),470)]:
    lamp=bpy.data.lights.new(name,'AREA');lamp.energy=energy;lamp.size=5
    o=bpy.data.objects.new(name,lamp);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(aim-o.location).to_track_quat('-Z','Y').to_euler()
for p in people:
    tracked.extend([p['root'],p['body'],p['head'],*p['eyes'],*p['ankles'],p['mouth'],p['gasp']])
    for pair in p['arms']+p['legs']:tracked.extend(pair)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
animate={"picnic":picnic_story,"puddle":hallway_story,"steps":steps_story}[place]
impact={"picnic":19.48,"puddle":19.13,"steps":19.92}[place]
for c,label in enumerate(('Careless','Accidental','Intentional')):
    start=c*duration*24
    for sec,beat in [(0,"Setup"),(8.3,"Hazard at rest"),(13.3,"Approach"),(17.65,"Trigger"),(impact,"Outcome")]:
        scene.timeline_markers.new(label+" | "+beat,frame=start+round(sec*24))
    # Store just changing channels. Key the end of every hold as well so a
    # planted hand or stationary prop cannot drift during glTF interpolation.
    last={}
    for frame in [*range(0,duration*24,2),duration*24-1]:
        t=frame/24;animate(t,c)
        for j,p in enumerate(people):expression(p,t,impact if j!=1 else (15.15 if c==1 else impact),.38+.67*j,j==2)
        channels=[(ob,prop) for ob in tracked for prop in ('location','rotation_euler','scale')]
        if place=='picnic':channels.append((cloth,'value'))
        for ob,prop in channels:
            raw=getattr(ob,prop);value=tuple(raw) if prop!='value' else raw;idx=(ob,prop)
            if idx in last and last[idx][0]==value and frame!=duration*24-1:continue
            if idx in last and frame-last[idx][1]>2:
                setattr(ob,prop,last[idx][0]);ob.keyframe_insert(data_path=prop,frame=start+frame-2)
                setattr(ob,prop,value)
            ob.keyframe_insert(data_path=prop,frame=start+frame);last[idx]=(value,frame)
scene.frame_set(0);bpy.context.preferences.filepaths.save_version=0
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.shading.color_type='MATERIAL';a.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/(place+'.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(HERE/(place+'.glb')),export_format='GLB',export_lights=False,export_cameras=True,export_animation_mode='ACTIVE_ACTIONS',export_merge_animation='NLA_TRACK',export_force_sampling=False,export_anim_slide_to_zero=False,export_nla_strips_merged_animation_name=title+' stories',export_optimize_animation_size=True)

"""Build an editable 24 fps, three-take visit for each new Maplewood location."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(1,str(HERE.parents[1]/"pilot1"/"author"))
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
import accident_props as effects
from models import (box, ell, tube, pivot, objmesh, finish, mat, form, make_person, open_book, pose, reach,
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
    if place=="picnic":
        # Continue the town fence to the visitor's path, leaving an open gap.
        for lo,hi in [(-3.5,.28),(2.02,3.65)]:
            for z in (.29,.56):tube("Town fence rail",(3.55,lo,z),(3.55,hi,z),.041,"E9DFBB",fixed)
            for j in range(round((hi-lo)/.46)+1):
                y=lo+(hi-lo)*j/round((hi-lo)/.46)
                block("Town fence picket",(3.55,y,.36),(.11,.095,.72),"FFF0D1",.037)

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
if place=='picnic':
    outdoors()
    # The grass where Zoe sits borders the garden path along the table.
    path=[]
    for i in range(29):
        x=-10+.72*i;mid=1.16+.13*math.sin(.48*x)
        for side in (-1,1):path.append((x,mid+side*(.55+.045*math.cos(i)),.003))
    finish(objmesh("Picnic path",path,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(28)]),"Picnic path",(0,0,0),"D9BD92",fixed,False)
    for j in range(23):
        x=-7+j*.61;y=1.63+.13*math.sin(.48*x)
        ell("Embedded pebble",(x,y,.008),(.037+.017*(j%2),.024,.009),["BAA384","E5D5B1"][j%2],fixed)
    table=moving("Picnic table assembly")
    box("Bare wooden tabletop",(-.52,.12,.704),(2.08,.91,.12),"CC9867",table,.021)
    for x in (-1.31,.28):
        for side in (-1,1):tube("Splayed leg",(x,.12+side*.48,.03),(x,.12+side*.17,.67),.065,"627F71",table)
        tube("Table brace",(x,-.35,.28),(x,.61,.28),.047,"91A08A",table)
    box("Wooden end grain",(.511,.12,.691),(.026,.88,.081),"BA7A44",table,.009)
    for y in (-.20,.44):ell("Peg in end grain",(.526,y,.69),(.005,.017,.017),"8E593B",table)
    basket=moving("Ava's wicker picnic basket")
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
    picture_book=open_book(hurt,"Zoe’s picture book","6461A1",picture=True)
    tracked.append(picture_book)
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
    door=effects.hall_door();tracked.append(door)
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
    water=mat("66B9C1");water.diffuse_color=(*water.diffuse_color[:3],.58)
    water.node_tree.nodes.get("Principled BSDF").inputs["Alpha"].default_value=.58
    water.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value=.18
    for j,(x,y) in enumerate([(-.24,.13),(.31,-.16)]):
        ell("Window reflected in water",(x,y,.013),(.154,.023,.005),"B6E5DF",wet)
    # Use Omar's ordinary hand. A wrist pivot turns the whole hand palm-up,
    # with the four fingers resting together beneath the base of the bottle.
    forearm=maker['arms'][1][1]
    wrist=pivot("Omar bottle wrist",(0,-.004,-.148),forearm)
    tracked.append(wrist)
    for part in list(forearm.children):
        if part.name.split('.')[0] in ('Palm','Fingertip','Thumb'):
            part.parent=wrist
            part.location-=wrist.location
            part.scale.y*=.74
            part.scale.z*=1.18
            part.location.z*=1.18
            part.location.y=.74*part.location.y-.011
            if part.name.startswith('Thumb'):
                part.location.y=-.015
    forward=Vector((.985,-.174,0)).normalized()
    across=Vector((-forward.y,forward.x,0))
    palm_up=Matrix((across,Vector((0,0,-1)),-forward)).transposed().to_quaternion()
    cup=moving("Uncapped blue bottle")
    cup.scale=(.83,.83,1)
    form("Water bottle",(0,0,0),[(-.15,.063,.064,0),(-.12,.077,.076,0),(.07,.077,.076,0),(.11,.049,.05,0),(.151,.037,.038,0)],"397BAB",cup)
    form("Open rim",(0,0,.145),[(0,.040,.040,0),(.017,.040,.040,0)],"ACDDE2",cup)
    cup.rotation_mode='ZYX'
    form("Paper bottle band",(0,0,-.043),[(-.032,.0778,.0768,0),(.033,.0778,.0768,0)],"E3C576",cup)
    stream=moving("Spilled water");tube("Water stream",(0,0,0),(0,0,.80),.022,"70C6D3",stream,.009)
else:
    outdoors()
    block("Garden paving",(0,.5,-.058),(8.5,4,.115),"D5C5A7")
    # Approach the shed from the square along the garden path, outside the steps.
    verts=[]
    for j in range(31):
        x=-15+j*(15-4.23)/30;centre=-1.18-.20*math.cos(x*.38)
        for side in (-1,1):verts.append((x,centre+side*.59,.013))
    finish(objmesh("Garden approach path",verts,[(i,i+1,i+3,i+2) for i in range(0,60,2)]),"Garden approach path",(0,0,0),"D9BD92",fixed,False)
    for i in range(3):
        front=.52-.46*i;rear=1.21;h=.22*(3-i)
        block("Stone course",(-1.49,(front+rear)/2,h/2),(3.47,rear-front,h),"A8A888",.014)
        block("Sandstone tread",(-1.49,(front+rear)/2,h-.019),(3.49,rear-front+.018,.040),"E3C99A",.014)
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
    block("Potting bench",(-2.46,2.93,1.31),(1.22,.36,.075),"C18F64")
    for x in (-2.96,-1.96):
        block("Bench leg",(x,2.90,.98),(.075,.095,.66),"7B9B82")
    for x in (-2.74,-2.43):
        tube("Terracotta pot",(x,2.90,1.35),(x,2.90,1.53),.083,"B76B50",fixed,.123)
        ell("Potting soil",(x,2.90,1.53),(.110,.110,.009),"574A3D",fixed)
    # Each post begins on its own tread, all top joints meet the same rail.
    for y,floor in [(.72,.66),(.22,.44),(-.22,.22),(-.69,0)]:
        z=1.39+(y-.72)*.465
        block("Rail post shoe",(-2.62,y,floor+.024),(.117,.117,.047),"52756D",.012)
        tube("Baluster",(-2.62,y,floor+.035),(-2.62,y,z),.033,"508676",fixed)
    tube("Continuous step rail",(-2.62,.78,1.418),(-2.62,-.78,.692),.05,"518273",fixed)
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

if place=="picnic":
    leaves=effects.gust_model();tracked.extend(leaves)
elif place=="steps":
    bee=effects.bee_model();tracked.extend([bee[0],*bee[1]])
def picnic_story(t,c):
    # All takes share the basket support, table movement, fall and knee contact.
    # The 47.5 cm basket projects 21.1 cm past the end of the solid top.
    carry=ease(.08,1.68,t);turn=ease(1.09,1.94,t);raise_hand=ease(1.51,2.36,t)
    extend=ease(2.34,3.11,t);set_down=ease(3.14,3.55,t)
    tap=ease(17.54,17.78,t);settle=ease(17.81,18.08,t)
    shove=.115*tap-.072*settle;table.location=(shove,-.027*tap+.016*settle,0)
    if t<4.33:
        walk(maker,1.72-.775*carry-.012*extend,1.56-.752*carry-.089*extend,0,-41+46*turn,1.16*carry,
             math.sin(math.pi*carry)**.55,pitch=4+16*extend*(1-ease(3.75,4.33,t)),
             gaze=6-6*extend)
        home=transform(maker['root'])@Vector((-.505,-.035,.748))
        grip=home.lerp(Vector((.398,.795,1.273)),raise_hand)
        grip.x=mix(grip.x,.493,extend);grip.y=mix(grip.y,.322,extend);grip.z-=.050*set_down
        basket.location=grip-Vector((0,0,.329));basket.rotation_euler=(0,0,0)
        reach(maker,0,grip+Vector((.076,0,-.013)),1-ease(3.61,4.17,t),elbow_pole=(-1,-.1,-1))
    else:
        leave=ease(4.33,7.40,t)
        walk(maker,.933+1.83*leave,.719+1.47*leave,0,5+123*ease(4.33,5.04,t)-105*ease(6.98,7.65,t),
             2.35*leave,math.sin(math.pi*leave)**.55)
        tip=.91*ease(17.84,18.73,t);fall=lim((t-18.73)/.745);ground=ease(19.49,20.06,t)
        glance=1-(1-lim((t-19.44)/.71))**2
        # Rotate about the end grain while supported; drift down to Zoe's
        # outside knee only after the base loses its purchase.
        basket.location=(.52+shove-.027*math.cos(tip)+.130*math.sin(tip)+.31*fall-.065*glance,
                         .322+table.location.y-.235*fall+.46*glance,
                         .764+.130*math.cos(tip)+.027*math.sin(tip)-.474*fall*fall-.122*ground)
        basket.rotation_euler=(.085*fall,tip+.34*fall+.32*ground,-.07*ground)
    if c==0:
        # Walk across the exposed left corner. His eyes stay on the kite;
        # his hands swing freely while his near hip clips the wooden end.
        x=travel(t,[(9.30,-5.36),(14.46,-3.18),(16.84,-2.04),(17.58,-1.64),(18.39,-1.17),(20.64,.16)])
        y=.86-.165*ease(15.18,17.55,t)+.31*ease(17.76,19.28,t)
        w=ease(9.30,10.03,t)*(1-ease(19.73,20.64,t))
        walk(actor,x,y,0,87+15*ease(17.80,19.14,t),x+5.36,w,pitch=3,
             gaze=-23*ease(12.62,14.23,t),turn=22*ease(12.62,14.23,t))
    else:
        stumble=ease(15.72,16.61,t) if c==1 else 0
        recover=ease(17.97,19.18,t)
        x=travel(t,[(9.30,-5.36),(14.62,-2.88),(15.74,-2.50),(16.62,-2.13),
                    (17.58,-1.87 if c==1 else -1.93),(18.18,-1.95)])
        plant=ease(15.76,17.12,t)
        if c==2:
            x=mix(-5.36,-1.94,ease(9.30,16.15,t))
            plant=ease(15.36,16.21,t)
        y=.53+.090*ease(18.35,19.41,t)
        depth=(.142 if c==1 else .115)*plant*(1-recover)
        stumble*=1-recover;load=ease(16.21,17.56,t)*(1-recover)
        pelvis,legs,ankles,swing=gait(x+5.36,(1-plant)*ease(9.30,9.97,t))
        legs=blend_angles(legs,[foot_angles(v,.609-depth) for v in (-.095,.123)],plant)
        if c==1:legs=blend_angles(legs,((-32,60),(27,57)),stumble*(1-ease(16.65,17.51,t)))
        pose(actor,(x,y,mix(pelvis,-.032-depth,plant)),85-22*plant,
             pitch=3+33*stumble+18*load,gaze=-8*stumble+22*load*(c==2),
             roll=9*stumble,legs=legs,
             arms=blend_angles(((swing*.62,-20,6),(-swing*.63,-19,6)),
                               ((-59,-22,20),(-54,-23,18)),max(stumble,load)))
        for a,q,leg in zip(actor['ankles'],ankles,legs):a.rotation_euler.x=rad(mix(q,-sum(leg),plant))
        for i,offset in enumerate((-.088,.083)):
            grip=Vector((-1.552+shove,.35+offset+table.location.y,.766))
            reach(actor,i,grip,ease(16.96 if c==1 else 16.66,17.55,t)*(1-recover))
    effects.blow_leaves(leaves,t,c,actor)
    if c==1:
        cover=ease(15.53,15.94,t)*(1-ease(16.55,17.24,t))
        reach(actor,0,transform(actor['head'])@Vector((-.085,-.20,.065)),cover)
    hit=ease(19.44,19.79,t);rest=ease(19.79,20.82,t)
    # Zoe faces out across the green. The basket approaches her far knee
    # from the table side while the open pages stay in front of her.
    sitting(hurt,.81,-.40,0,66,6-13*hit+16*rest,32-21*hit+11*rest,turn=-5+13*hit)
    for i,spread in enumerate((-30,54)):
        hip,shin=hurt['legs'][i]
        # Turn each bent leg out from the hip. The near edge of the basket
        # can reach the outside knee while the book stays in her lap.
        hip.rotation_euler.z=rad(spread)
        shin.rotation_euler.z=rad(-.52*spread)
    picture_book.location=(-.06-.035*rest,-.290-.025*hit,.295-.065*rest)
    picture_book.rotation_euler=(rad(-7+6*rest),rad(-7*rest),rad(-8*rest))
    for i,side in enumerate((-1,1)):
        page=transform(picture_book)@Vector((side*.179,.025,.043))
        if i==1:
            knee=transform(hurt['legs'][1][1])@Vector((.015,-.056,.013))
            page=page.lerp(knee,rest)
        reach(hurt,i,page,1,elbow_pole=(side*.85,-.5,-1))
    kite.location=(1.22+.10*math.sin(.7*t),1.69,2.47+.08*math.sin(.64*t))
    kite.rotation_euler.y=.12*math.sin(.78*t)
def hallway_story(t,c):
    effects.swing_door(door,t-2.54 if c==1 else t,c)
    spill=ease(1.37,2.58,t);depart=ease(5.05,7.80,t)
    x=-.28+2.67*depart;y=.40+.97*depart
    notice=ease(1.08,1.83,t)*(1-depart)
    walk(maker,x,y,0,11+120*ease(4.6,5.58,t)-159*ease(7.1,8.13,t),2.85*depart,
         math.sin(math.pi*depart)**.5,pitch=11*notice,gaze=33*notice)
    # The base sits on the open palm. As the wrist dips, the bottle
    # slides toward the fingertips, then continues forward in free fall.
    tilt=rad(17)*ease(.73,1.18,t)
    tilted=Quaternion((0,1,0),tilt)
    slip=lim((t-.78)/.40)**2
    hand_home=Vector((.060,.192,.932))
    hand_home+=Vector((-.016,.012,-.010))*ease(.73,1.18,t)
    recoil=Vector((-.038,.044,.033))*ease(1.18,1.58,t)
    relax=ease(1.53,2.32,t)
    reach(maker,1,hand_home+recoil,1-relax,elbow_pole=(-.30,.45,-1),end_point=wrist.location)
    local=transform(forearm).to_quaternion().inverted()@tilted@palm_up
    wrist.rotation_euler=local.slerp(Quaternion(),relax).to_euler()
    # The flat fingers are slightly thinner than the middle of the palm.
    palm_surface=.0457-.009*slip+.004*math.sin(math.pi*slip)
    base=forward*(.038+.132*slip)+Vector((0,0,palm_surface))
    supported=hand_home+tilted@(base+Vector((0,0,.150)))
    drop=lim((t-1.18)/.42)
    cup.location=supported+forward*(.22*drop)
    cup.location.z=mix(supported.z,.065,drop*drop)
    roll=1-(1-lim((t-1.70)/2.15))**2
    roll_distance=1.93-cup.location.y
    cup.location.y+=roll_distance*roll
    cup.rotation_euler=(-roll_distance*roll/.064,mix(tilt,math.pi/2,ease(1.18,1.60,t)),0)
    nozzle=transform(cup)@Vector((0,0,.155));stream.location=(nozzle.x,nozzle.y,.014)
    f=ease(1.20,1.34,t)*(1-ease(1.60,1.79,t))
    stream.scale=(max(.001,f),max(.001,f),max(.001,(nozzle.z-.014)/.8*f))
    wet.location=(0,-.18,0);wet.scale=(max(.001,spill),max(.001,spill),max(.001,spill))
    if c==1:
        # Omar drops the bottle from the near side of the puddle. He walks
        # around the dry edge and passes on the far side of Max's space.
        turn=Quaternion((0,0,1),rad(60))
        palm=Vector((.060,.192,0))
        start=Vector((-1.32,-.56,0))
        def place_on_floor(point):
            return start+turn@(point-palm)
        home=place_on_floor(Vector((-.28,.40,0)))
        maker['root'].location.x=travel(depart,[(0,home.x),(.48,-.20),(1,.75)])
        maker['root'].location.y=travel(depart,[(0,home.y),(.34,-.88),(.61,-.49),(1,1.20)])
        maker['root'].rotation_euler.z=rad(71+26*ease(4.75,5.6,t)+58*ease(5.7,7.35,t)-183*ease(7.3,8.3,t))
        # After release the bottle carries on to the dry tile, then rolls
        # diagonally past the waiting child's shoes to the base of the wall.
        resting_x=supported.x+forward.x*.22
        landing=place_on_floor(Vector((resting_x,supported.y+forward.y*.22,.065)))
        if t<1.70:
            cup.location=place_on_floor(cup.location)
            cup.location.x+=.28*drop*drop
        else:
            cup.location=(mix(landing.x+.28,resting_x-1.64,roll),mix(landing.y,1.76,roll),.065)
        cup.rotation_euler.z=rad(60*(1-ease(1.18,1.78,t))+9*ease(1.18,1.78,t)*(1-roll))
        nozzle=transform(cup)@Vector((0,0,.155))
        stream.location=(nozzle.x,nozzle.y,.014)
        wet.location=(-1.64,-.35,0)
        wet.scale.x*=.75
        wet.scale.y*=.83
    # The contact solve and the ordinary walk both start from the rest axes.
    for joint in [j for leg in actor['legs'] for j in leg]+actor['ankles']:
        joint.rotation_euler=(0,0,0)
    if c==1:
        hallway_accident(t)
    else:
        hallway_pass(t,c)
    # Ivy's upper arm meets Max's near arm in profile. He yields on the
    # contact exposure, before her head can travel into his silhouette.
    contact=17.408 if c==1 else 19.09
    elapsed=t-contact
    if c!=1:
        bump=ease(18.83,19.13,t)*(1-ease(19.16,19.48,t))
        actor['arms'][1][0].rotation_euler.x-=rad(19*bump)
    fall=ease(0,.81,elapsed);settle=ease(.79,1.94,elapsed)
    legs=blend_angles(((0,0),(0,0)),((-109,56),(-106,50)),fall)
    yield_back=ease(0,.18,elapsed)*(1-fall) if c==1 else 0
    pose(hurt,((-1.26 if c==1 else 1.04)+.60*fall+.09*yield_back,(.216+.049*fall+.024*yield_back) if c==1 else .023,-.032-.508*fall),(-17-55*fall if c==1 else -70-7*fall),
         pitch=-18*fall+39*settle,gaze=5+22*settle,legs=legs,
         arms=blend_angles(((-5,-17,4),(-8,-20,5)),((-49,-32,25),(-56,-22,26)),fall))
    if c==1:
        # Max is standing side-on. His weight shifts out from the bump
        # before he sits down on the tile.
        hurt['head'].rotation_euler.x-=rad(9*(1-settle))
        hurt['head'].rotation_euler.z-=rad(14*(1-settle))
    for a,l in zip(hurt['ankles'],legs):a.rotation_euler.x=rad(-sum(l))
    for i in (0,1):
        reach(hurt,i,transform(hurt['legs'][0][1])@Vector((.04*(i-.5),-.069,.005)),settle)

def hallway_pass(t,c):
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
    pose(actor,(ax,ay,pelvis-.113*skating),yaw,pitch=7*energy+7*skating,
         gaze=25*spot-7*looking,turn=91*looking,roll=4*skating,stride=swing,legs=legs,
         arms=blend_angles(((swing*.8,-26,6),(-swing*.8,-25,6)),((-48,-26,27),(19,-33,29)),skating))
    actor['body'].rotation_euler.z+=rad(39*looking)
    for a,leg,q in zip(actor['ankles'],legs,ankles):a.rotation_euler.x=rad(mix(q,-sum(leg),skating))
    # Keep the lower shoe on the tile throughout the glide.
    if 16.28<t<19.28:
        sole=min((transform(a)@Vector((0,-.046,-.077))).z for a in actor['ankles'])
        actor['root'].location.z-=sole*ease(16.28,16.68,t)*(1-ease(19.14,19.28,t))

def footprint(t,start,steps):
    ankle=Vector(start)
    for begin,end,x,y,z,lift in steps:
        if t<=begin:break
        u=ease(begin,end,t)
        ankle=ankle.lerp(Vector((x,y,z)),u)
        ankle.z+=lift*math.sin(math.pi*u)
        if t<end:break
    return ankle

def plant_leg(p,i,ankle_target,yaw,pitch=0):
    hip,knee=p['legs'][i];ankle=p['ankles'][i]
    target=transform(hip.parent).inverted()@ankle_target-hip.location
    axis=target.normalized();a=knee.location;b=ankle.location
    d=lim(target.length,.04,a.length+b.length-.0001)
    along=(a.length_squared-b.length_squared+d*d)/(2*d)
    forward=Vector((0,-1,0));pole=(forward-axis*axis.dot(forward)).normalized()
    upper=axis*along+pole*math.sqrt(max(0,a.length_squared-along*along))
    q=a.rotation_difference(upper)
    hip.rotation_euler=q.to_euler()
    knee.rotation_euler=b.rotation_difference(q.inverted()@(axis*d-upper)).to_euler()
    rotation=Quaternion((0,0,1),rad(yaw))@Quaternion((1,0,0),rad(pitch))
    ankle.rotation_euler=(transform(knee).to_quaternion().inverted()@rotation).to_euler()

def hall_foot(s,start,steps,slide=False):
    """Heel strike, flat support and toe roll over a stationary floor mark."""
    x,y=start
    lift=angle=0.
    for begin,end,nx,ny,clearance in steps:
        if s<begin-.105:
            break
        if s<end:
            u=lim((s-begin)/(end-begin))
            f=u*u*(3-2*u)
            x,y=mix(x,nx,f),mix(y,ny,f)
            lift=clearance*math.sin(math.pi*u)
            angle=14*ease(begin-.105,begin,s)-24*ease(begin+.02,end-.035,s)
            break
        x,y=nx,ny
        angle=-10*(1-ease(end,end+.095,s))
    if slide:
        # The shoe that finds the wet tile travels on its sole for a quarter second.
        x+=.35*ease(.315,.615,s)*(1-ease(.955,1.285,s))
    a=rad(angle)
    # Keep the lowest point of the rolled sneaker on the tile during support.
    bottom=max(-cy*math.sin(a)-cz*math.cos(a)+math.hypot(ry*math.sin(a),rz*math.cos(a))
               for cy,cz,ry,rz in [(-.046,-.003,.15,.077),(-.052,-.047,.152,.026)])
    return Vector((x,y,.002+bottom+lift)),angle

def hallway_accident(t):
    # Feet, pelvis and shoulders continue travelling in the same direction
    # from the closing door to Max. The stumble is one interrupted stride.
    s=t-16.46
    x=travel(s,[(-3.02,-3.66),(-2.06,-2.48),(-1.52,-2.43),(-.90,-2.40),(-.48,-2.475),
                (0,-2.45),(.23,-2.32),(.355,-2.215),(.60,-1.974),(.825,-1.71),
                (1.03,-1.505),(1.28,-1.408),(1.56,-1.39)])
    y=travel(s,[(-3.02,1.68),(-2.06,1.30),(-1.20,.70),(-.46,.18),(0,-.015),
                (.34,-.131),(.64,-.16),(.94,-.207),(1.38,-.267)])
    yaw=5+78*ease(-.84,-.015,s)+4*ease(.18,.57,s)-15*ease(1.16,1.70,s)
    walk_weight=ease(-3.02,-2.51,s)
    pelvis,legs,ankles,swing=gait((x+3.66)+(1.68-y),walk_weight,phase_offset=.50)
    base_arms=((swing*.67,-23,5),(-swing*.67,-20,6))
    tipped=ease(.015,.24,s)*(1-ease(.335,.65,s))
    skid=ease(.35,.65,s)*(1-ease(.77,1.33,s))
    settle=ease(1.04,1.66,s)
    pitch=3*walk_weight+13*tipped-16*skid+3*ease(.87,1.08,s)*(1-settle)
    arms=blend_angles(base_arms,((-38,-37,21),(-6,-27,8)),ease(.07,.28,s))
    arms=blend_angles(arms,((-17,-42,29),(25,-21,28)),ease(.36,.64,s))
    arms=blend_angles(arms,((-7,-19,6),(-9,-22,9)),settle)
    pose(actor,(x,y,pelvis),yaw,pitch=pitch,gaze=-.57*pitch+7*skid+11*settle,
         turn=10*settle,roll=-4*tipped+7*skid,arms=arms,legs=legs)
    # Her opposite shoulder turns into the contact as her near sole goes out.
    # The hand on Max's side trails the shoulder, away from him.
    actor['body'].rotation_euler.z-=rad(26*ease(.35,.73,s)*(1-ease(1.06,1.58,s)))
    actor['head'].rotation_euler.y-=rad(20*ease(.38,.79,s)*(1-ease(1.04,1.52,s)))
    for ankle,q in zip(actor['ankles'],ankles):
        ankle.rotation_euler.x=rad(q)
    handle=transform(door)@Vector((.80,.09,.91))
    reach(actor,0,handle,ease(-2.46,-2.09,s)*(1-ease(-1.77,-1.41,s)))
    # At the start of a step both shoe meshes already have a thickness.
    # Align the stance sole before blending into the measured floor marks.
    if s<.01:
        for a in actor['ankles']:
            world=transform(a)
            low=min((world@Vector((0,-.046,-.080))).z,(world@Vector((0,-.052,-.073))).z)
            if low<.002:actor['root'].location.z+=.002-low
        pelvis=actor['root'].location.z
    if s>-.20:
        # The near shoe is already swinging when the bar catches Ivy.
        # It meets water on its first landing. The dry foot remains
        # planted until the sliding sole pulls her hips over that foot.
        near=hall_foot(s,(-2.68,-.08),[
            (-.135,.315,-2.068,-.252,.084),(.955,1.285,-1.34,-.386,.067)],slide=True)
        far=hall_foot(s,(-2.45,.086),[
            (.39,.89,-1.615,-.096,.094),(1.26,1.55,-1.42,-.145,.048)])
        weight=ease(-.20,-.005,s)
        rise=travel(s,[(-.20,.005),(0,.008),(.21,.004),(.33,-.004),
                       (.54,-.018),(.76,-.028),(1.04,-.005),(1.30,.002),(1.56,0)])
        height=.657+rise-.018*tipped-.047*skid
        # Limit reach against each planted foot, including the brief slip.
        for (foot,_),(hip,_) in zip((near,far),actor['legs']):
            h=transform(hip).translation
            height=min(height,foot.z+math.sqrt(max(.01,.608**2-(h.x-foot.x)**2-(h.y-foot.y)**2)))
        actor['root'].location.z=mix(pelvis,height-.715,weight)
        for i,(foot,angle) in enumerate((near,far)):
            ankle=actor['ankles'][i]
            old=[j.rotation_euler.to_quaternion() for j in (*actor['legs'][i],ankle)]
            plant_leg(actor,i,foot,yaw,angle)
            if weight<1:
                for q,j in zip(old,(*actor['legs'][i],ankle)):
                    j.rotation_euler=q.slerp(j.rotation_euler.to_quaternion(),weight).to_euler()
    if -.65<s<1.15:
        effects.limit_door_contact(door,door_clearance)

def steps_story(t,c):
    top=.66;setdown=ease(.62,3.65,t);getup=ease(3.78,4.78,t);depart=ease(4.74,7.88,t)
    bx=mix(-1.03,-.93,setdown);by=mix(.86,.67,setdown);bz=top+mix(.91,.237,setdown)
    if t>=17.81:
        # A slight roll to the nosing, then diminishing bounces on the treads and paving.
        marks=[(17.81,.67,.897),(18.14,.49,.897),(18.58,.02,.679),(19.02,-.435,.457),(19.48,-.82,.237),(19.95,-1.05,.267),(20.42,-1.00,.237),(21.32,-.92,.237)]
        arcs=[0,.048,.138,.12,.096,.047,0]
        for i,((ta,ya,za),(tb,yb,zb)) in enumerate(zip(marks,marks[1:])):
            if t<=tb:
                u=lim((t-ta)/(tb-ta));by=mix(ya,yb,u);bz=mix(za,zb,u)+4*arcs[i]*u*(1-u);break
        else:by,bz=-.92,.237
        bx+=.035*ease(17.81,19.95,t)-.31*ease(19.95,21.32,t)
    ball.location=(bx,by,bz);ball.rotation_euler=(.32+(by-.67)*3.5,.16,.28)
    if t<4.73:
        crouch=setdown*(1-getup)
        fixed_feet(maker,-1.34,.80,top,74,.61-.38*crouch,fore=(-.082*crouch,.12*crouch),
                   pitch=42*crouch,gaze=19+9*crouch)
        for i,s in enumerate((-1,1)):
            reach(maker,i,ball.location+Vector((-.085,s*.165,-.035)),1-ease(3.68,4.22,t))
    else:
        walk(maker,-1.34-1.66*depart,.80+.115*depart,top,74-163*ease(4.64,5.55,t)+104*ease(7.20,8.25,t),
             1.67*depart,math.sin(math.pi*depart)**.5,gaze=6)
    rotor.rotation_euler.y=.95*t
    # World-space ankle marks stay fixed under the supporting leg. At the
    # sill, the three takes diverge while sharing the position of the ball.
    sole=top+.077
    left=[(11.1,11.88,-1.59,1.85,sole,.074),(12.79,13.59,-1.31,1.48,sole,.073)]
    right=[(11.91,12.76,-1.31,1.76,sole,.080),(13.65,14.47,-1.08,1.33,sole,.071)]
    if c==0:
        left+=[(14.56,15.57,-1.36,1.02,sole,.079),(16.61,17.46,-1.40,.65,sole,.076)]
        right+=[(15.61,16.55,-1.11,.99,sole,.068),(17.50,18.22,-1.13,.56,sole,.094)]
    elif c==1:
        left=[(15.65,16.02,-1.23,2.16,sole,.11),(16.27,16.62,-1.24,1.64,sole,.12),
              (16.82,17.17,-1.32,1.09,sole,.13),(17.40,17.87,-1.11,.75,sole,.11),
              (18.33,18.81,-1.27,.34,sole-.22,.08)]
        right=[(15.02,15.34,-.99,2.65,sole,.064),(15.96,16.30,-1.03,1.96,sole,.12),(16.55,16.87,-1.04,1.36,sole,.12),
               (16.99,17.38,-1.09,.99,sole,.12),(17.88,18.35,-1.04,.34,sole-.22,.10)]
    else:
        left+=[(14.55,15.62,-1.35,.93,sole,.080)]
        right+=[(15.68,16.40,-1.08,1.09,sole,.062),(17.10,17.88,-1.04,.822,sole+.021,.073),
                (18.14,18.79,-1.08,.99,sole,.048)]
    starts=[(-1.25,2.52,sole),(-1.02,2.55,sole)] if c==1 else [(-1.93,2.10,sole),(-1.76,2.09,sole)]
    feet=[footprint(t,starts[0],left),footprint(t,starts[1],right)]
    running=ease(15.13,15.85,t)*(1-ease(18.24,19.10,t)) if c==1 else 0
    focus=ease(13.83,15.29,t)*(1-ease(18.27,19.25,t));yaw=57*(1-ease(11.81,13.70,t))
    mid=(feet[0]+feet[1])*.5;mid.y-=.035*running
    z=top+.670-.035*running
    for foot,side in zip(feet,(-1,1)):
        dx=foot.x-mid.x-side*.107*math.cos(rad(yaw));dy=foot.y-mid.y-side*.107*math.sin(rad(yaw))
        z=min(z,foot.z+math.sqrt(max(.01,.604**2-dx*dx-dy*dy)))
    swing=15*(feet[0].y-feet[1].y)/.30
    turn=(-72 if c==0 else 8)*focus
    if c==1:turn=36*math.cos((t-12)*2.5)*ease(11.9,12.60,t)*(1-ease(14.54,15.19,t))-28*running
    pose(actor,(mid.x,mid.y,z-.715),yaw,pitch=3+13*running,
         gaze=(-14 if c==0 else 31 if c==2 else -8)*focus,turn=turn,
         arms=((swing*(1+1.05*running),-19-43*running,6),(-swing*(1+1.05*running),-20-42*running,6)))
    for i,foot in enumerate(feet):plant_leg(actor,i,foot,yaw)
    effects.buzz(bee,t,c,actor)
    if c==1:
        brush=ease(13.12,13.61,t)*(1-ease(14.39,15.10,t))
        reach(actor,1,transform(actor['head'])@Vector((.23,-.15,.12)),brush)
    hit=ease(19.89,20.24,t);rest=ease(20.22,21.22,t)
    sitting(hurt,-.22,-1.16,0,-83,31-44*hit+32*rest,18-24*hit+21*rest,tying=1-hit,protect=rest)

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
if place=='puddle':
    bpy.context.view_layer.update()
    door_clearance=effects.door_meshes(door,actor['root'])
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
    beats=[(0,"Setup"),(8.3,"Hazard at rest"),(13.3,"Approach"),(17.65,"Trigger"),(impact,"Outcome")]
    if place=='puddle' and c==1:
        beats=[(0,"Setup"),(8.3,"Hazard at rest"),(13.44,"Approach"),(16.46,"Door contact"),
               (16.775,"Shoe slips"),(17.408,"Outcome")]
    for sec,beat in beats:
        scene.timeline_markers.new(label+" | "+beat,frame=start+round(sec*24))
    # Store just changing channels. Key the end of every hold as well so a
    # planted hand or stationary prop cannot drift during glTF interpolation.
    last={};previous_rotation={}
    # Give the hand placement a key on every displayed frame. Store the
    # longer held and walking sections at the usual two-frame interval.
    pose_frames=sorted(set(range(0,duration*24,2)) | {duration*24-1})
    if place in ('picnic','puddle'):
        pose_frames=sorted(set(pose_frames) | set(range(0,105)))
    if place=='puddle' and c==1:
        pose_frames=sorted(set(pose_frames) | set(range(15*24,21*24)))
    prev_frame=0
    for frame in pose_frames:
        t=frame/24;animate(t,c)
        for j,p in enumerate(people):
            surprise=(16.46 if place=='puddle' else 15.15) if c==1 and j==1 else impact
            expression(p,t,17.408 if place=="puddle" and c==1 and j==2 else surprise,.38+.67*j,j==2)
        # IK can describe the same orientation with Euler angles one full
        # turn apart. Unwrap successive keys before interpolating the palms.
        if place in ('picnic','puddle'):
            for ob in tracked:
                rot=ob.rotation_euler.copy()
                if ob in previous_rotation:rot.make_compatible(previous_rotation[ob])
                ob.rotation_euler=rot;previous_rotation[ob]=rot
        channels=[(ob,prop) for ob in tracked for prop in ('location','rotation_euler','scale')]
        for ob,prop in channels:
            raw=getattr(ob,prop);value=tuple(raw) if prop!='value' else raw;idx=(ob,prop)
            if idx in last and last[idx][0]==value and frame!=duration*24-1:continue
            if idx in last and last[idx][1]<prev_frame:
                setattr(ob,prop,last[idx][0]);ob.keyframe_insert(data_path=prop,frame=start+prev_frame)
                setattr(ob,prop,value)
            ob.keyframe_insert(data_path=prop,frame=start+frame);last[idx]=(value,frame)
        prev_frame=frame
scene.frame_set(0);bpy.context.preferences.filepaths.save_version=0
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.shading.color_type='MATERIAL';a.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/(place+'.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(HERE/(place+'.glb')),export_format='GLB',export_lights=False,export_cameras=True,export_animation_mode='ACTIVE_ACTIONS',export_merge_animation='NLA_TRACK',export_force_sampling=False,export_anim_slide_to_zero=False,export_nla_strips_merged_animation_name=title+' stories',export_optimize_animation_size=True)

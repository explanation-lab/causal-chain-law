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
from models import (box, ell, tube, pivot, objmesh, finish, mat, make_person, pose, reach,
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
    cloth=make_cloth();lunch=moving("Coral lunchbox")
    box("Insulated lunchbox",(0,0,0),(.41,.29,.215),"D94D48",lunch,.055)
    box("Lunchbox lid",(0,0,.102),(.42,.30,.035),"F28056",lunch,.018)
    box("Zip seam",(0,0,.072),(.418,.298,.016),"FFD994",lunch,.008)
    box_handle(lunch,(0,0,.112),.18,.079,"4C505B")
    ell("Apple decal",(0,-.148,-.004),(.043,.005,.04),"FFF0B9",lunch)
    kite=moving("Yellow diamond kite")
    k=finish(objmesh("Kite",[(0,0,.40),(-.28,0,.06),(0,0,-.38),(.28,0,.06)],[(0,1,2),(0,2,3)]),"Kite",(0,0,0),"F4BF38",kite,False)
    k.data.materials.append(mat("EC6655"));k.data.polygons[1].material_index=1
    for j in range(4):
        tube("Kite ribbon",(.04*math.sin(j),0,-.36-.10*j),(.04*math.sin(j+1),0,-.46-.1*j),.009,"D8794E",kite)
    block("Park plaque",(-2.04,3.53,.92),(1.23,.09,.35),"357A71")
    lettering("Picnic Green",-2.04,3.472,.92,.143,"FFF0C4")
elif place=='puddle':
    block("Hall floor",(0,1,-.096),(17,12,.18),"D1C6A6")
    for i in range(-7,8):
        for j in range(-3,4):block("Terrazzo tile",(i*.85,j*.85,-.017),(.843,.843,.034),"D8D4BC" if (i+j)%2 else "E2DBC7",.009)
    block("Hall back wall",(0,2.23,2),(18,.17,4),"FFE2A4")
    block("Hall dado",(0,2.10,.56),(17,.09,1.12),"65AFA6");block("Hall rail",(0,2.02,1.1),(17,.06,.07),"FFF2CF")
    block("Corner return",(-2.72,1.42,1.36),(.19,1.55,2.72),"A4C9B2")
    block("Corner guard",(-2.72,.62,1.03),(.23,.075,2.04),"4B9695")
    block("Intersecting corridor wall",(-4.05,.72,1.36),(2.57,.17,2.72),"FFE2A4")
    block("Return wall dado",(-4.05,.623,.54),(2.57,.05,1.08),"65AFA6")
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
    block("Raised garden terrace",(-1.82,1.85,.33),(1.87,1.54,.66),"C6B796")
    for x in (-2.52,-1.43):block("Garden doorpost",(x,1.04,1.67),(.13,.16,2.03),"4F8373")
    block("Header",(-1.98,1.04,2.65),(1.24,.17,.16),"4D8171")
    block("Threshold",(-1.99,1.01,.681),(1.10,.26,.055),"BC996F",.013)
    for x in (-3.73,-.81):block("Garden wall",(x,1.09,1.41),(1.17,.20,1.47),"DCC9A2")
    for j in range(8):block("Painted door plank",(-2.49,1.15+j*.11,1.66),(.056,.108,1.91),"74A69B",.013)
    for i in range(4):
        x=.16+i*.34;h=.67-.124*i
        tube("Back step railing",(x,1.03,h),(x,1.03,h+.56),.027,"4E8077",fixed)
    tube("Sloping handrail",(.06,1.03,1.28),(1.28,1.03,.81),.047,"5D897A",fixed)
    ball=moving("Striped playground ball");ell("Ball shell",(0,0,0),(.237,.237,.237),"F4B132",ball)
    for lat in (-.70,-.57,.57,.70):
        z=.237*math.sin(lat);r=.237*math.cos(lat)
        for j in range(36):
            a,b=j*math.pi/18,(j+1)*math.pi/18
            tube("Ball stripe",(r*math.cos(a),r*math.sin(a),z),(r*math.cos(b),r*math.sin(b),z),.007,"257E98",ball)
    block("Garden sign",(-.77,.97,1.77),(.95,.075,.29),"477C70")
    lettering("Garden Steps",-.77,.921,1.77,.113,"FFF2CD")

def picnic_story(t,c):
    lift=ease(.5,3.65,t);pull=ease(17.56,18.78,t)
    cloth.value=pull
    if t<=17.56:
        lunch.location=(mix(.09,.415,lift),mix(.36,-.01,lift),mix(1.06,.889,lift)+.083*math.sin(lift*math.pi))
        lunch.rotation_euler=(0,rad(4)*math.sin(lift*math.pi),-.08)
    else:
        u=ease(17.73,18.84,t);v=lim((t-18.84)/.66);land=ease(19.50,20.17,t)
        lunch.location=(.415+.287*u+.29*v-.07*land,-.01-.064*u-.041*v-.27*land,.889-.081*u-.47*v*v-.123*land)
        lunch.rotation_euler=(.11*v,mix(0,.39,u)+.66*v+.52*land,-.08)
    # Her fingers release only once the case rests on the cloth.
    if t<4.25:
        pose(maker,(.15,.48,-.032),12+22*lift,pitch=(5+14*lift)*(1-ease(3.68,4.25,t)),gaze=17-6*ease(3.68,4.25,t),legs=((-5,10),(-5,10)))
        grip=lunch.location+Vector((-.03,0,.188))
        reach(maker,1,grip,1-ease(3.68,4.16,t))
    else:departed(t,.15,.48,0,34)
    look=ease(12.20,14.23,t)*(1-ease(17.66,18.72,t))
    ax=travel(t,[(10.9,-2.03),(13.2,-1.56),(15.50,-.38),(16.76,.14),(17.60,.48),(18.77,.94),(19.52,1.02)])
    weight=ease(10.9,11.9,t)*(1-ease(18.60,19.52,t))
    # The unintentional catch happens in stride. The stumble dips the
    # shoulders and throws the arms out. The tug starts from planted feet.
    trip=ease(14.98,16.14,t)*(1-ease(18.33,19.56,t)) if c==1 else 0
    if c==2:
        ax=travel(t,[(11.8,-2.03),(13.45,-1.68),(15.75,.14),(16.30,.33),(17.52,.33),(18.77,.67),(19.42,.74)])
        weight=ease(11.8,12.52,t)*(1-ease(15.7,16.4,t))
    bend=(.16*look if c==0 else trip if c==1 else ease(15.62,17.25,t)*(1-ease(18.66,19.64,t)))
    away=ease(18.36,19.66,t)
    near=ease(14.7,17.08,t)
    # Swing the right shoulder toward the visitor as Finn rounds the corner.
    # The fabric, fingers and box remain visible beside his silhouette.
    ax-=(.34 if c!=2 else .18)*near
    dx=-.035*trip;ay=-.56+.075*trip-.72*away
    ax-=.03*away
    weight=max(weight,math.sin(math.pi*away)**.65)
    pelvis,legs,ankles,swing=gait(ax+2.03+.79*away,weight)
    if c==1:legs=blend_angles(legs,((-39,67),(18,45)),trip)
    if c==2:legs=blend_angles(legs,((-22,40),(10,20)),bend)
    pose(actor,(ax+dx,ay,pelvis-.13*bend-(.057*near if c==0 else 0)),78-42*near-13*away,pitch=3+32*bend+7*near,gaze=(-30*look if c==0 else 13*bend),
         turn=(min(88,45+42*near)*look if c==0 else 12*bend),roll=8*near*(1-away),legs=legs,stride=swing,
         arms=blend_angles(((swing*.6,-15,6),(-swing*.6,-17,7)),((-64,-23,15),(-37,-23,15)),trip))
    for a,q in zip(actor['ankles'],ankles):a.rotation_euler.x=rad(q)
    # The near wrist catches a fold in the trailing corner. For the careless take
    # it swings past the corner; the head stays turned to the kite.
    grip=cloth_vertex(23,2,0).lerp(cloth_vertex(23,2,1),pull)
    reach(actor,1,grip,ease(16.60 if c else 17.08,17.55,t)*(1-ease(18.47,18.91,t)))
    hit=ease(19.45,19.79,t);settle=ease(19.79,20.82,t)
    sitting(hurt,1.31,.04,0,-73,-3-10*hit+31*settle,4+13*settle,-9+8*hit,settle)
    kite.location=(1.70+.10*math.sin(.7*t),1.88,2.47+.08*math.sin(.64*t))
    kite.rotation_euler.y=.12*math.sin(.78*t)
def hallway_story(t,c):
    spill=ease(1.12,2.48,t);depart=ease(5.05,7.80,t)
    x=-.18+2.57*depart;y=.43+.97*depart
    walk(maker,x,y,0,9+120*ease(4.6,5.58,t)-159*ease(7.1,8.13,t),2.73*depart,
         math.sin(math.pi*depart)**.5,pitch=9*spill*(1-depart),gaze=27*ease(2.55,3.43,t)*(1-depart))
    tip=ease(.53,1.53,t)*(1-ease(2.89,3.62,t))
    grip=transform(maker['body'])@Vector((.23,-.243,.164))
    cup.location=grip;cup.rotation_euler=(1.79*tip,0,.05)
    reach(maker,1,grip,1)
    nozzle=transform(cup)@Vector((0,0,.155));stream.location=(nozzle.x,nozzle.y,.014)
    f=ease(1.19,1.44,t)*(1-ease(2.51,2.89,t))
    stream.scale=(max(.001,f),max(.001,f),max(.001,(nozzle.z-.014)/.8*f))
    wet.location=(0,-.12,0);wet.scale=(max(.001,spill),max(.001,spill),max(.001,spill))
    if c==0:
        route=[(11.7,-2.13),(13.85,-2.13),(14.75,-1.93),(16.45,-.68),(17.33,-.32),(18.42,.26),(19.14,.74)]
    else:route=[(11.75,-2.13),(13.45,-1.99),(15.33,-1.34),(16.65,-.84),(17.31,-.56),(18.44,.16),(19.14,.74)]
    ax=travel(t,route);ay=mix(.85,-.125,ease(11.6,15.62,t))
    skating=ease(16.23 if c==0 else 16.55,17.64,t)*(1-ease(19.18,20.80,t))
    energy=ease(11.6,13.32,t)*(1-ease(16.4,17.55,t))
    dist=(ax+2.13)+(.85-ay)
    pelvis,legs,ankles,swing=gait(dist*(1.45 if c==0 else 1),energy)
    if c==0:
        running=ease(13.75,14.65,t)*(1-ease(16.53,17.20,t))
        pulse=math.sin(dist*11.2)
        pelvis+=.074*abs(pulse)*running
        legs=[(hip-6*running,knee+max(0,side*pulse)*38*running) for (hip,knee),side in zip(legs,(-1,1))]
        swing*=1+.55*running
    lunge=((-59,47),(17,33)) if c!=2 else ((-34,34),(-16,37))
    legs=blend_angles(legs,lunge,skating)
    pose(actor,(ax-.20*ease(19.19,20.88,t),ay,pelvis-.128*skating),15+64*ease(12.7,15.67,t)-(24 if c==2 else 0)*skating,
         pitch=7*energy+(-23 if c==1 else 8)*skating,gaze=(18 if c==2 else -10)*skating,
         turn=(-95*ease(12.3,14.56,t)*(1-ease(17.05,18.36,t)) if c==0 else 0),
         roll=(12 if c==1 else 4)*skating,stride=swing,legs=legs,
         arms=blend_angles(((swing*.8,-26,6),(-swing*.8,-25,6)),((-53,-26,33),(21,-33,34)),skating))
    for a,leg,q in zip(actor['ankles'],legs,ankles):a.rotation_euler.x=rad(mix(q,-sum(leg),skating))
    fall=ease(19.13,19.90,t);settle=ease(19.88,21.03,t)
    legs=blend_angles(((0,0),(0,0)),((-109,56),(-106,50)),fall)
    pose(hurt,(1.08+.56*fall,-.13,-.032-.508*fall),-70-7*fall,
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
    wear=ease(13.21,16.85,t)
    ax=travel(t,[(11.5,-1.98),(13.13,-1.93),(15.00,-1.44),(16.8,-.85),(17.8,-.57),(18.47,-.48)])
    ay=mix(1.32,-.103,wear)
    walkw=ease(11.5,12.65,t)*(1-ease(16.88,18.00,t))
    caught=ease(14.27,15.16,t)*(1-ease(18.16,19.56,t)) if c==1 else 0
    tap=ease(17.23,17.90,t)*(1-ease(17.97,18.84,t))
    pelvis,legs,ankles,swing=gait((ax+1.98)+(1.32-ay),walkw)
    yaw=9+75*ease(13.31,16.21,t)
    legs=blend_angles(legs,((9,40),(-26,44)),caught)
    legs=blend_angles(legs,((-10,21),(-47,30)),tap)
    wind=ease(16.65,17.21,t)*(1-ease(17.26,17.70,t)) if c==2 else 0
    legs=blend_angles(legs,((-7,13),(27,36)),wind)
    pose(actor,(ax,ay,top+pelvis-.072*caught),yaw,pitch=4+29*caught+5*tap,
         gaze=(-17 if c==0 else 21 if c==2 else -7)*ease(13,15.43,t),turn=(-67 if c==0 else 0)*ease(13.21,15.43,t)*(1-ease(18.0,19.65,t)),
         arms=blend_angles(((swing*.58,-20,6),(-swing*.58,-19,7)),((-58,-21,21),(-43,-18,28)),caught),legs=legs)
    for a,l,q in zip(actor['ankles'],legs,ankles):a.rotation_euler.x=rad(mix(q,-sum(l),max(tap,caught)))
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

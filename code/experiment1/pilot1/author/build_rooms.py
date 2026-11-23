"""Build the school and library as separately editable, animated Blender sets.
blender -b --python-exit-code 1 -P build_rooms.py -- blocks  (or shelf)
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector
OUT=Path(__file__).resolve().parent
room=sys.argv[sys.argv.index("--")+1]
if room not in ("blocks","shelf"):raise ValueError("Choose blocks or shelf.")
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0,str(OUT))
from models import (box,ell,tube,objmesh,finish,pivot,make_person,pose,reach,transform,hand_point,
                    blend_angles,ease,mix,lim,rad,curve,travel,gait,foot_angles,expression)
scene=bpy.context.scene; blocks=room=="blocks";fps=24;seconds=16
scene.name="Maplewood School" if blocks else "Maplewood Library"
scene.render.fps=fps;scene.frame_start=0;scene.frame_end=3*fps*seconds-1
scene.render.resolution_x=1600;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new("Window light");scene.world.color=(.73,.82,.88)
scene.view_settings.view_transform="Standard"
rng=random.Random(38)
interior=pivot("Classroom" if blocks else "Reading room")
def wallbox(n,loc,dims,c,r=.035):return box(n,loc,dims,c,interior,r)
def sign(text,loc,size,color,parent=interior):
    from models import mat
    font=bpy.data.curves.new(text,'FONT');font.body=text;font.align_x='CENTER';font.align_y='CENTER';font.size=size;font.extrude=.002
    ob=bpy.data.objects.new(text,font);scene.collection.objects.link(ob);ob.parent=parent;ob.location=loc;ob.rotation_euler.x=math.pi/2
    ob.data.materials.append(mat(color));bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH')
# A real mullioned window looks out on a strip of the town park.
wall_color="FFF0BD" if blocks else "BDEDE7"
wallbox("Long wall",(0,3.45,4.45),(27,.2,9.0),wall_color)
wallbox("Side wall",(-8.7,0,4.45),(.20,15.0,9.0),wall_color)
wallbox("Painted dado",(0,3.29,.55),(17,.12,1.1),"36A5A0" if blocks else "489D97")
wallbox("Chair rail",(0,3.20,1.10),(17,.17,.085),"F2E6CA")
wallbox("Skirting board",(0,3.18,.12),(17,.18,.19),"F0E4C9")
wallbox("Floor beneath boards",(0,-13,-.115),(64,40,.13),"D9B88E")
for j in range(-48,38):
    wallbox("Maple floorboard",(0,-7+j*.295,-.037),(32,.291,.069),["DBC29F","D6BA96","E0C7A6","D9BF9C"][j%4],.006)
wx=-2.18 if blocks else -2.44
wallbox("Window casing",(wx,3.16,2.11),(2.90,.18,1.80),"FAEFCD")
wallbox("Sky beyond glass",(wx,3.05,2.11),(2.71,.028,1.61),"69C8F0")
for i in range(6):
    ell("Distant tree",(wx-1.06+i*.41,3.017,1.49+.09*math.sin(i)),(.31,.023,.32+.09*(i%3)),["86AB83","7FA093","98B588"][i%3],interior)
for dx in (-1.32,0,1.32):wallbox("Window upright",(wx+dx,2.97,2.10),(.070,.082,1.68),"FAECCA")
wallbox("Window crossbar",(wx,2.97,2.12),(2.74,.082,.066),"FAECCA")
wallbox("Window sill",(wx,2.95,1.247),(3.02,.35,.10),"E4CFAB")
if blocks:
    wallbox("Chalkboard frame",(1.0,3.11,2.18),(2.52,.14,1.29),"E8D4AF")
    wallbox("Chalkboard",(1.0,3.015,2.18),(2.37,.04,1.14),"216961")
    sign("Maplewood School",(1,2.98,2.39),.172,"DFEADC")
    for j in range(4):
        tube("Chalk mark",(.33+j*.32,2.98,1.98),(.50+j*.32,2.98,2.08),.009,"B8D6C9",interior)
else:
    sign("Maplewood Library",(1.84,3.28,2.79),.23,"446F6A")
for j,(px,pz) in enumerate([(-4.35,2.36),(-3.93,2.30),(3.42,2.37),(3.89,2.32)]):
    wallbox("Mounted artwork",(px,3.25,pz),(.37,.024,.47),"FFF2D9",.012)
    wallbox("Art paper",(px,3.228,pz),(.315,.013,.412),["83DCC9","FFCC55","7ECDEC","FFA778"][j],.01)
    ell("Paper sun",(px-.071,3.211,pz+.093),(.048,.008,.049),"FFF4A8",interior)
    for k in range(2):
        art=objmesh("Paper hill",[(px-.147,3.208-k*.002,pz-.18),(px-.07+k*.16,3.208-k*.002,pz+.025-.035*k),(px+.152,3.208-k*.002,pz-.18)],[(0,2,1)])
        finish(art,"Paper hill",(0,0,0),["3BB08E","268E8A"][k],interior,False)
def shelves(n,x,y,width,height,parent):
    wood="BD895D"; trim="D7AD79";back="AB805B"
    box(n+" back",(x,y+.19,height/2),(width,.085,height),back,parent)
    for side in (-1,1):box(n+" upright",(x+side*(width/2-.045),y,height/2),(.095,.45,height),wood,parent)
    for j,z in enumerate([.10,height*.34,height*.64,height]):
        box(n+" plank",(x,y,z),(width+.055,.53,.082),trim,parent)
        if j==3:continue
        left=x-width/2+.12
        for k in range(max(2,int(width*4))):
            thick=rng.uniform(.055,.121);h=rng.uniform(.18,.29) if height<1.6 else rng.uniform(.23,.40)
            colour=rng.choice(["1B80AC","E76043","ECAF2E","40A474","596BB6","DEC79E"])
            box("Book spine",(left+thick/2,y-.082,z+.04+h/2),(thick,.219,h),colour,parent,.009)
            box("Book band",(left+thick/2,y-.194,z+.095),(thick*.83,.006,.016),"E4D5AA",parent,.002)
            left+=thick+.014
    return parent
shelves("Window cabinet",3.52,2.77,1.38,1.29,interior)
for i in range(2):
    x=(-3.45,3.83)[i];y=2.72;z=(1.35,1.36)[i]
    box("Planter",(x,y,z+.10),(.25,.23,.20),"D99A77",interior)
    for j in range(6):
        a=j*math.pi/3;leaf=ell("Houseplant",(x+.078*math.cos(a),y+.073*math.sin(a),z+.28+.025*(j%3)),(.059,.064,.15),"69966D",interior)
        leaf.rotation_euler.y=.46*math.cos(a)
cast_specs=([
 ("Nora","C79575","834834","7848BD","4D5770","BC8359"),("Eli","865541","3E302C","017EAA","4A596A","BA9055"),("June","D8AC8F","393539","DB3E72","586C7C","95664E")
] if blocks else [
 ("Ravi","A87554","30292B","008D73","536076","9C6944"),("Tess","EDB99F","B47747","286AC1","814F5F","517D79"),("Ben","915E45","392B29","EEA329","405B73","8B634C")
])
builder,trigger,victim=people=[make_person(*spec) for spec in cast_specs]
def open_book(person):
    book=pivot("Open blue book",(0,-.335,.285),person["body"]);book.rotation_euler.x=rad(22)
    for s in (-1,1):
        page=pivot("Page half",(0,0,0),book);page.rotation_euler.y=rad(-16*s)
        box("Blue cover",(s*.11,0,0),(.22,.239,.022),"376D94",page,.008)
        box("Paper",(s*.108,0,.020),(.208,.226,.030),"FFF2D2",page,.009)
        for j in range(4):box("Print",(s*.11,.06-j*.033,.036),(.139,.005,.002),"77888A",page,.001)
    return book
book=open_book(trigger) if blocks else None
dynamic=[];count=8;basez=.64;size=.155
if blocks:
    bag=pivot("Canvas bag",(-.237,.115,.035),trigger['body'])
    box("Bag body",(0,0,0),(.16,.32,.27),"B37849",bag,.046)
    box("Flap",(-.081,-.001,.057),(.033,.29,.143),"CC9B64",bag,.022)
    tube("Cross-body strap",(-.222,-.096,.034),(.177,-.12,.444),.021,"AA744D",trigger['body'])
    box("Bag buckle",(-.101,0,.003),(.014,.044,.048),"E6C887",bag,.007)
else:
    # Soft crescent-shaped canvas sling. The suspended pouch stays upright
    # while its broad shoulder webbing follows Tess down to her shoe.
    bag=pivot("Canvas bag")
    ell("Plum cloth pouch",(0,0,-.015),(.105,.195,.146),"AD2869",bag)
    for side in (-1,1):
        cheek=ell("Gathered side",(0,side*.136,.047),(.087,.070,.105),"C83476",bag)
        cheek.rotation_euler.x=side*.33
    ell("Curved outside pocket",(.077,-.008,-.020),(.045,.137,.086),"ED6399",bag)
    for k in range(11):
        a=-1.12+2.24*k/11;b=-1.12+2.24*(k+1)/11
        def seam(q):return (.10*math.cos(q),.184*math.sin(q),.055-.028*math.cos(q))
        tube("Stitched piping",seam(a),seam(b),.009,"FFE39A",bag)
    straps=[]
    for side in (-1,1):
        for j in range(2):
            strap=pivot("Sling webbing");straps.append(strap)
            box("Woven gold strap",(0,0,.5),(.047,.025,1),"FFC945",strap,.012)
        ell("Strap tab",(0,side*.154,.105),(.035,.034,.057),"ECA335",bag)
    dynamic.extend([bag,*straps])
if blocks:
    wallbox("Activity table",(.48,.25,.586),(1.05,.77,.11),"D9AA72",.044)
    for x in (.055,.91):
        for y in (-.035,.54):wallbox("Table leg",(x,y,.275),(.09,.09,.55),"6D9293")
    wallbox("Classroom step",(-.48,.17,.209),(.97,.67,.418),"439F98",.038)
    wallbox("Step tread",(-.48,.17,.426),(.99,.69,.043),"C6CDB2",.025)
    # A small supply table beside the tower supports the block during introductions.
    wallbox("Block supply table",(-.39,-.080,1.107),(.39,.34,.071),"F1B758",.025)
    for legx in (-.53,-.25):
        for legy in (-.135,.04):wallbox("Supply table leg",(legx,legy,.75),(.046,.046,.65),"316D71",.01)
    tower=[]
    for j in range(count):
        node=pivot("Tower block "+str(j+1));tower.append(node)
        box("Painted block",(0,0,0),([.26,.23,.16,.27,.22,.28,.20,.29][j],.205,size),["EA5342","FFB522","288DC2","49A867"][j%4],node,.012)
        for side in (-1,1):box("Inset grain",(0,side*.103,0),(.075,.002,.032),["DB7D6A","EEC677","7BA8B7","98BA85"][j%4],node,.003)
    dynamic+=tower
    for k in range(3):wallbox("Spare block",(.30+.20*k,.49,.709),(.153,.15,.127),["75A6B7","DCA165","AC7C98"][k],.012)
    storm=pivot("Distant storm", (wx,3.00,2.37))
    for j in range(4):ell("Storm cloud",(-.57+.34*j,0,.11*math.sin(j)),(.43,.027,.159),"8499A5",storm)
    flash=pivot("Lightning in window",(wx+.12,2.96,2.35))
    pts=[(-.05,0,.21),(-.16,0,-.01),(-.038,0,.003),(-.12,0,-.19)]
    for a,b in zip(pts,pts[1:]):tube("Distant lightning",a,b,.021,"FFF0AC",flash)
    dynamic+=[storm,flash,book,bag]
else:
    unit=pivot("Freestanding shelf",(0,.25,0));shelves("Oak shelf",0,0,1.84,1.75,unit)
    parcel=pivot("Overhanging box")
    box("Storage box",(0,0,0),(.64,.41,.34),"ED8C26",parcel,.028)
    box("Lid",(0,0,.168),(.676,.438,.051),"FFB748",parcel,.018)
    box("Handle",(0,-.209,.050),(.121,.012,.035),"916B43",parcel,.012)
    stool=pivot("Library step")
    for j in range(2):box("Step",(0,.085*j,.105+.15*j),(.60,.49-.105*j,.19),"699B9C",stool,.025)
    dynamic+=[unit,parcel,stool]
# Batch geometry by the pivot it follows, preserving independent hands, joints and props.
bpy.context.view_layer.update()
groups={}
for ob in list(scene.objects):
    if ob.type=='MESH':groups.setdefault(ob.parent,[]).append(ob)
for parent,items in groups.items():
    if len(items)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for ob in items:ob.select_set(True)
    bpy.context.view_layer.objects.active=items[0];bpy.ops.object.join()
    if parent:items[0].name=parent.name+" details"
def place(p,x,y,z,yaw,**kwargs):pose(p,(x,y,z+.004),yaw,**kwargs)
def ankle_pose(person, angles):
    for joint,angle in zip(person['ankles'],angles):joint.rotation_euler.x=rad(angle)

def victim_pose(t,x,y,hit):
    recoil=ease(hit,hit+.32,t);rest=ease(hit+.34,hit+.95,t)
    arms=blend_angles(((-2,-16,4),(2,-15,4)),((-47,-72,9),(-56,-48,13)),recoil)
    place(victim,x+.14*recoil,y,-.032-.06*recoil,-43+17*rest,
          pitch=-16*recoil+23*rest,gaze=-8+22*rest,turn=-16+15*rest,arms=arms,
          legs=blend_angles(((0,0),(0,0)),((-21,34),(-12,23)),recoil))
    if rest:reach(victim,1,transform(victim['body'])@Vector((-.057,-.17,.31)),rest)
def block_story(t,c):
    leave=ease(3.23,5.1,t);fall=ease(9.66,10.79,t);scatter=ease(10.77,11.52,t)
    tx,ty=.048,.23
    x=mix(-.72,-.34,ease(.2,2.18,t))-1.46*leave
    pelvis,legs,ankles,swing=gait(2.13*leave,math.sin(math.pi*leave)**.45)
    walking=ease(3.01,3.84,t)
    arms=blend_angles(((-15,-35,5),(-42,-44,9)),((swing*.64,-17,5),(-swing*.64,-16,5)),walking)
    place(builder,x,.105+1.78*leave,.448*(1-ease(3.55,4.44,t))+pelvis,47-193*walking+168*ease(4.60,5.56,t),gaze=-6+10*walking,turn=18*(1-walking),pitch=4-3*walking,arms=arms,legs=legs)
    ankle_pose(builder,ankles)
    # The upper courses overhang successively. Once the last block leaves
    # Nora's hand, the load rocks around the narrow third course.
    offsets=[0,-.022,.025,.052,.092,.114,.157,.193]
    u=max(0,t-2.64)
    rocking=math.radians(3.0)*ease(0,.18,u)+math.radians(9.4)*math.exp(-1.08*u)*math.sin(8.6*u) if t>2.64 else 0
    for j,n in enumerate(tower):
        z=(j+.5)*size
        upper=max(0,z-2.5*size)
        tip=math.radians(68)*fall
        lean=rocking if j>=3 else 0
        ox=offsets[j]+upper*math.sin(lean)
        px=tx+ox*math.cos(tip)+z*math.sin(tip)
        pz=basez+z*math.cos(tip)-ox*math.sin(tip)-upper*(1-math.cos(lean))
        twist=[-.12,.18,-.16,.13,-.12,.15,-.18,.20][j]
        if j==count-1 and t<2.64:
            xblock=mix(-.39,tx+offsets[j],ease(.74,2.37,t))
            n.location=(xblock,mix(-.08,ty,ease(.74,2.37,t)),mix(1.22,basez+z+.075,ease(.74,1.90,t))-.075*ease(2.06,2.64,t))
            n.rotation_euler=(0,-.10*math.sin(math.pi*ease(.74,2.64,t)),twist)
        else:
            end=[(.07,.24,.718),(.28,.17,.718),(.42,.38,.718),(.53,.10,.718),
                 (.68,.35,.718),(.84,-.015,.718),(1.15,-.16,.082),(1.43,-.31,.082)][j]
            dt=max(0,t-(10.67+.018*(7-j)))
            flight=min(1,dt/(.54 if j>=6 else .40))
            zfall=mix(pz,end[2],flight*flight)
            bounce=.05*math.exp(-9*max(0,dt-.54))*abs(math.sin(17*max(0,dt-.54))) if j>=6 and flight==1 else 0
            n.location=(mix(px,end[0],flight),mix(ty,end[1],flight),zfall+bounce)
            n.rotation_euler=(.070*j/7*fall*(1-flight),mix(tip+lean,math.pi if j>=6 else 0,flight),twist+.39*flight*math.cos(j))
    # The near hand places the top block. The other visibly steadies the
    # preceding course, then opens away from the stack as she steps down.
    left=transform(builder['body']) @ Vector((-.34,-.11,.19))
    reach(builder,0,left,1-ease(2.65,3.35,t),elbow_pole=(-1,-.18,-.85))
    grip=tower[-1].location+Vector((-.147,-.044,-.023))
    reach(builder,1,grip,ease(.12,.69,t)*(1-ease(2.66,3.12,t)),elbow_pole=(.2,-1,-1.6))
    victim_pose(t,1.12,.197,10.67)
    approach=ease(4.55,8.62,t);contact=ease(9.04,9.73,t);recovery=ease(9.90,10.70,t)
    ex=mix(-3.10,-.47,approach);ey=.642
    pace=25*math.sin(ex*10)*(1-ease(8.0,8.65,t));tilt=2;gaze=1;yaw=75
    arms=None
    if c==0:
        ex=travel(t,[(4.10,-3.10),(4.8,-2.91),(8.75,-.51),(9.67,.01),(10.11,.23),(10.65,.31)])
        gaze=24-14*recovery;tilt=8-4*recovery
        arms=((-34,-59,-7),(-33,-61,-6))
    elif c==1:
        ey=-.42;yaw=75+62*ease(7.65,8.86,t);ex+=.21*approach+.17*contact-.15*recovery;tilt=-9*ease(8.80,9.14,t)+32*contact-16*recovery
        gaze=-18*ease(8.24,8.96,t)+19*contact
        arms=blend_angles(((-10,-18,5),(-8,-21,5)),((-72,-17,18),(-68,-14,10)),contact)
    else:
        ey=-.42;yaw=75+62*ease(7.65,8.86,t);ex+=.19*approach+.17*contact-.10*recovery;tilt=3+17*contact-16*recovery
        arms=blend_angles(((-7,-16,5),(-6,-14,5)),((-62,-19,3),(-63,-16,4)),ease(8.4,9.35,t)*(1-recovery))
    walk=ease(4.12,4.85,t)*(1-ease(9.92 if c==0 else 8.11,10.60 if c==0 else 8.68,t))
    pelvis,legs,ankles,swing=gait(ex+3.1,walk)
    if c==1:
        flinch=ease(8.80,9.08,t)*(1-ease(9.72,10.39,t))
        legs=blend_angles(legs,((-26,52),(15,27)),flinch)
        pelvis-=.089*flinch
    place(trigger,ex,ey,pelvis-.025*contact,yaw,pitch=tilt,gaze=gaze,stride=swing,legs=legs,arms=arms)
    ankle_pose(trigger,ankles)
    book.scale=(1,)*3 if c==0 else (.00001,)*3
    if c==0:
        for i,s in enumerate((-1,1)):reach(trigger,i,transform(book)@Vector((s*.204,0,.015)),1)
    if c==1:
        reach(trigger,1,(tx+.02,ty-.103,1.06),ease(9.19,9.62,t)*(1-ease(9.84,10.36,t)))
    if c==2:
        for i,s in enumerate((-1,1)):
            target=Vector((tx+.03-s*.075+fall*.34,ty-.104,1.12+.03*s))
            reach(trigger,i,target,ease(8.40,9.43,t)*(1-recovery))
    storm.scale=(1,)*3 if c==1 else (.00001,)*3
    light=ease(8.57,8.83,t)*(1-ease(9.08,9.33,t)) if c==1 else 0
    flash.scale=(max(.00001,light),)*3
def shelf_story(t,c):
    lift=ease(.42,2.65,t);depart=ease(3.16,4.80,t)
    # The parcel sits beyond the right-hand edge before Tess enters the room.
    release=ease(9.57 if c==0 else 9.43,10.05,t);drop=ease(9.98,10.61,t);land=ease(10.61,11.34,t)
    rock_start=9.24 if c==0 else 9.42
    shake=max(0,t-rock_start)
    wobble=.078*math.sin(10.5*shake)*math.exp(-3.0*shake)
    unit.rotation_euler.y=wobble
    lip=.918
    tilt=.12*math.sin((t-2.64)*9)*math.exp(-3.4*(t-2.64)) if t>=2.64 else 0
    tilt+=.74*release+.45*drop
    # The package pivots about the shelf edge before it loses support.
    dx,dz=.015,.171
    px=lip+dx*math.cos(tilt)+dz*math.sin(tilt)
    pz=1.791+dz*math.cos(tilt)-dx*math.sin(tilt)
    airborne=lim((t-10.04)/.57)
    px+=.17*airborne
    pz-=.39*airborne**2
    if t<2.64:
        px=mix(1.12,lip+dx,ease(.82,2.40,t))
        pz=mix(1.46,2.045,ease(.33,1.63,t))-.083*ease(1.98,2.64,t)
    floorTime=lim((t-10.61)/.72)
    parcel.location=(px-.26*land,mix(.33,.085,lift)-.28*airborne-.45*land,
                     mix(pz,.19,floorTime**2)+.052*math.exp(-9*max(0,t-11.33))*abs(math.sin(18*max(0,t-11.33))))
    shelf_motion=wobble*(1-airborne)
    parcel.location.x+=1.79*math.sin(shelf_motion)
    parcel.location.z-=lip*math.sin(shelf_motion)
    parcel.rotation_euler=(.19*drop*(1-land),mix(tilt+shelf_motion,math.pi,land),-.19*land)
    stool.location=(1.32,.37,0)
    stool.scale.z=1.68
    pelvis,legs,ankles,swing=gait(2.11*depart,math.sin(math.pi*depart)**.45)
    place(builder,1.32+1.44*depart,.315+1.385*depart,.58*(1-ease(3.13,3.85,t))+pelvis,
          -65-142*ease(2.95,3.80,t)-101*ease(4.31,5.29,t),gaze=-15+15*depart,pitch=-3+4*depart,
          stride=swing,legs=legs)
    ankle_pose(builder,ankles)
    for i,side in enumerate((-1,1)):
        grip=parcel.location+Vector((.15+.08*lift,-side*.172,-.171))
        reach(builder,i,grip,1-ease(2.68,3.12,t),elbow_pole=(side,-.3,-1))
    # Ben enters only after the box has been released.
    enter=ease(4.74,7.20,t);hit=10.60
    victim_pose(t,mix(3.38,1.47,enter),-.10,hit)
    if t<hit:
        pelvis,legs,ankles,swing=gait(2.01*enter,math.sin(math.pi*enter)**.45)
        place(victim,mix(3.38,1.47,enter),-.72+.62*enter,pelvis,-78+37*enter,gaze=-15,turn=-4,stride=swing,legs=legs)
        ankle_pose(victim,ankles)
    arrive=ease(4.62,8.16,t);hitwall=ease(8.78,9.52,t);after=ease(9.65,10.58,t)
    x=mix(-2.7,-1.26,arrive);y=-.082;z=0;pitch=2;gaze=-5;legs=None;arms=None
    if c==0:
        # Stop with the shelf just behind her right hip. Both hands go to
        # the laces before the sling swings sideways against the upright.
        bend=ease(7.80,9.13,t);rise=ease(10.04,11.52,t)
        tie=bend*(1-rise);yaw=80-160*ease(7.02,8.03,t)
        x=mix(-2.70,-1.48,arrive)+.032*ease(8.94,9.36,t)
        y=.208
        z=-.429*tie;pitch=51*tie;gaze=-9*ease(6.6,7.37,t)+25*tie
        legs=[foot_angles(f,mix(.61,.195,tie)) for f in (.265*tie,-.107*tie)]
        arms=((-15,-34,9),(-20,-33,10))
    elif c==1:
        x=travel(t,[(4.64,-2.86),(5.21,-2.72),(8.51,-1.69),(8.88,-1.47),(9.22,-1.25),(9.48,-1.12),(9.82,-1.08)])
        u=t-8.85;y=-.165;yaw=79
        z=curve(u,[(0,0),(.20,-.04),(.49,-.13),(.78,-.28),(1.15,-.29),(2.1,-.18),(3.12,-.07)])
        pitch=curve(u,[(0,3),(.15,14),(.45,39),(.69,52),(.94,43),(1.8,31),(3.12,7)])
        gaze=-22*ease(.12,.49,u)+20*ease(1.3,2.9,u)
        arms=blend_angles(((-7,-20,8),(-13,-15,6)),((-76,-16,13),(-63,-13,8)),ease(.08,.48,u))
        arms=blend_angles(arms,((-20,-30,5),(-9,-26,6)),ease(.94,2.78,u))
        caught=foot_angles(-1.43-x,.64+z)
        legs=blend_angles((caught,(35,52)),((-58,99),(13,104)),ease(.38,.82,u))
        legs=blend_angles(legs,((-16,24),(8,14)),ease(1.18,3.08,u))
    else:
        yaw=87;y=.13;x-=.27*arrive;x+=.15*hitwall-.12*after;pitch=13*hitwall-11*after;gaze=-4+8*hitwall
        arms=blend_angles(((-4,-17,5),(-4,-17,5)),((-70,-14,3),(-69,-12,3)),ease(8.24,9.41,t)*(1-after))
    walk=ease(4.62,5.31,t)*(1-ease(8.83 if c==1 else 7.62,9.20 if c==1 else 8.20,t))
    pelvis,walking_legs,ankles,swing=gait(x+(2.86 if c==1 else 2.7),walk)
    blend=ease(7.76,8.5,t) if c==0 else ease(8.79,9.12,t) if c==1 else ease(8.17,9.0,t)
    if legs is not None:walking_legs=blend_angles(walking_legs,legs,blend)
    if c!=2:
        ankles=[mix(a,-sum(l),blend) for a,l in zip(ankles,walking_legs)]
    place(trigger,x,y,z+pelvis,yaw,pitch=pitch,gaze=gaze,stride=swing,arms=arms,legs=walking_legs)
    ankle_pose(trigger,ankles)
    if c==0:
        shoe=transform(trigger['ankles'][0])@Vector((0,-.12,.05))
        for i,side in enumerate((-1,1)):
            reach(trigger,i,shoe+Vector((side*.028,-.018,.018)),ease(7.92,8.90,t)*(1-rise),elbow_pole=(side,-.45,-1))
    lean=math.sin(rad(pitch))
    swing=ease(8.85,9.27,t)*(1-ease(9.47,10.10,t)) if c==0 else 0
    # Body-relative in the horizontal plane; gravity holds the pouch down.
    hip=transform(trigger['root'])
    bag.location=hip@Vector((.185,.109+.084*lean+.14*swing,.67+.14*lean))
    bag.rotation_euler=(rad(4+9*swing),rad(3),rad(yaw))
    for k,side in enumerate((-1,1)):
        top=transform(trigger['body'])@Vector((-.145,-.014+side*.024,.46))
        mid=transform(trigger['body'])@Vector((.085,side*.154,.26))
        tail=transform(bag)@Vector((0,side*.154,.12))
        for strap,a,b in zip(straps[k*2:k*2+2],[top,mid],[mid,tail]):
            delta=b-a;strap.location=a;strap.rotation_euler=delta.to_track_quat('Z','Y').to_euler();strap.scale.z=delta.length
    if c==1:
        reach(trigger,0,(-.934,.039,.95),ease(9.23,9.43,t)*(1-ease(9.70,10.30,t)))
    if c==2:
        for i,s in enumerate((-1,1)):reach(trigger,i,(-.944,.125+s*.11,1.03),ease(8.3,9.40,t)*(1-after))
# One timeline for all three versions in each file.
camdata=bpy.data.cameras.new("Story lens");camdata.lens=43
cam=bpy.data.objects.new("Indoor camera",camdata);scene.collection.objects.link(cam);scene.camera=cam
camdata.type='ORTHO';camdata.ortho_scale=6.15 if blocks else 7.8
target=Vector((-.75 if blocks else .22,.45,1.02))
cam.location=target+Vector((1.8 if blocks else -.25,-11,2.50))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
for n,loc,power in [('Window softbox',(-3,-4,6),750),('Ceiling bounce',(3,1,5),420)]:
    l=bpy.data.lights.new(n,'AREA');l.energy=power;l.shape='DISK';l.size=5
    ob=bpy.data.objects.new(n,l);scene.collection.objects.link(ob);ob.location=loc;ob.rotation_euler=(Vector((0,0,1))-ob.location).to_track_quat('-Z','Y').to_euler()
tracked=[*dynamic]
for person in people:
    tracked.extend([person['root'],person['body'],person['head'],*person['ankles'],*person['eyes'],person['mouth'],person['gasp']])
    for pair in person['arms']+person['legs']:tracked.extend(pair)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
for c,label in enumerate(('Careless','Accidental','Intentional')):
    start=c*fps*seconds
    for sec,beat in [(0,'Hazard'),(4.75,'Approach'),(8.10,'Contact'),(10.60,'Outcome')]:scene.timeline_markers.new(label+' | '+beat,frame=start+round(sec*fps))
    for frame in range(0,seconds*fps):
        t=frame/fps
        (block_story if blocks else shelf_story)(t,c)
        expression(builder,t,9.8,.27)
        expression(trigger,t,(8.80 if c==1 else 9.64) if blocks else (8.87 if c==1 else 9.50),1.20)
        expression(victim,t,10.67 if blocks else 10.60,2.17,True)
        for ob in tracked:
            for prop in ('location','rotation_euler','scale'):ob.keyframe_insert(data_path=prop,frame=start+frame)
scene.frame_set(0);bpy.context.preferences.filepaths.save_version=0
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.shading.color_type='MATERIAL';area.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(room+'.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT/(room+'.glb')),export_format='GLB',export_cameras=True,export_lights=False,
 export_animation_mode='ACTIVE_ACTIONS',export_merge_animation='NLA_TRACK',export_force_sampling=False,export_anim_slide_to_zero=False,
 export_nla_strips_merged_animation_name=scene.name+' stories',export_optimize_animation_size=True)

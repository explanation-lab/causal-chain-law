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
sys.path.insert(1,str(OUT.parents[1]/"pilot1"/"author"))
import accident_props as effects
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
from models import handheld_screen,open_book
held=handheld_screen("Eli’s iPad",trigger,tablet=True) if blocks else open_book(trigger)
dynamic=[];count=8;basez=.64;size=.155
if blocks:
    table=pivot("Activity table assembly")
    box("Activity table",(.48,.25,.586),(1.05,.77,.11),"D9AA72",table,.044)
    for x in (.055,.91):
        for y in (-.035,.54):box("Table leg",(x,y,.275),(.09,.09,.55),"6D9293",table,.028)
    # Nora stands on the rear half of the podium. The small table and its
    # legs occupy the front half, clear of both sneakers.
    wallbox("Classroom step",(-.40,.48,.261),(1.10,.99,.522),"439F98",.038)
    wallbox("Step tread",(-.40,.48,.532),(1.12,1.01,.043),"C6CDB2",.025)
    wallbox("Block supply table",(-.39,.125,1.236),(.42,.245,.070),"F1B758",.022)
    for x in (-.55,-.23):
        for y in (.050,.209):wallbox("Supply table leg",(x,y,.881),(.041,.041,.685),"316D71",.009)
    tower=[]
    for j in range(count):
        node=pivot("Tower block "+str(j+1));tower.append(node)
        box("Painted block",(0,0,0),([.26,.23,.16,.27,.22,.28,.20,.29][j],.205,size),["EA5342","FFB522","288DC2","49A867"][j%4],node,.012)
        for side in (-1,1):box("Inset grain",(0,side*.103,0),(.075,.002,.032),["DB7D6A","EEC677","7BA8B7","98BA85"][j%4],node,.003)
    dynamic+=tower
    for k in range(3):box("Spare block",(.30+.20*k,.55,.705),(.153,.138,.128),["75A6B7","DCA165","AC7C98"][k],table,.012)
    storm=pivot("Distant storm", (wx,3.017,2.49))
    for j in range(4):ell("Storm cloud",(-.57+.34*j,0,.08*math.sin(j)),(.43,.012,.14),"8499A5",storm)
    dynamic+=[storm,held,table]
else:
    unit=pivot("Freestanding shelf",(0,.25,0));shelves("Oak shelf",0,0,1.84,1.75,unit)
    ben_x,ben_y=1.49,-.64
    ell("Oval reading mat",(ben_x+.065,ben_y-.23,.004),(.62,.49,.012),"568983",interior)
    reader_book=open_book(victim,"Ben’s picture book","A34A60",picture=True)
    parcel=pivot("Overhanging box")
    box("Storage box",(0,0,0),(.64,.41,.34),"ED8C26",parcel,.028)
    box("Lid",(0,0,.168),(.676,.438,.051),"FFB748",parcel,.018)
    box("Handle",(0,-.209,.050),(.121,.012,.035),"916B43",parcel,.012)
    stool=pivot("Library step")
    for j in range(2):box("Step",(0,.085*j,.105+.15*j),(.83-.085*j,.73-.080*j,.19),"699B9C",stool,.025)
    dynamic+=[unit,parcel,stool,held,reader_book]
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

def seated_reader(t):
    flinch=ease(10.58,10.82,t);settle=ease(10.86,11.58,t)
    legs=((-109,56),(-106,50))
    pose(victim,(ben_x,ben_y,-.525),18,pitch=5+10*flinch-13*settle,
         roll=9*flinch-4*settle,gaze=30+4*flinch-20*settle,turn=-5*settle,legs=legs)
    for (hip,knee),ankle,angles,spread in zip(victim['legs'],victim['ankles'],legs,(-28,39)):
        hip.rotation_euler.z=rad(spread);knee.rotation_euler.z=rad(-.52*spread)
        ankle.rotation_euler.x=rad(-sum(angles))
    reader_book.location=(.05*settle,-.31-.03*flinch,.30-.09*settle)
    reader_book.rotation_euler=(rad(-9-5*settle),rad(6*settle),rad(5*settle))
    guard=ease(10.85,11.65,t)
    for i,side in enumerate((-1,1)):
        page=transform(reader_book)@Vector((side*.179,.025,.043))
        if i==0:
            temple=transform(victim['head'])@Vector((-.203,-.033,.22))
            page=page.lerp(temple,guard)
        reach(victim,i,page,1,elbow_pole=(side*.90,-.52,-.55))
def falling_course(j,t,at_rest):
    # Lower courses skid, while the top four separate in the air. Only the
    # green block reaches June. Each landing follows its own flight and spin.
    ends=[(.18,.11,.718),(.37,.09,.718),(.5,.29,.718),(.59,-.003,.718),
          (.74,.32,.718),(.91,.046,.718),(.74,-.36,.080),(1.04,-.40,.080)]
    start=[9.62,9.69,9.74,9.78,9.80,9.82,9.84,9.85][j]
    first=[10.09,10.30,10.44,10.52,10.56,10.64,10.85,10.64][j]
    u=lim((t-start)/(first-start));angle=[0,.22,-.43,.81,-1.24,1.70,-2.16,2.48][j]
    dest=Vector(ends[j])
    if j==7:dest=Vector((1.011,.085,1.11))
    node=at_rest.lerp(dest,u);node.z=mix(at_rest.z,dest.z,u*u)+.012*math.sin(math.pi*u)
    if j==6:
        # Clear the front lip before dropping below tabletop height.
        node.y=mix(at_rest.y,dest.y,min(1,u*1.58))
    spin=(angle*u,.40*u*math.sin(j*1.7))
    if j==7 and t>first:
        # Deflect off the outside of the sleeve, back toward the near floor.
        v=lim((t-first)/.69)
        node=dest.lerp(Vector(ends[j]),v);node.x-=.10*math.sin(v*math.pi)
        node.z=mix(dest.z,ends[j][2],v*v)
        spin=(angle+1.03*v,.40*math.sin(j*1.7)-.44*v)
    settled=ease(first+(0.69 if j==7 else 0),first+(0.95 if j==7 else .24),t)
    return node,(mix(spin[1],0,settled),mix(spin[0],round(spin[0]/math.pi)*math.pi,settled),.33*u*math.sin(2*j))

cart=None if blocks else effects.cart_model()
if cart:dynamic.append(cart)
def block_story(t,c):
    tx,ty=.048,.105
    lift=ease(.83,1.49,t);carry=ease(1.44,2.37,t);lower=ease(2.39,2.75,t)
    leave=ease(3.46,5.29,t)
    # Lift vertically from the supply table, step sideways behind it, then lower.
    maker_x=-.765+.398*carry-1.60*leave;maker_y=.472+.045*carry+1.32*leave
    pelvis,legs,ankles,swing=gait(.495*carry+2.13*leave,
                                 .7*math.sin(math.pi*carry)**.55+math.sin(math.pi*leave)**.55)
    walking=ease(3.31,4.02,t)
    place(builder,maker_x,maker_y,.554*(1-ease(3.85,4.60,t))+pelvis,
          16+21*carry-165*walking+151*ease(4.72,5.57,t),
          pitch=(11+12*ease(.14,.69,t)-8*lift+11*carry)*(1-walking),
          gaze=17-22*lift,legs=legs,stride=swing)
    ankle_pose(builder,ankles)
    # The table gives a short horizontal jolt before a single block loses its bearing.
    shove=.115*ease(9.45,9.63,t)-.070*ease(9.67,9.95,t)
    table.location=(shove,.012*ease(9.45,9.70,t),0)
    offsets=[0,-.022,.025,.052,.092,.114,.157,.193]
    u=max(0,t-3.11)
    rocking=rad(2.6)*ease(0,.19,u)+rad(9.1)*math.exp(-1.22*u)*math.sin(9.3*u)
    for j,n in enumerate(tower):
        z=(j+.5)*size;upper=max(0,z-2.5*size)
        lean=rocking if j>=3 else 0
        base=Vector((tx+offsets[j]+upper*math.sin(lean),ty,basez+z-upper*(1-math.cos(lean))))
        # Inertia gives successive upper courses a shorter response to the shove.
        base.x+=shove*(1-.075*j)
        twist=[-.05,.10,-.09,.07,-.08,.09,-.09,.07][j]
        n.location=base;n.rotation_euler=(0,lean,twist)
        if j==7 and t<2.80:
            n.location=(mix(-.251,tx+offsets[j],carry),mix(.156,ty,carry),
                        mix(1.3485,basez+z+.079,lift)-.079*lower)
            n.rotation_euler=(0,0,twist)
        elif t>9.62:
            n.location,angles=falling_course(j,t,base)
            n.rotation_euler=(angles[0],angles[1]+lean*(1-ease(9.7,10.1,t)),angles[2]+twist)
    green=tower[-1]
    # Open the hand away from the block before lowering it beside her.
    withdraw=ease(2.80,3.09,t)
    grip=green.location+Vector((-.137-.13*withdraw,.089+.135*withdraw,-.047+.035*withdraw))
    reach(builder,1,grip,ease(.18,.74,t)*(1-ease(3.09,3.38,t)),elbow_pole=(.63,-.15,-1))
    # The incoming block meets June's left, outside shoulder. Her right
    # hand crosses to that same sleeve after the contact.
    hit=ease(10.61,10.89,t);guard=ease(10.77,11.54,t)
    place(victim,1.34+.075*hit,.085,-.032-.031*hit,-6+9*guard,
          roll=-5*hit,pitch=-6*hit+10*guard,gaze=15*guard,turn=-17*guard,
          legs=blend_angles(((0,0),(0,0)),((-12,19),(-8,14)),hit))
    # Round the right shoulder forward as the elbow comes out in front.
    shoulder=victim['arms'][1][0]
    shoulder.location=(.241-.060*guard,-.045-.131*guard,.405+.008*guard)
    shoulder.rotation_euler.y=rad(-22)
    shoulder.rotation_euler.x=rad(-12*(1-guard))
    injured_shoulder=victim['arms'][0][0]
    injured_shoulder.location=(-.212+.009*guard,-.1075*guard,.405+.014*guard)
    injured_shoulder.rotation_euler.x-=rad(10*guard)
    if t>10.77:
        lift=ease(10.77,11.12,t)
        cross=ease(11.02,11.54,t)
        # Keep the arm in front of the jacket until the fingers reach the far sleeve.
        body=transform(victim['body'])
        rest=body.inverted()@hand_point(victim,1)
        palm=rest.lerp(Vector((.228,-.259,.228)),lift)
        palm=palm.lerp(Vector((-.170,-.233,.396)),cross)
        palm.y-=.075*math.sin(math.pi*cross)
        reach(victim,1,body@palm,lift,elbow_pole=(.55,-1.40,-.83))
    arrive=ease(4.45,8.49,t);contact=ease(9.04,9.55,t);recover=ease(9.67,10.70,t)
    if c==0:
        keys=[(4.35,-2.80),(7.94,-.73),(9.09,-.36),(9.49,-.235),(9.90,-.217),(10.85,-.46),(11.38,-.57)]
        ex=travel(t,keys);ey=travel(t,[(4.35,-.45),(8.35,-.22),(9.48,-.045),(9.81,-.23),(11.38,-1.16)])
        yaw=82-108*ease(9.01,10.26,t);gaze=31;pitch=6;drop=0
        distance=(ex+2.8)+1.23*ease(9.47,11.38,t)
        walk=ease(4.35,4.96,t)*(1-ease(10.84,11.4,t));arms=None
    elif c==1:
        # Approach along the aisle. His feet leave the floor together and
        # he lands against the near corner with his elbows folded in.
        hop=lim((t-8.89)/.43)
        airborne=4*hop*(1-hop)
        flinch=ease(8.71,8.92,t)*(1-ease(9.49,10.28,t))
        ex=mix(-2.80,-.53,ease(4.45,7.36,t))+.19*hop+.17*ease(9.31,9.48,t)-.18*recover
        ey=-.19+.07*ease(8.89,9.46,t)
        yaw=83-49*ease(5.79,7.06,t)
        pitch=4-13*flinch+8*recover
        gaze=-5*flinch
        drop=.103*ease(8.70,8.85,t)*(1-ease(8.85,8.95,t))+.098*ease(9.29,9.46,t)*(1-recover)
        walk=ease(4.42,5.13,t)*(1-ease(6.95,7.45,t))
        distance=ex+2.8
        arms=blend_angles(((3,-18,5),(-3,-18,5)),((14,-95,21),(10,-92,23)),flinch)
    else:
        ex=mix(-2.80,-.56,arrive)+.14*contact-.15*recover
        ey=-.19+.033*contact;yaw=105+8*contact
        pitch=(7*arrive+42*contact)*(1-recover)+3*recover
        gaze=22*arrive*(1-recover)
        drop=.16*contact*(1-recover);distance=ex+2.8
        walk=ease(4.42,5.13,t)*(1-ease(7.91,8.69,t))
        arms=blend_angles(((-7,-20,7),(-9,-18,7)),((-57,-29,17),(-53,-25,16)),contact*(1-recover))
    pelvis,legs,ankles,swing=gait(distance,walk)
    if drop:
        lower=[foot_angles(v,.61-drop) for v in (-.082,.10)]
        legs=blend_angles(legs,lower,1 if c==1 else contact*(1-recover));ankles=[-sum(leg) for leg in legs]
    if c==1:
        pelvis+=.19*airborne
        legs=blend_angles(legs,((-21,45),(-14,39)),airborne)
        ankles=[-sum(leg) for leg in legs]
    place(trigger,ex,ey,pelvis-drop,yaw,pitch=pitch,gaze=gaze,stride=swing,arms=arms,legs=legs)
    ankle_pose(trigger,ankles)
    held.scale=(1,)*3 if c==0 else (.00001,)*3
    if c==0:
        for i,side in enumerate((-1,1)):
            reach(trigger,i,transform(held)@Vector((side*(.192-.010*i*math.sin(8*t)), -.043,.014)),1)
    elif c==2:
        for i,offset in enumerate((-.05,.115)):
            target=(-.040+shove,offset,.647)
            reach(trigger,i,target,ease(9.12 if c==1 else 8.62,9.47,t)*(1-recover))
    storm.scale=(1,)*3 if c==1 else (.00001,)*3
def shelf_story(t,c):
    effects.book_cart(cart,t,c==1)
    depart=ease(3.16,4.80,t)
    # The parcel sits beyond the right-hand edge before Tess enters the room.
    release=ease(9.57 if c==0 else 9.43,10.05,t);drop=ease(9.98,10.58,t)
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
    airborne=lim((t-10.04)/.54)
    px+=.17*airborne
    pz-=.49*airborne**2
    raised=ease(.28,1.18,t);across=ease(1.30,2.08,t);lower=ease(2.17,2.64,t)
    if t<2.64:
        # Even the widest part of the lid clears the end before translating left.
        px=mix(1.368,lip+dx,across)
        pz=1.57+.469*raised-.077*lower
    # Clip the edge of Ben's crown, then glance off beside his reading mat.
    # The rebound carries the box to the side, leaving his face and book clear.
    fall=lim((t-10.58)/.66)
    land=ease(10.58,11.24,t)
    bounce=max(0,t-11.24)
    parcel.location=(px-.64*(1-(1-fall)**2),.085-.59*airborne-.14*fall,
                     mix(pz,.194,fall**2)+.052*math.exp(-9*bounce)*abs(math.sin(18*bounce)))
    shelf_motion=wobble*(1-airborne)
    parcel.location.x+=1.79*math.sin(shelf_motion)
    parcel.location.z-=lip*math.sin(shelf_motion)
    parcel.rotation_euler=(.19*drop*(1-land),mix(tilt+shelf_motion,math.pi,land),-.19*land)
    stool.location=(1.86,.085,0)
    stool.scale.x=1.25
    stool.scale.z=1.86
    pelvis,legs,ankles,swing=gait(2.11*depart,math.sin(math.pi*depart)**.45)
    # A small planted step carries the box across the end without
    # pulling it through his chest. Each sole stays on the stool.
    stance=1.99-.296*across
    dip=.030*math.sin(math.pi*across)
    place(builder,stance+1.23*depart,.085+1.51*depart,.651*(1-ease(3.13,3.85,t))+pelvis-dip,
          -90-94*ease(2.95,3.80,t)-113*ease(4.31,5.29,t),gaze=4-22*raised+15*depart,pitch=(1+16*across)*(1-depart),
          stride=swing,legs=legs)
    if 1.16<t<2.25:
        for i,portion in enumerate((ease(1.16,1.77,t),ease(1.62,2.25,t))):
            fore=.296*(portion-across)
            hip,knee=foot_angles(fore,.61-dip-.045*math.sin(math.pi*portion))
            builder['legs'][i][0].rotation_euler.x=rad(hip)
            builder['legs'][i][1].rotation_euler.x=rad(knee)
            ankles[i]=-hip-knee
    ankle_pose(builder,ankles)
    for i,side in enumerate((-1,1)):
        grip=parcel.location+Vector((.308,-side*.164,-.156))
        reach(builder,i,grip,1-ease(2.68,3.12,t),elbow_pole=(side,-.3,-1))
    seated_reader(t)
    arrive=ease(4.62,8.16,t);hitwall=ease(8.78,9.52,t);after=ease(9.65,10.58,t)
    x=mix(-2.7,-1.26,arrive);y=-.082;z=0;pitch=2;gaze=-5;legs=None;arms=None
    if c==0:
        # Walk past the leading corner in profile. The near sleeve clears
        # the upright immediately after brushing it; both hands hold the pages.
        x=travel(t,[(4.62,-2.81),(5.4,-2.62),(8.3,-1.48),(9.28,-.96),(10.26,-.40),(10.63,-.23),(11.01,-.17)])
        y=-.252+.04*ease(8.31,9.25,t)-.25*ease(9.29,10.24,t)
        yaw=82-14*ease(9.28,10.13,t);pitch=4;gaze=31
    elif c==1:
        x=travel(t,[(4.64,-2.86),(5.21,-2.72),(8.51,-1.69),(8.88,-1.47),(9.22,-1.25),(9.48,-1.12),(9.82,-1.08)])
        u=t-8.85;y=-.165;yaw=79
        z=curve(u,[(0,0),(.20,-.04),(.49,-.13),(.78,-.28),(1.15,-.29),(2.1,-.18),(3.12,-.07)])
        pitch=curve(u,[(0,3),(.15,14),(.45,39),(.69,52),(.94,43),(1.8,31),(3.12,7)])
        gaze=-22*ease(.12,.49,u)+20*ease(1.3,2.9,u)
        arms=blend_angles(((-7,-20,8),(-13,-15,6)),((-76,-16,13),(-63,-13,8)),ease(.08,.48,u))
        arms=blend_angles(arms,((-20,-30,5),(-9,-26,6)),ease(.94,2.78,u))
        caught=foot_angles(-.075,.64+z)
        legs=blend_angles((caught,(35,52)),((-58,99),(13,104)),ease(.38,.82,u))
        legs=blend_angles(legs,((-16,24),(8,14)),ease(1.18,3.08,u))
    else:
        yaw=87;y=.13;x-=.27*arrive;x+=.15*hitwall-.12*after;pitch=13*hitwall-11*after;gaze=-4+8*hitwall
        arms=blend_angles(((-4,-17,5),(-4,-17,5)),((-70,-14,3),(-69,-12,3)),ease(8.24,9.41,t)*(1-after))
    walk=ease(4.62,5.31,t)*(1-ease(8.83 if c==1 else 7.62,9.20 if c==1 else 8.20,t))
    if c==0:walk=ease(4.62,5.32,t)*(1-ease(10.51,11.01,t))
    pelvis,walking_legs,ankles,swing=gait(x+(2.86 if c==1 else 2.7),walk)
    blend=ease(7.76,8.5,t) if c==0 else ease(8.79,9.12,t) if c==1 else ease(8.17,9.0,t)
    if legs is not None:walking_legs=blend_angles(walking_legs,legs,blend)
    if c==1:
        ankles=[mix(a,-sum(l),blend) for a,l in zip(ankles,walking_legs)]
    tilt=0
    if c==0:tilt=2.5*ease(8.5,9.25,t)*(1-ease(9.28,9.77,t))
    notice=ease(10.65,11.29,t)
    # A common quiet look toward Ben after impact. The book lowers in her hands.
    angle=math.degrees(math.atan2(ben_x-x,-(ben_y-y)))
    turn=(angle-yaw+180)%360-180
    held.location=(0,-.335-.015*notice,.285-.17*notice)
    held.rotation_euler.x=rad(22-24*notice)
    place(trigger,x,y,z+pelvis,yaw,pitch=mix(pitch,3,notice),gaze=mix(gaze,15,notice),turn=turn*notice,roll=tilt,stride=swing,arms=arms,legs=walking_legs)
    ankle_pose(trigger,ankles)
    held.scale=(1,)*3 if c==0 else (.00001,)*3
    if c==0:
        for i,side in enumerate((-1,1)):reach(trigger,i,transform(held)@Vector((side*.204,0,.015)),1)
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
        if not blocks and t>=10.60:expression(trigger,t,10.66,1.20)
        expression(victim,t,10.64 if blocks else 10.60,2.17,True)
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

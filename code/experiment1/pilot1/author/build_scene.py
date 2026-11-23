"""Build Orchard Hill and its three editable takes in Blender 4.5 LTS."""
import bpy
import math
import random
from mathutils import Vector, Matrix
from pathlib import Path

OUT = Path(__file__).resolve().parent
FPS = 24
SECONDS = 18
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
mats = {}
def mat(hexcolor):
    if hexcolor not in mats:
        col = tuple(int(hexcolor[i:i+2],16)/255 for i in (0,2,4))
        rgb = tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in col)
        m=bpy.data.materials.new(hexcolor)
        m.diffuse_color=(*rgb,1)
        m.use_nodes=True
        sh=m.node_tree.nodes.get("Principled BSDF")
        sh.inputs["Base Color"].default_value=(*rgb,1)
        sh.inputs["Roughness"].default_value=.82
        mats[hexcolor]=m
    return mats[hexcolor]

def objmesh(name, verts, faces):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    me.update()
    ob=bpy.data.objects.new(name,me)
    scene.collection.objects.link(ob)
    return ob

def finish(ob,name,loc,color,parent=None,smooth=True):
    ob.name=name
    ob.parent=parent
    ob.location=loc
    ob.data.materials.append(mat(color))
    for p in ob.data.polygons: p.use_smooth=smooth
    return ob

def pivot(name,loc=(0,0,0),parent=None):
    ob=bpy.data.objects.new(name,None)
    scene.collection.objects.link(ob)
    ob.parent=parent
    ob.location=loc
    ob.empty_display_size=.065
    return ob

def ell(name,loc,size,color,parent=None,facets=False):
    if facets: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
    else: bpy.ops.mesh.primitive_uv_sphere_add(segments=18,ring_count=12)
    ob=finish(bpy.context.object,name,loc,color,parent,not facets)
    ob.scale=size
    return ob

def box(name,loc,size,color,parent=None,bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=1)
    ob=finish(bpy.context.object,name,loc,color,parent,False)
    for v in ob.data.vertices:
        for i in range(3): v.co[i]*=size[i]
    if bevel:
        mod=ob.modifiers.new("Soft corners","BEVEL")
        mod.width=min(bevel,min(size)*.45);mod.segments=3
        norm=ob.modifiers.new("Flat faces","WEIGHTED_NORMAL")
        bpy.context.view_layer.objects.active=ob
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.ops.object.modifier_apply(modifier=norm.name)
    return ob

def tube(name,a,b,r,color,parent=None,r2=None):
    delta=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cone_add(vertices=32 if name in ("Tire","Wheel rim","Hub") else 16,radius1=r,radius2=r if r2 is None else r2,depth=delta.length)
    ob=finish(bpy.context.object,name,(Vector(a)+Vector(b))/2,color,parent)
    ob.rotation_euler=delta.to_track_quat('Z','Y').to_euler()
    return ob

def form(name,loc,rings,color,parent=None):
    # Tailored cross-sections for faces, sleeves, garments and molded rubber.
    n=24
    verts=[(rx*cos(i*2*pi/n),dy+ry*sin(i*2*pi/n),z) for z,rx,ry,dy in rings for i in range(n)]
    faces=[tuple(range(n-1,-1,-1))]
    for j in range(len(rings)-1):
        for i in range(n):
            a=j*n+i; b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.append(tuple(range(len(verts)-n,len(verts))))
    return finish(objmesh(name,verts,faces),name,loc,color,parent)

def lim(v,a=0,b=1): return max(a,min(b,v))
def smooth(t): t=lim(t); return t*t*(3-2*t)
def ease(a,b,t): return smooth((t-a)/(b-a))
def mix(a,b,f): return a+(b-a)*f
def height(x): return .18+3.45*(1-smooth((x+3.65)/8.15))

def make_person(name,skin,hair,shirt,pants,shoes):
    root=pivot(name)
    ell("Seat of trousers",(0,.016,.665),(.212,.152,.125),pants,root)
    body=pivot(name+" torso",(0,0,.70),root)
    form("Jacket",(0,0,0),[(-.08,.19,.145,0),(-.04,.235,.16,0),(.08,.24,.17,0),(.33,.205,.15,0),(.43,.225,.15,0),(.485,.16,.12,0),(.50,.095,.085,0)],shirt,body)
    ell("Neck",(0,0,.51),(.092,.086,.12),skin,body)
    head=pivot(name+" head",(0,0,.56),body)
    form("Face",(0,0,0),[(-.035,.08,.10,-.035),(.005,.14,.14,-.032),(.08,.196,.18,-.019),(.16,.22,.192,0),(.24,.224,.19,.01),(.32,.206,.18,.02),(.38,.17,.15,.02),(.415,.08,.09,.015)],skin,head)
    for side in (-1,1):
        ell("Ear",(side*.218,.002,.16),(.045,.045,.064),skin,head)
        x=side*.087
        eye=ell("Eye",(x,-.175,.177),(.040,.022,.046),"FFF4DE",head)
        ell("Iris",(x,-.195,.175),(.025,.010,.033),"3C3430",head)
        ell("Catchlight",(x-.008,-.204,.189),(.007,.005,.009),"FFF8E8",head)
        brow=ell("Brow",(x,-.170,.242),(.05,.015,.012),hair,head)
        brow.rotation_euler.y=side*.065
    ell("Nose",(0,-.197,.135),(.045,.041,.043),skin,head)
    for i in range(4):
        x0=-.044+i*.022; x1=x0+.022
        tube("Smile",(x0,-.206,.066+2*x0*x0),(x1,-.206,.066+2*x1*x1),.0055,"754941",head)
    ell("Hair",(0,.065,.28),(.221,.169,.171),hair,head)
    if name!="Leo":
        ell("Crown",(0,-.008,.331),(.211,.188,.120),hair,head)
    h=pivot(name+" hairline",(0,0,0),head)
    if name=="Leo":
        for side in (-1,1):
            ell("Sideburn",(side*.195,-.024,.235),(.027,.095,.077),hair,h)
        for j in range(5):
            lock=ell("Swept fringe",(-.135+j*.052,-.117,.251+.007*j),(.069,.05,.042),hair,h)
            lock.rotation_euler.y=-.28
        head.scale=(.96,1.02,.99)
        hat=pivot("Leo's forward baseball cap",(0,0,.013),h)
        # Six stitched panels rise from the fitted band to the covered top button.
        cap_rings=[(.262,.226,.211,.010),(.277,.237,.220,.010),(.306,.242,.223,.011),
                   (.352,.237,.222,.013),(.400,.218,.206,.017),(.444,.183,.171,.019),
                   (.478,.130,.119,.020),(.497,.068,.067,.020),(.502,.014,.015,.020)]
        form("Red cotton crown",(0,0,0),cap_rings,"BF3541",hat)
        form("Fitted cap band",(0,0,0),[(.259,.226,.212,.010),(.265,.234,.218,.010),
             (.283,.240,.222,.010),(.289,.240,.222,.010)],"A92A37",hat)
        for j in range(6):
            angle=-pi/2+j*pi/3
            seam=[((rx+.001)*cos(angle),cy+(ry+.001)*sin(angle),z)
                  for z,rx,ry,cy in cap_rings[2:]]
            for a,b in zip(seam,seam[1:]):tube("Panel stitching",a,b,.0024,"D65357",hat)
        ell("Fabric button",(0,.020,.505),(.026,.026,.012),"9A2C3A",hat)
        # The bill only extends toward local -Y, the same direction as Leo's nose.
        # Both faces and the thick front edge are modeled, so the bill reads in profile.
        nx,ny=33,6
        def bill_point(i,j,lower=False):
            u=(i-(nx-1)/2)/((nx-1)/2);v=j/(ny-1)
            arc=math.sqrt(max(0,1-u*u))
            back=-.048-.122*arc
            front=-.087-.369*arc
            return (.221*u*(1+.035*v),mix(back,front,v),.297-.052*u*u-.017*v-.010*v*v-(.013 if lower else 0))
        points=[bill_point(i,j,lower) for lower in (False,True) for j in range(ny) for i in range(nx)]
        count=nx*ny;faces=[];colors=[]
        for j in range(ny-1):
            for i in range(nx-1):
                a=j*nx+i;quad=(a,a+nx,a+nx+1,a+1)
                faces.extend([quad,tuple(k+count for k in reversed(quad))]);colors.extend([0,1])
        border=list(range(nx))+[j*nx+nx-1 for j in range(1,ny)]+list(range(count-2,count-nx-1,-1))+[j*nx for j in range(ny-2,0,-1)]
        for a,b in zip(border,border[1:]+border[:1]):
            faces.append((a,b,b+count,a+count));colors.append(2)
        visor=finish(objmesh("Curved bill",points,faces),"Forward curved bill",(0,0,0),"C73541",hat)
        visor.data.materials.append(mat("8E2D35"));visor.data.materials.append(mat("A32D39"))
        for face,idx in zip(visor.data.polygons,colors):face.material_index=idx
        box("Jacket placket",(0,-.159,.18),(.026,.020,.44),"EED295",body,.005)
        for side in (-1,1):
            box("Pocket",(side*.136,-.135,.12),(.085,.023,.08),"358D80",body,.025)
    if name=="Maya":
        for j in range(13):
            a=2*pi*j/13
            ell("Coil",(.185*cos(a),.035+.155*sin(a),.286+.022*cos(a*3)),(.058,.052,.074),hair,h)
        for side in (-1,1):
            ell("Hair tie",(side*.193,.086,.294),(.070,.068,.077),"EAB044",h)
            ell("Puff",(side*.25,.115,.34),(.115,.113,.133),hair,h)
            for j in range(7):
                a=2*pi*j/7
                ell("Curl",(side*.25+.081*cos(a),.115+.068*sin(a),.35+.030*sin(a*2)),(.047,.05,.067),"463035",h)
        form("Collar",(0,0,.44),[(0,.15,.12,0),(.028,.14,.11,0),(.044,.105,.089,0)],"FFCB8D",body)
        for side in (-1,1):
            tube("Overall strap",(side*.098,-.13,.45),(side*.098,-.162,.20),.023,"9D4B37",body)
            ell("Brass stud",(side*.10,-.18,.245),(.017,.009,.017),"F6CB70",body)
        box("Bib",(0,-.160,.125),(.245,.042,.22),"A0543F",body,.035)
    if name=="Sam":
        head.scale=(1.07,1,.96)
        for j in range(8):
            x=-.175+.05*j
            lock=ell("Copper fringe",(x,-.119+.04*abs(x)/.17,.303+.03*sin(j)),(.055,.077,.075),"A34F2C",h)
            lock.rotation_euler.y=-.33
        for s in (-1,1):
            for j in range(3):
                ell("Freckle",(s*(.109+.024*j),-.164+.012*j,.105+.008*(j%2)),(.007,.007,.006),"A06243",head)
        for z in (.12,.19,.26):
            form("Sweater stripe",(0,0,z),[(0,.238-(z-.12)*.21,.165-(z-.12)*.12,0),(.024,.237-(z-.12)*.21,.166-(z-.12)*.12,0)],"FFF1C4",body)
        ell("Scarf knot",(.09,-.12,.455),(.060,.040,.049),"BC543C",body)
        scarf=box("Scarf end",(.13,-.146,.37),(.072,.031,.16),"BC543C",body);scarf.rotation_euler.y=-.24
    arms=[]; legs=[]
    for s in (-1,1):
        arm=pivot(name+" shoulder "+str(s),(s*.212,0,.405),body)
        ell("Sleeve",(s*.016,0,-.096),(.083,.083,.14),shirt,arm)
        elbow=pivot(name+" elbow "+str(s),(s*.021,0,-.215),arm)
        ell("Forearm",(0,0,-.083),(.055,.057,.113),skin,elbow)
        ell("Hand",(0,-.006,-.185),(.065,.056,.077),skin,elbow)
        ell("Thumb",(-s*.047,-.031,-.169),(.025,.031,.044),skin,elbow)
        arms.append((arm,elbow))
        hip=pivot(name+" hip "+str(s),(s*.107,0,.715),root)
        ell("Trouser leg",(0,0,-.13),(.111,.124,.175),pants,hip)
        knee=pivot(name+" knee "+str(s),(0,0,-.29),hip)
        ell("Shin",(0,0,-.14),(.079,.084,.165),skin if name=="Sam" else pants,knee)
        ell("Sock",(0,0,-.244),(.079,.085,.057),"F8EDD5",knee)
        shoe=ell("Sneaker",(0,-.046,-.323),(.09,.15,.077),shoes,knee)
        ell("Sole",(0,-.052,-.367),(.094,.152,.026),"F0DFBF",knee)
        for k in range(2):box("Lace",(0,-.114-k*.02,-.279-k*.01),(.080,.014,.009),"F9F0D6",knee,.003)
        legs.append((hip,knee))
    return dict(root=root,body=body,head=head,arms=arms,legs=legs)

leo=make_person("Leo","DBA578","302927","147F78","293E53","A95631")
maya=make_person("Maya","935D47","38282D","F0AE70","743E44","533855")
sam=make_person("Sam","F1CBAF","8F442D","DFAD48","3B6C75","456678")
knee_mark=pivot("Sam's scraped knee",(0,-.075,-.005),sam['legs'][0][1])
ell("Scuff",(0,0,0),(.032,.013,.020),"C58371",knee_mark)
# A real, open book with a spine, cream page blocks, and printed lines.
book=pivot("Maya's open book",(0,-.326,.29),maya['body'])
book.rotation_euler.x=rad(26)
for side in (-1,1):
    page=pivot("Half of the book",(0,0,0),book);page.rotation_euler.y=side*rad(-16)
    box("Cloth cover",(side*.115,0,0),(.23,.242,.019),"245E8B",page,.008)
    box("Paper block",(side*.113,0,.021),(.215,.228,.03),"FFF0CB",page,.008)
    for j in range(4):
        box("Lines of type",(side*.110,-.065+j*.039,.037),(.135 if j!=3 else .092,.007,.0018),"758D93",page,.001)
tube("Bound spine",(0,-.12,0),(0,.12,0),.013,"D9A84D",book)
rock=ell("Loose stone",(0,0,0),(.21,.16,.115),"858787",facets=True)
# A hollow enameled wagon. The two brass bolts on each wheel expose rotation.
wagon=pivot("Red wagon")
box("Chassis",(0,0,.48),(1.56,.71,.12),"483E3C",wagon)
box("Bed",(0,0,.59),(1.64,.85,.10),"C74B36",wagon)
for s in (-1,1):
    box("Side panel",(0,s*.409,.735),(1.69,.077,.32),"CF493B",wagon,.04)
    box("Rolled lip",(0,s*.421,.90),(1.75,.092,.072),"E66446",wagon,.033)
    box("Side molding",(0,s*.451,.65),(1.59,.025,.028),"A63636",wagon,.01)
    for x in (-.69,.69):ell("Side rivet",(x,s*.453,.79),(.021,.009,.021),"F3C28B",wagon)
    box("End panel",(s*.80,0,.74),(.09,.82,.32),"C64633",wagon)
    box("End lip",(s*.837,0,.90),(.081,.88,.072),"E66446",wagon,.035)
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
    return mix(height(x),.50,ease(4,21,y)) + ease(1.3,5.0,abs(y))*(.20*sin(.55*x+.74*y)+.20*cos(.57*y-.20*x))
def path_center(x): return .15+.16*sin(.52*x)
land=pivot("Orchard and valley")
xs=[-32+i*.38 for i in range(170)]
ys=[-22+i*.8 for i in range(71)]
def ribbon(name,grid,color):
    cols=len(grid[0])
    vertices=[p for row in grid for p in row]
    faces=[(i*cols+j,(i+1)*cols+j,(i+1)*cols+j+1,i*cols+j+1) for i in range(len(grid)-1) for j in range(cols-1)]
    return finish(objmesh(name,vertices,faces),name,(0,0,0),color,land)
ribbon("Meadow", [[(x,y,ground(x,y)-.012) for y in ys] for x in xs],"97B77D")
for name,width,lift,clr in [("Soft trail edges",1.34,.01,"B6BC83"),("Ochre walking path",1.18,.019,"D8BE9D")]:
    rows=[]
    for x in xs:
        edge=width+.06*sin(x*1.3)+.04*cos(2.1*x)
        yy=[path_center(x)+edge*j/3 for j in range(-3,4)]
        rows.append([(x,y,ground(x,y)+lift) for y in yy])
    ribbon(name,rows,clr)

def tree(x,y,sz,kind):
    z=ground(x,y)
    if kind=="poplar":
        tube("Trunk",(x,y,z),(x+.04*sz,y,z+1.9*sz),.096*sz,"827258",land,.043*sz)
        for k in range(3):
            ell("Poplar leaves",(x+(k-1)*.13*sz,y+.06*k*sz,z+(1.35+.43*k)*sz),((.46-.06*k)*sz,.43*sz,(.91-.09*k)*sz),["719675","608C73","84A77A"][k],land)
    else:
        tube("Trunk",(x,y,z),(x,y,z+1.45*sz),.105*sz,"836D54",land,.06*sz)
        for k in range(3):
            a=k*2.1+.4
            dx,dy=cos(a)*.45*sz,sin(a)*.4*sz
            tube("Branch",(x,y,z+.75*sz),(x+dx,y+dy,z+1.36*sz),.063*sz,"836D54",land,.03*sz)
            ell("Orchard canopy",(x+dx,y+dy,z+(1.63+.16*k)*sz),(.80*sz,.63*sz,.72*sz),["799866","88A464","99AF6A"][k],land)
for x,y,s,k in [(-10,4,1.12,"apple"),(-8,6,.87,"poplar"),(-5,8,1.3,"apple"),(-.4,7,.92,"poplar"),(.4,7.8,.78,"poplar"),(3,9,1.12,"apple"),(8.7,5.3,1.08,"apple"),(10.4,6.2,1.20,"poplar"),(12,7,.96,"poplar"),(-14,9,1.4,"apple")]:tree(x,y,s,k)
for i in range(19):
    x=-23+i*2.6
    y=rng.uniform(12,18)
    tree(x,y,rng.uniform(.55,.94),"poplar" if i%3 else "apple")
for i in range(12):
    x=-54+9.1*i;y=rng.uniform(23,35)
    ell("Distant ridge",(x,y,-2.05),(rng.uniform(8,14),rng.uniform(4,8),rng.uniform(4.0,7.2)),["98B7AE","90B3AC","A5C3B7"][i%3],land)
for x,y,z,s in [(-13,17,7.1,.86),(-2.1,18,5.2,1.05),(10,19,6.2,.88),(19,24,8.0,1.1),(-23,24,8.5,.94)]:
    for dx,dz,sx,sz in [(-1.15,0,.94,.27),(-.38,.18,.96,.46),(.28,.12,.82,.36),(.95,-.035,.79,.22)]:
        ell("Fair weather cloud",(x+dx*s,y,z+dz*s),(sx*s,.49*s,sz*s),"FAF1DA",land)
# Paint grass blades and small verge flowers in batches.
verts={}; faces={}
def poly(color,points):
    buf=verts.setdefault(color,[]);fc=faces.setdefault(color,[])
    fc.append(tuple(range(len(buf),len(buf)+len(points))));buf.extend(points)
for i in range(1850):
    x=rng.uniform(-18,20);y=rng.uniform(-6,12);dist=abs(y-path_center(x))
    if dist<1.38:continue
    h=rng.uniform(.043,.135)*(.66 if y<-1 else 1)
    for j in range(3):
        xx=x+j*.025; zz=ground(xx,y)
        poly(rng.choice(["91AB67","83A467","B8C783"]),[(xx-.025,y,zz),(xx+.026,y,zz),(xx+rng.uniform(-.08,.08),y+.022,zz+h*rng.uniform(.6,1.6))])
    if i%11==0 and dist<4.5:
        zz=ground(x,y)+.02;h=.135+rng.random()*.085
        poly("73965D",[(x-.011,y,zz),(x+.01,y,zz),(x+.009,y,zz+h),(x-.004,y,zz+h)])
        for j in range(5):
            a=2*pi*j/5;r=.049
            poly("F4E6B5" if i%3 else "F6CB6E",[(x,y,zz+h),(x+r*cos(a-.47),y-.004,zz+h+r*sin(a-.47)),(x+r*1.2*cos(a),y-.008,zz+h+r*1.2*sin(a)),(x+r*cos(a+.47),y-.004,zz+h+r*sin(a+.47))])
for i in range(750):
    x=rng.uniform(-15,14);y=path_center(x)+rng.choice([-1,1])*rng.uniform(.86,1.25)
    z=ground(x,y)+.027;w=rng.uniform(.012,.052)
    poly(rng.choice(["C4A980","E4CAA1","C9AE87"]),[(x-w,y,z),(x-.2*w,y-w*.6,z),(x+w,y,z),(x+.1*w,y+w*.7,z)])
for c,points in verts.items():finish(objmesh("Meadow details "+c,points,faces[c]),"Meadow details "+c,(0,0,0),c,land,False)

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
def pose(person,loc,yaw,pitch=0,gaze=0,turn=0,stride=0,arms=None,legs=None,roll=0):
    person['root'].location=loc;person['root'].rotation_euler.z=rad(yaw)
    person['body'].rotation_euler=(rad(pitch),rad(roll),0)
    person['head'].rotation_euler=(rad(gaze),0,rad(turn))
    for i,(shoulder,elbow) in enumerate(person['arms']):
        swing,flex,spread=(arms[i] if arms else (stride*(1 if i==0 else -1)*.67,-15,5))
        shoulder.rotation_euler=(rad(swing),rad(spread*(1 if i==0 else -1)),0)
        elbow.rotation_euler.x=rad(flex)
    for i,(hip,knee) in enumerate(person['legs']):
        a,b=legs[i] if legs else (stride*(-1 if i==0 else 1),max(0,(-1 if i==0 else 1)*stride*.65))
        hip.rotation_euler.x=rad(a);knee.rotation_euler.x=rad(b)
def transform(ob):
    m=Matrix.Translation(ob.location) @ ob.rotation_euler.to_matrix().to_4x4()
    return transform(ob.parent) @ m if ob.parent else m
def plant_feet(person,x,y):
    # Place the lowest sole on the slope, accounting for the animated knee bend.
    base=Vector(translate(x,y))
    origin=person['root'].location.copy()
    corrections=[]
    for hip,knee in person['legs']:
        for along in (-.10,.022):
            toe=transform(knee) @ Vector((0,along,-.38))-origin+base
            corrections.append(ground(toe.x,toe.y)+.026-toe.z)
    base.z+=max(corrections)
    return base
def hand_point(person,i):
    return transform(person['arms'][i][1]) @ Vector((0,-.006,-.185))
def reach(person,i,world,amount):
    if amount<=0:return
    arm,elbow=person['arms'][i]
    target=transform(arm.parent).inverted() @ Vector(world) - arm.location
    a=elbow.location.copy();b=Vector((0,-.006,-.185))
    axis=target.normalized();dist=lim(target.length,abs(a.length-b.length)+.001,a.length+b.length-.001)
    along=(a.length_squared-b.length_squared+dist*dist)/(2*dist)
    pole=Vector((-.65 if i==0 else .65,.60,-1))
    ortho=(pole-axis*axis.dot(pole)).normalized()
    upper=axis*along+ortho*math.sqrt(max(0,a.length_squared-along*along))
    u=a.rotation_difference(upper)
    lower=u.inverted() @ (axis*dist-upper)
    e=b.rotation_difference(lower)
    for joint,angle in ((arm,u),(elbow,e)):
        joint.rotation_euler=joint.rotation_euler.to_quaternion().slerp(angle,amount).to_euler()
def blend_angles(a,b,f):return tuple(tuple(mix(x,y,f) for x,y in zip(left,right)) for left,right in zip(a,b))
def curve(t,knots):
    if t<=knots[0][0]:return knots[0][1]
    for (a,x),(b,y) in zip(knots,knots[1:]):
        if t<=b:return mix(x,y,ease(a,b,t))
    return knots[-1][1]
def translate(x,y,lift=0):return (x,y,ground(x,y)+.025+lift)
def roll_x(t):
    if t<3.6:return mix(.82,-2.96,ease(0,3.6,t))
    if t<12.25:return -2.96+.155*ease(4.35,5.13,t)-.035*ease(5.13,5.48,t)
    if t<12.85:return mix(-2.84,-2.62,((t-12.25)/.6)**1.6)
    if t<15.45:
        q=(t-12.85)/2.6
        return mix(-2.62,4.80,.20*q+.80*q*q)
    return 4.80+.22*ease(15.45,15.73,t)-.035*ease(15.73,16.12,t)
def act(t,condition):
    wx=roll_x(t); rear,front=height(wx-.56),height(wx+.56)
    wagon.location=(wx,0,(rear+front)/2+.026)
    wagon.rotation_euler.y=math.atan2(rear-front,1.12)
    for wheel in wheels: wheel.rotation_euler.y=(wx-.82)/.272*1.055
    # Solve the rigid towbar to Leo's visible trailing hand on the changing slope.
    # The hand and the black grip meet through every frame of the uphill walk.
    lwalk=(1-ease(3.0,3.55,t))+ease(3.97,4.42,t)
    stride=sin((wx-.25)*10)*28*lwalk if t<4 else sin((t-4)*9)*28*lwalk
    free=((stride*.65,-19,6),(-stride*.65,-15,5))
    pulling=(free[0],(47,-14,4))
    moving=ease(4.03,4.56,t)
    pose(leo,(0,0,0),-79,-5,4,0,stride,blend_angles(pulling,free,moving))
    hand=hand_point(leo,1)
    basis=transform(wagon)
    attach=basis @ tow.location
    foot_adjust=plant_feet(leo,wx-1.85,.14).z-translate(wx-1.85,.14)[2]
    lo,hi=wx-3.2,wx-1.12
    for _ in range(16):
        lx=(lo+hi)/2
        palm=Vector(translate(lx,.14,foot_adjust))+hand
        if (palm-attach).length>1.04:lo=lx
        else:hi=lx
    leo['root'].location=translate(lx-4.7*ease(4.03,7.08,t),.14,foot_adjust)
    v=basis.to_3x3().inverted() @ (palm-attach)
    release=ease(4.03,4.55,t)
    # Let the handle fall onto the far shoulder of the path, clear of Maya's feet.
    tow.rotation_euler=(0,mix(math.atan2(v.z,math.hypot(v.x,v.y)),rad(-29),release),
        mix(math.atan2(-v.y,-v.x),rad(-46), release))
    # The waiting child looks at a cloud. The recoil starts at the first contact.
    fall=ease(15.45,16.24,t)
    settle=ease(16.27,17.34,t)
    sx=5.76+.45*fall
    raised=((-48,-32,20),(-56,-26,24))
    resting=((-26,-74,2),(-14,-42,4))
    sa=blend_angles(((-2,-13,6),(4,-11,7)),raised,ease(15.45,15.70,t))
    sa=blend_angles(sa,resting,settle)
    seated=((-124,94),(-95,28))
    pose(sam,translate(sx,-.03,-.535*fall),54+8*settle,-25*fall+49*settle,-24+22*fall+19*settle,6-48*ease(15.43,15.7,t),0,sa,blend_angles(((0,0),(0,0)),seated,fall))
    mark=ease(15.68,15.84,t)
    knee_mark.scale=(mark,mark,mark)
    knee=transform(sam['legs'][0][1]) @ Vector((-.018,-.034,.04))
    reach(sam,0,knee+Vector((-.025,-.015,.085)),settle)
    reach(sam,1,knee+Vector((.038,-.025,.107)),settle)
    # Maya enters only after Leo has left. Approach and dwell have matched timing.
    start=-7.5; end=-4.18 if condition=="Accidental" else -4.06
    approach=ease(7.62,12.05 if condition!="Intentional" else 11.15,t)
    mx=mix(start,end,approach)
    my=-.43
    pace=sin(mx*9.8)*30*(ease(7.62,8.3,t)*(1-ease(11 if condition=="Intentional" else 11.68,11.96,t)))
    ma=((pace*.65,-16,6),(-pace*.65,-16,6));ml=((-pace,max(0,-pace*.62)),(pace,max(0,pace*.62)))
    pitch=2;gaze=-2;yaw=71;turn=0;roll=0;dip=0
    if condition=="Careless":
        a=ease(11.96,12.40,t); b=ease(12.48,13.15,t)
        mx+=.145*a-.12*b
        pitch=8+23*a-28*b
        gaze=24-30*ease(12.30,12.60,t)
        reading=((-30,-67,-10),(-31,-68,-10))
        ma=blend_angles(reading,((-48,-28,4),(-45,-26,10)),a*.76)
        ml=blend_angles(ml,((-16,24),(20,24)),a*(1-b))
    elif condition=="Accidental":
        a=ease(11.73,12.30,t); b=ease(12.33,12.74,t); recovery=ease(12.9,14.2,t)
        mx+=.22*a+.07*b-.11*recovery
        pitch=3+49*a+7*b-42*recovery
        gaze=-4-23*a+9*recovery
        dip=-.17*a-.26*b+.22*recovery
        ma=blend_angles(ma,((-48,-12,15),(-60,-14,13)),a)
        ml=blend_angles(ml,((-13,86),(25,84)),a)
        roll=8*a-6*recovery
    else:
        study=ease(10.7,11.26,t); ready=ease(11.33,12.12,t); push=ease(12.12,12.59,t);release=ease(12.65,13.29,t)
        mx+=.07*ready+.23*push
        my=mix(-.43,-.045,study);yaw=mix(71,90,study);dip=-.12*ready+.055*push+.065*release
        pitch=2+12*ready+9*push-19*release
        gaze=2+12*study-13*push
        turn=8*study
        ma=blend_angles(ma,((-39,-52,3),(-42,-47,1)),ready)
        ma=blend_angles(ma,((-81,-4,1),(-78,-5,1)),push)
        ma=blend_angles(ma,((-11,-17,8),(-10,-17,8)),release)
        ml=blend_angles(ml,((-22,27),(24,10)),ready*(1-.68*release))
    pose(maya,translate(mx,my,dip+.014*abs(pace)/30),yaw,pitch,gaze,turn,pace,ma,ml,roll)
    if t<11.68:
        maya['root'].location=plant_feet(maya,mx,my)
    if condition=="Careless":
        for i,side in enumerate((-1,1)):
            grip=transform(book) @ Vector((side*.209,-.016,.010))
            reach(maya,i,grip,1)
    if condition=="Intentional":
        for i,side in enumerate((-1,1)):
            palm=transform(wagon) @ Vector((-.89,side*.185,.805))
            reach(maya,i,palm,ready*(1-release))
    # Props move below the set between takes, never along a participant-visible path.
    rock.location=translate(-4.10,-.56,-.014) if condition=="Accidental" and t>=8.3 else (0,0,-20)
    book.scale=(1,1,1) if condition=="Careless" else (.00001,)*3
    return wx
cam_data=bpy.data.cameras.new("Orchard lens")
cam_data.lens=42;cam_data.sensor_width=36
camera=bpy.data.objects.new("Story camera",cam_data);scene.collection.objects.link(camera);scene.camera=camera
def frame_camera(t,wx):
    if t<3.75:
        cx=wx-.83
        target=(cx,-.01,height(cx)+.79); offset=(-1.68,-7.5,1.32)
    elif t<5.88:
        cx=-3.03-.18*(1-ease(3.75,5.88,t))
        target=(cx,0,height(cx)+.65);offset=(.52,-5.75,.98)
    elif t<7.12:
        target=(.48,0,2.48);offset=(.30,-15.1,1.98)
    elif t<8.35:
        target=(5.68,0,1.42);offset=(2.35,-5.15,.24)
    elif t<12.92:
        cx=mix(-5.17,-3.85,ease(8.35,11.4,t))
        target=(cx,-.12,height(cx)+.91);offset=(1.42,-6.1,1.00)
    elif t<15.05:
        ahead=.80+.39*ease(13,15,t);cx=wx+ahead
        target=(cx,0,height(wx)+.74);offset=(.50,-8.85,1.46)
    else:
        target=(5.26,-.05,1.0);offset=(.85,-6.23,.99)
    camera.location=Vector(target)+Vector(offset)
    camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()

def light(name,location,energy,size):
    data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='DISK';data.size=size
    ob=bpy.data.objects.new(name,data);scene.collection.objects.link(ob)
    ob.location=location;ob.rotation_euler=(Vector((0,0,2))-ob.location).to_track_quat('-Z','Y').to_euler()
light("Sunlit softbox",(-7,-10,15),2400,9)
light("Sky fill",(4,4,12),1800,11)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
animated=[camera,wagon,tow,book,rock,knee_mark,*wheels]
for p in (leo,maya,sam):
    animated.extend([p['root'],p['body'],p['head']])
    for pair in p['arms']+p['legs']:animated.extend(pair)
# Store sparse linear transform curves. All three takes occupy the same set.
# Key both sides of every cut, and both ends of every constant interval.
last={}
cuts=(3.75,5.88,7.12,8.35,12.92,15.05)
for ci,condition in enumerate(CONDITIONS):
    start=ci*FPS*SECONDS
    for sec,label in [(0,"Leo pulls"),(3.75,"Release"),(5.88,"Hill"),(7.12,"Sam"),(8.35,"Maya"),(12.25,"Contact"),(12.92,"Roll"),(15.45,"Sam falls")]:
        scene.timeline_markers.new(condition+" | "+label,frame=start+round(sec*FPS))
    for f in range(FPS*SECONDS):
        is_cut=any(f in (math.ceil(s*FPS)-1,math.ceil(s*FPS)) for s in cuts)
        if f%2 and f!=FPS*SECONDS-1 and not is_cut:continue
        t=f/FPS;frame=start+f
        wx=act(t,condition);frame_camera(t,wx)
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

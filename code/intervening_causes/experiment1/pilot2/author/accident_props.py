"""External events for the accidental takes. Distances are in the cast rigs' units."""
import math
from models import box, ell, tube, pivot, ease, mix, travel, rad, transform
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

def visible(root, on):
    root.scale = (1.,)*3 if on else (.00001,)*3

def dog_model():
    dog=pivot("Orchard terrier")
    ell("Chestnut coat",(0,0,.37),(.39,.16,.18),"BB733F",dog)
    ell("White bib",(.22,0,.41),(.16,.15,.17),"FFF1D4",dog)
    ell("Terrier head",(.29,0,.60),(.19,.155,.17),"CA8351",dog)
    ell("Cream muzzle",(.43,0,.555),(.145,.115,.086),"F6D8AA",dog)
    ell("Nose",(.552,0,.58),(.044,.072,.042),"332C36",dog)
    for side in (-1,1):
        ell("Ear",(.195,side*.117,.64),(.077,.063,.13),"75432D",dog)
        ell("Bright eye",(.382,side*.125,.635),(.033,.023,.037),"31292D",dog)
    tube("Collar",(.20,0,.43),(.245,0,.49),.15,"268B90",dog)
    tail=pivot("Wagging tail",(-.31,0,.38),dog)
    tube("Tail",(-.02,0,0),(-.23,0,.23),.047,"B16A3C",tail,.032)
    ell("Tail tip",(-.23,0,.23),(.047,.038,.053),"FFF0D5",tail)
    legs=[]
    for x in (-.255,.21):
        for y in (-.102,.102):
            leg=pivot("Running paw",(x,y,.31),dog);legs.append(leg)
            tube("Leg",(0,0,0),(-.015,0,-.20),.051,"AD6439",leg,.041)
            ell("Paw",(.013,0,-.232),(.080,.054,.068),"FAE3BE",leg)
    return dog,tail,legs

def run_dog(rig,t,active,ground):
    dog,tail,legs=rig;visible(dog,active)
    x=travel(t,[(10.10,-13.0),(12.0,-8.15),(13.47,-6.50),(14.30,-6.11),
                (15.76,-4.67),(16.57,-3.34),(17.65,-1.76),(19.35,.29),(23,5.6)])
    y=travel(t,[(10.10,-2.35),(13.47,-1.90),(15.76,-.99),(16.24,-.89),(17.55,-2.19),(22,-6.6)])
    step=9*x;dog.location=(x,y,ground(x,y)+.021+.046*abs(math.sin(step)))
    dog.rotation_euler.z=rad(18-22*ease(14.8,16.3,t)-39*ease(16.7,19.3,t))
    tail.rotation_euler.z=.65*math.sin(t*13)
    for i,leg in enumerate(legs):leg.rotation_euler.y=.63*math.sin(step+(0 if i in (0,3) else math.pi))

def cart_model():
    cart=pivot("Rolling book cart")
    for z in (.20,.63):
        box("Maple shelf",(0,0,z),(.69,.44,.048),"C2986D",cart,.016)
        box("Front lip",(.32,0,z+.048),(.045,.43,.083),"387F82",cart,.014)
        for i,col in enumerate(("CC5147","496BA5","E1A532","389780","91557B")):
            book=box("Library book",(-.21+i*.075,0,z+.15),(.060,.24,.25+.02*(i%3)),col,cart,.01)
            book.rotation_euler.y=.04*(i%3)
    for x in (-.31,.31):
        for y in (-.20,.20):
            tube("Enamel upright",(x,y,.14),(x,y,.74),.023,"397A7E",cart)
            ell("Swivel caster",(x,y,.089),(.080,.049,.080),"374557",cart)
            ell("Wheel hub",(x,y*1.14,.089),(.035,.02,.035),"B5C4BD",cart)
    for y in (-.20,.20):tube("Push bar",(-.31,y,.63),(-.39,y,.88),.023,"397A7E",cart)
    tube("Handle",(-.39,-.20,.88),(-.39,.20,.88),.027,"397A7E",cart)
    return cart

def book_cart(cart,t,active):
    visible(cart,active)
    # The right edge meets Tess's trailing hip as she walks beside the shelf.
    x=-5.4+3.29*ease(5.80,8.88,t)+.37*ease(8.88,9.49,t)
    cart.location=(x,-.16,.006)

def gust_model():
    leaves=[]
    for j in range(8):
        leaf=pivot("Gust leaf %d"%j);leaves.append(leaf)
        blade=ell("Leaf blade",(0,0,0),(.118,.026,.057),["BF8132","679E48","C76132","9FA541"][j%4],leaf)
        tube("Midrib",(-.142,-.022,0),(.102,-.024,0),.006,"835E33",leaf)
    return leaves

def blow_leaves(leaves,t,c,person):
    forehead=transform(person['head'])@Vector((0,-.15,.07))
    for j,leaf in enumerate(leaves):
        u=(t-(13.32+j*.185))/2.27
        visible(leaf,c==1 and 0<u<1.55)
        v=max(0,min(1.55,u))
        leaf.location=(forehead.x+(v-1)*2.65,forehead.y-.07+.14*math.sin(v*5+j)*(1-v),
            forehead.z+.16*math.sin(v*7+j)*(1-v)-max(0,v-1)*.57)
        leaf.rotation_euler=(.35*math.sin(4*t+j),v*4.1+j,.5*math.sin(6*t+j))

def bee_model():
    bee=pivot("Garden bumblebee")
    ell("Fuzzy body",(0,0,0),(.111,.075,.077),"F5B329",bee)
    for x in (-.050,.024):ell("Dark stripe",(x,0,.001),(.022,.076,.078),"473735",bee)
    ell("Bee head",(.085,0,.010),(.055,.064,.060),"493733",bee)
    wings=[]
    for side in (-1,1):
        wing=pivot("Bee wing",(0,side*.024,.045),bee);wings.append(wing)
        ell("Pearly wing",(-.019,side*.058,.056),(.067,.054,.075),"C1E5E7",wing)
        tube("Feeler",(.103,side*.030,.044),(.140,side*.049,.086),.007,"4C3632",bee)
    return bee,wings

def buzz(rig,t,c,person):
    bee,wings=rig;visible(bee,c==1 and 11.67<t<21.60)
    p=transform(person['head']).translation
    # Circle at eye level inside the shed. Break off the orbit and chase
    # from behind when Theo runs for the doorway.
    a=(t-12.0)*2.5
    follow=ease(14.67,15.64,t)
    x=mix(.46*math.cos(a),.22+.13*ease(15.5,16.1,t)+.035*math.sin(t*5),follow)
    y=mix(.40*math.sin(a),.41,follow)
    exit=ease(17.51,21.6,t)
    bee.location=(p.x+x+.59*(1-ease(11.68,12.53,t))+2.30*exit,
                  p.y+y-1.07*exit,p.z+.18+.10*math.sin(a+.4)+1.67*exit)
    bee.rotation_euler.z=a+math.pi/2 if t<14.67 else mix((14.67-12)*2.5+math.pi/2,math.pi*1.75,follow)
    for i,wing in enumerate(wings):wing.rotation_euler.x=(-1 if i else 1)*.52*math.sin(49*t)

def hall_door():
    hinge=pivot("Swinging classroom door",(-3.03,.67,0))
    box("Painted classroom door",(.51,0,1.055),(1.017,.068,2.11),"5C9F94",hinge,.025)
    box("Window frame",(.54,0,1.54),(.60,.081,.62),"E6DBC3",hinge,.030)
    box("Wired glass",(.54,0,1.54),(.52,.092,.54),"92C3CD",hinge,.024)
    for y in (-.066,.066):tube("Door lever",(.88,y,.91),(.75,y,.91),.026,"F7DB92",hinge)
    for x in (.26,.92):tube("Bar bracket",(x,.02,1.04),(x,.164,1.04),.025,"73928D",hinge)
    tube("Push bar",(.24,.164,1.04),(.94,.164,1.04),.033,"D4DAD0",hinge)
    return hinge

def swing_door(hinge,t,c):
    # Open out into the hall, then slow at the child's back and rebound.
    angle=90 if c!=1 else travel(t,[(11.84,0),(12.28,-45),(12.82,-93),
                      (13.50,-93),(14.16,-57),(14.47,-69),(16.44,0)])
    hinge.rotation_euler.z=rad(angle)

def door_meshes(hinge, child):
    """Cache rigid mesh faces in joint coordinates after the scenery is batched."""
    def collect(parts):
        vertices=[];faces=[]
        for mesh in parts:
            if mesh.type!='MESH':continue
            offset=sum(len(points) for _,points in vertices)
            vertices.append((mesh.parent,[mesh.matrix_local@v.co for v in mesh.data.vertices]))
            faces.extend(tuple(offset+i for i in poly.vertices) for poly in mesh.data.polygons)
        return vertices,faces
    door_parts,door_faces=collect(hinge.children)
    child_parts,child_faces=collect(child.children_recursive)
    return [v for _,part in door_parts for v in part],door_faces,child_parts,child_faces

def limit_door_contact(hinge,geometry):
    # A door closer slows when the padded bar meets Ivy's back. Solve the
    # last clear angle against her posed clothing, hair and shoes each frame.
    door,door_faces,parts,faces=geometry
    vertices=[]
    for parent,points in parts:
        matrix=transform(parent)
        vertices.extend(matrix@p-hinge.location for p in points)
    child=BVHTree.FromPolygons(vertices,faces)
    def touches(angle):
        turn=Matrix.Rotation(angle,3,'Z')
        panel=BVHTree.FromPolygons([turn@p for p in door],door_faces)
        return bool(panel.overlap(child))
    desired=hinge.rotation_euler.z
    if not touches(desired):return
    clear,blocked=rad(-93),desired
    for _ in range(12):
        mid=(clear+blocked)/2
        if touches(mid):blocked=mid
        else:clear=mid
    hinge.rotation_euler.z=clear-rad(.08)

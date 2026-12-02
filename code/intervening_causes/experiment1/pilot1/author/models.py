"""Shared Blender modeling and posing primitives for the Maplewood studies."""
import bpy
import math
from mathutils import Vector, Matrix
scene=bpy.context.scene
rad=math.radians
sin,cos,pi=math.sin,math.cos,math.pi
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
    else: bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=20)
    ob=finish(bpy.context.object,name,loc,color,parent,not facets)
    ob.scale=size
    return ob

def open_book(person,name="Open blue book",cover="376D94",picture=False):
    book=pivot(name,(0,-.335,.285),person["body"]);book.rotation_euler.x=rad(22)
    for s in (-1,1):
        page=pivot("Page half",(0,0,0),book);page.rotation_euler.y=rad(-16*s)
        box("Book cover",(s*.11,0,0),(.22,.239,.022),cover,page,.008)
        box("Paper",(s*.108,0,.020),(.208,.226,.030),"FFF2D2",page,.009)
        if picture and s==-1:
            ell("Sun on the page",(-.151,.055,.037),(.022,.022,.002),"F0AF39",page)
            box("Tree trunk on the page",(-.090,-.021,.037),(.014,.067,.003),"9F6147",page,.001)
            ell("Tree on the page",(-.090,.017,.039),(.044,.045,.002),"489D80",page)
        else:
            for j in range(4):box("Print",(s*.11,.06-j*.033,.036),(.139,.005,.002),"77888A",page,.001)
    return book

def handheld_screen(name,person,tablet=False):
    # Local X and Y are the glass face. The top edge tilts up toward the eyes.
    w,h=(.405,.267) if tablet else (.145,.251)
    device=pivot(name,(-.002,-.312,.286 if tablet else .314),person['body'])
    device.rotation_euler.x=rad(-36 if tablet else -48)
    box("Rounded protective case",(0,0,0),(w,h,.025),"426BA1" if tablet else "604679",device,.012)
    box("Black screen bezel",(0,0,.012),(w-.009,h-.009,.008),"242D3C",device,.004)
    box("Glass display",(0,.002,.018),(w-.026,h-.036,.004),"568EB1" if tablet else "C5DDF0",device,.002)
    if tablet:
        # A little side-scrolling game has a grassy platform, sun and player.
        box("Grass in the game",(0,-.071,.022),(w-.033,.051,.003),"79BD6D",device,.001)
        ell("Game sunshine",(.123,.071,.024),(.019,.019,.002),"F7CA48",device)
        box("Game character",(-.083,-.031,.024),(.036,.041,.004),"F6A046",device,.002)
        for j in range(3):ell("Game coin",(.009+.039*j,.005+.017*(j%2),.024),(.008,.009,.002),"F6CE42",device)
    else:
        box("Photo on phone",(0,.038,.022),(.088,.064,.003),"388A9A",device,.001)
        for j in range(2):box("Message on phone",(.004*j,-.018-.026*j,.022),(.079-.018*j,.012,.003),"5E78A8",device,.001)
        box("Earpiece",(0,.101,.018),(.026,.006,.003),"647085",device,.001)
    ell("Rear camera",(-w*.33,h*.34,-.015),(.012,.012,.005),"202839",device)
    return device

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
    n=36
    verts=[(rx*cos(i*2*pi/n),dy+ry*sin(i*2*pi/n),z) for z,rx,ry,dy in rings for i in range(n)]
    faces=[tuple(range(n-1,-1,-1))]
    for j in range(len(rings)-1):
        for i in range(n):
            a=j*n+i; b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.append(tuple(range(len(verts)-n,len(verts))))
    ob=finish(objmesh(name,verts,faces),name,loc,color,parent)
    uv=ob.data.uv_layers.new(name="UVMap")
    for face in ob.data.polygons:
        around=[ob.data.loops[idx].vertex_index%n for idx in face.loop_indices]
        seam=max(around)-min(around)>n//2
        for idx,col in zip(face.loop_indices,around):
            vid=ob.data.loops[idx].vertex_index
            uv.data[idx].uv=((n if col==0 and seam else col)/n,(vid//n)/(len(rings)-1))
    if name in ("Face","Jacket","Tailored trouser leg","Lower trouser leg"):
        bpy.context.view_layer.objects.active=ob
        soft=ob.modifiers.new("Soft tailored profile","SUBSURF");soft.levels=1
        bpy.ops.object.modifier_apply(modifier=soft.name)
    return ob

def lim(v,a=0,b=1): return max(a,min(b,v))
def smooth(t): t=lim(t); return t*t*(3-2*t)
def ease(a,b,t): return smooth((t-a)/(b-a))
def mix(a,b,f): return a+(b-a)*f
def height(x): return .18+3.45*(1-smooth((x+3.65)/8.15))

def make_person(name,skin,hair,shirt,pants,shoes,style=None):
    style=style or name
    root=pivot(name)
    ell("Seat of trousers",(0,.016,.665),(.212,.152,.125),pants,root)
    body=pivot(name+" torso",(0,0,.70),root)
    form("Jacket",(0,0,0),[(-.08,.19,.145,0),(-.04,.235,.16,0),(.08,.24,.17,0),(.33,.205,.15,0),(.43,.225,.15,0),(.485,.16,.12,0),(.50,.095,.085,0)],shirt,body)
    ell("Neck",(0,0,.51),(.092,.086,.12),skin,body)
    head=pivot(name+" head",(0,0,.56),body)
    form("Face",(0,0,0),[(-.035,.08,.10,-.035),(.005,.14,.14,-.032),(.08,.196,.18,-.019),(.16,.22,.192,0),(.24,.224,.19,.01),(.32,.206,.18,.02),(.38,.17,.15,.02),(.415,.08,.09,.015)],skin,head)
    eyes=[]
    # Sculpt the cheeks, eyelids and a tapered smile into the rounded face.
    for side in (-1,1):
        ell("Ear",(side*.218,.002,.16),(.045,.045,.064),skin,head)
        x=side*.087
        socket=pivot("Eye socket",(x,-.174,.181),head)
        socket.rotation_euler.z=side*.32
        lids=pivot(name+" eyelids "+str(side),(0,0,0),socket);eyes.append(lids)
        ell("Eye white",(0,0,0),(.048,.024,.049),"FFF7E5",lids)
        ell("Iris",(0,-.022,.001),(.029,.012,.034),"645043" if name!="Sam" else "4A6964",lids)
        ell("Pupil",(0,-.032,.001),(.019,.007,.025),"282B32",lids)
        ell("Catchlight",(-.008,-.039,.014),(.008,.004,.009),"FFFCF0",lids)
        ell("Reflected light",(.009,-.038,-.010),(.003,.003,.004),"D5DAD0",lids)
        for j in range(6):
            u=j/6;v=(j+1)/6
            def lid(t):return ((t-.5)*.088,-.008-.007*sin(pi*t),.011+.032*sin(pi*t))
            tube("Upper eyelid",lid(u),lid(v),.0026,hair,lids)
            def arch(t):return ((t-.5)*.092,-.001,.068+.012*sin(pi*t)-side*.007*(t-.5))
            tube("Tapered brow",arch(u),arch(v),.004+.005*sin(pi*u),hair,socket,.004+.005*sin(pi*v))
        blush={"Leo":"D59A77","Maya":"A26754","Sam":"EEAE94"}.get(name,skin)
        ell("Inner ear",(side*.236,-.031,.164),(.018,.014,.034),blush,head)
    ell("Nose bridge",(0,-.181,.151),(.030,.039,.054),skin,head)
    ell("Tip of nose",(0,-.202,.129),(.042,.039,.030),skin,head)
    # A single tapered lip line follows the cheeks without overlapping end caps.
    verts=[];faces=[]
    for j in range(17):
        t=j/16;x=(t-.5)*.098;z=.066+.012*(2*t-1)**2
        rx=.185;ry=.172;cy=-.024
        y=cy-ry*math.sqrt(1-(x/rx)**2)-.003
        r=.0018+.0043*sin(pi*t)
        for k in range(8):
            a=2*pi*k/8;verts.append((x,y+.76*r*cos(a),z+r*sin(a)))
    for j in range(16):
        for k in range(8):
            a=j*8+k;b=j*8+(k+1)%8;faces.append((a,b,b+8,a+8))
    mouth=pivot(name+" resting mouth",(0,-.194,.068),head)
    finish(objmesh("Smile",[(x,y+.194,z-.068) for x,y,z in verts],faces),"Smile",(0,0,0),"79483E",mouth)
    gasp=pivot(name+" reacting mouth",(0,-.196,.065),head)
    ell("Open lips",(0,0,0),(.043,.009,.029),"6B393B",gasp)
    ell("Lower lip",(0,-.004,-.013),(.027,.007,.008),"C07471",gasp)
    gasp.scale=(.001,)*3
    # Vary the brow, jaw and crown silhouettes at study distance.
    head.scale={"Nora":(.98,1,1.04),"June":(1.04,1,.96),"Eli":(.94,1,1.04),
                "Ravi":(.97,1,1.02),"Ben":(1.06,1,.96),"Maya":(1.03,1,.97)}.get(name,(1,1,1))
    ell("Hair",(0,.065,.28),(.221,.169,.171),hair,head)
    if style!="Leo":
        ell("Crown",(0,-.008,.331),(.211,.188,.120),hair,head)
    h=pivot(name+" hairline",(0,0,0),head)
    if style=="Leo":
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
        form("Jacket hem",(0,0,0),[(-.063,.225,.158,0),(-.052,.239,.168,0),(-.005,.241,.169,0)],"205F66",body)
        for side in (-1,1):
            collar=objmesh("Folded collar",[(side*.015,-.117,.478),(side*.095,-.097,.492),
                (side*.164,-.095,.442),(side*.074,-.154,.389),(side*.032,-.145,.431)],[(0,1,2,3,4)])
            finish(collar,"Folded collar",(0,0,0),"319B90",body,False)
            tube("Pocket welt",(side*.15,-.145,.14),(side*.092,-.164,.086),.008,"9AC0AC",body)
        box("Zip pull",(.012,-.178,.281),(.023,.012,.044),"D7C992",body,.006)
        box("Jacket placket",(0,-.159,.18),(.026,.020,.44),"EED295",body,.005)
        for side in (-1,1):
            box("Pocket",(side*.136,-.135,.12),(.085,.023,.08),"358D80",body,.025)
    if style=="Maya":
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
        box("Bib",(0,-.165,.115),(.267,.046,.254),"AD5B42",body,.04)
        box("Bib pocket",(0,-.196,.106),(.151,.016,.093),"BF7352",body,.026)
        for j in range(7):box("Topstitch",(-.059+j*.019,-.205,.139),(.009,.003,.004),"F7CA8C",body,.001)
    if style=="Sam":
        head.scale=(1.07,1,.96)
        for j in range(8):
            x=-.175+.05*j
            lock=ell("Copper fringe",(x,-.119+.04*abs(x)/.17,.303+.03*sin(j)),(.055,.077,.075),"A34F2C",h)
            lock.rotation_euler.y=-.33
        for s in (-1,1):
            for j in range(3):
                ell("Freckle",(s*(.109+.024*j),-.164+.012*j,.105+.008*(j%2)),(.007,.007,.006),"A06243",head)
        for z in (.075,.155,.235,.315):
            def sweater_section(zz):
                f=lim((zz-.08)/.25)
                return (zz,mix(.24,.205,f)+.003,mix(.17,.15,f)+.003,0)
            form("Knitted stripe",(0,0,0),[sweater_section(z),sweater_section(z+.038)],"FFF0C4",body)
        form("Neckerchief",(0,0,.435),[(0,.151,.119,0),(.032,.139,.114,0),(.050,.110,.097,0)],"B34C40",body)
        ell("Scarf knot",(.075,-.133,.455),(.045,.033,.035),"C96346",body)
        tail=ell("Scarf tail",(.097,-.15,.396),(.034,.017,.065),"B34C40",body);tail.rotation_euler.y=-.31
    if style in ("Nora","Eli","June","Ravi","Tess","Ben"):
        # Each indoor cast has a distinct wardrobe and hairstyle.
        if style in ("Nora","Tess"):
            side=1 if style=="Nora" else -1
            ell("Hair gathered at nape",(side*.10,.13,.20),(.111,.095,.11),hair,h)
            ell("Ponytail",(side*.14,.17,.09),(.105,.085,.16),hair,h)
            ell("Ribbon",(side*.14,.15,.219),(.104,.062,.037),"5E949F",h)
        if style=="Nora":
            for side in (-1,1):
                bow=ell("Hair bow loop",(side*.065+.13,.18,.224),(.074,.042,.045),"FFC54D",h)
                bow.rotation_euler.y=side*.36
            for side in (-1,1):
                tab=ell("Dungaree fastening",(side*.115,-.134,.33),(.020,.012,.020),"FFC54D",body)
                tube("Pinafore strap",(side*.11,-.118,.46),(side*.114,-.151,.25),.022,"4A49AA",body)
            box("Pinafore front pocket",(0,-.160,.112),(.151,.025,.092),"A78CF2",body,.018)
        if style in ("Eli","Ben"):
            for j in range(24):
                a=j*pi*2/12;row=j//12
                ell("Short curls",((.183-.045*row)*cos(a),.019+(.151-.045*row)*sin(a),.310+row*.071+.012*sin(a*3)),(.073,.070,.073),hair,h)
        elif style=="June":
            for side in (-1,1):
                ell("Bob framing face",(side*.190,.015,.205),(.056,.130,.14),hair,h)
            for j in range(5):
                ell("Bangs",(-.148+.064*j,-.141,.28+.005*j),(.065,.05,.048),hair,h)
        else:
            for j in range(5):
                lock=ell("Swept forelock",(-.153+j*.066,-.12,.270+.016*j),(.073,.057,.055),hair,h)
                lock.rotation_euler.y=-.31
        accent={"Nora":"DFB368","Eli":"D5A84E","June":"DFB7BD","Ravi":"C4BD9A","Tess":"BDD2CC","Ben":"D8B788"}[style]
        form("Ribbed collar",(0,0,.446),[(0,.15,.123,0),(.029,.126,.099,0),(.039,.111,.092,0)],accent,body)
        if style in ("Eli","June","Tess"):
            box("Button band",(0,-.160,.19),(.023,.017,.39),accent,body,.004)
            for z in (.09,.22,.35):ell("Button",(0,-.172,z),(.010,.007,.010),accent,body)
        else:
            for z in (.095,.18):
                def stripe(zz):
                    t=lim((zz-.08)/.25);return (zz,mix(.24,.205,t)+.003,mix(.17,.15,t)+.003,0)
                form("Woven stripe",(0,0,0),[stripe(z),stripe(z+.034)],accent,body)
    arms=[]; legs=[]; ankles=[]
    for s in (-1,1):
        arm=pivot(name+" shoulder "+str(s),(s*.212,0,.405),body)
        form("Sleeve",(s*.015,0,0),[(-.211,.067,.069,0),(-.202,.075,.076,0),(-.13,.081,.083,0),(-.056,.084,.086,0),(.013,.069,.074,0),(.038,.043,.052,0)],shirt,arm)
        cuff={"Nora":"FFC44F","Maya":"FFC554","Leo":"0D7775","Eli":"185D81","June":"D93C6D",
              "Sam":"FFF0B7","Tess":"F1D5A5","Ravi":"FFA552","Ben":"E68123","Kit":"EDBD70","Jo":"FAC692","Pip":"9BDEB9"}[style]
        form("Turned sleeve cuff",(s*.015,0,-.207),[(0,.074,.076,0),(.027,.078,.078,0)],cuff,arm)
        elbow=pivot(name+" elbow "+str(s),(s*.021,0,-.215),arm)
        form("Tapered forearm",(0,0,0),[(-.167,.044,.041,-.005),(-.143,.050,.046,0),
             (-.070,.061,.059,.004),(-.012,.056,.056,.004),(.027,.043,.045,0)],skin,elbow)
        ell("Palm",(0,-.006,-.175),(.061,.043,.060),skin,elbow)
        for finger in range(4):
            f=ell("Fingertip",(s*(-.038+.025*finger),-.012,-.211+.005*abs(1.3-finger)),(.018,.031,.037-.003*abs(finger-1)),skin,elbow)
            f.rotation_euler.y=s*(finger-1.4)*.045
        ell("Thumb",(-s*.047,-.031,-.169),(.025,.031,.044),skin,elbow)
        arms.append((arm,elbow))
        hip=pivot(name+" hip "+str(s),(s*.107,0,.715),root)
        form("Tailored trouser leg",(0,0,0),[(-.301,.083,.088,0),(-.285,.095,.103,0),(-.145,.103,.111,0),(-.040,.110,.120,.004),(.015,.085,.093,0)],pants,hip)
        knee=pivot(name+" knee "+str(s),(0,0,-.29),hip)
        if style=="Sam":ell("Calf",(0,0,-.139),(.064,.071,.160),skin,knee)
        else:form("Lower trouser leg",(0,0,0),[(-.265,.071,.078,0),(-.249,.077,.085,0),(-.124,.083,.089,.008),(-.024,.085,.092,0),(.026,.076,.077,0)],pants,knee)
        ell("Sock",(0,0,-.244),(.079,.085,.057),"F8EDD5",knee)
        ankle=pivot(name+" ankle "+str(s),(0,0,-.32),knee)
        ell("Sneaker",(0,-.046,-.003),(.09,.15,.077),shoes,ankle)
        ell("Sole",(0,-.052,-.047),(.094,.152,.026),"F0DFBF",ankle)
        for k in range(2):box("Lace",(0,-.114-k*.02,.041-k*.01),(.080,.014,.009),"F9F0D6",ankle,.003)
        ankles.append(ankle)
        legs.append((hip,knee))
    return dict(root=root,body=body,head=head,arms=arms,legs=legs,ankles=ankles,eyes=eyes,mouth=mouth,gasp=gasp)

def expression(person,t,beat,offset,linger=False):
    age=t-beat
    startle=ease(0,.15,age)*(1-.55*ease(.56,1.65,age))
    if not linger:startle*=1-ease(1.2,2.15,age)
    blink=max(0,1-abs(((t+offset)%3.53)-1.70)/.105)
    wince=ease(0,.09,age)*(1-ease(.11,.32,age))
    for eye in person['eyes']:eye.scale.z=1-.94*max(blink,wince)
    person['mouth'].scale=(max(.001,1-2*startle),)*3
    person['gasp'].scale=(max(.001,startle),)*3

def pose(person,loc,yaw,pitch=0,gaze=0,turn=0,stride=0,arms=None,legs=None,roll=0):
    for ankle in person['ankles']:ankle.rotation_euler.x=0
    person['root'].location=loc;person['root'].rotation_euler.z=rad(yaw)
    person['body'].rotation_euler=(rad(pitch),rad(roll),0)
    person['head'].rotation_euler=(rad(gaze),0,rad(turn))
    for i,(shoulder,elbow) in enumerate(person['arms']):
        swing,flex,spread=(arms[i] if arms else (stride*(1 if i==0 else -1)*.67,-15,5))
        shoulder.rotation_euler=(rad(swing),rad(spread*(1 if i==0 else -1)),0)
        elbow.rotation_euler=(rad(flex),0,0)
    for i,(hip,knee) in enumerate(person['legs']):
        a,b=legs[i] if legs else (stride*(-1 if i==0 else 1),max(0,(-1 if i==0 else 1)*stride*.65))
        hip.rotation_euler.x=rad(a);knee.rotation_euler.x=rad(b)
def transform(ob):
    m=Matrix.Translation(ob.location) @ ob.rotation_euler.to_matrix().to_4x4()
    return transform(ob.parent) @ m if ob.parent else m
def hand_point(person,i):
    return transform(person['arms'][i][1]) @ Vector((0,-.006,-.185))
def reach(person,i,world,amount,elbow_pole=None,end_point=None):
    if amount<=0:return
    arm,elbow=person['arms'][i]
    target=transform(arm.parent).inverted() @ Vector(world) - arm.location
    a=elbow.location.copy();b=Vector(end_point if end_point is not None else (0,-.006,-.185))
    axis=target.normalized();dist=lim(target.length,abs(a.length-b.length)+.001,a.length+b.length-.001)
    along=(a.length_squared-b.length_squared+dist*dist)/(2*dist)
    pole=Vector(elbow_pole or (-.65 if i==0 else .65,.60,-1))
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

def travel(t, keys):
    """Monotone cubic position with continuous speed across successive marks."""
    if t <= keys[0][0]: return keys[0][1]
    if t >= keys[-1][0]: return keys[-1][1]
    slopes = [(y1-y0)/(t1-t0) for (t0,y0),(t1,y1) in zip(keys,keys[1:])]
    tangents=[0.]
    for a,b in zip(slopes,slopes[1:]):
        tangents.append(2*a*b/(a+b) if a*b>0 else 0.)
    tangents.append(0.)
    for i,((a,x),(b,y)) in enumerate(zip(keys,keys[1:])):
        if t<=b:
            u=(t-a)/(b-a)
            return mix(x,y,u*u*(3-2*u))+(b-a)*(tangents[i]*u*(1-u)**2-tangents[i+1]*u*u*(1-u))

def foot_angles(forward, down):
    upper, lower = .29, .32
    distance=lim(math.hypot(forward,down),abs(upper-lower)+.001,upper+lower-.0002)
    knee=math.acos(lim((distance*distance-upper*upper-lower*lower)/(2*upper*lower),-1,1))
    hip=-math.atan2(forward,down)-math.atan2(lower*sin(knee),upper+lower*cos(knee))
    return (math.degrees(hip),math.degrees(knee))

def gait(distance,weight=1,grade=0,phase_offset=0):
    """Place each ankle over a stationary footprint during its support phase."""
    cycle=.89
    phase=(distance/cycle+phase_offset)%1
    hip_height=.653-.022*cos(4*pi*(phase-.045))
    legs=[];ankles=[]
    for side in (0,.5):
        u=(phase+side)%1
        swing=lim((u-.59)/.41)
        fore=cycle*(.295-u+swing**3*(10-15*swing+6*swing*swing))
        lift=.122*sin(pi*swing)**1.35
        hip,knee=foot_angles(fore,hip_height-.073-fore*grade-lift)
        legs.append((hip*weight,knee*weight))
        ankles.append((-hip-knee+9*sin(2*pi*swing))*weight)
    return (hip_height-.715)*weight-.032*(1-weight),legs,ankles,27*sin(2*pi*phase)*weight

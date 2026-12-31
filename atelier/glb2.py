# Allège un personnage KayKit : garde le corps et son squelette, retire animations et armes tenues en main.
import struct,json,base64,sys
def allege(src,dst,sans=(),apres=None):
    d=open(src,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:];N=j['nodes'];ote=set()
    def vide(i):
        ote.add(i)
        for c in N[i].get('children',[]):vide(c)
    for i,x in enumerate(N):
        if x['name'].startswith('handslot'):
            for c in x.get('children',[]):vide(c)
            x.pop('children',None)
        if x['name'] in sans:vide(i)
    for x in N:
        if 'children' in x:x['children']=[c for c in x['children'] if c not in ote]
        if x.get('children')==[]:x.pop('children')
    for i in ote:N[i].pop('mesh',None);N[i].pop('skin',None);N[i].pop('children',None)
    for s in j['scenes']:s['nodes']=[i for i in s['nodes'] if i not in ote]
    j.pop('animations',None)
    print(src.split('/')[-1],[N[i]['name'] for i in range(len(N)) if 'mesh' in N[i]])
    um=sorted({x['mesh'] for x in N if 'mesh' in x});mm={o:i for i,o in enumerate(um)};j['meshes']=[j['meshes'][o] for o in um]
    for x in N:
        if 'mesh' in x:x['mesh']=mm[x['mesh']]
    if apres:apres(j)
    ua=set()
    for m in j['meshes']:
        for p in m['primitives']:ua|=set(p['attributes'].values());ua.add(p['indices'])
    for s in j['skins']:ua.add(s['inverseBindMatrices'])
    ua=sorted(ua);ma={o:i for i,o in enumerate(ua)};j['accessors']=[j['accessors'][o] for o in ua]
    for m in j['meshes']:
        for p in m['primitives']:p['attributes']={k:ma[v] for k,v in p['attributes'].items()};p['indices']=ma[p['indices']]
    for s in j['skins']:s['inverseBindMatrices']=ma[s['inverseBindMatrices']]
    uv=sorted({a['bufferView'] for a in j['accessors']}|{i['bufferView'] for i in j.get('images',[]) if 'bufferView' in i});mv={o:i for i,o in enumerate(uv)};out=b'';V=[]
    from PIL import Image;import io
    im={i['bufferView']:i for i in j.get('images',[])}
    for o in uv:
        v=dict(j['bufferViews'][o]);q=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        if o in im:
            t=Image.open(io.BytesIO(q)).convert('RGB');t.thumbnail((512,512));f=io.BytesIO();t.save(f,'PNG',optimize=True);q=f.getvalue();im[o]['mimeType']='image/png'
        while len(out)%4:out+=b'\0'
        v['byteOffset']=len(out);v['byteLength']=len(q);out+=q;V.append(v)
    j['bufferViews']=V
    for a in j['accessors']:a['bufferView']=mv[a['bufferView']]
    for i in j.get('images',[]):i['bufferView']=mv[i['bufferView']]
    while len(out)%4:out+=b'\0'
    j['buffers']=[{'byteLength':len(out)}];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);g=struct.pack('<III',0x46546C67,2,28+len(J)+len(out))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(out),0x004E4942)+out
    open(dst,'w').write(base64.b64encode(g).decode());print('  ',len(g)//1000,'ko')
K='/home/claude/kaykit/addons/kaykit_character_pack_adventures/Characters/gltf/';D='/home/claude/survivor/modeles/'
allege(K+'Mage.glb',D+'hmage.txt');allege(K+'Rogue_Hooded.glb',D+'hombre.txt')
# Brann : on ne garde que le squelette (et une jambe, cachée, qui le porte) ; ses volumes viennent de brann.py
def nu(j):
    for m in j['meshes']:
        for p in m['primitives']:p.pop('material',None);p['attributes'].pop('TEXCOORD_0',None)
    for k in('materials','textures','images','samplers'):j.pop(k,None)
allege(K+'Barbarian.glb',D+'squelette.txt',('Barbarian_Hat','Barbarian_Cape','Barbarian_ArmLeft','Barbarian_ArmRight','Barbarian_Body','Barbarian_Head','Barbarian_LegRight'),nu)

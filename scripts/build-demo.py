import re,base64
def rd(p):return open(p).read()
order=['core/utils','core/state','data/catalog','data/vehicles','data/chat','data/shops','data/reels','data/products','data/services','components/ui','views/pieces','views/services','views/home','views/list','views/detail','views/auth','views/space','views/sell','views/sell-product','views/media','views/admin','views/feed','views/messages','views/credit','views/marques','views/diagnostic','views/imagesearch','views/tools','core/router','core/feed','core/products','core/media','data/places','core/loc','core/chatui','core/imgsearch','core/rows','core/sellform','core/theme','core/geo','data/delivery','core/map','core/tools','core/showroom','core/forms','main']

# --- contrôle : en démo tous les modules partagent la même portée ; un nom en double ou un alias d'import casse tout
import collections
_seen=collections.defaultdict(list)
for _m in order:
    _t=re.sub(r'^import .*$','',rd(f'public/js/{_m}.js'),flags=re.M)
    for _x in re.finditer(r'^(?:export\s+)?(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)',_t,flags=re.M): _seen[_x.group(1)].append(_m)
    _imp=re.findall(r'^import \{[^}]*\bas\b[^}]*\}.*$',rd(f'public/js/{_m}.js'),flags=re.M)
    assert all('config.js' in _i for _i in _imp), f"alias d'import interdit dans {_m} : {_imp}"
_dup={k:v for k,v in _seen.items() if len(v)>1}
assert not _dup, f"noms déclarés dans plusieurs modules (conflit dans la démo) : {_dup}"
js=''
for m in order:
    t=rd(f'public/js/{m}.js')
    t=re.sub(r'^import .*$','',t,flags=re.M);t=re.sub(r'^try \{ const m = await import.*$','',t,flags=re.M);t=re.sub(r'^export ','',t,flags=re.M)
    js+=f'\n// ---- {m}\n'+t
js=js.replace('${hasLogo(n) ? `<img src="assets/brands/${slug(n)}.png" alt="" loading="${c.includes(\'lgm\') ? \'lazy\' : \'eager\'}">` : \'\'}','${BL[slug(n)] ? `<img src="${BL[slug(n)]}" alt="">` : \'\'}')  # démo : logos intégrés
js=js.replace('src="assets/hero.jpg"','src="${IMG.hero}"')
js=re.sub(r"'assets/([\w-]+)\.(?:jpg|png)'",lambda m:'IMG["%s"]'%m.group(1),js)
assert 'assets/' not in js
imgs={n:'data:image/jpeg;base64,'+base64.b64encode(open(f'public/assets/{n}.jpg','rb').read()).decode() for n in ['hero','prado','merc','bmw','def','interior','interior-2','interior-3','prado-large','prado-rouge','merc-bleu','merc-argent','bmw-rouge','def-vert','def-blanc']}
imgs.update({n:'data:image/png;base64,'+base64.b64encode(open(f'public/assets/{n}.png','rb').read()).decode() for n in ['cat-voiture','cat-electrique','cat-moto','cat-autobus','cat-semi','cat-remorque']})
imgs.update({'mask-'+n:'data:image/png;base64,'+base64.b64encode(open(f'public/assets/mask-{n}.png','rb').read()).decode() for n in ['prado','merc','bmw','def']})
import glob,os
BL={os.path.basename(f)[:-4]:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob('public/assets/brands/*.png')}
pre='const BL='+str(BL).replace("'",'"')+';\nconst U="",K="",WA="242060000000",DEMO=true,ADMIN_PATH="ntessa";\nconst IMG='+str(imgs).replace("'",'"')+';\n'
css=''.join(rd(f'public/css/{n}.css') for n in ['tokens','layout','components','dark'])
css+='''
.btn.w{background:#fff;color:#0b1a30}
'''
h=rd('public/index.html')
h=re.sub(r'<link rel="stylesheet" href="css/tokens.css">.*?components.css">','<style>'+css+'</style>',h,flags=re.S)
h=h.replace('<script type="module" src="js/main.js"></script>','<script type="module">'+pre+js+'</script>')
open('/mnt/user-data/outputs/autoline-demo.html','w').write(h);print(len(h)//1024,'KB')
# --- garde-fou : le script de la démo doit être valide (un nom en double ou une erreur de syntaxe l'empêcherait de démarrer)
import subprocess,tempfile
_s=re.search(r'<script type="module">(.*?)</script>',h,re.S).group(1)
with tempfile.NamedTemporaryFile('w',suffix='.mjs',delete=False) as _f: _f.write(_s)
_r=subprocess.run(['node','--check',_f.name],capture_output=True,text=True)
assert _r.returncode==0, 'Démo invalide : '+_r.stderr[-600:]
print('Démo : script valide')

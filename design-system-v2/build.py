#!/usr/bin/env python3
"""Read the prototype; write only this design-system copy. No site build or network calls."""
from pathlib import Path
from collections import defaultdict,Counter
import re,json,html,hashlib,math,difflib
ROOT=Path(__file__).resolve().parent.parent
OUT=Path(__file__).resolve().parent
LAYOUT_SOURCE=__import__('subprocess').check_output(['node',str(ROOT/'scripts/read-layout.mjs')],cwd=ROOT,text=True)
__import__('subprocess').run(['node',str(ROOT/'scripts/site-typography.mjs'),'--sync'],cwd=ROOT,check=True)
def write(path,text):
 p=OUT/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text,encoding='utf-8')
def dump(path,obj):write(path,json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def location(file,line):return f'[{file}:{line}](../{file}#L{line})'
# Audit all requested HTML files and supplementary component styles used by the current build.
files=[ROOT/'src/frame.html',*sorted((ROOT/'reference').glob('*.html')),*sorted((ROOT/'src/components').glob('*.css'))]
colors=defaultdict(list);decls=defaultdict(list);motions=defaultdict(list);keyframes=defaultdict(list)
source_records=[]
for path in files:
 raw=LAYOUT_SOURCE if path==ROOT/'src/frame.html' else path.read_text();name=str(path.relative_to(ROOT));source_records.append({'file':name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
 blocks=[]
 if path.suffix=='.css':blocks=[(raw,0)]
 else:
  blocks=[(m.group(1),m.start(1)) for m in re.finditer(r'<style\b[^>]*>([\s\S]*?)</style>',raw,re.I)]
  blocks += [(m.group(2),m.start(2)) for m in re.finditer(r'\bstyle=([\"\'])(.*?)\1',raw,re.S)]
 for css,offset in blocks:
  # Remove embedded data URIs while retaining offsets and line numbers.
  clean=re.sub(r'data:[^\s\"\')]+',lambda m:' '*len(m.group()),css)
  clean=re.sub(r'/\*[\s\S]*?\*/',lambda m:''.join('\n' if c=='\n' else ' ' for c in m.group()),clean)
  for m in re.finditer(r'(?<![\w-])(?:#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)|hsla?\([^)]*\))',clean):
   line=raw.count('\n',0,offset+m.start())+1;val=m.group().lower();colors[val].append({'file':name,'line':line})
  for m in re.finditer(r'([\w-]+)\s*:\s*([^;{}]+)(?:;|(?=\}))',clean):
   prop=m.group(1);val=m.group(2).strip();line=raw.count('\n',0,offset+m.start())+1
   decls[prop].append({'value':val,'file':name,'line':line})
  for m in re.finditer(r'@keyframes\s+([\w-]+)',clean):keyframes[m.group(1)].append({'file':name,'line':raw.count('\n',0,offset+m.start())+1})
  for m in re.finditer(r'(?<![\w.])(?:\d*\.)?\d+(?:ms|s)\b|cubic-bezier\([^)]*\)',clean):motions[m.group()].append({'file':name,'line':raw.count('\n',0,offset+m.start())+1,'source':'css'})
 # Also inventory literal JS palette values and inline SVG fill/stroke colors.
 # Avoid counting CSS blocks twice, encoded images, links/IDs and selector strings.
 masked=re.sub(r'data:[^\s\"\')`]+',lambda m:' '*len(m.group()),raw)
 masked=re.sub(r'/\*[\s\S]*?\*/|<!--[\s\S]*?-->',lambda m:''.join('\n' if c=='\n' else ' ' for c in m.group()),masked)
 for m in re.finditer(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)|hsla?\([^)]*\)',masked):
  if any(offset<=m.start()<offset+len(css) for css,offset in blocks):continue
  before=masked[max(0,m.start()-100):m.start()];after=masked[m.end():m.end()+1]
  if m.group().startswith('#'):
   if not before or before[-1] not in '\"\'`' or after not in '\"\'`':continue
   if re.search(r'(?:href|id)=[\"\']$',before) or re.search(r'(?:querySelector(?:All)?|closest|matches|getElementById)\([^)]*$',before):continue
  colors[m.group().lower()].append({'file':name,'line':raw.count('\n',0,m.start())+1,'source':'JS / SVG literal'})
 # JavaScript animation declarations, separate from CSS to retain conditional expressions.
 for m in re.finditer(r'\bduration\s*:\s*([^,}\n]+)|\beasing\s*:\s*([\"\'])(.*?)\2',raw):
  value=(m.group(1) or m.group(3)).strip();motions[value].append({'file':name,'line':raw.count('\n',0,m.start())+1,'source':'js'})
# Preserve exhaustive machine-readable ledgers (including every occurrence).
dump('reports/source-inventory.json',source_records);dump('reports/colors.json',colors);dump('reports/declarations.json',decls);dump('reports/motion.json',{'values':motions,'keyframes':keyframes})
def refs(entries):
 counts=Counter((e['file'],e['line']) for e in entries)
 return '; '.join(f'{location(f,l)}'+(f' ×{n}' if n>1 else '') for (f,l),n in counts.items())
def table_prop(prop):
 values=defaultdict(list)
 for e in decls.get(prop,[]):values[e['value']].append(e)
 return '\n'.join(f'| `{v.replace(chr(124),"&#124;")}` | {len(es)} | {refs(es)} |' for v,es in sorted(values.items()))
# Tokens: DTCG 2025.10 typed objects; aliases remain references throughout layers.
tokens={};flat={}
def tok(path,typ,value,description='',ext=None):
 cur=tokens
 for key in path.split('.')[:-1]:cur=cur.setdefault(key,{})
 obj={'$type':typ,'$value':value}
 if description:obj['$description']=description
 if ext:obj['$extensions']={'gg.css':ext}
 cur[path.split('.')[-1]]=obj;flat[path]=obj
 return '{'+path+'}'
def alias(path,typ,target,description=''):return tok(path,typ,'{'+target+'}',description)
def dim(path,n):return tok(path,'dimension',{'value':n,'unit':'px'})
def color(path,h):
 h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in (0,2,4)];return tok(path,'color',{'colorSpace':'srgb','components':v,'alpha':1,'hex':'#'+h})
def rgba(path,h,a):
 h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in (0,2,4)];return tok(path,'color',{'colorSpace':'srgb','components':v,'alpha':a})
# "hex" is metadata, not an extra DTCG color member.
neutral={0:'ffffff',50:'f5f6f3',100:'eceeea',200:'c9ceca',300:'a3a7a3',400:'909790',500:'747b75',600:'646c65',700:'363937',750:'2a2c2b',800:'232524',850:'202221',900:'181919',950:'161717',1000:'101111'}
for k,v in neutral.items():
 color('gg.color.neutral.'+str(k),v)
 obj=flat['gg.color.neutral.'+str(k)];h=obj['$value'].pop('hex');obj['$extensions']={'gg.css':{'hex':h}}
for group,vals in {'gold':{'300':'f1dc9c','500':'c9a24a','700':'8f6e22'},'status':{'design':'7fd6ea','review':'b7a6f0','approve':'e3c46e','done':'93c47d','late':'ec7b63','info':'7fd6ea'},'brand':{'navy':'0c2266','blueprint':'051d4b','mist':'f3f7ff','yellow':'efb941'},'slate':{'200':'e3e5e9','400':'b5bac3','500':'8a909b'}}.items():
 for k,v in vals.items():
  path='gg.color.'+group+'.'+k;color(path,v);h=flat[path]['$value'].pop('hex');flat[path]['$extensions']={'gg.css':{'hex':h}}
for name,base,a in [('gold','gg.color.gold.500',.12),('scrim','gg.color.neutral.1000',.82),('hover','gg.color.neutral.100',.08),('clear','gg.color.neutral.0',0)]:
 val=dict(flat[base]['$value']);val['alpha']=a;tok('gg.color.alpha.'+name,'color',val)
for i in range(0,33):dim('gg.space.'+str(i),i*4)
for i in range(34,79,2):dim('gg.space.'+str(i),i*4)
for name,n in {'null':0,'4':4,'8':8,'12':12,'16':16,'20':20,'24':24,'32':32,'full':999}.items():dim('gg.radius.'+name,n)
for name,v in {'display':['Code Pro Black LC','Manrope','Arial','sans-serif'],'sans':['Manrope','Arial','sans-serif'],'mono':['IBM Plex Mono','ui-monospace','Menlo','monospace']}.items():tok('gg.font.family.'+name,'fontFamily',v)
tok('gg.font.display.tracking.large','string','.025em','Code Pro Black LC: títulos grandes e caixa alta.')
tok('gg.font.display.tracking.text','string','.03em','Code Pro Black LC: títulos em caixa mista e destaques menores.')
tok('gg.font.display.word.spacing','string','.02em','Separação óptica entre palavras na Code Pro Black LC.')
tok('gg.font.family.handwritten','fontFamily',['Caveat','Segoe Print','Bradley Hand','cursive'])
for n in [10,11,12,13,14,15,16,17,18,20,22,24,28,32,40,48,56,64,72,84,96]:dim('gg.font.size.'+str(n),n)
for name,n in {'regular':400,'medium':500,'bold':700}.items():tok('gg.font.weight.'+name,'fontWeight',n)
for name,n in {'tight':.92,'heading':1.08,'label':1.3,'body':1.5}.items():tok('gg.font.leading.'+name,'number',n)
for name,n in {'none':0,'display':-3.08,'heading':-.88,'label':1.32}.items():dim('gg.font.tracking.'+name,n)
for name,n in {'instant':0,'fast':150,'base':250,'field':450,'soft':500,'return':650,'enter':800,'slow':1000,'stagger':80,'toast':4000}.items():tok('gg.duration.'+name,'duration',{'value':n,'unit':'ms'})
for name,value in {'soft':[.16,1,.3,1],'pop':[.22,1.28,.36,1],'out':[.55,0,.75,.2],'route':[.65,0,.35,1],'linear':[0,0,1,1]}.items():tok('gg.ease.'+name,'cubicBezier',value)
for name,n in {'none':0,'hairline':1,'focus':2,'outlineOffset':4}.items():dim('gg.border.'+name,n)
for name,n in {'base':0,'raised':1,'sticky':20,'buybar':30,'popover':40,'overlay':50,'toast':60,'tooltip':70}.items():tok('gg.layer.'+name,'number',n)
for name,n in {'zero':0,'disabled':1,'half':.5,'full':1,'cols':12,'scalePressed':.98,'scaleEnter':1.03,'progress':.64}.items():tok('gg.number.'+name,'number',n)
for name,n in {'sm':560,'md':900,'lg':1280}.items():dim('gg.breakpoint.'+name,n)
for name,n in {'container':1440,'reading':720,'sidebar':240,'drawer':480,'dialog':800,'matrixCell':224,'controlMin':44,'icon':20,'iconSm':16,'avatarSm':32,'avatarMd':40,'avatarLg':56,'buttonSm':44,'buttonMd':56,'buttonLg':64,'circleSm':28,'circleMd':36,'circleLg':48,'field':64,'textarea':160,'buybar':96,'header':80,'tooltip':256,'preview':160,'chart':96,'skeleton':80,'rowSm':40,'rowMd':48,'rowLg':56}.items():dim('gg.size.'+name,n)
for name,n in {'zero':0,'full':100,'half':50,'near':98,'inset':4,'labelShift':-11,'enter':18,'arrowTurn':45,'skeletonStart':-100,'skeletonEnd':100}.items():tok('gg.geometry.'+name,'number',n)
for name,blur,dy,alpha in [('sm',16,4,.18),('md',40,12,.32),('lg',80,24,.5)]:
 c=dict(flat['gg.color.neutral.1000']['$value']);c['alpha']=alpha
 tok('gg.shadow.'+name,'shadow',{'color':c,'offsetX':{'value':0,'unit':'px'},'offsetY':{'value':dy,'unit':'px'},'blur':{'value':blur,'unit':'px'},'spread':{'value':0,'unit':'px'}})
for path,target in {'bg.page':'gg.color.neutral.900','bg.surface':'gg.color.neutral.800','bg.raised':'gg.color.neutral.750','text.primary':'gg.color.neutral.100','text.secondary':'gg.color.neutral.300','text.disabled':'gg.color.neutral.400','border.default':'gg.color.neutral.700','border.strong':'gg.color.neutral.500','accent':'gg.color.gold.500','accent.subtle':'gg.color.alpha.gold','focus':'gg.color.neutral.100'}.items():alias('color.'+path,'color',target)
for status in ['design','review','approve','done','late','info']:alias('color.status.'+status,'color','gg.color.status.'+status)
for name,size,leading,weight,tracking,family in [('display.xl',96,.92,400,-5.28,'display'),('display.lg',72,.92,400,-3.96,'display'),('display.md',56,.95,400,-3.08,'display'),('display.sm',40,1.03,400,-1.8,'display'),('heading.lg',32,1.08,400,-1.28,'display'),('heading.md',24,1.2,400,-.72,'display'),('heading.sm',20,1.3,500,-.4,'display'),('body.lg',17,1.5,400,0,'sans'),('body.md',16,1.5,400,0,'sans'),('body.sm',14,1.5,400,0,'sans'),('body.xs',13,1.5,400,0,'sans'),('label',11,1.3,500,1.32,'mono')]:
 tok('type.'+name,'typography',{'fontFamily':'{gg.font.family.'+family+'}','fontSize':'{gg.font.size.'+str(size)+'}','fontWeight':weight,'lineHeight':leading,'letterSpacing':{'value':round(size*.03,3) if family=='display' else tracking,'unit':'px'}})
# Fluid CSS is metadata. The typed typography remains an importable Figma size.
for name,minimum,vw,maximum in [('xl',48,5.6,96),('lg',40,5,72),('md',32,4.5,56),('sm',28,3.2,40)]:flat['type.display.'+name]['$extensions']={'gg.css':{'fluid':{'min':minimum,'vw':vw,'max':maximum}}}
for name,duration,easing in [('soft','soft','soft'),('pop','base','pop'),('out','fast','out')]:alias('motion.'+name+'.duration','duration','gg.duration.'+duration);alias('motion.'+name+'.easing','cubicBezier','gg.ease.'+easing)
alias('surface.summary.bg','color','gg.color.brand.blueprint','Fundo do resumo de Describe it: mesmo navy blueprint do site.')
alias('cad.guide','color','gg.color.brand.yellow','Arestas do hover em fundo escuro: mesma cor do cursor.')
alias('cad.guideOnLight','color','gg.color.brand.navy','Arestas do hover em fundo claro: mesma cor do cursor.')
color('cad.focus','f2f1ed')
color('cad.dimension.color','85847f')
color('cad.split.red','ff2b3d')
color('cad.split.cyan','19e3ff')
dim('cad.corner.arm.hover',14)
dim('cad.corner.arm.focus',16)
dim('cad.corner.stroke.hover',1.5)
dim('cad.corner.stroke.focus',2)
tok('cad.split.offset','dimension',{'value':.06,'unit':'em'})
tok('motion.cad.ease','cubicBezier',[.25,.1,.25,1])
tok('cad.font.pixel.family','fontFamily',['Doto'])
tok('cad.font.pixel.weight','fontWeight',800)
tok('motion.cad.enter.opacity','duration',{'value':200,'unit':'ms'})
tok('motion.cad.enter.transform','duration',{'value':250,'unit':'ms'})
tok('motion.cad.enter.easing','cubicBezier',[.2,.7,.2,1])
tok('motion.cad.decode.duration','duration',{'value':420,'unit':'ms'})
tok('motion.cad.press-in.duration','duration',{'value':80,'unit':'ms'})
tok('motion.cad.press-out.duration','duration',{'value':180,'unit':'ms'})
tok('motion.cad.press-out.easing','cubicBezier',[.2,.7,.2,1])
alias('button.disabled.primary.bg','color','gg.color.slate.200')
alias('button.disabled.primary.text','color','gg.color.slate.500')
alias('button.disabled.primary.circle.bg','color','gg.color.slate.400')
alias('button.disabled.primary.circle.text','color','gg.color.neutral.0')
rgba('button.disabled.outline.border','ffffff',.24)
for path,typ,target in [
('button.primary.bg','color','gg.color.neutral.0'),('button.primary.text','color','gg.color.brand.navy'),('button.circle.bg','color','gg.color.brand.navy'),('button.circle.text','color','gg.color.neutral.0'),('button.accent.bg','color','gg.color.brand.yellow'),('button.accent.text','color','gg.color.brand.navy'),('button.accent.circle.bg','color','gg.color.brand.navy'),('button.accent.circle.text','color','gg.color.neutral.0'),('button.ring.color','color','gg.color.brand.navy'),('button.brand.ring','color','gg.color.neutral.0'),('button.accent.ring','color','gg.color.neutral.0'),('button.disabled.ring','color','gg.color.neutral.0'),('button.brand.bg','color','gg.color.brand.navy'),('button.brand.text','color','gg.color.neutral.0'),('button.brand.circle.bg','color','gg.color.neutral.0'),('button.brand.circle.text','color','gg.color.brand.navy'),('button.ghost.border','color','color.border.strong'),('field.bg','color','color.bg.surface'),('field.border.default','color','color.border.strong'),('field.border.focus','color','color.focus'),('field.border.error','color','color.status.late'),('field.border.success','color','color.status.done'),('field.radius','dimension','gg.radius.12'),('field.label.duration','duration','gg.duration.field'),('overlay.scrim','color','gg.color.alpha.scrim'),('buybar.bg','color','color.bg.raised'),('skeleton.base','color','color.bg.raised'),('skeleton.highlight','color','color.border.default')]:alias(path,typ,target)
# Admin mode overrides semantic density/surfaces only. No primitive duplication.
for path,target in {'color.bg.page':'gg.color.neutral.950','color.bg.surface':'gg.color.neutral.850','color.bg.raised':'gg.color.neutral.800'}.items():alias('admin.'+path,'color',target)
for mode in ['site','admin']:
 alias(('admin.' if mode=='admin' else '')+'density.control','dimension','gg.size.buttonSm' if mode=='admin' else 'gg.size.buttonMd')
 alias(('admin.' if mode=='admin' else '')+'density.gap','dimension','gg.space.3' if mode=='admin' else 'gg.space.4')
 alias(('admin.' if mode=='admin' else '')+'density.body','dimension','gg.font.size.14' if mode=='admin' else 'gg.font.size.16')
 alias(('admin.' if mode=='admin' else '')+'density.gutter','dimension','gg.space.4' if mode=='admin' else 'gg.space.8')
tok('gg.number.labelScale','number',.7)
tok('gg.geometry.turn','number',360)
for name,n in [('third',4),('half',6)]:tok('gg.grid.'+name,'number',n)
for name,n in [('editorialLead',5),('editorialBody',7)]:tok('gg.grid.'+name,'number',n,ext={'unit':'fr'})
alias('density.circle','dimension','gg.size.circleMd')
alias('admin.density.circle','dimension','gg.size.circleSm')
# Site colour registry is the editable source shared by every compiled UI asset.
_site_registry=json.loads((OUT/'tokens/site-colors.json').read_text())
_site_source_map={};_site_values={}
def _site_walk(node,prefix=''):
 for key,value in node.items():
  if key.startswith('$'):continue
  path=(prefix+'.' if prefix else '')+key
  if '$value' in value:
   _site_values[path]=value
   original=value.get('$extensions',{}).get('gg.site',{}).get('sourceRGBA')
   if original is not None:_site_source_map[tuple(original)]=path
  else:_site_walk(value,path)
_site_walk(_site_registry)
for _path,_obj in list(flat.items()):
 _v=_obj.get('$value')
 if _obj.get('$type')=='color' and isinstance(_v,dict):
  _key=tuple(round(c*255) for c in _v['components'])+(round(_v.get('alpha',1),6),)
  if _key in _site_source_map:_obj['$value']='{'+_site_source_map[_key]+'}'
for _legacy,_semantic in {'surface.summary.bg':'surface.summary','button.brand.bg':'action.brand','button.circle.bg':'action.brand','button.accent.bg':'action.accent','button.brand.text':'text.on-dark','button.primary.text':'text.on-light','cad.guide':'cad.corners'}.items():
 if _legacy in flat:flat[_legacy]['$value']='{site.semantic.'+_semantic+'}'
for _path,_obj in _site_values.items():
 _cur=tokens
 for _key in _path.split('.')[:-1]:_cur=_cur.setdefault(_key,{})
 _cur[_path.split('.')[-1]]=_obj;flat[_path]=_obj

# DTCG cannot make color.accent both a token and a group. Keep the public CSS
# name --gg-color-accent, and serialize the base value as color.accent.$root.
accent=tokens['color']['accent'];accent_root={k:v for k,v in accent.items() if k.startswith('$')}
tokens['color']['accent']={'$root':accent_root,'subtle':accent['subtle']}
flat['color.accent.$root']=accent_root;del flat['color.accent']
tokens['$extensions']={'gg':{'version':'1.0.0','format':'DTCG 2025.10','modeContract':'admin group is a semantic override set; see README for Tokens Studio sets.'}}
_layout_typography=json.loads((OUT/'tokens/site-typography.json').read_text())
for _name,_obj in _layout_typography['siteTypography'].items():
 tok('siteTypography.'+_name,_obj['$type'],_obj['$value'],_obj.get('$description',''))
 flat['siteTypography.'+_name]['$extensions']=_obj.get('$extensions',{})
dump('tokens/tokens.json',tokens)
def var(path):return '--gg-'+re.sub(r'([A-Z])',lambda m:'-'+m.group().lower(),path.removesuffix('.$root').removeprefix('gg.').replace('.','-'))
def ref(s):return 'var('+var(s[1:-1])+')' if isinstance(s,str) and re.fullmatch(r'\{[^}]+\}',s) else None
def css_value(v,typ):
 if ref(v):return ref(v)
 if typ in ['dimension','duration']:return str(v['value'])+v['unit']
 if typ=='color':
  c=v['components'];return f'rgb({round(c[0]*255)} {round(c[1]*255)} {round(c[2]*255)} / {v.get("alpha",1)})'
 if typ=='fontFamily':return ','.join(x if x in ['sans-serif','monospace','ui-monospace'] else '"'+x+'"' for x in (v if isinstance(v,list) else [v]))
 if typ=='cubicBezier':return 'cubic-bezier('+','.join(map(str,v))+')'
 if typ=='shadow':return ' '.join(css_value(v[k],'dimension') for k in ['offsetX','offsetY','blur','spread'])+' '+css_value(v['color'],'color')
 return str(v)
def declarations(path,obj):
 typ=obj['$type'];value=obj['$value'];key=var(path)
 if path.startswith('site.alpha.'):
  base=obj['$extensions']['gg.site']['base'];return [f"  {key}: color-mix(in srgb, var({var(base)}) {value.get('alpha',1)*100:g}%, transparent);"]
 if typ=='typography':
  out=[]
  for part,subtype in [('fontFamily','fontFamily'),('fontSize','dimension'),('fontWeight','fontWeight'),('lineHeight','number'),('letterSpacing','dimension')]:
   suffix=re.sub(r'([A-Z])',lambda m:'-'+m.group().lower(),part);val=css_value(value[part],subtype)
   if part=='fontSize' and obj.get('$extensions',{}).get('gg.css',{}).get('fluid'):
    fluid=obj['$extensions']['gg.css']['fluid'];val=f'clamp({fluid["min"]}px,{fluid["vw"]}vw,{fluid["max"]}px)'
   if part=='letterSpacing' and obj.get('$extensions',{}).get('gg.css',{}).get('fluid'):
    size=flat[value['fontSize'][1:-1]]['$value']['value'];val=str(round(value['letterSpacing']['value']/size,6))+'em'
   out.append(f'  {key}-{suffix}: {val};')
  return out
 return [f'  {key}: {css_value(value,typ)}'+obj.get('$extensions',{}).get('gg.css',{}).get('unit','')+';']
css=['/* Generated from tokens.json by build.py. Do not edit this file by hand. */',':root {']
for path,obj in flat.items():
 if not path.startswith('admin.'):css+=declarations(path,obj)
css+=['}', '[data-gg-mode="admin"] {']
for path,obj in flat.items():
 if path.startswith('admin.'):css+=declarations(path.removeprefix('admin.'),obj)
css+=['}'];write('tokens/tokens.css','\n'.join(css)+'\n')
# Audit report, with complete ledgers rather than a curated-only sample.
parts=['# Auditoria GG — inventário e proposta de normalização','', 'Esta auditoria é somente leitura. As decisões abaixo são propostas para a biblioteca isolada; não foram aplicadas ao site. Data: 01/11/2026.','',f'Escopo obrigatório: `src/frame.html` e {len(list((ROOT/"reference").glob("*.html")))} arquivos `reference/*.html`. Complemento: todos os CSS de `src/components/`, que contêm componentes atuais incorporados pelo build.','', '## Método e limites','', 'São contadas ocorrências literais de cor em `<style>`, atributos `style`, CSS externo e literais JS/SVG fora desses blocos. IDs, links e argumentos de seletores não são cores. Data URIs e comentários são excluídos; cores escondidas em bitmaps/SVG base64 não são tokens de UI. Referências `var()` estão no inventário de declarações, não são contadas como novas cores. Durações/easings de JavaScript são listados separadamente como expressões. Contagens são de código, não de pixels ou instâncias em runtime. Shorthands `font`, `border`, `transition` e `animation` são mantidos íntegros para não inferir valores incorretos.','', 'Todos os arquivos e hashes: [source-inventory.json](reports/source-inventory.json). Valores e ocorrências completas: [colors.json](reports/colors.json), [declarations.json](reports/declarations.json), [motion.json](reports/motion.json).','', '## Cores — todos os valores usados','', '| Valor literal | Ocorrências | Arquivo e linha |','|---|---:|---|']
parts += [f'| `{v}` | {len(es)} | {refs(es)} |' for v,es in sorted(colors.items(),key=lambda x:(-len(x[1]),x[0]))]
parts += ['', '### Famílias quase duplicadas', '', '| Família | Literais encontrados | Proposta |','|---|---|---|']
for title,vals,target in [('Página escura',['#141515','#161717','#171a17','#181919','#191b1a','#1a1b1b'],'site #181919; admin #161717'),('Superfície',['#1e2020','#202221','#202420','#232524','#242724'],'site #232524; admin #202221'),('Elevada',['#262827','#2a2c2b','#2c2e2d'],'site #2a2c2b; admin #232524'),('Texto',['#fff','#ffffff','#eceeea','#eef0ed'],'#eceeea, salvo mídia clara e superfícies inversas'),('Muted/dim',['#a3a7a3','#adb3ad','#b7bdb7','#6c706c','#5b5f5c'],'secundário #a3a7a3; disabled legível #909790')]:parts.append(f'| {title} | '+', '.join(f'`{v}` ({len(colors.get(v,[]))})' for v in vals)+f' | {target} |')
parts += ['','## Tipografia — famílias, dimensões e métricas','']
for prop in ['font-family','font','font-size','font-weight','line-height','letter-spacing']:
 parts += ['### '+prop,'','| Valor (inclui clamp e shorthand) | Ocorrências | Fontes |','|---|---:|---|',table_prop(prop),'']
parts += ['## Espaçamento, raios, sombras, bordas, z-index','']
for prop in sorted(k for k in decls if k.startswith(('padding','margin','border','outline','gap','row-gap','column-gap')) or k in ['box-shadow','text-shadow','z-index']):
 parts += ['### '+prop,'','| Valor | Ocorrências | Fontes |','|---|---:|---|',table_prop(prop),'']
parts += ['## Motion — durações e easings','', '| Valor / expressão | Ocorrências | Fontes |','|---|---:|---|']+[f'| `{v.replace(chr(124),"&#124;")}` | {len(es)} | {refs(es)} |' for v,es in sorted(motions.items())]
parts+=['','### Keyframes','', '| Nome | Fontes |','|---|---|']+[f'| `{k}` | {refs(es)} |' for k,es in sorted(keyframes.items())]
# Filled with component evidence after manifest construction.
AUDIT_PARTS=parts
# Components are curated from the inventory, not inferred solely by class names.
SHARED_COMPONENTS=json.loads((OUT/'shared/components.json').read_text())['components']
components=[]
def component(id,name,variants,sizes,states,slots,usage,avoid,keyboard,aria,motion='soft',pattern='',sources=()):
 evidence=[]
 for f in files:
  if sources and not any(x in str(f.relative_to(ROOT)) for x in sources):continue
  text=LAYOUT_SOURCE if f==ROOT/'src/frame.html' else f.read_text()
  if pattern:
   for m in list(re.finditer(pattern,text,re.I))[:3]:
    line=text.count('\n',0,m.start())+1;evidence.append({'file':str(f.relative_to(ROOT)),'line':line,'excerpt':text[max(0,m.start()-35):m.end()+75].replace('\n',' ')})
 parts={'root':['color.bg.surface','color.text.primary','color.border.default','gg.radius.24'],'label':['type.body.md'],'focus':['color.focus','gg.border.focus']}
 if id=='button':parts={'root':['button.primary.bg','button.primary.text','button.ghost.border','density.control','gg.radius.full'],'label':['type.body.md'],'icon':['button.circle.bg','button.circle.text','gg.size.circleMd'],'focus':['color.focus']}
 if id in ['field','textarea','select']:parts={'root':['field.bg','field.radius','field.border.default'],'input':['type.body.lg'],'label':['color.text.secondary','field.label.duration'],'helper':['type.body.xs','color.text.secondary'],'error':['field.border.error','color.status.late'],'focus':['field.border.focus']}
 if id in ['progress','sla','sparkline']:parts={'track':['color.border.default'],'fill':['color.status.design','color.status.late'],'label':['type.label','color.text.secondary']}
 if id in ['drawer','lightbox']:parts={'root':['color.bg.surface','gg.shadow.lg','gg.layer.overlay'],'scrim':['overlay.scrim'],'title':['type.heading.md'],'actions':['button.primary.bg']}
 if id=='badge':parts={'root':['color.accent.subtle','gg.radius.full'],'label':['type.label','color.status.design','color.status.review','color.status.approve','color.status.done','color.status.late']}
 obj={'id':id,'name':name,'className':'gg-tag' if id=='badge' else 'gg-'+id,'properties':{'variant':variants,'size':sizes,'state':states},'slots':slots,'tokenBindings':parts,'anatomy':slots,'usage':usage,'avoid':avoid,'accessibility':{'role':aria,'keyboard':keyboard,'contrast':'Texto ≥4.5:1; texto grande ≥3:1; limites de controles e foco ≥3:1. Disabled não usa opacidade no texto. Veja reports/contrast.json.'},'motion':{'preset':motion,'reducedMotion':'Sem animação/transição; estado final visível. Sem perda de função.'},'sourceEvidence':evidence}
 obj['sharedImplementation']=SHARED_COMPONENTS.get(id,{'status':'prepared','sources':[]})
 components.append(obj)
component('button','Button',['inverse','brand','accent','ghost-text','ghost','link','icon'],['sm','md','lg'],['default','hover','focus','pressed','disabled','loading'],['label','icon/arrow','circle','spinner'],'Inverse para a ação principal sobre fundo escuro: fundo branco, texto e círculo no azul da marca (#0C2266) e seta branca (gg-button--primary continua como alias). Brand para a ação principal com a cor da marca: fundo azul #0C2266, círculo branco e seta azul. Accent para a ação de destaque que precisa saltar na tela (ex.: For your company, Add project, Next): fundo amarelo #EFB941, texto e círculo azuis e seta branca. Desabilitado padrão do primário (único para inverse, brand e accent): fundo cinza-frio, texto cinza e círculo cinza com seta branca. Contorno padrão em inverse, brand e accent: faixa de 4px na cor do botão e, por dentro, linha de 2px (azul no inverse; branca no brand e no accent). Sem contorno é opcional: gg-button--plain. Ghost para ação secundária; link para navegação auxiliar; icon exige nome acessível.','Não usar vários primários concorrentes; não usar seta como único nome de botão.','Enter/Espaço; links nativos com Enter.','button; a para navegação',pattern=r'hero-arrow|square-arrow|\.button|\.cta\b|\.acc\b')
component('buybar','CTA bar fixa',['course','configurator-review','order-summary'],['desktop','mobile'],['visible','hidden','collapsed','expanded'],['identity','price','primary action','optional disclosure'],'Aplicações atuais: matrícula no curso CAD, rodapé do painel de revisão do configurador e resumo flutuante do lote. Prévias usam os renderers e controladores originais.','Não cobrir conteúdo nem usar a barra antiga do configurador, que não é renderizada no layout atual.','Tab entre controles; Enter/Espaço ativa a ação ou alterna o resumo do lote.','region; expansão do lote com aria-expanded, aria-controls e inert',pattern=r'buybar|artisan-chip|orderSummaryBar|industryBatchSummary')
component('field','Text field',['text','email','password','external','inline'],['md'],['default','hover','focus','disabled','error','success'],['input','floating label','helper','error'],'Dados curtos; label permanece após preencher; erro descreve como corrigir.','Placeholder não substitui rótulo; não validar antes da tentativa de envio sem motivo.','Tab; edição nativa; foco no primeiro inválido no submit.','input com label e aria-describedby; aria-invalid no erro',pattern=r'ct-field|\.f input|bz-field|identity-email')
component('textarea','Textarea',['plain','counter'],['md','lg'],['default','hover','focus','disabled','error','success'],['textarea','floating label','counter','helper'],'Briefings e observações; contador quando houver limite real.','Não usar para uma resposta curta; não limitar sem explicar.','Tab; Enter insere linha.','textarea + label; contador/erro associado por aria-describedby',pattern=r'\.f textarea|textarea|min-height:168')
component('select','Select',['native','compact'],['md'],['default','hover','focus','disabled','error','success'],['label','select','helper'],'Lista fechada de opções conhecidas.','Não simular listbox sem suporte completo de teclado.','Setas e digitação conforme o sistema; Esc fecha.','select nativo com label',pattern=r'\.f select|<select')
component('option','Option pill',['radio','multiple'],['sm','md','lg'],['default','hover','focus','selected','disabled'],['label','check','price note'],'Escolha de material, escopo ou filtro; indicar claramente seleção única/múltipla.','Não depender apenas da cor para selecionado.','Setas em radio group; Espaço em múltipla escolha.','radiogroup/radio ou checkbox com aria-checked',pattern=r'\.op\b|class="op|artisan-radio')
component('radio','Radio button',['unchecked','checked'],['md','sm'],['default','hover','focus','selected','disabled'],['control','dot','label','description'],'Uma única escolha entre opções curtas e mutuamente exclusivas.','Não usar para opções independentes; use checkbox.','Tab entra no grupo; setas mudam opção; Espaço seleciona.','fieldset + legend + input[type=radio]')
components[-1]['sharedImplementation']={'status':'shared','sources':['selection/controls.css','shared/selection-controls.css','shared/selection-controls.js']}
component('radio-card','Radio card',['reason','project'],['md','lg'],['default','hover','focus','selected','disabled'],['native radio','icon','title','description'],'Motivo de contato ou uma escolha com descrição.','Não usar como link e rádio ao mesmo tempo.','Tab entra no grupo; setas mudam opção; Espaço seleciona.','fieldset + legend + input[type=radio]',pattern=r'\.rs\b|class="rs|reason',sources=('contact-preview','frame.html'))
component('checkbox-card','Checkbox card',['binary','indeterminate'],['md','lg'],['default','hover','focus','selected','disabled'],['checkbox','title','description'],'Seleção múltipla em que cada opção precisa de descrição.','Não usar para escolha única; use radio card.','Tab percorre as opções; Espaço marca/desmarca.','fieldset + legend + input[type=checkbox]')
component('checkbox','Checkbox',['binary','indeterminate'],['md','sm'],['default','hover','focus','selected','disabled','error'],['control','check / dash','label','description'],'Consentimento independente ou seleção de linhas.','Não usar para ligar uma preferência aplicada imediatamente.','Espaço; Tab.','input[type=checkbox]; mixed quando seleção parcial',pattern=r'type="checkbox"|\.check\b')
components[-1]['sharedImplementation']={'status':'shared','sources':['selection/controls.css','shared/selection-controls.css','shared/selection-controls.js']}
component('switch','Switch',['off','on'],['md','sm'],['default','hover','focus','pressed','disabled'],['track','thumb','label','description'],'Preferências de efeito imediato, como notificações, e listas de configurações em que cada linha é uma preferência liga/desliga.','Não usar quando a escolha espera um botão de envio (use checkbox), para escolher entre opções nomeadas (use segmented control) nem para tema claro/escuro.','Espaço ou Enter alterna; segurar Espaço estica o thumb até soltar; Tab move o foco.','button[role=switch][aria-checked]; o rótulo visível é o nome acessível; sem rótulo visível, use aria-label',pattern=r'role="switch"|artisan-switch|\.toggle')
component('segmented','Segmented control',['text','icon','icon-text'],['sm','md','lg'],['default','hover','focus','pressed','selected','disabled'],['track','active tile','segment','icon','label'],'De 2 a 5 opções relacionadas e mutuamente exclusivas que mudam a visualização ou filtram o conteúdo da mesma tela (ex.: grade/lista). Rótulos curtos, com substantivos; segmentos do mesmo tamanho.','Não usar para sim/não (use switch), para ações (adicionar, editar), para navegar entre telas diferentes (use tabs) nem com mais de 5 segmentos. Não misturar só-texto e só-ícone no mesmo controle; ícone sozinho apenas quando for universal.','Tab entra no grupo; setas/Home/End mudam a opção com roving tabindex.','radiogroup + radio[aria-checked]; só-ícone com aria-label e title',pattern=r'segmented|\.seg\b|pill.*transition')
component('dropzone','Dropzone',['files','images'],['md','lg'],['default','hover','focus','dragover','disabled','error','success'],['file input','drop area','hint','file list'],'Arquivos de briefing e referências; o exemplo processa nomes localmente e não envia dados.','Não fazer drag-and-drop ser o único meio de anexar.','Enter/Espaço abre seletor; Tab alcança remover arquivo.','input[type=file] + button; status anunciado',pattern=r'dropzone|\.drop\b|reference-drop|upload-drop')
component('file-chip','File chip',['document','image'],['sm','md'],['default','hover','focus','disabled','error'],['icon','file name','remove'],'Arquivo anexado com ação de remover e nome completo acessível.','Não truncar o nome acessível nem remover sem feedback.','Enter/Espaço remove; foco retorna ao seletor ou próximo chip.','group + button com aria-label',pattern=r'file-chip|filechip|reference-chip|file-pill')
component('footer','Footer',['home','works','about','contact','academy','course','ipad','case','b2b'],['md'],['default'],['transition band','brand','navigation columns','support','giant wordmark','legal / social'],'Encerrar páginas públicas: prévia extraída das fontes reais de Home, Works, About, Contact, Academy, detalhe de curso CAD, curso iPad, detalhe de case e página comercial (base). As prévias carregam o layout original completo e posicionam a janela no footer, preservando fundos, traduções, responsividade e animações.','Não usar o footer editorial dentro do configurador ou do painel admin.','Tab percorre os links; Enter ativa; foco visível.','footer + nav com nome; links com texto descritivo',pattern=r'gg-footer|footer-columns',sources=('frame.html','footer.css'))
component('header','Header',['site','compact'],['md'],['default','hover','focus','pressed','disabled','loading'],['logo','nav pill','sliding indicator','language/account'],'Navegação pública editorial.','Não misturar densidade de tabela no menu público.','Tab; Enter nos links; menu compacto com disclosure.','header + nav com nome',pattern=r'class="site|\.nav|class="header')
component('language-menu','Language menu',['flag','code'],['md'],['open','closed','hover','focus','disabled'],['trigger','list','option','flag/code','name','check'],'Troca do idioma do site, no Header (desktop e mobile). O gatilho é o botão lang do Button (código EN/PT/ES em mono); a lista mostra cada idioma pelo nome no próprio idioma (English, Português, Español) e marca o atual com ✓. Flag é a variante do site público; code troca a bandeira pelo código e serve quando a bandeira pode confundir (um idioma falado em vários países) ou em telas densas, como o admin. Lista curta: até 6 idiomas.','Não usar para opções que não sejam idioma (use Select ou Segmented control), nem traduzir os nomes dos idiomas para o idioma atual. Não usar a bandeira como único identificador: o nome é sempre visível. Não abrir no hover nem trocar o idioma sem a pessoa escolher.','Enter, Espaço ou ↓/↑ no gatilho abrem a lista e focam o idioma atual; ↓/↑ movem entre opções (pulando desabilitadas) e Home/End vão ao início e ao fim; Enter ou Espaço escolhe, fecha e devolve o foco ao gatilho; Esc fecha sem trocar; Tab ou clique fora fecham.','button[aria-haspopup=listbox][aria-expanded][aria-controls] com aria-label “Idioma: Português”; lista role=listbox com aria-label; cada opção role=option com aria-selected e lang do próprio idioma; bandeira e ✓ são aria-hidden; opção indisponível com disabled',pattern=r'language-trigger|language-options|language-option',sources=('frame.html',))
component('sidebar','Sidebar admin',['expanded','compact'],['md'],['default','hover','focus','selected'],['brand','section label','nav item','sliding indicator','counter'],'Navegação persistente para telas operacionais em PT.','Não copiar os menus de conta/admin para uma prévia pública.','Tab e Enter; atual marcado aria-current.','aside + nav',pattern=r'\.side\b|\.nav \.pill|class="side',sources=('admin-',))
component('tabs','Tabs',['underline','pill'],['sm','md','lg'],['default','hover','focus','selected','disabled'],['tablist','tab','indicator','tabpanel'],'Alternar painéis do mesmo contexto.','Não ocultar navegação para uma página distinta atrás de tabs.','Setas/Home/End; seleção automática; roving tabindex.','tablist, tab[aria-selected], tabpanel',pattern=r'role="tab|\.tabs|data-batch-tab')
component('stepper','Stepper',['horizontal','vertical'],['sm','md'],['default','current','complete','error'],['number','label','connector'],'Fluxo com sequência real e etapa conhecida.','Não mostrar contagem incorreta nem passos futuros clicáveis sem suporte.','Indicador não interativo; links só para etapas acessíveis.','ol; aria-current=step',pattern=r'stepper|\.steps|step-track|data-step')
component('breadcrumb','Breadcrumb / eyebrow',['breadcrumb','eyebrow'],['sm','md'],['default'],['ancestors','separator','current'],'Breadcrumb para hierarquia; eyebrow mono para contexto editorial.','Não anunciar eyebrow decorativo como navegação.','Tab nos links do breadcrumb.','nav[aria-label] + ol; eyebrow é texto',pattern=r'eyebrow|\[ 0|\.lbl')
component('big-numbers','Big Numbers',['continuum'],['responsive'],['default','hover'],['index','category','number','outlined plus','description','ruler'],'Faixa de métricas da Home: 100+ marcas, 20+ países e 500+ estilos.','Não usar para números sem unidade ou contexto.','Conteúdo estático; não recebe foco.','ul + li; número completo no nome acessível; contagem visual aria-hidden',pattern=r'gg-stat|continuumStats',sources=('frame.html','big-numbers.css'))
for card_id,card_name,card_pattern in [('card-choice','Card de escolha',r'custom-path|industry-start-card'),('card-project','Card de projeto',r'batch-card|batchCard'),('card-course','Card de curso',r'courseGrid|course\.ipad|course\.cad')]:
 component(card_id,card_name,['layout'],['desktop','mobile'],['actual'],['media','title','description','contextual actions'],'Aplicação real do site, documentada por recorte do layout.','Não reconstruir o card em paralelo nem inventar estados.','Comportamento nativo do renderer original.','Semântica e nomes acessíveis das páginas de origem',pattern=card_pattern)

component('badge','Tag',['navy-outline','yellow','blue-soft','white-outline','muted-outline','glass','light-glass','adaptive-outline','counter'],['sm','md'],['default'],['dot/icon','label/count'],'Status de produção com texto e cor; counter para quantidade.','Não usar somente cor nem transformar status em filtro sem uma ação explícita.','Texto não interativo.','span; role=status apenas para mudança dinâmica',pattern=r'badge|\.tag\b|status-pill|\.pill')
component('avatar','Avatar',['initials','image','group'],['sm','md','lg'],['default'],['image/initials','accessible name'],'Identificar pessoa ou equipe; imagem com fallback de iniciais.','Não usar iniciais como único nome para ação.','Sem foco, salvo se for botão com nome.','img alt ou span role=img aria-label',pattern=r'avatar|\.av\b')
component('table','Table',['standard','compact'],['md'],['default','hover','focus','selected','loading','empty'],['caption','headers','sort button','row selection','cells','row actions'],'Dados comparáveis, seleção e ordenação persistentes.','Não usar grid ARIA para uma tabela simples nem esconder cabeçalhos.','Tab em sort/checkbox/ações; Enter ordena; seleção pelo checkbox.','table, caption, th scope, aria-sort',pattern=r'<table|aria-sort|\.tbl|\.table')
component('progress','Progress / tracker',['bar','steps'],['sm','md'],['default','complete','error'],['label','track','fill','value'],'Progresso com valor conhecido; etapas com nomes reais.','Não simular precisão em espera indeterminada.','Não interativo.','progress ou role=progressbar com aria-valuenow/min/max',pattern=r'progress|tracker|track-fill|\.prog')
component('sla','SLA bar',['healthy','warning','late'],['sm','md'],['default'],['remaining label','track','fill','deadline'],'Prazo contextual, acompanhado de texto.','Não codificar prazo só em cor; não inventar SLA real.','Não interativo.','meter ou progressbar com aria-valuetext',pattern=r'\.sla|SLA|deadline')
component('sparkline','Sparkline',['line','area'],['sm','md'],['default'],['plot','trend','text alternative'],'Tendência resumida de KPI com alternativa textual.','Não usar sem período/unidade quando sustenta uma decisão.','Imagem não interativa.','svg role=img com aria-label',pattern=r'sparkline|\.spark|polyline')
component('timeline','Timeline',['activity','history'],['md'],['default'],['time','marker','actor','event'],'Histórico de acontecimentos em ordem cronológica.','Não representar tempo como itens sem data.','Links com Tab; itens não interativos sem tabindex.','ol + time',pattern=r'timeline|history|\.event|\.feed')
component('work-card','Work card',['default','featured','case','gallery','dark'],['md'],['default','hover','focus','inactive'],['media','overlay','tag','title','description','action'],'Vitrine de projetos: Selected work (default + featured), carrossel de Works (case) e galeria do About (gallery). O fundo branco é o padrão de todas as variantes (título, descrição e botão no azul da marca #0C2266, placeholder em gradiente azul-claro #F3F7FF, véu claro e borda fina). Dark é o modificador gg-work-card--dark: volta às cores do tema escuro e combina com qualquer variante, para quando o card precisa seguir o tema escuro da seção. O card inteiro é um único alvo.','Não usar para conteúdo sem imagem/render nem para ações de formulário; não colocar links ou botões dentro do card.','Tab foca o card; Enter abre o case (link) ou o lightbox (gallery, botão).','a[aria-labelledby][aria-describedby] para case; button[aria-haspopup=dialog] na galeria do About',pattern=r'work-card|gg-selected-work|gg-cases-carousel|ag-placeholder',sources=('selected-work','cases-carousel'))
component('accordion','Accordion / FAQ',['multiple','single'],['md','sm'],['default','hover','focus','expanded','disabled'],['item','trigger','icon','panel'],'Perguntas frequentes e detalhes opcionais. Itens independentes (multiple), como no FAQ do protótipo; single fecha o anterior ao abrir outro.','Não esconder erros obrigatórios ou ação principal; não usar para navegação entre páginas.','Tab entre perguntas; Enter ou Espaço abre e fecha.','h3 > button[aria-expanded][aria-controls] + region[aria-labelledby]; painel fechado com inert',pattern=r'svc-qa|accordion|faq',sources=('frame.html',))
component('empty','Feedback result',['import','no-data','no-results','error','benefits','inline'],['md'],['empty','warning','critical','success','neutral'],['icon','title','description','action'],'Explicar ausência e oferecer próximo passo relevante.','Não culpar usuário nem deixar erro sem recuperação.','Tab na ação.','section com heading; alert apenas em erro novo',pattern=r'empty-state|empty|Nenhum resultado')
component('toast','Toast',['info','success','warning','error'],['md'],['default','dismissed'],['icon','message','dismiss'],'Confirmação não bloqueante. Mensagem persiste até fechar; demo não expira.','Não usar para erros de campo nem como única confirmação crítica.','Tab no fechar; não roubar foco.','status/polite; error assertive só quando urgente',pattern=r'toast|notify\(')
component('tooltip','Tooltip e walkthrough',['simple','text','image','illustration','actions','full-action','link','walkthrough'],['responsive'],['closed','open'],['trigger','pointer','title','description','optional media','close','actions','step count','optional overlay'],'Ajuda contextual breve ou orientação interativa com conteúdo e ações.','Tooltip simples não contém controles; ações, mídia e etapas usam popover/dialog. Overlay somente para walkthrough iniciado pela pessoa.','Tooltip: hover/foco, Escape fecha. Popover: clique, Escape e retorno de foco. Walkthrough com overlay mantém o foco dentro do diálogo.','role=tooltip e aria-describedby para ajuda simples; role=dialog com nome acessível para conteúdo interativo',pattern=r'data-tooltip|GGTooltip')
component('alert','Alert',['info','warning','error','success'],['sm','md'],['default','dismissed'],['icon','title','message','optional dismiss'],'Orientação persistente e erro recuperável próximo ao contexto.','Não anunciar todos os exemplos estáticos como alert.','Tab em fechar/ação; foco permanece previsível.','status para info/sucesso; alert para erro novo',pattern=r'inline-alert|banner|notice|identity-account')
component('drawer','Drawer lateral',['details','review'],['md','lg'],['default','open'],['scrim','dialog','title','body','close','sticky action footer'],'Revisão contextual sem perder a lista.','Não usar para fluxo inteiro com múltiplas páginas.','Tab contido pelo dialog; Esc fecha; foco retorna ao gatilho.','dialog modal com aria-labelledby',pattern=r'drawer|projectDrawer')
component('lightbox','Lightbox',['image','gallery'],['md','lg'],['default','open'],['scrim','dialog','media','caption','close','previous/next'],'Inspecionar mídia com contexto e legenda.','Não usar para formulário ou imagem sem alternativa.','Esc fecha; setas anterior/próximo; Tab contido.','dialog modal + figure/figcaption',pattern=r'lightbox|lb-|class="lb')
component('skeleton','Skeleton',['line','card','table'],['sm','md','lg'],['loading'],['placeholder','screen-reader loading label'],'Espera curta de conteúdo com geometria previsível.','Não usar para progresso conhecido; não anunciar cada bloco decorativo.','Sem foco.','aria-busy no contêiner; placeholder aria-hidden',pattern=r'skeleton|loading|shimmer')
component('grid','Grid',['12-column','editorial-5-7'],['md'],['default'],['container','columns','gutter'],'Grade 12 colunas e composição editorial 5/7.','Não inventar breakpoints por componente sem justificar.','Ordem DOM é ordem de leitura.','div; sem papel ARIA artificial',pattern=r'grid-template-columns:.*(?:5fr|12|7fr)')
component('container','Container',['wide','reading'],['md'],['default'],['content','gutter'],'Limite de leitura e largura de conteúdo.','Não usar largura fixa que force scroll horizontal.','Sem interação.','div',pattern=r'max-width:|--pad:')
component('section','Section',['plain','ruled'],['md'],['default'],['eyebrow','heading','body'],'Ritmo editorial e separação de seções.','Não usar bordas de controles para decorar cada parágrafo.','Sem interação.','section com heading',pattern=r'border-top:1px|\.section')
motion_specs={
 'button':('cad','CAD enter: opacity 200ms + scale 250ms; decode 420ms; press-in 80ms e press-out 180ms. Movimento reduzido mostra fonte de pontos e RGB split final sem transição.'),
 'field':('soft','Label e contorno: 450ms soft; translateY e escala derivam de tokens.'),
 'textarea':('soft','Label e contorno: 450ms soft; contador atualiza sem animação.'),
 'select':('soft','Contorno: 450ms soft; menu e teclado permanecem nativos.'),
 'work-card':('soft','Hover (só ponteiro fino): imagem escala 1.04 em 400ms ease-out, véu escuro sobe para 10% e o círculo gira a seta diagonal 45° (mesmo padrão do Button, 250ms) também no foco. Gallery escala a superfície 1.045 em 700ms ease-soft. Inactive (carrossel): véu, copy a 80% e CTA oculto; a troca de slide usa 520ms cubic-bezier(.22,.61,.36,1).'),
 'accordion':('soft','Abrir: o painel cresce de 0fr a 1fr em 600ms (ease-soft) e o ícone + gira 45° em 500ms, ganhando fundo claro em 300ms. Fechar faz o caminho inverso.'),
 'switch':('spring','Pressionar: o thumb estica 5px em direção ao outro lado, como um dedo segurando. Soltar: desliza 18px numa mola sem rebote (≈300ms, cubic-bezier(.22,1,.36,1)). Mudança sem toque recente (ex.: Enter) recebe um pulso horizontal de 1,16× em 340ms; o pulso é ignorado se a mudança vier até 250ms depois de soltar. Track troca de cor em 200ms.'),
 'segmented':('soft','Indicador medido do item: posição e largura em 500ms soft.'),
 'footer':('soft','Faixa de pixels em 1300ms; entrada do adesivo em 800ms; wordmark em 1500ms, com hover CAD. Os scripts e as preferências de movimento reduzido são os do layout original.'),
 'header':('cad','Cada item usa CAD enter, decode de 420ms e press-in/press-out. O indicador da pílula selecionada continua em 500ms soft; movimento reduzido remove decode, tremor e transições.'),
 'language-menu':('out','Abrir: a lista surge com opacity e translateY(-4px → 0) em 150ms out; fechar é imediato. Hover e foco das opções trocam o fundo em 150ms. O gatilho segue o botão lang, com os cantos CAD no hover.'),
 'sidebar':('soft','Indicador vertical: translateY em 500ms soft.'),
 'tabs':('soft','Indicador direcional em 440ms: alonga na direção da aba escolhida e se ajusta à largura final; conteúdo troca sem animar. Movimento reduzido troca imediatamente.'),
 'card':('soft','Contorno: 500ms soft; transform reservado a 250ms pop.'),
 'progress':('soft','Largura do preenchimento: 500ms soft.'),
 'sla':('soft','Largura do preenchimento: 500ms soft; texto de prazo é imediato.'),
 'toast':('soft','Toast flutuante: opacity + translateY em 500ms soft; mensagem persistente até fechar.'),
 'tooltip':('out','Opacidade: 150ms out; foco e hover compartilham a mesma descrição.'),
 'drawer':('soft','Dialog ao abrir: opacity + translateY em 500ms soft; fechamento nativo imediato.'),
 'lightbox':('soft','Dialog ao abrir: opacity + translateY em 500ms soft; troca de referência imediata.'),
 'skeleton':('soft','Shimmer: translateX em 1000ms soft, loop; com movimento reduzido é estático.')
}
for c in components:
 if c['id']=='switch':c['motion']['reducedMotion']='Sem esticar, sem pulso e sem transição: o thumb muda de lado na hora. Sem perda de função.'
 preset,description=motion_specs.get(c['id'],('none','Sem motion intrínseco. Mudanças de estado são imediatas; não animar texto informativo.'))
 c['motion']['preset']=preset;c['motion']['description']=description
component('business-identity','Identificação empresarial',['before-order'],['desktop','mobile'],['default','invalid','partner-hint','busy'],['visual panel','heading','partner message','company','contact','email','continue','wholesale link'],'Identificar empresa e contato antes do pedido.','Não confundir reconhecimento visual com autenticação ou condições comerciais aplicadas.','Labels, autocomplete, aria-invalid, foco no primeiro erro e status.','form; inputs; status; aria-busy',pattern=r'business-identity|bz-screen|GGBusinessIdentity',sources=('business-identity.js','business-identity.css','frame.html'))
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/business-identity.js','shared/business-identity.css','../src/frame.html','previews/business-identity-layout.html']}
component('about-gallery','Galeria de About',['horizontal','vertical'],['desktop','mobile'],['default','chapter-active','media-open'],['editorial track','media','captions','chapter navigation','cursor','lightbox'],'Apresentar a narrativa e mídias da página About.','Não apresentar placeholders como fotografias finais autorizadas.','Tab, Enter e Espaço nas mídias; Escape fecha e devolve foco.','section; headings; media buttons; dialog; aria-current step',pattern=r'gg-about-gallery|AboutGallery',sources=('closing-cta.js',))
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/closing-cta.js','lightbox/lightbox.js','../src/frame.html','previews/about-gallery-layout.html']}
component('describe-form','Formulário guiado · Describe it',['client','specifications','references'],['desktop','mobile'],['current','complete','disabled','reading','editing'],['stepper','question','field','shortcuts','reference upload','navigation'],'Descrever um projeto em três etapas e adicioná-lo ao lote.','Não apresentar as referências opcionais como obrigatórias.','Labels; foco após mudança de etapa; upload com teclado; status de leitura.','form; navigation; aria-current step; status',pattern=r'industryIdeaForm|changeIndustryIdeaStep|addIndustryIdeaToBatch',sources=('frame.html',))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/frame.html','shared/renderers/forms/ideaField.template.js','shared/styles/site.css','previews/stepper-describe-layout.html']}
component('arch-scene','Cena 3D da arcada',['interactive'],['desktop','mobile'],['default','selected','mould-hidden','expanded'],['canvas','dental arches','mould','selection','camera controls'],'Visualizar a configuração da arcada.','Não tratar a geometria ilustrativa como modelo final de produção.','Controles nomeados e seleção alternativa por teclado.','canvas image; buttons; switches',pattern=r'GG_ARTISAN_SCENE|artisanToolbar',sources=('frame.html',))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/components/artisan-scene.js','../src/frame.html','previews/arch-scene-layout.html']}
component('metals-karats','Metais e quilates',['color-field','grid'],['desktop','mobile'],['default','selected','mixed','not-applicable'],['material field','swatches','karat options','summary','next action'],'Escolher metal e quilates disponíveis no escopo ativo.','Não oferecer quilates para materiais fora do grupo de ouros.','Radios nomeados; setas, Home e End; alternância com aria-pressed.','radiogroup; radio; aria-checked',pattern=r'artisanMetalView|artisan-karat',sources=('frame.html',))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/frame.html','shared/styles/site.css','shared/selection-controls.js','../src/components/artisan-scene.js','previews/metals-karats-layout.html']}
component('finishes-stones','Acabamentos e pedras',['finish','stones'],['desktop','mobile'],['default','selected','mixed'],['heading','step counter','material sample','option group','summary','next action'],'Escolher acabamento e categoria opcional de pedras no escopo de dentes ativo.','Não apresentar a cena ilustrativa como render final de produção.','Grupos de seleção única; nomes e estados acessíveis; teclado.','radiogroup; radio; aria-checked',pattern=r'finishTextures|Stones · opcional|artisanOptionRow',sources=('frame.html',))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/frame.html','shared/styles/site.css','shared/selection-controls.js','../src/components/artisan-scene.js','previews/finishes-layout.html','previews/stones-layout.html']}
component('style-fields','Campos especiais dos estilos',['lettering','logo','enamel'],['desktop','mobile'],['default','selected','dragover'],['label','field','application options','dropzone','file comment'],'Coletar os dados adicionais do estilo selecionado.','Não mostrar campos de estilos diferentes ao mesmo tempo.','Labels; upload por clique, teclado ou arrastar.','inputs; accessible upload trigger',pattern=r'artisanStyleContent|styleLogoUpload',sources=('frame.html',))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/frame.html','shared/renderers/dropzone/styleLogoUpload.template.js','shared/styles/site.css','previews/style-fields-layout.html']}
component('screen-transitions','Transições entre telas',['order','case','configurator'],['desktop','mobile'],['idle','transition','reduced-motion'],['origin','transition layer','destination'],'Preservar continuidade entre origem e destino da navegação.','Não aplicar uma única transição a todas as rotas.','Controles por teclado; respeita prefers-reduced-motion.','navigation; temporary layers aria-hidden and inert',pattern=r'revealCustomSelection|GGCaseTransition|transitionArtisanStage',sources=('frame.html','closing-cta.js'))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/frame.html','shared/closing-cta.js','../src/components/artisan-scene.js','previews/transitions-layout.html','previews/style-panel-layout.html']}
component('editorial-blocks','Blocos editoriais',['instructor','media-text','outcomes'],['desktop','mobile'],['default','scroll'],['media','heading','description','attribution','grouped list'],'Compor conteudo narrativo com imagem, texto e resultados.','Nao usar tabela para competencias sem colunas comparaveis.','Conteudo informativo; links mantem teclado.','section/article; blockquote; headings; lists',pattern=r'courseMarkup|outcome-chapter',sources=('academy.js',))
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/academy.js','../src/data/courses.js','previews/course-editorial-layout.html']}
component('case-composition','Composição de case',['editorial'],['desktop','mobile'],['default','scroll','compare'],['hero','technical sheet','context','process','comparison','metrics','deliverables','next case'],'Apresentar um projeto com contexto, processo e entregáveis.','Não apresentar placeholders como dados autorizados do cliente.','Comparador: setas ajustam 5 pontos; Home e End alcançam limites.','article/section; headings; slider com nome e valor acessíveis',pattern=r'gg-case-study|caseStudyCSS',sources=('closing-cta.js','frame.html'))
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/closing-cta.js','../src/frame.html','previews/case-layout.html']}
component('cursor','Cursores personalizados',['cad','drag','view','academy'],['desktop'],['default','hover','pressed','hidden'],['pointer','corners','context label'],'Indicar interação nas áreas do layout com mouse preciso.','Não substituir foco de teclado nem esconder o cursor em campos de texto.','Cursor decorativo; ações mantêm teclado e foco nativos.','aria-hidden e pointer-events none',pattern=r'gg-cad-cursor|gg-media-cursor|student-cursor',sources=('frame.html','academy.js','selected-work.js','cases-carousel.js'))
component('student-work','Made by students',['media','invitation'],['desktop','mobile'],['default','hover','open'],['media','title','author','course action'],'Mostrar trabalhos dos alunos da Academy.','Não misturar com cases do studio.','Tab nas mídias; Escape fecha; setas navegam na visualização.','media trigger; dialog',pattern=r'studentCards|studentDialog',sources=('academy.js',))
component('testimonials','Carrossel de depoimentos',['academy'],['desktop','mobile'],['active','transition'],['quote','author','country','previous','next','progress','counter'],'Apresentar relatos de alunos da Academy.','Não confundir com o carrossel de trabalhos.','Tab e Enter/Espaço nos botões anterior e próximo.','blockquote; buttons com nomes acessíveis; slides inativos aria-hidden',pattern=r'showQ|qPrev|qNext',sources=('academy.js',))
component('teeth-selector','Seletor de dentes e arcadas',['individual','arch','gaps','bar'],['desktop','mobile'],['empty','selected','scrolled'],['heading','step count','tooth map','shortcuts','base','fangs','summary'],'Selecionar dentes e arcadas no configurador.','Não confundir posição ilustrativa com validação anatômica.','Tab percorre controles; Enter e Espaço alternam a seleção.','radio/checkbox conforme o controle; nomes por arcada e posição',pattern=r'artisan-mini-map|artisanGroup|artisan-sheet-body',sources=('frame.html','artisan-scene.js'))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/frame.html','shared/styles/site.css','../src/components/artisan-scene.js','shared/renderers/selection/artisanOptionRow.template.js']}
component('style-panel','Painel de estilos',['predefined','custom'],['desktop','mobile'],['default','selected','disabled','quote'],['heading','step count','style previews','mode','context fields','summary'],'Escolher estilo para a seleção atual.','Não adicionar indicadores de rádio visuais às miniaturas ou ao seletor de modo.','Setas navegam nos grupos; Enter/Espaço selecionam.','radiogroup e radio com aria-checked; controles nomeados',pattern=r'artisanStyleContent|artisan-style-grid',sources=('frame.html',))
components[-1]['sharedImplementation']={'status':'shared','sources':['../src/frame.html','shared/styles/site.css','shared/selection-controls.js']}
component('viewer','Viewer 3D e ferramentas',['configurator'],['desktop','mobile'],['default','disabled'],['scene','view switches','toolbar','step panel'],'Inspecionar a prévia ilustrativa no configurador.','Não apresentar a prévia como geometria final de fabricação.','Tab percorre controles; Enter e Espaço ativam.','button com nome acessível; switch com aria-checked',pattern=r'artisanToolbar|artisan-view-button',sources=('artisan-scene.js',))
component('loading','Loading',['home','academy','action','upload','skeleton'],['responsive'],['loading','complete'],['indicator','status','content'],'Informar espera no contexto correto.','Não tratar animação editorial como progresso de rede.','Home permite pular com Escape, Espaço ou Enter.','status e aria-busy conforme implementação',pattern=r'gg-home-loader|gg-acad-loader')
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/home-loader.css','shared/home-loader.js','../scripts/build.mjs','previews/loading-home-layout.html']}
component('sound','Controle de som',['header'],['md'],['off','playing','paused','loading','unavailable'],['toggle','equalizer bars'],'Ativar ou silenciar a trilha opcional do site.','Não iniciar áudio automaticamente.','Tab, Enter e Espaço.','button aria-pressed; aria-label; aria-busy',pattern=r'gg-sound')
component('card-highlight','Card de destaque',['illustrated-3d'],['responsive'],['default','hover'],['number','illustration','title','description'],'Apresentar benefícios editoriais com ilustração 3D na Academy.','Não simular ação em um card informativo.','Card informativo fora da ordem de Tab.','article com heading; ilustração decorativa alt vazio',pattern=r'AcademyPage|highlight-3d',sources=('academy.js',))
component('hero','Hero',['home'],['responsive'],['default'],['title','product artwork','primary action','secondary action'],'Abertura da Home com mensagem e navegação principal.','Não duplicar a implementação do layout.','Tab e Enter nas ações.','section aria-labelledby; h1; arte decorativa aria-hidden',pattern=r'home-hero|hero-grillz')
component('project-menu','Menu de ações do projeto',['default'],['md'],['closed','open'],['trigger','menu items','separator','destructive action'],'Ações de um projeto individual.','Não confundir com ações em lote.','Enter abre; setas percorrem; Escape fecha.','button aria-haspopup=menu; menuitem',pattern=r'batchMoreMenu|batch-more-menu')
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/renderers/project/batchMoreMenu.template.js','shared/styles/site.css']}
component('action-bar','Action bar',['table'],['md'],['default','selected','disabled'],['select all','selection count','actions'],'Ações sobre projetos selecionados.','Não confirmar exclusão dentro da barra.','Tab e Espaço para checkbox; Enter para ações.','group; checkbox; status',pattern=r'batch-bulk-actions|batchBulkActions')
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/renderers/project/batchBulkActions.template.js','shared/styles/site.css','lightbox/lightbox.js']}
component('pagination','Paginação',['standard'],['md'],['default','disabled'],['page input','page size','navigation','page numbers'],'Navegar pela lista de projetos em lote.','Não usar para etapas de formulário.','Tab e Enter; edição numérica da página.','nav com nome; aria-current=page; botões disabled nas extremidades',pattern=r'batch-pagination|batchPagination')
components[-1]['sharedImplementation']={'status':'shared','sources':['shared/renderers/project/batchPagination.template.js','shared/styles/site.css']}
button_api=next(c for c in components if c['id']=='button')
button_api['groups']={'primary':['inverse','brand','accent'],'secondary':['ghost-text','ghost'],'icon':['icon'],'link':['link']}
button_api['iconButton']={'content':['icon','initial'],'treatment':['outline','brand','glass','drawer','lightbox','social'],'renderer':'src/components/icon-button.js','languageMenu':'Separate component with listbox and keyboard behavior'}
# Approved alert API adds its two surfaces and the three documented compositions.
alert_api=next(c for c in components if c['id']=='alert')
alert_api['properties']['surface']=['elevated','contextual']
alert_api['properties']['composition']=['actions','plain','compact']
alert_api['slots']=['icon','title','message','actions','optional dismiss']
alert_api['anatomy']=alert_api['slots']
alert_api['accessibility']['role']='note para mensagens informativas; alert para erro novo'
alert_api['sourceEvidence']+=[{'file':'design-system-v2/alerts/alerts.js','line':2,'excerpt':'ggAlert: renderer aprovado com surface elevated/contextual, quatro status e ações opcionais.'},{'file':'design-system-v2/alerts/alerts.css','line':2,'excerpt':'Estilos aprovados: original com grade/sombra e contextual sem sombra.'}]
manifest={'version':'1.0.0','prefix':'gg-','convention':'BEM: block__element--modifier; forced states .is-hover/.is-focus/.is-pressed/.is-selected/.is-disabled/.is-loading/.is-error/.is-success','components':components}
dump('components.manifest.json',manifest)
AUDIT_PARTS+=['','## Componentes encontrados e variações','', '| Componente | Variações existentes / consolidadas | Fonte / trecho |','|---|---|---|']
for c in components:
 evidence=c['sourceEvidence'];refs_text='; '.join(f'{location(e["file"],e["line"])}: `{e["excerpt"][:100].replace(chr(124),"&#124;")}`' for e in evidence[:5]) or 'Composição proposta a partir dos padrões de base; sem seletor autônomo identificado.'
 AUDIT_PARTS.append(f'| {c["name"]} | '+', '.join(c['properties']['variant'])+' | '+refs_text+' |')
AUDIT_PARTS+=['','Os exemplos consolidados não são prova de existência de cada variante no site. O manifesto distingue as evidências de origem da API proposta. `sourceEvidence` contém os trechos adicionais por componente.','', '## Inconsistências e decisões — antigo → novo','', '| Antigo observado | Novo nesta biblioteca | Decisão / motivo |','|---|---|---|',
'| #161717 / #181919 / #1a1b1b | `color.bg.page`: site #181919; admin #161717 | Diferença contextual explícita, não três páginas equivalentes. |',
'| #202221 / #232524 / #242724 | `color.bg.surface`: site #232524; admin #202221 | Preserva a densidade do admin por override sem duplicar paleta. |',
'| Muted #a3a7a3 / #adb3ad / #b7bdb7 | `color.text.secondary` #a3a7a3 | Valor recorrente das referências de Contato e admin. |',
'| Dim #5b5f5c / #6c706c | `color.text.disabled` #909790 | O dim antigo não serve para texto informativo pequeno; disabled mantém legibilidade. |',
'| Contorno de campos #363937 / #4a514b | `field.border.default` #747b75 | Contraste não textual ≥3:1 contra superfícies; linha decorativa permanece #363937. |',
'| Raios 8 / 12 / 18 / 22 / 28 / 999px sem papéis | sm 8, md 12, field 18, lg 22, xl 28, pill 999 | Cada geometria possui papel; círculo força proporção 1/1. |',
'| Spacing 5 / 7 / 10 / 14 / 18 / 22 / 30 / 34px | Escala de 4px (4/8/12/16/20/24/32/36) | Arredondar por intenção, não por busca/substituição cega; dimensões ópticas/fontes não são spacing. |',
'| Primary 56/64px e setas 34/48px | sm 44+28, md 56+36, lg 64+48 | Alvos ≥44px; círculo interno pode ser menor pois não é alvo independente. |',
'| CTA mono uppercase e sentence case misturados | Primary/ghost sentence case; `type.label` mono uppercase | Labels e tags não definem a tipografia do CTA. |',
'| Fontes Arial / Manrope / mono incompletas | Sans: Manrope, Helvetica, Arial; mono: IBM Plex Mono, ui-monospace, Menlo | Sem download externo: fonte local se instalada, fallback documentado; não embutimos licença de terceiros. |',
'| Display clamp diversos | xl clamp(48,5.6vw,96), lg clamp(40,5vw,72), md clamp(32,4.5vw,56), sm clamp(28,3.2vw,40) | Hierarquia editorial controlada; JSON mantém dimensão-base tipada para Figma e metadata CSS fluida. |',
'| Retorno sem motion no Design it; outros com 650ms | `gg.duration.return` 650 + `gg.ease.route` | Política de navegação coerente; motion de campo continua 450ms soft. Não se migra site nesta tarefa. |',
'| Reduced motion às vezes fade 100/150ms | Zero motion na biblioteca | Preferência elimina deslocamento, giro, shimmer e transições; estado final visível. |',
'| z-index arbitrários | base 0, raised 1, sticky 20, buybar 30, popover 40, overlay 50, toast 60, tooltip 70 | Hierarquia documentada; dialog usa top layer nativa. |',
'| Quebras 700/760/900/1100/1280 dispersas | 560 / 900 / 1280 | Até 560: controles/grids empilhados; até 900: coluna editorial única e sidebar em disclosure; até 1280: gutters menores; acima: 12 colunas completas. |',
'| Status com semântica ligada à cor | design / review / approve / done / late com texto e ícone | Taxonomia operacional existente, independente do idioma; não supõe aprovação comercial. |',
'| Sombras específicas por módulo | shadow.sm / md / lg | Cards comuns sem sombra; elevação para buybar e overlays. |',
'', '## Contextos: público × admin','', '| Comum | Site público | Admin |','|---|---|---|',
'| Primitivos, foco, estado, componentes e escala de espaço | EN editorial; fluxo empresarial e comercial | PT operacional; listas, filtros, preços e prazos |',
'| Fonte sans e mono; sem nova marca | Display fluido, textos 16/17, CTA 56/64 | Corpo 14, controles 44, gaps 12 |',
'| Cores de status e alertas | Uso quando há contexto de pedido | Status persistentes em tabelas, SLA, histórico |',
'| Acessibilidade AA e teclado | Header com pílulas e grid 5/7 | Sidebar com contadores; tabela compacta |',
'| Mesmos tokens primitivos | bg #181919 / surface #232524 | Override semântico bg #161717 / surface #202221 |',
'', 'O alternador da documentação troca tokens semânticos e exemplos de contexto; não é tradução geral do site. O manifesto usa nomes de API estáveis em inglês e documentação em português.','',
'## Formato e fontes normativas','',
'JSON segue os tipos do [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/format/), com aliases e composites tipados. DTCG é especificação de Community Group, não uma W3C Recommendation. Modo é um token set de override, não um tipo DTCG inventado. [Tokens Studio — formato](https://github.com/tokens-studio/tokens-studio-for-figma-plugin-docs/blob/main/manage-settings/token-format.md) descreve o suporte ao formato com `$type`/`$value`. O import no Figma não foi executado nesta tarefa; há sets separados prontos para importação e instruções no README.']
write('audit.md','\n'.join(AUDIT_PARTS)+'\n')
# Separate token sets for Tokens Studio: select base + public; add admin last.
primitives={k:v for k,v in tokens.items() if k=='gg'}
semantics={k:v for k,v in tokens.items() if k in ['color','type','motion','density']}
component_tokens={k:v for k,v in tokens.items() if k not in ['gg','color','type','motion','density','admin','$extensions']}
dump('tokens/studio/primitives.json',primitives);dump('tokens/studio/semantic.json',semantics);dump('tokens/studio/components.json',component_tokens);dump('tokens/studio/admin.json',tokens['admin'])
# Compile breakpoints into media queries (CSS variables are invalid in media features).
component_css=(OUT/'components.template.css').read_text().replace('/* __GG_SELECTION_CONTROLS__ */',(OUT/'selection/controls.css').read_text())
for key,name in [('SM','sm'),('MD','md'),('LG','lg')]:component_css=component_css.replace('__BP_'+key+'__',str(flat['gg.breakpoint.'+name]['$value']['value'])+'px')
component_css+='\n'+(OUT/'tables/tables.css').read_text()
component_css+='\n'+(OUT/'lightbox/lightbox.css').read_text()
component_css+='\n'+(OUT/'drawer/drawer.css').read_text().replace('#gg2#gg2','.ds-drawer-scope')
component_css+='\n'+(OUT/'skeleton/skeleton.css').read_text()
component_css+='\n'+(OUT/'toast/toast.css').read_text()
component_css+='\n'+(OUT/'fields/fields.css').read_text()+'\n'+(OUT/'empty/empty.css').read_text()+'\n'+(OUT/'tooltip/tooltip.css').read_text()
write('components.css',component_css)
# Bind actual CSS parts to token paths, preserving typed aliases in the manifest.
css_to_token={var(k):k for k in flat if not k.startswith('admin.')}
for c in components:
 bindings=defaultdict(set)
 pattern=re.compile(r'\.gg-'+re.escape('field' if c['id'] in ['textarea','select'] else c['id'])+r'(?:__([\w-]+))?(?=[^\w-]|--|$)')
 for rule in re.finditer(r'([^{}]+)\{([^{}]*)\}',component_css):
  matches=list(pattern.finditer(rule.group(1)))
  if not matches:continue
  used={css_to_token[v] for v in re.findall(r'var\((--gg-[\w-]+)',rule.group(2)) if v in css_to_token}
  for selector in rule.group(1).split(','):
   parts=list(pattern.finditer(selector))
   if parts:bindings[parts[-1].group(1) or 'root'].update(used)
 c['tokenBindings']={part:sorted(paths) for part,paths in bindings.items()}
 c['inheritedTokens']=['color.text.primary','density.body','gg.font.family.sans']
 c['slotTokens']=[{'name':slot,'tokens':c['tokenBindings'].get(slot.split('/')[0].replace(' ','-'),c['tokenBindings'].get('root',[])),'note':'Composed slots may inherit tokens from Button, Field or Badge; see cssParts and inheritedTokens.'} for slot in c['slots']]
 c['cssParts']=list(bindings)
 if c['id'] in ['textarea','select']:c['requiredClasses']=['gg-field',c['className']]
dump('components.manifest.json',manifest)

# Resolve tokens and compute contrast against actual backgrounds in both modes.
def resolve(value,seen=()):
 if isinstance(value,str) and re.fullmatch(r'\{[^}]+\}',value):
  key=value[1:-1]
  if key in seen:raise ValueError('Circular token '+key)
  return resolve(flat[key]['$value'],seen+(key,))
 if isinstance(value,dict):return {k:resolve(v,seen) for k,v in value.items()}
 if isinstance(value,list):return [resolve(v,seen) for v in value]
 return value
def rgb(token,mode='site'):
 if token=='color.accent':token='color.accent.$root'
 key='admin.'+token if mode=='admin' and 'admin.'+token in flat else token
 return resolve(flat[key]['$value'])['components']
def luminance(c):return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v,w in zip(c,[.2126,.7152,.0722]))
def contrast(a,b):
 x,y=sorted([luminance(a),luminance(b)]);return (y+.05)/(x+.05)
contrast_rows=[]
for mode in ['site','admin']:
 for fg in ['color.text.primary','color.text.secondary','color.text.disabled','color.accent']+['color.status.'+x for x in ['design','review','approve','done','late','info']]:
  for bg in ['color.bg.page','color.bg.surface','color.bg.raised']:
   ratio=contrast(rgb(fg,mode),rgb(bg,mode));contrast_rows.append({'mode':mode,'foreground':fg,'background':bg,'ratio':round(ratio,3),'minimum':4.5,'pass':ratio>=4.5})
 for fg in ['field.border.default','color.focus']:
  for bg in ['color.bg.page','color.bg.surface','color.bg.raised']:
   ratio=contrast(rgb(fg,mode),rgb(bg,mode));contrast_rows.append({'mode':mode,'foreground':fg,'background':bg,'ratio':round(ratio,3),'minimum':3,'pass':ratio>=3})
 ratio=contrast(rgb('button.primary.text',mode),rgb('button.primary.bg',mode));contrast_rows.append({'mode':mode,'foreground':'button.primary.text','background':'button.primary.bg','ratio':round(ratio,3),'minimum':4.5,'pass':ratio>=4.5})
 # Accent-tinted selected surfaces are alpha composited, not assessed as raw RGB.
 alpha=resolve(flat['color.accent.subtle']['$value']);base=rgb('color.bg.surface',mode);tinted=[a*alpha['alpha']+b*(1-alpha['alpha']) for a,b in zip(alpha['components'],base)]
 for fg in ['color.text.primary','color.text.secondary','color.accent']:
  ratio=contrast(rgb(fg,mode),tinted);contrast_rows.append({'mode':mode,'foreground':fg,'background':'accent.subtle over surface','ratio':round(ratio,3),'minimum':4.5,'pass':ratio>=4.5})
assert all(r['pass'] for r in contrast_rows),[r for r in contrast_rows if not r['pass']]
dump('reports/contrast.json',contrast_rows)
# Full documentation is compiled into a single file. It uses no fetch/import/CDN.
css_tokens=(OUT/'tokens/tokens.css').read_text();css_doc=(OUT/'documentation.css').read_text();table_examples=(OUT/'tables/examples.template.js').read_text().replace('/* SUMMARY_TABLE */',(OUT/'shared/renderers/data/summaryTable.template.js').read_text()).replace('/* INDUSTRY_SUMMARY */',(OUT/'shared/renderers/data/industrySummaryDetails.template.js').read_text())
js=(OUT/'shared/renderers/steps/artisanConfigStepIcon.template.js').read_text()+'\n'+(OUT/'shared/renderers/steps/artisanConfigStepper.template.js').read_text()+'\n'+(OUT/'shared/renderers/project/batchMoreMenu.template.js').read_text()+'\n'+(OUT/'shared/renderers/project/batchBulkActions.template.js').read_text()+'\n'+(OUT/'shared/renderers/project/batchPagination.template.js').read_text()+'\n'+table_examples+'\n'+(OUT/'lightbox/lightbox.js').read_text()+'\n'+(OUT/'drawer/drawer.js').read_text()+'\n'+(OUT/'skeleton/skeleton.js').read_text()+'\n'+(OUT/'toast/toast.js').read_text()+'\n'+(ROOT/'src/components/gg-button.js').read_text()+'\n'+(OUT/'tooltip/tooltip.js').read_text()+'\n'+(OUT/'empty/empty.js').read_text()+'\n'+(OUT/'documentation.js').read_text()
# Approved alert library: reuse renderer and styles, scoping examples to the catalog.
css_doc+='\n'+(OUT/'alerts/alerts.css').read_text().replace('#gg2','.ds-alert-scope')
# Section examples consume the exact layout fragments; media context is retained.
section_source=(OUT/'shared/styles/site.css').read_text()
import re as section_re
def section_fragment(key):
 return section_re.search(r'/\* @fragment '+key+r' \*/(.*?)/\* @endfragment \*/',section_source,section_re.S).group(1).replace('#gg2','.ds-site-section')
css_doc+='\n'+''.join(section_fragment(key) for key in ['0106','0107','0112','0115'])
css_doc+='\n@media(max-width:700px){'+section_fragment('0162')+'.ds-site-section .pair{grid-template-columns:1fr}}'
css_doc+='\n'+''.join(section_fragment(key).replace('.ds-site-section','.ds-site-table') for key in ['0145','0146','0147','0657','0658','0659','0660','0661','0662','0663'])
css_doc+='\n'+''.join(section_fragment(key).replace('.ds-site-section','.ds-site-grid') for key in ['0108','0112'])
css_doc+='\n@media(max-width:700px){'+section_fragment('0161').replace('.ds-site-section','.ds-site-grid')+'}'
def grid_fragment(file,key):
 source=(OUT/file).read_text()
 return section_re.search(r'/\* @fragment '+key+r' \*/(.*?)/\* @endfragment \*/',source,section_re.S).group(1).replace('#gg2','.ds-site-grid')
css_doc+='\n'+grid_fragment('cards/choice-card.css','001')+grid_fragment('cards/choice-card.css','023')+grid_fragment('cards/project-card.css','001')+grid_fragment('cards/project-card.css','014')
css_doc+='\n@media(min-width:700px) and (max-width:1100px){'+grid_fragment('cards/choice-card.css','029')+'}@media(max-width:699px){'+grid_fragment('cards/choice-card.css','030')+'}'



css_doc+='\n'+(OUT/'shared/sound.css').read_text()
css_doc+='\n'+section_fragment('0357').replace('.ds-site-section','.ds-pagination-scope')
css_doc+='\n'+section_fragment('0364').replace('.ds-site-section','.ds-action-bar-scope')
css_doc+='\n'+''.join(section_fragment(k).replace('.ds-site-section','.ds-project-menu-scope') for k in ['0322', '0324', '0419', '0420', '0423', '0424', '0425'])
css_doc+='\n'+''.join(section_fragment(k).replace('.ds-site-section','.ds-stepper-scope') for k in ['0721','0724','0725','0726','0727','0728','0729','0730','0731','0732','0733'])
css_doc+='\n'+section_fragment('1260').replace('.ds-site-section[data-background-variant="blueprint-continuum"] gg-about-gallery .ag-view','.ds-stepper-layout-background')
# Native drawer/lightbox controls are documented from their current layout rules.
for source in [ROOT/'src/frame.html',ROOT/'src/components/business-identity.css']:
 native=source.read_text()
 native_rules=[]
 for line in native.splitlines():
  rule=line.strip()
  if (rule.startswith('#gg2') or rule.startswith('@media')) and ('project-drawer-icon' in rule or 'ag-lightbox-close' in rule):
   native_rules.append(rule.replace('#gg2','.ds-native-icon-scope'))
 css_doc+='\n'+'\n'.join(native_rules)

js=(OUT/'alerts/alerts.js').read_text()+'\n'+js
js=(ROOT/'src/components/icon-button.js').read_text()+'\n'+js
css_doc+='\n'+(ROOT/'src/components/link.css').read_text()
css_doc+='\n'+(ROOT/'src/components/selection-controls.css').read_text().replace('#gg2','.ds-selection-layout')
js=(ROOT/'src/components/link.js').read_text()+'\n'+js
# Dropzone specimens derive markup and visual rules from the current layout sources.
_layout=LAYOUT_SOURCE
def _div_sample(marker):
 start=_layout.index('<div class="'+marker)
 depth=0
 for m in re.finditer(r'</?div\b[^>]*>',_layout[start:]):
  depth+=-1 if m.group().startswith('</') else 1
  if depth==0:return _layout[start:start+m.end()]
 raise RuntimeError('Unclosed dropzone '+marker)
_contact=re.search(r'<button class="ct-drop"[^>]*>.*?</button>',_layout).group()
_describe=_div_sample('idea-reference-dropzone')
_drawer=_div_sample('project-drawer-drop')
_upload=_div_sample('batch-general-empty industry-dropzone batch-upload-empty')
_upload=_upload[:_upload.index('<input') ]+'</div>'
_upload=_upload.replace('${industryPrototypeBadge()}','')
_upload_icon=re.search(r'<svg\b.*?</svg>',_describe).group()
_drawer=_drawer.replace("${projectAttachmentIcon('upload')}",_upload_icon)
_drop_markup={'contact':_contact,'describe':_describe,'import':_upload,'drawer':_drawer}
_drop_keys=['.ct-drop','.idea-reference-dropzone','.idea-reference-upload-icon','.idea-reference-browse','.industry-dropzone','.batch-upload-empty','.batch-general-empty','.batch-empty-icon','.project-drawer-drop']
_drop_rules=[]
for _source in [_layout,(ROOT/'src/components/business-identity.css').read_text()]:
 for _line in _source.splitlines():
  if _line.startswith(('#gg2','@media')) and any(k in _line for k in _drop_keys):
   _drop_rules.append(_line.replace('#gg2-main','.ds-dropzone-main').replace('#gg2','.ds-dropzone-scope').replace(':hover',':is(:hover,.is-hover)').replace(':focus-visible',':is(:focus-visible,.is-focus)'))
css_doc+='\n'+'\n'.join(_drop_rules)

# Option pills and informational tags follow the current layout rules.
_pill_rules=[]
for _source in [_layout,(ROOT/'src/components/business-identity.css').read_text()]:
 for _line in _source.splitlines():
  if _line.startswith('#gg2'):
   for _rule in _line.split('}'):
    if '{' not in _rule:continue
    _selector=_rule.split('{',1)[0]
    if any(k in _selector for k in ['.ct-op','.ct-op:', '.ct-op[','.ct-op small','.idea-shortcuts .button','.idea-shortcuts .used','.__unused-tag-selector']):
     _pill_rules.append((_rule+'}').replace('#gg2-main','.ds-pill-main').replace('#gg2','.ds-pill-scope').replace(':hover',':is(:hover,.is-hover)').replace(':focus-visible',':is(:focus-visible,.is-focus)'))
css_doc+='\n'+'\n'.join(_pill_rules)

css_doc+='\n'+(OUT/'tags/tags.css').read_text()
js=(OUT/'tags/tags.js').read_text()+'\n'+js
_tag_applications=json.loads((OUT/'tags/applications.json').read_text())

# FAQ typography and focus come from the layout bridge.
for _line in (ROOT/'src/components/design-system-bridge.css').read_text().splitlines():
 if _line.startswith('#gg2') and '.gg-accordion' in _line and ':where' not in _line:
  css_doc+='\n'+_line.replace('#gg2','.ds-accordion-layout')
css_doc+='\n'+(OUT/'accordion/course-accordion.css').read_text()
js=(OUT/'accordion/course-accordion.js').read_text()+'\n'+js
_course_data=json.loads((ROOT/'src/data/courses.js').read_text().split('=',1)[1].strip().rstrip(';'))
import base64 as _b64
WORK_IMG='data:image/jpeg;base64,'+_b64.b64encode((OUT/'assets/work-render.jpg').read_bytes()).decode()
js=js.replace('function foundations(){',(OUT/'foundations/layout-colors-docs.js').read_text()+'\nfunction foundations(){',1)
__import__('subprocess').run(['node',str(ROOT/'scripts/layout-spacing.mjs')],cwd=ROOT,check=True)
if '--skip-previews' not in __import__('sys').argv:
 __import__('subprocess').run(['node',str(ROOT/'scripts/build-spacing-preview.mjs')],cwd=ROOT,check=True)
js=js.replace('function foundations(){',(OUT/'foundations/layout-spacing-docs.js').read_text()+'\nfunction foundations(){',1)
layout_colors=__import__('runpy').run_path(str(OUT/'foundations/layout-colors.py'))['build_layout_colors'](ROOT,OUT)
data={'manifest':manifest,'tokens':tokens,'flat':flat,'contrast':contrast_rows,'assets':{'workRender':WORK_IMG,'dropzoneMarkup':_drop_markup,'courseModules':_course_data[0]['modulos'],'tagApplications':_tag_applications,'layoutRevision':str(__import__('time').time_ns()),'layoutTypography':{'registry':_layout_typography,'report':json.loads((OUT/'reports/site-typography-connection.json').read_text())},'layoutSpacing':json.loads((OUT/'foundations/layout-spacing.json').read_text()),'layoutSpacingMeasured':json.loads((OUT/'foundations/layout-spacing-measured.json').read_text()),'layoutColors':layout_colors}}
data['componentAudit']=json.loads((OUT/'reports/ds-layout-audit.json').read_text())
serialized=json.dumps(data,ensure_ascii=False).replace('<','\\u003c')
_connected_styles=__import__('subprocess').run(['node',str(ROOT/'scripts/site-colors.mjs'),'--css'],input=component_css+'\n'+css_doc,text=True,capture_output=True,check=True,cwd=ROOT).stdout
page=(OUT/'index.template.html').read_text().replace('__CSS__',css_tokens+'\n'+_connected_styles).replace('__DATA__',serialized).replace('__JS__',js)
write('index.html',page)
print(f'Built design-system only: {len(flat)} typed tokens; {len(components)} component APIs; {len(contrast_rows)} AA checks; {len(colors)} distinct color literals audited.')

if "--docs-only" not in __import__("sys").argv:
 exec(compile((OUT/"footer-preview.py").read_text(), str(OUT/"footer-preview.py"), "exec"))
 __import__("subprocess").run(["python3",str(ROOT/"scripts/build-component-previews.py")],cwd=ROOT,check=True)

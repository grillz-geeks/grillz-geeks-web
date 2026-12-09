"""Read-only colour inventory of shipping site sources. Never writes the layout.
The mirrored tokens are documentation exports, not a replacement for runtime tokens.
"""
from pathlib import Path
from collections import defaultdict
import re,json,hashlib,colorsys
COLOR_PROPS=re.compile(r'^(?:color|background(?:-color|-image)?|border(?:-[a-z]+)*|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|accent-color|caret-color|--[\w-]+)$')
LITERAL=re.compile(r'#[\da-fA-F]{8}\b|#[\da-fA-F]{6}\b|#[\da-fA-F]{4}\b|#[\da-fA-F]{3}\b|(?:rgba?|hsla?)\([^()]*\)|\b(?:white|black|transparent)\b',re.I)

def normalize(raw):
 v=raw.lower().strip()
 if v in ('white','black','transparent'):v={'white':'#ffffff','black':'#000000','transparent':'#00000000'}[v]
 if v.startswith('#'):
  h=v[1:]
  if len(h) in (3,4):h=''.join(c*2 for c in h)
  if len(h)==6:h+='ff'
  return tuple(int(h[i:i+2],16) for i in (0,2,4))+(round(int(h[6:8],16)/255,6),)
 if v.startswith(('rgb(','rgba(')):
  parts=re.split(r'\s*[,/]\s*|\s+',v[v.index('(')+1:-1].strip())
  try:
   rgb=tuple(round(float(x[:-1])*2.55) if x.endswith('%') else round(float(x)) for x in parts[:3]);a=parts[3] if len(parts)>3 else '1';a=float(a[:-1])/100 if a.endswith('%') else float(a)
   return rgb+(round(a,6),)
  except (ValueError,IndexError):return None
 if v.startswith(('hsl(','hsla(')):
  parts=re.split(r'\s*[,/]\s*|\s+',v[v.index('(')+1:-1].strip())
  try:
   h=float(parts[0].removesuffix('deg'))%360/360;s=float(parts[1].rstrip('%'))/100;l=float(parts[2].rstrip('%'))/100
   rgb=colorsys.hls_to_rgb(h,l,s);a=parts[3] if len(parts)>3 else '1';a=float(a[:-1])/100 if a.endswith('%') else float(a)
   return tuple(round(c*255) for c in rgb)+(round(a,6),)
  except (ValueError,IndexError):return None
 return None

def css_value(rgba):
 r,g,b,a=rgba
 return '#%02x%02x%02x'%(r,g,b) if a==1 else f'rgb({r} {g} {b} / {a:g})'

def rules(css):
 css=re.sub(r'/\*[\s\S]*?\*/','',css)
 i=0
 while i<len(css):
  start=css.find('{',i)
  if start<0:break
  selector=css[i:start].strip();depth=1;j=start+1;quote=None
  while j<len(css) and depth:
   c=css[j]
   if quote:
    if c==quote and css[j-1]!='\\':quote=None
   elif c in '\"\'':quote=c
   elif c=='{':depth+=1
   elif c=='}':depth-=1
   j+=1
  body=css[start+1:j-1]
  if selector.startswith(('@media','@supports','@container','@layer')):yield from rules(body)
  elif not selector.startswith('@') and selector and '${' not in selector:yield selector,body
  i=j

def site_selector(s):
 if re.search(r'admin|\.aq-page|\.ad-',s,re.I) and '.auth' not in s:return False
 variants=re.findall(r'data-background-variant\s*=\s*["\']([^"\']+)',s)
 return not variants or all(v=='blueprint-continuum' for v in variants)

def css_blocks(raw,suffix):
 # Data assets cannot be colour declarations. Preserve newlines for source references.
 clean=re.sub(r'data:[^\s\"\')`]+',lambda m:' '*len(m.group()),raw)
 if suffix=='.css':return [(clean,0)]
 out=[(m.group(1),m.start(1)) for m in re.finditer(r'<style\b[^>]*>([\s\S]*?)</style>',clean,re.I)]
 # Embedded shadow-root CSS in JSON strings and template literals.
 for m in re.finditer(r'\b(?:const|let)\s+([\w]+)\s*=\s*("(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)',clean):
  name,literal=m.groups()
  if 'admin' in name.lower():continue
  if not any(k in name.lower() for k in ('css','style','refinement')):continue
  try:value=json.loads(literal) if literal.startswith('"') else literal[1:-1]
  except ValueError:continue
  if '{' in value:out.append((value,m.start(2)))
 for m in re.finditer(r'\.textContent\s*=\s*`([^`]+)`',clean):
  if '{' in m.group(1):out.append((m.group(1),m.start(1)))
 return out

# Names describe observed applications; source values are never rewritten or merged.
PALETTE=[
 ('navy','Navy da marca','#0c2266','Marca','Texto no claro, botões, links e contornos'),
 ('blueprint','Navy blueprint','#051d4b','Superfícies','Home, Academy, navegação escura e resumo de Describe it'),
 ('white','Branco','#ffffff','Superfícies','Fundos claros, texto e linhas inversas'),
 ('yellow','Amarelo da marca','#efb941','Marca','CTAs, seleção, tags e arestas CAD'),
 ('yellow-light','Amarelo claro','#f1dc9c','Marca','Texto e destaque suave sobre navy'),
 ('mist','Mist','#f3f7ff','Superfícies','Superfícies claras e fundos suaves'),
 ('ice','Azul suave','#d6e8ff','Superfícies','Alertas, tags, dropzones e counter'),
 ('ice-border','Borda azul suave','#b5d1f6','Bordas','Contorno das tags azuis'),
 ('slate-light','Slate claro','#c4cee4','Texto e bordas','Texto secundário e contorno no resumo escuro'),
 ('slate','Slate','#a8b5d4','Texto e bordas','Texto secundário escuro e switch desligado'),
 ('text-secondary','Azul secundário','#53618a','Texto e bordas','Textos de apoio em superfícies claras'),
 ('border','Contorno claro','#c6cee3','Texto e bordas','Campos, seletores e cards de volume'),
 ('selection-hover','Hover de seleção','#233e82','Estados','Hover dos controles de seleção'),
 ('disabled-bg','Fundo desabilitado','#e3e5e9','Estados','Fundo do botão primário desabilitado'),
 ('disabled-circle','Círculo desabilitado','#b5bac3','Estados','Círculo do botão primário desabilitado'),
 ('disabled-text','Texto desabilitado','#8a909b','Estados','Texto do botão primário desabilitado'),
 ('success','Sucesso','#267b72','Feedback','Alerta de sucesso e confirmação'),
 ('success-soft','Fundo de sucesso','#dcefeb','Feedback','Alerta contextual de sucesso'),
 ('error','Erro','#b42f25','Feedback','Alerta de erro'),
 ('error-soft','Fundo de erro','#f8e1df','Feedback','Alerta contextual de erro'),
 ('warning-soft','Fundo de atenção','#fff0ca','Feedback','Alerta contextual de atenção'),
 ('cad-red','Separação CAD · vermelho','#ff2b3d','Interação CAD','Efeito de separação do texto no hover'),
 ('cad-cyan','Separação CAD · ciano','#19e3ff','Interação CAD','Efeito de separação do texto no hover'),
]
ROLES=[
 ('text.on-light','Texto principal · claro','navy','text','#ffffff'),
 ('text.on-dark','Texto principal · escuro','white','text','#051d4b'),
 ('text.secondary-dark','Texto secundário · escuro','slate-light','text','#051d4b'),
 ('surface.page-dark','Página escura','blueprint','surface',None),
 ('surface.summary','Resumo de pedidos','blueprint','surface',None),
 ('surface.page-light','Página clara','white','surface',None),
 ('surface.soft','Superfície de apoio','ice','surface',None),
 ('action.accent','Ação amarela','yellow','surface',None),
 ('action.brand','Ação navy','navy','surface',None),
 ('border.on-light','Contorno no claro','navy','border',None),
 ('border.on-dark','Contorno no escuro','white','border',None),
 ('selection.off','Switch desligado','slate','surface',None),
 ('feedback.success','Sucesso','success','text','#dcefeb'),
 ('feedback.error','Erro','error','text','#f8e1df'),
 ('cad.corners','Arestas CAD','yellow','border',None),
]

def source_sample(items,limit):
 selected=[];seen=set()
 for item in items:
  if item['file'] not in seen:selected.append(item);seen.add(item['file'])
  if len(selected)==limit:return selected
 for item in items:
  if item not in selected:selected.append(item)
  if len(selected)==limit:break
 return selected

def build_layout_colors(root,out):
 registry=json.loads((out/'tokens/site-colors.json').read_text());live={};source_map={}
 def registry_walk(node,prefix=''):
  for key,value in node.items():
   if key.startswith('$'):continue
   path=(prefix+'.' if prefix else '')+key
   if '$value' in value:
    live[path]=value;original=value.get('$extensions',{}).get('gg.site',{}).get('sourceRGBA')
    if original is not None:source_map[tuple(original)]=path
   else:registry_walk(value,path)
 registry_walk(registry)
 def live_rgba(name):
  obj=live[name];value=obj['$value']
  if isinstance(value,str):return live_rgba(value[1:-1])
  base=obj.get('$extensions',{}).get('gg.site',{}).get('base')
  rgb=live_rgba(base)[:3] if base else tuple(round(c*255) for c in value['components'])
  return tuple(rgb)+(round(value.get('alpha',1),6),)
 build=(root/'scripts/build.mjs').read_text()
 source_names=set(re.findall(r"read\(['\"]((?:src/components|design-system-v2/(?:alerts|tags|accordion))/[^'\"]+\.(?:css|js))['\"]\)",build))
 source_names.add('src/frame.html')
 source_names.add('design-system-v2/components.css')
 # These source CSS files are concatenated by the layout builder.
 source_names.update(['src/components/selected-work.css','src/components/cases-carousel.css','src/components/media-cursor.css'])
 records=[];by_rgba=defaultdict(list);variables=[];gradients=[];expressions=[];hashes={}
 for name in sorted(source_names):
  path=root/name
  if not path.is_file():continue
  raw=path.read_text();hashes[name]=hashlib.sha256(raw.encode()).hexdigest()
  for css,offset in css_blocks(raw,path.suffix):
   search_at=0
   for selector,body in rules(css):
    if not site_selector(selector):continue
    if name=='design-system-v2/components.css' and not re.search(r'gg-button|gg-cad-|gg-arrow-icon|gg-sr|gg-accordion|gg-radio|gg-checkbox|gg-switch|gg-header__link',selector):continue
    pos=css.find(body,search_at);search_at=max(0,pos)+len(body)
    for m in re.finditer(r'([\w-]+)\s*:\s*([^;{}]+)',body):
     prop,value=m.group(1),m.group(2).strip()
     if not COLOR_PROPS.fullmatch(prop):continue
     literals=list(LITERAL.finditer(value));refs=re.findall(r'var\(\s*(--[\w-]+)',value)
     if not literals and not refs and 'currentColor' not in value:continue
     if prop.startswith('--') and not literals and not any(re.search(r'color|ink|paper|bg|line|fill|accent|guide|focus|tint|stroke',r,re.I) for r in refs):continue
     loc={'file':name,'line':raw.count('\n',0,offset+max(0,pos))+1,'selector':selector[:600],'property':prop,'value':value[:1800]}
     records.append(loc)
     if refs:variables.append({**loc,'references':refs})
     if 'gradient(' in value:gradients.append(loc)
     if 'color-mix(' in value or 'currentColor' in value:expressions.append(loc)
     for match in literals:
      norm=normalize(match.group())
      if norm:by_rgba[norm].append({**loc,'literal':match.group()})
 # Resolve only global shared tokens; scoped variables can intentionally have different values.
 shared_raw=(root/'design-system-v2/tokens/tokens.css').read_text()
 shared_defs={m.group(1):m.group(2).strip() for m in re.finditer(r'(--gg-[\w-]+)\s*:\s*([^;{}]+)',shared_raw.split('[data-gg-mode="admin"]')[0])}
 def resolve(name,seen=()):
  if name in seen:return None
  value=shared_defs.get(name,'');norm=normalize(value)
  if norm:return norm
  match=re.fullmatch(r'var\((--[\w-]+)\)',value)
  return resolve(match.group(1),seen+(name,)) if match else None
 used_refs=defaultdict(list)
 for row in variables:
  for ref in row['references']:used_refs[ref].append(row)
 shared_by_color=defaultdict(list)
 for name in shared_defs:
  resolved=resolve(name)
  if resolved and name in used_refs:shared_by_color[resolved].append(name)
 palette=[];token_tree={'layout':{'color':{},'semantic':{},'alpha':{}},'$extensions':{'gg.layout':{'mode':'documentation-mirror','sourceDirection':'layout-to-documentation'}}};css_lines=['/* Documentation mirror only. Not imported by the site. */',':root{']
 for ident,label,value,group,usage in PALETTE:
  norm=normalize(value);evidence=by_rgba.get(norm,[])
  refs=shared_by_color.get(norm,[])
  if not evidence and not refs:continue
  token=source_map.get(norm,'site.color.'+ident)
  current=live_rgba(token);value=css_value(current)
  refs=list(dict.fromkeys(['--gg-'+token.replace('.','-')]+refs))
  obj={'$type':'color','$value':{'colorSpace':'srgb','components':[n/255 for n in current[:3]],'alpha':current[3]},'$description':usage,'$extensions':{'gg.layout':{'sourceValue':value,'sourceReferences':source_sample(evidence,8),'sharedVariables':refs}}}
  token_tree['layout']['color'][ident]=obj
  css_name='--gg-'+token.replace('.','-');css_lines.append(f'  --layout-color-{ident}:{value};')
  palette.append({'id':ident,'label':label,'value':value,'group':group,'usage':usage,'token':token,'cssName':css_name,'sources':source_sample(evidence,8),'sourceFiles':sorted(set(e['file'] for e in evidence)),'searchContexts':' '.join(sorted(set(e['selector'] for e in evidence))),'occurrences':len(evidence),'sharedVariables':refs})
 palette_by_id={p['id']:p for p in palette};roles=[]
 for ident,label,primitive,kind,bg in ROLES:
  if primitive not in palette_by_id:continue
  alias='{layout.color.'+primitive+'}'
  node=token_tree['layout']['semantic'];parts=ident.split('.')
  for part in parts[:-1]:node=node.setdefault(part,{})
  node[parts[-1]]={'$type':'color','$value':alias,'$description':label}
  css_lines.append('--layout-semantic-'+ident.replace('.','-')+':var(--layout-color-'+primitive+');')
  roles.append({'id':ident,'label':label,'alias':alias.replace('layout.color.','site.color.'),'value':palette_by_id[primitive]['value'],'kind':kind,'background':bg,'sharedVariables':palette_by_id[primitive]['sharedVariables']})
 # Document actual alpha values separately from opaque base colours.
 alpha=[]
 for norm,evidence in by_rgba.items():
  if 0<=norm[3]<1:
   ident='rgb-%02x%02x%02x-a%s'%(*norm[:3],str(norm[3]).replace('.','_'))
   current=live_rgba(source_map[norm]) if norm in source_map else norm
   alpha.append({'id':ident,'value':css_value(current),'alpha':current[3],'base':'#%02x%02x%02x'%current[:3],'occurrences':len(evidence),'sources':source_sample(evidence,4)})
   token_tree['layout']['alpha'][ident]={'$type':'color','$value':{'colorSpace':'srgb','components':[n/255 for n in norm[:3]],'alpha':norm[3]},'$extensions':{'gg.layout':{'base':'#%02x%02x%02x'%norm[:3],'sourceReferences':source_sample(evidence,4)}}}
   css_lines.append(f'  --layout-alpha-{ident}:{css_value(current)};')
 # Preserve every additional opaque declaration as an observed token, without
 # recommending legacy/fallback colours as members of the named site palette.
 token_tree['layout']['observed']={}
 named={normalize(p['value']) for p in palette}
 for norm,evidence in by_rgba.items():
  if norm[3]!=1 or norm in named:continue
  ident='rgb-%02x%02x%02x'%norm[:3]
  token_tree['layout']['observed'][ident]={'$type':'color','$value':{'colorSpace':'srgb','components':[n/255 for n in norm[:3]],'alpha':1},'$description':'Declared in a site source; may be a fallback or overridden rule.','$extensions':{'gg.layout':{'sourceReferences':source_sample(evidence,4)}}}
  css_lines.append(f'  --layout-observed-{ident}:{css_value(norm)};')
 inventory=[{'value':css_value(norm),'rgba':norm,'occurrences':len(evidence),'formats':sorted(set(e['literal'] for e in evidence)),'sources':evidence} for norm,evidence in by_rgba.items()]
 inventory.sort(key=lambda x:-x['occurrences']);alpha.sort(key=lambda x:(x['base'],-x['alpha']))
 css_lines+=['}']
 report={'connection':'live-site-token-registry','editableSource':'design-system-v2/tokens/site-colors.json','scope':'site source declarations; excludes admin-only selectors and reference files; does not claim every declaration wins the cascade','sources':hashes,'palette':palette,'roles':roles,'alpha':alpha,'inventory':inventory,'variables':variables,'gradients':gradients,'expressions':expressions}
 folder=out/'foundations';folder.mkdir(exist_ok=True)
 (folder/'layout-colors.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 (folder/'layout-colors.tokens.json').write_text(json.dumps(token_tree,ensure_ascii=False,indent=2)+'\n')
 (folder/'layout-colors.css').write_text('\n'.join(css_lines)+'\n')
 return report

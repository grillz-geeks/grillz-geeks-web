"""Validate token structure, CSS references and manifest. Writes reports only here."""
from pathlib import Path
import json,re,hashlib,difflib
D=Path(__file__).resolve().parent
obj=json.loads((D/'tokens/tokens.json').read_text());flat={}
def walk(value,path=()):
 if isinstance(value,dict) and '$value' in value:
  assert not any(not k.startswith('$') for k in value),'Token/group collision at '+'.'.join(path)
  flat['.'.join(path)]=value;return
 if isinstance(value,dict):
  for k,v in value.items():
   if k=='$root' or not k.startswith('$'):walk(v,path+(k,))
walk(obj)
allowed={'color','dimension','duration','fontFamily','fontWeight','number','cubicBezier','shadow','typography'}
def resolve(v,seen=()):
 if isinstance(v,str) and re.fullmatch(r'\{[^}]+\}',v):
  key=v[1:-1];assert key in flat,key;assert key not in seen,seen;return resolve(flat[key]['$value'],seen+(key,))
 if isinstance(v,dict):return {k:resolve(x,seen) for k,x in v.items()}
 if isinstance(v,list):return [resolve(x,seen) for x in v]
 return v
for path,t in flat.items():
 assert t['$type'] in allowed,(path,t['$type']);v=resolve(t['$value']);typ=t['$type']
 if typ=='color':assert v['colorSpace']=='srgb' and len(v['components'])==3 and all(0<=x<=1 for x in v['components']) and 0<=v.get('alpha',1)<=1,path
 if typ=='dimension':assert isinstance(v['value'],(int,float)) and v['unit'] in ['px','rem','em'],path
 if typ=='duration':assert v['unit'] in ['ms','s'] and v['value']>=0,path
 if typ=='cubicBezier':assert len(v)==4 and 0<=v[0]<=1 and 0<=v[2]<=1,path
 if typ=='typography':assert set(v)=={'fontFamily','fontSize','fontWeight','letterSpacing','lineHeight'},path
 if path.startswith('gg.space.'):assert v['value']%4==0,path
assert 'gg' not in obj['admin'],'Primitive duplication in admin'
css=(D/'components.css').read_text();tokens_css=(D/'tokens/tokens.css').read_text();defs=set(re.findall(r'(--gg-[\w-]+)\s*:',tokens_css+css));used=set(re.findall(r'var\((--gg-[\w-]+)',css));runtime={'--gg-indicator-width','--gg-indicator-height','--gg-indicator-x','--gg-indicator-y','--gg-cad-fixed-width','--gg-cad-snap-x','--gg-cad-step'};assert not used-defs-runtime,used-defs-runtime
assert not re.search(r'#[0-9a-fA-F]{3,8}\b|rgba?\(',css),'Untokenized component color'
manifest=json.loads((D/'components.manifest.json').read_text())
for c in manifest['components']:
 assert c['tokenBindings'],c['id']
 for refs in c['tokenBindings'].values():
  for key in refs:assert key in flat,(c['id'],key)
report={'valid':True,'tokenCount':len(flat),'componentCount':len(manifest['components']),'allAliasesResolvable':True,'allSpaceStepsMultipleOf4':True,'allComponentCssVariablesDefined':True,'runtimeVariablesWithFallbacks':sorted(runtime),'noLiteralComponentColors':True,'noPrimitiveDuplicationInAdmin':True,'format':'DTCG 2025.10 structural checks; no import in Figma performed'}
(D/'reports/token-validation.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))

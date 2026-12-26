"""art/provisional의 생물 시트를 잘라 creatures.png를 만들고 art.js의 FISH 좌표를 갱신한다.
필요: pip install pillow numpy scipy   실행: python tools/build_creatures.py (저장소 맨 위 폴더에서)"""
from PIL import Image
import numpy as np, json, re
from scipy import ndimage as nd
SHEET={'s':'creatures_shallow_v3','d':'creatures_deep_v3','f':'fish_collection_12_v1'}
sh={k:np.array(Image.open(f'art/provisional/{v}.png').convert('RGBA')).astype(np.float32) for k,v in SHEET.items()}
# 이름: (시트, 왼쪽, 위, 오른쪽, 아래, 게임에서의 폭)
B={'stripe':('s',115,167,451,408,34),'sardine':('s',564,220,994,376,31),'seahorse':('s',1176,96,1398,455,30),'turtle':('s',37,647,488,904,68),'ray':('s',528,589,1016,912,82),
'jelly':('d',114,128,400,524,44),'squid':('d',506,200,995,395,68),'angler':('d',1082,160,1457,403,62),'eel':('d',41,703,554,828,98),'whale':('d',621,623,1488,913,330),
'clown':('f',816,407,1110,589,30),'tang':('f',1174,408,1504,591,36),'puffer':('f',30,712,351,900,38),'trigger':('f',394,678,730,910,46),'lion':('f',437,366,755,616,46),'tuna':('f',36,113,377,279,60),
'mahi':('f',400,109,746,287,58),'barra':('f',1158,149,1513,255,66),'sail':('f',763,82,1146,288,96),'shark':('f',27,394,411,595,110),'moray':('f',757,697,1105,892,62),'coel':('f',1124,687,1520,903,88)}
parts=[];J={}
for n,(k,x0,y0,x1,y1,w) in B.items():
    m=0 if k=='f' else 6
    c=sh[k][max(0,y0-m):y1+m,max(0,x0-m):x1+m]; al=c[...,3]/255; al=np.where(al<(.25 if n=='jelly' else .5),0,al)
    l,q=nd.label(nd.binary_dilation(al>0,iterations=3));z=nd.sum(al>0,l,range(1,q+1));al=al*np.isin(l,[i+1 for i in range(q) if z[i]>z.max()*(.1 if k=='f' else .02)])
    ys,xs=np.where(al>0);c=c[ys.min():ys.max()+1,xs.min():xs.max()+1];al=al[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32)
    h=round(al.shape[0]*w/al.shape[1])
    A=np.array(Image.fromarray(al).resize((w,h),Image.BOX)); r=np.stack([np.array(Image.fromarray(c[...,j]*al).resize((w,h),Image.BOX)) for j in range(3)],-1)/np.maximum(A,.01)[...,None]
    r=np.clip((r-120)*1.14+126,0,255)
    o=np.where(A>.2,np.clip(A*1.25,0,1)*225,0) if n=='jelly' else np.where(A>(.32 if n in('eel','squid','sail','lion') else .45),255,0)
    p=np.dstack([r,o]).astype(np.uint8)
    if n=='squid': p=p[:,::-1]
    p[p[...,3]==0]=0; parts.append((n,p))
W=max(p.shape[1] for _,p in parts);x=y=rowh=0;pos=[]
for n,p in sorted(parts,key=lambda t:t[1].shape[0]):
    h,w=p.shape[:2]
    if x+w>W: x=0;y+=rowh+1;rowh=0
    J[n]=[x,y,w,h];pos.append((x,y,p));x+=w+1;rowh=max(rowh,h)
S=np.zeros((y+rowh,W,4),np.uint8)
for x,y,p in pos:S[y:y+p.shape[0],x:x+p.shape[1]]=p
Image.fromarray(S).save('creatures.png',optimize=True)
s=open('art.js',encoding='utf-8').read();s=re.sub(r'const FISH=.*',lambda m:'const FISH='+json.dumps(J)+';',s,count=1);open('art.js','w',encoding='utf-8').write(s)
print(len(J),S.shape)

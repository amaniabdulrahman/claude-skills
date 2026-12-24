#!/usr/bin/env python3
"""Get a product photo ready.
  python3 prep.py photo.jpg out-folder [--name product] [--box x0,y0,x1,y1] [--keep]
Writes <name>.png (product cut out, or the untouched photo with --keep / when the background is too busy),
<name>-check.jpg (look at it!) and prints the picture's main colours.
--poly: for busy backgrounds, look at the photo and trace the product roughly, 10-25 points in pixels of the ORIGINAL
photo: "x,y x,y x,y ..." (a little outside the edge is fine; the cut snaps to the real edge). See-through gaps, such as the space
inside a bag handle, go after a semicolon: "outline ; hole ; hole".
--exact: with --poly, use your outline as it is (glass, white-on-white, straight-sided boxes and bottles).
--box: a rectangle around the product, quicker but weaker."""
import argparse,os,sys
import numpy as np
from PIL import Image,ImageOps
ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);ap.add_argument('photo');ap.add_argument('out');ap.add_argument('--name',default='product');ap.add_argument('--box');ap.add_argument('--poly');ap.add_argument('--exact',action='store_true');ap.add_argument('--keep',action='store_true');x=ap.parse_args()
os.makedirs(x.out,exist_ok=True);im=ImageOps.exif_transpose(Image.open(x.photo)).convert('RGBA');s=1600/max(im.size)
k=min(1,s);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS) if k<1 else im
a=np.array(im);al=a[...,3];how='already transparent'
def cut(rgb):
    try:import cv2
    except ImportError:sys.exit('ERROR: pip install opencv-python-headless (needed to cut out the background)')
    h,w=rgb.shape[:2];bgr=rgb[...,::-1].copy();lab=cv2.cvtColor(bgr,cv2.COLOR_BGR2LAB).astype(np.float32);b=max(4,round(min(h,w)*.02));ring=np.concatenate([lab[:b].reshape(-1,3),lab[:,:b].reshape(-1,3),lab[:,-b:].reshape(-1,3)]);med=np.median(ring,0);spread=np.percentile(np.linalg.norm(ring-med,axis=1),85)
    m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
    if x.box:x0,y0,x1,y1=[int(float(q)*k) for q in x.box.split(',')]
    else:x0,y0,x1,y1=b,b,w-b,h-b
    m[:]=cv2.GC_BGD;m[y0:y1,x0:x1]=cv2.GC_PR_BGD;d=np.linalg.norm(lab-med,axis=2);m[y0:y1,x0:x1][d[y0:y1,x0:x1]>max(14,spread*1.6)]=cv2.GC_PR_FGD
    if x.poly:
        P=[np.array([[float(v)*k for v in q.split(',')] for q in g.split()],np.int32) for g in x.poly.split(';') if g.strip()];z=np.zeros((h,w),np.uint8);cv2.fillPoly(z,P[:1],1);cv2.fillPoly(z,P[1:],0) if P[1:] else 0;e=max(3,round(min(h,w)*.018));el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1));el2=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4*e+1,4*e+1))
        m[:]=cv2.GC_BGD;m[cv2.dilate(z,el)>0]=cv2.GC_PR_BGD;m[z>0]=cv2.GC_PR_FGD;m[cv2.erode(z,el2)>0]=cv2.GC_FGD
    if x.exact and x.poly:return np.clip((cv2.GaussianBlur(z.astype(np.float32),(0,0),1.4)-.3)/.4,0,1),spread
    f=min(1,700/max(h,w));sm=cv2.resize(m,None,fx=f,fy=f,interpolation=cv2.INTER_NEAREST);cv2.grabCut(cv2.resize(bgr,(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_AREA),sm,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    g=((sm==1)|(sm==3)).astype(np.uint8);n,L,st,_=cv2.connectedComponentsWithStats(g);
    if n<2:return None,spread
    top=st[1:,4].max();keep=np.isin(L,[i for i in range(1,n) if st[i,4]>top*.12]).astype(np.uint8);inv=1-keep;n2,L2,s2,_=cv2.connectedComponentsWithStats(inv);edge=set(L2[0])|set(L2[-1])|set(L2[:,0])|set(L2[:,-1])
    for i in range(1,n2):
        if i not in edge and s2[i,4]<keep.size*.004:keep[L2==i]=1
    keep=cv2.morphologyEx(keep,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));M=cv2.GaussianBlur(cv2.resize(keep.astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC),(0,0),max(1.2,.9/f));return np.clip((M-.42)/.3,0,1),spread
if (al<250).mean()<.03:
    if x.keep:how='kept as a photo'
    else:
        M,sp=cut(a[...,:3]);cov=0 if M is None else float((M>.5).mean())
        if M is None or not .03<cov<.93:how='background too busy, kept as a photo (try --poly)'
        else:a[...,3]=(M*255).astype(np.uint8);how=f'cut out, product covers {cov:.0%}, background unevenness {sp:.0f}'+(' (busy: check the edges, use --poly if they are wrong)' if sp>22 else '')
r=Image.fromarray(a);bb=r.getchannel('A').point(lambda v:255*(v>20)).getbbox();r=r.crop(bb);r.save(f'{x.out}/{x.name}.png')
c=Image.new('RGB',(r.width*2,r.height),'#0d6b62');c.paste(Image.new('RGB',r.size,'#f27405'),(r.width,0));c.paste(r,(0,0),r);c.paste(r,(r.width,0),r);c.thumbnail((1200,1200));c.save(f'{x.out}/{x.name}-check.jpg')
o=np.array(r);px=o[o[...,3]>200][:,:3];q=Image.fromarray(px[np.linspace(0,len(px)-1,40000).astype(int)].reshape(200,200,3)).quantize(5);pal=q.getpalette()[:15];n=sorted(q.getcolors(),reverse=True)
print(how);print('size',r.size);print('main colours:',' '.join('#%02x%02x%02x'%tuple(pal[i*3:i*3+3])+f' {c/400:.0f}%' for c,i in n))

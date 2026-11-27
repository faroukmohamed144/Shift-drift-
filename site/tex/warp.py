import numpy as np
from PIL import Image
def coeffs(dst,src):
    A=[];B=[]
    for (x,y),(X,Y) in zip(dst,src):
        A.append([x,y,1,0,0,0,-X*x,-X*y]);B.append(X)
        A.append([0,0,0,x,y,1,-Y*x,-Y*y]);B.append(Y)
    return np.linalg.solve(np.array(A,float),np.array(B,float)).tolist()
# name: photo, quad TL,TR,BR,BL (source px), output size (w,h) keeping real aspect
J={
 't':('captain-t-single-cabin-2.jpg',[(480,168),(1120,168),(1120,800),(480,800)],(1.68,1.655)),
 'v':('captain-v-cargo-3.jpg',[(275,611),(811,611),(811,1190),(275,1190)],(2.0,2.34)),
 'c':('captain-c-10000-1.jpg',[(339,229),(808,160),(816,918),(275,822)],(2.2,1.85)),
 'e':('captain-e-6000-1.jpg',[(335,228),(700,110),(700,855),(210,845)],(1.98,1.85)),
 'w':('captain-w-single-cabin-1.jpg',[(118,118),(840,95),(760,800),(95,775)],(1.6,1.68)),
}
for k,(f,q,(w,h)) in J.items():
    im=Image.open('orig/'+f).convert('RGB')
    W=1024;H=int(1024*h/w)
    c=coeffs([(0,0),(W,0),(W,H),(0,H)],q)
    out=im.transform((W,H),Image.PERSPECTIVE,c,Image.BICUBIC)
    out.save(f'tex/front-{k}.jpg',quality=86);print(k,out.size)
s=Image.new('RGB',(5*300,330),'black')
for i,k in enumerate(J):
    t=Image.open(f'tex/front-{k}.jpg');t.thumbnail((290,320));s.paste(t,(i*300,0))
s.save('fronts.jpg')
# paint what lies outside the cab outline (rounded corners, background at the edges) in body white
from PIL import ImageDraw
R={'t':.10,'v':.16,'c':.06,'e':.07,'w':.14}
for k in J:
    im=Image.open(f'tex/front-{k}.jpg').convert('RGB');W,H=im.size
    mask=Image.new('L',(W,H),0);d=ImageDraw.Draw(mask);rad=int(W*R[k]);ins=int(W*.012)
    d.rounded_rectangle([ins,ins,W-ins,H+rad],radius=rad,fill=255)
    bg=Image.new('RGB',(W,H),(236,238,241))
    Image.composite(im,bg,mask).save(f'tex/front-{k}.jpg',quality=84)

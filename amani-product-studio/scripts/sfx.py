"""Synthesised sound effects (no samples, no music). events = [[seconds, kind, gain], ...]"""
import wave
import numpy as np
SR=48000
def build(events,total,path,gain=1.0):
    n=int(total*SR);a=np.zeros(n);rg=np.random.default_rng(3);cache={}
    T=lambda d:np.arange(int(d*SR))/SR
    def thud(f=85,d=.35):
        t=T(d);return np.sin(2*np.pi*(f*t+f*.09*(1-np.exp(-t*30))))*np.exp(-t*13)+rg.normal(size=len(t))*np.exp(-t*160)*.25
    def pop(f=560):
        t=T(.09);return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*48)
    def tick():
        t=T(.03);return np.diff(rg.normal(size=len(t)+1))*np.exp(-t*260)
    def whoosh(d=.38):
        m=int(d*SR);x=rg.normal(size=m);p=np.linspace(0,1,m);y=np.zeros(m);l=b=0
        for i in range(m):
            f=.02+.16*np.sin(np.pi*p[i])**2;l+=f*(x[i]-l);b+=f*.35*(l-b);y[i]=l-b
        return y*np.sin(np.pi*p)**2
    def ding():
        y=np.zeros(int(.9*SR))
        for i,q in enumerate((1318,1760,2637)):
            t=T(.7);k=int(i*.07*SR);y[k:k+len(t)]+=np.sin(2*np.pi*q*t)*np.exp(-t*7)
        return y*.1
    def coin():
        t=T(.22);return(np.sin(2*np.pi*2500*t)+.6*np.sin(2*np.pi*3780*t))*np.exp(-t*26)
    mk={'thud':thud,'tap':lambda:thud(260,.09),'pop':pop,'tick':tick,'whoosh':whoosh,'whooshL':lambda:whoosh(1.0),'ding':ding,'coin':coin}
    for t,k,g in events:
        v=[cache.setdefault((k,j),None) if (k,j) in cache else cache.setdefault((k,j),mk[k]()) for j in [int(t*1000)%3]][0]
        i=max(0,int(t*SR));x=v[:max(0,n-i)];a[i:i+len(x)]+=x*g*gain
    a=np.tanh(a*1.1)*.75;f=min(n,9600);a[-f:]*=np.linspace(1,0,f)
    w=wave.open(path,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((a*32767).astype('<i2').tobytes());w.close()

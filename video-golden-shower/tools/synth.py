import numpy as np, wave, sys, os
SR=48000
OUT=sys.argv[1]
rng=np.random.default_rng(7)
def t(d): return np.arange(int(d*SR))/SR
def env_adsr(n,a,d,s,r):
    a,d,r=int(a*SR),int(d*SR),int(r*SR); s_len=max(n-a-d-r,0)
    e=np.concatenate([np.linspace(0,1,a,endpoint=False),np.linspace(1,s,d,endpoint=False),np.full(s_len,s),np.linspace(s,0,r)])
    return np.pad(e,(0,max(0,n-len(e))))[:n]
def lp(x,fc):
    # one-pole lowpass, fc can be array
    fc=np.broadcast_to(fc,x.shape) if np.ndim(fc) else np.full(x.shape,fc)
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); p=0.0
    for i in range(len(x)):
        p=(1-a[i])*x[i]+a[i]*p; y[i]=p
    return y
def lp_fast(x,fc):
    from scipy.signal import butter,sosfilt
    return sosfilt(butter(4,fc,'low',fs=SR,output='sos'),x)
def hp(x,fc):
    from scipy.signal import butter,sosfilt
    return sosfilt(butter(2,fc,'high',fs=SR,output='sos'),x)
def bp(x,lo,hi,order=2):
    from scipy.signal import butter,sosfilt
    return sosfilt(butter(order,[lo,hi],'band',fs=SR,output='sos'),x)
def saw(f,tt): ph=np.cumsum(np.broadcast_to(f,tt.shape)/SR); return 2*(ph%1)-1
def sq(f,tt): ph=np.cumsum(np.broadcast_to(f,tt.shape)/SR); return np.sign(np.sin(2*np.pi*ph))
def sine(f,tt): ph=np.cumsum(np.broadcast_to(f,tt.shape)/SR); return np.sin(2*np.pi*ph)
def norm(x,peak=0.9): m=np.max(np.abs(x)) or 1; return x/m*peak
def save(name,x,peak=0.9):
    x=norm(x,peak)
    if x.ndim==1: x=np.stack([x,x],1)
    w=wave.open(os.path.join(OUT,name),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x*32767).astype(np.int16).tobytes()); w.close(); print(name, len(x)/SR)
def place(buf,x,at):
    i=int(at*SR); n=min(len(x),len(buf)-i); buf[i:i+n]+=x[:n]
def mtof(m): return 440*2**((m-69)/12)

# heartbeat
def thump(f0,d=0.18,amp=1):
    tt=t(d); f=f0*(1+1.5*np.exp(-tt*40)); return amp*sine(f,tt)*np.exp(-tt*22)
hb=np.zeros(int(10*SR))
for k in range(8):
    at=k*1.15; place(hb,thump(55),at); place(hb,thump(48,amp=.7),at+.28)
save('heartbeat.wav',lp_fast(hb,300))

# suspense drone 45s
d=45; tt=t(d)
sw=np.clip(tt/12,0,1)*(0.6+0.4*np.sin(2*np.pi*tt/9)**2)
x=sum(sine(f*(1+0.002*np.sin(2*np.pi*.1*tt+i)),tt)*a for i,(f,a) in enumerate([(41.2,1),(41.6,.8),(61.7,.5),(82.4,.35),(87.3,.25)]))
n=lp_fast(rng.standard_normal(len(tt)),400)*0.25*(0.5+0.5*np.sin(2*np.pi*tt/7))
hi=bp(rng.standard_normal(len(tt)),2500,3200)*0.04*np.clip((tt-20)/20,0,1)
save('drone_suspense.wav',(x*0.6+n+hi)*sw,0.7)

# riser long (noise sweep) 6s
tt=t(6); fc=200*(1+60*(tt/6)**2)
from scipy.signal import butter,sosfilt
noise=rng.standard_normal(len(tt)); r=np.zeros_like(noise)
blk=2400
for i in range(0,len(tt),blk):
    seg=noise[i:i+blk]; c=min(fc[i],20000); r[i:i+blk]=bp(seg,max(c*0.6,40),min(c*1.4,23000),1)
r+= sine(80+600*(tt/6)**2,tt)*0.3
save('riser_long.wav',r*(tt/6)**1.5)

# drumroll 3.5s + crash
d=3.5; roll=np.zeros(int((d+2.5)*SR)); k=0; at=0
while at<d:
    rate=0.07-0.035*(at/d); vel=0.25+0.75*(at/d)**1.4
    tt=t(0.12); s=(rng.standard_normal(len(tt))*0.8+sine(190,tt)*0.4)*np.exp(-tt*35)*vel
    place(roll,hp(s,150),at); at+=rate*(0.9+0.2*rng.random())
tt=t(2.5); crash=hp(rng.standard_normal(len(tt)),3000)*np.exp(-tt*1.6)
kick=thump(50,0.5,2.5)
place(roll,crash*1.2,d); place(roll,kick,d)
save('drumroll_crash.wav',roll)

# choir "ahh" heavenly pad 5s (Cmaj -> wide)
d=5; tt=t(d); e=env_adsr(len(tt),0.8,0.5,0.85,1.5)
choir=np.zeros(len(tt))
for m in [48,55,60,64,67,72,76]:
    for det in (-0.12,0,0.12):
        f=mtof(m+det)*(1+0.006*np.sin(2*np.pi*5.2*tt+rng.random()*6))
        choir+=saw(f,tt)
voice=bp(choir,650,1150)*1.0+bp(choir,250,450)*0.6+bp(choir,2300,3000)*0.25
shim=bp(rng.standard_normal(len(tt)),6000,9000)*0.03
save('choir.wav',(voice+shim)*e,0.8)

# record scratch
tt=t(0.55); f=np.concatenate([np.linspace(900,150,int(.25*SR)),np.linspace(150,1400,int(.3*SR))])[:len(tt)]
sc=bp(rng.standard_normal(len(tt)),300,4000)*0.6+saw(f*0.5,tt)*0.5
sc=lp_fast(sc,3500)*np.concatenate([np.ones(len(tt)-2000),np.linspace(1,0,2000)])
save('record_scratch.wav',sc)

# big boom (vine-boom-ish)
tt=t(1.6); f=55*(1+3*np.exp(-tt*25)); b=np.tanh(3*sine(f,tt)*np.exp(-tt*2.5))+0.3*sine(110*(1+2*np.exp(-tt*30)),tt)*np.exp(-tt*6)
save('boom.wav',lp_fast(b,2000))

# sad trombone wah wah wah waaah
seq=[(62,.45),(61,.45),(60,.45),(59,1.6)]; buf=[]
for i,(m,dur) in enumerate(seq):
    tt=t(dur); vib=(1+0.012*np.sin(2*np.pi*6*tt))*(1 if i<3 else 1)  
    f=mtof(m-12)*vib*(1-0.02*np.exp(-tt*10))
    if i==3: f=f*(1+0.02*np.sin(2*np.pi*5*tt)*np.clip(tt/0.4,0,1))
    s=saw(f,tt); e=env_adsr(len(tt),0.04,0.1,0.8,0.15 if i<3 else 0.6)
    wah=np.clip(np.sin(np.pi*np.minimum(tt/dur,1)),0.2,1)
    br=lp_fast(s,1800)*0.7+bp(s,900,1500)*0.6
    buf.append(br*e*wah)
save('sad_trombone.wav',np.concatenate(buf))

# crickets 4s
tt=t(4); c=np.zeros(len(tt))
for k in range(9):
    at=0.15+k*0.43; ch=t(0.12); s=sine(4400,ch)*(0.5+0.5*np.sign(np.sin(2*np.pi*55*ch)))*np.sin(np.pi*ch/0.12)
    place(c,s*0.5,at); place(c,s*0.3,at+0.2)
save('crickets.wav',c,0.5)

# air horn x3
def horn(d):
    tt=t(d); f0=mtof(65)*(1+0.004*np.sin(2*np.pi*7*tt))
    s=sum(saw(f0*r,tt)*a for r,a in [(1,1),(1.005,.8),(1.5,.5),(2,.4)])
    return np.tanh(2*bp(s,300,4000))*env_adsr(len(tt),0.01,0.05,0.9,0.05)
ah=np.zeros(int(2.3*SR)); place(ah,horn(.25),0); place(ah,horn(.25),.33); place(ah,horn(1.2),.66)
save('airhorn.wav',ah)

# dramatic sting dun dun duuun
seq=[(38,.35),(39,.35),(35,2.2)]; buf=[]
for m,dur in seq:
    tt=t(dur); s=sum(saw(mtof(m+o)*(1+0.003*np.sin(2*np.pi*5*tt)),tt) for o in (0,12,19,24))
    e=env_adsr(len(tt),0.01,0.2,0.7,0.12 if dur<1 else 1.2)
    buf.append(lp_fast(s,1600)*e)
st=np.concatenate(buf); k=np.zeros(len(st)); place(k,thump(45,.6,3),0); place(k,thump(45,.6,3),.35); place(k,thump(40,1.2,4),.7)
save('dramatic_sting.wav',st*0.6+k)

# boxing bell
def bell(d=2.5):
    tt=t(d); return sum(sine(1200*r,tt)*a*np.exp(-tt*dk) for r,a,dk in [(1,1,2),(2.32,.6,3),(3.1,.4,4),(4.4,.3,5),(5.9,.2,7)])
bb=np.zeros(int(3.2*SR)); place(bb,bell(),0); place(bb,bell(),0.32)
save('boxing_bell.wav',bb)

# electric zap (raio)
tt=t(0.9); z=np.tanh(4*(sq(90+60*rng.standard_normal(len(tt)).cumsum()/SR*0+ (120+80*np.sin(2*np.pi*31*tt)),tt)*0.5+bp(rng.standard_normal(len(tt)),1500,7000)))*np.exp(-tt*3)
save('zap.wav',z,0.7)

import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__),'synth_lib.py')).read())
OUT=sys.argv[1]

# ---------- comedy bed (quirky pizzicato), 116 bpm ----------
bpm=116; beat=60/bpm; bars=20; L=bars*4*beat+2
buf=np.zeros(int(L*SR))
def pluck(m,d=0.25,amp=1.0):
    tt=t(d); f=mtof(m); s=(saw(f,tt)*0.5+sq(f*0.5,tt)*0.3)
    return lp_fast(s,2500)*np.exp(-tt*14)*amp
def bassn(m,d):
    tt=t(d); return lp_fast(saw(mtof(m),tt)+sine(mtof(m),tt),500)*np.exp(-tt*5)
# progression C - Am - F - G (in semitones root)
prog=[48,45,41,43]
mel=[ (0,72),(0.5,74),(1,76),(1.5,None),(2,79),(2.75,77),(3,76),(3.5,74),
      (4,72),(4.5,None),(5,69),(5.5,72),(6,77),(6.5,76),(7,74),(7.5,71)]
for bar in range(bars):
    t0=bar*4*beat; root=prog[bar%4]
    # bass on 1 and 3, staccato on offbeats
    for b in (0,2): place(buf,bassn(root,beat*0.9)*0.8,t0+b*beat)
    for b in (1,3): place(buf,bassn(root+7,beat*0.4)*0.5,t0+b*beat)
    # chord stabs offbeats
    chord=[root+12,root+16 if root in (48,41,43) else root+15,root+19]
    for b in (0.5,1.5,2.5,3.5):
        for c in chord: place(buf,pluck(c,0.15,0.35),t0+b*beat)
    # melody every 2 bars (bars 4+)
    if bar>=4:
        half=(bar%2)*4
        for pos,m in mel:
            if half<=pos<half+4 and m:
                mm=m + (0 if (bar//8)%2==0 else 2)
                place(buf,pluck(mm,0.3,0.8),t0+(pos-half)*beat)
    # light hat
    for e in range(8):
        tt=t(0.05); h=hp(rng.standard_normal(len(tt)),7000)*np.exp(-tt*80)*(0.25 if e%2 else 0.12)
        place(buf,h,t0+e*beat/2)
    # woodblock on 4
    tt=t(0.08); wb=sine(1800,tt)*np.exp(-tt*60)*0.5; place(buf,wb,t0+3*beat); place(buf,wb*0.6,t0+3.5*beat)
save('bed_comedy.wav',buf,0.8)

# ---------- trap bed 140 bpm (half-time) ----------
bpm=140; beat=60/bpm; bars=40; L=bars*4*beat+2
buf=np.zeros(int(L*SR))
def kick(): tt=t(0.35); return np.tanh(2*sine(50*(1+3*np.exp(-tt*35)),tt)*np.exp(-tt*9))
def b808(m,d):
    tt=t(d); return np.tanh(1.8*sine(mtof(m)*(1+0.5*np.exp(-tt*40)),tt))*env_adsr(len(tt),0.005,0.1,0.8,0.15)
def clap():
    tt=t(0.25); n=rng.standard_normal(len(tt)); e=np.exp(-tt*25)
    for d in (0.01,0.02): e+=np.exp(-np.clip(tt-d,0,None)*60)*(tt>d)
    return bp(n,900,5000)*e*0.6
def hat(a=0.3): tt=t(0.04); return hp(rng.standard_normal(len(tt)),8000)*np.exp(-tt*90)*a
def bellsyn(m,d=0.5,amp=0.4):
    tt=t(d); f=mtof(m); return (sine(f,tt)+0.5*sine(f*2.01,tt)+0.25*sine(f*3.99,tt))*np.exp(-tt*6)*amp
roots=[37,37,40,35]  # C#m-ish dark minor
arp=[61,64,68,73,68,64]
for bar in range(bars):
    t0=bar*4*beat; r=roots[bar%4]
    place(buf,kick(),t0); place(buf,kick()*0.8,t0+2.5*beat)
    place(buf,b808(r,beat*2.4)*0.9,t0); place(buf,b808(r,beat*1.4)*0.7,t0+2.5*beat)
    place(buf,clap(),t0+2*beat)
    for s in range(16):
        if bar%4==3 and s>=12:
            for k in range(3): place(buf,hat(0.25),t0+s*beat/4+k*beat/12)
        else: place(buf,hat(0.32 if s%2==0 else 0.18),t0+s*beat/4)
    for i in range(8):
        place(buf,bellsyn(arp[i%6]+(r-37),0.4,0.22),t0+i*beat/2)
save('bed_trap.wav',buf,0.8)

# ---------- epic bed 30s ----------
L=30; tt=t(L); buf=np.zeros(len(tt))
chords=[[38,50,57,62,65],[34,46,53,58,62],[41,53,60,65,69],[36,48,55,60,64]]  # Dm Bb F C
seg=L/8
for i in range(8):
    c=chords[i%4]; st=t(seg+0.6)
    pad=sum(saw(mtof(m)*(1+0.004*np.sin(2*np.pi*5*st+m)),st) for m in c)
    pad=lp_fast(pad,900+i*250)*env_adsr(len(st),0.3,0.3,0.9,0.6)*(0.4+0.08*i)
    place(buf,pad,i*seg)
    for k in range(4):
        tk=t(0.9); tim=sine(mtof(c[0])*(1+0.3*np.exp(-tk*30)),tk)*np.exp(-tk*4)*(1.2 if k==0 else 0.6)
        place(buf,tim,i*seg+k*seg/4)
choir=open  # noop
save('bed_epic.wav',buf,0.8)

import numpy as np, wave, sys, os
SR=48000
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


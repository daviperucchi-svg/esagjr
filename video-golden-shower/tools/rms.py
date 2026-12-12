import sys, subprocess, numpy as np
f=sys.argv[1]; win=float(sys.argv[2]) if len(sys.argv)>2 else 0.5
raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
x=np.frombuffer(raw,np.int16).astype(float)/32768; n=int(16000*win)
out=[]
for i in range(0,len(x)-n,n):
    seg=x[i:i+n]; r=20*np.log10(np.sqrt(np.mean(seg**2))+1e-9); pk=20*np.log10(np.max(np.abs(seg))+1e-9)
    out.append(f"{i/16000:.1f}:{r:.0f}/{pk:.0f}")
print(' '.join(out))

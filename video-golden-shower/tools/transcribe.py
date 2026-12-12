import sys, subprocess, numpy as np, sherpa_onnx
f=sys.argv[1]; win=float(sys.argv[2]) if len(sys.argv)>2 else 6.0
m='/tmp/wmodel/sherpa-onnx-whisper-small/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=m+'small-encoder.int8.onnx',decoder=m+'small-decoder.int8.onnx',tokens=m+'small-tokens.txt',language='pt',task='transcribe',num_threads=4)
raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-af','loudnorm','-f','s16le','-'],capture_output=True).stdout
x=np.frombuffer(raw,np.int16).astype(np.float32)/32768
n=int(win*16000)
for i in range(0,len(x),n):
    st=rec.create_stream(); st.accept_waveform(16000,x[i:i+n]); rec.decode_stream(st)
    print(f"[{i/16000:5.1f}-{min(len(x),i+n)/16000:5.1f}] {st.result.text}", flush=True)

import sys, subprocess, numpy as np, sherpa_onnx
m='/tmp/wmodel/sherpa-onnx-whisper-small/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=m+'small-encoder.int8.onnx',decoder=m+'small-decoder.int8.onnx',tokens=m+'small-tokens.txt',language='pt',task='transcribe',num_threads=4)
for f in sys.argv[1:]:
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-t','25','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,np.int16).astype(np.float32)/32768
    st=rec.create_stream(); st.accept_waveform(16000,x); rec.decode_stream(st)
    print(f, '|', st.result.text, flush=True)

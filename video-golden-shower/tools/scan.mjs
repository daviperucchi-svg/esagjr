import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const root = path.resolve('public/media'); const out = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p);
  if (st.isDirectory()) walk(p); else if (!f.startsWith('.')) {
    const rel = path.relative(path.resolve('public'), p).split(path.sep).join('/');
    const ext = path.extname(f).toLowerCase(); let kind = 'other', duration = null, width = null, height = null;
    if (['.jpg','.jpeg','.png','.webp'].includes(ext)) kind = 'image';
    if (['.mp4','.mov','.m4v','.webm'].includes(ext)) kind = 'video';
    if (['.mp3','.wav','.m4a','.aac','.ogg'].includes(ext)) kind = 'audio';
    if (kind === 'video' || kind === 'audio' || kind === 'image') { try {
      const j = JSON.parse(execFileSync('ffprobe', ['-v','error','-print_format','json','-show_format','-show_streams', p]).toString());
      duration = j.format?.duration ? Number(j.format.duration) : null;
      const v = (j.streams||[]).find(s => s.codec_type === 'video'); if (v) { width = v.width; height = v.height;
        const rot = Number(v.tags?.rotate || (v.side_data_list||[]).find(s=>s.rotation!==undefined)?.rotation || 0);
        if (Math.abs(rot) === 90) [width, height] = [height, width]; }
    } catch {} }
    out.push({ path: rel, kind, duration, width, height }); } } };
if (fs.existsSync(root)) walk(root);
out.sort((a, b) => a.path.localeCompare(b.path, 'pt', {numeric: true}));
fs.writeFileSync('src/manifest.json', JSON.stringify(out, null, 1)); console.log(out.length, 'arquivos');

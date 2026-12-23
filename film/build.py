"""Puts the trailer together: the site's engine, frames from the generated clips, the music.
python3 film/build.py <folder with the clips>   (no folder: only the code and the page)"""
import os, sys, shutil, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); FF = os.path.expanduser('~/.local/bin/ffmpeg'); M = ROOT + '/public/m/'; clips = sys.argv[1] if len(sys.argv) > 1 else None
MUSIC = os.path.expanduser('~/Claude Code/optimal-specimen-film/assets/audio/licensed/atlasaudio-documentary-581913.mp3')
sh = lambda *a: subprocess.run(a, check=True, stdin=subprocess.DEVNULL)
sys.path.insert(0, ROOT + '/tools')
if os.environ.get('CLINIC'): import cv2; from rim import soft
for k, d, w, h in (('t', 'tall', 1080, 1920), ('w', 'wide', 1920, 1080)):
    D = f'{HERE}/{d}'; A = D + '/assets'; os.makedirs(A + '/m', exist_ok=True); os.makedirs(A + '/fonts', exist_ok=True)
    sh(ROOT + '/node_modules/.bin/esbuild', HERE + '/src/film.ts', '--bundle', '--format=iife', '--minify', '--define:import.meta.env.BASE_URL=""', '--define:performance.now=still', '--banner:js=var still=()=>0;', f'--outfile={A}/film.js', '--log-level=warning')
    open(D + '/index.html', 'w').write(open(HERE + '/src/index.html').read().replace('{W}', str(w)).replace('{H}', str(h)))
    for f in ('hyperframes.json', 'package.json'): shutil.copy(f'{HERE}/{f}', D)
    shutil.copy(ROOT + '/node_modules/@fontsource/castoro/files/castoro-latin-400-normal.woff2', A + '/fonts/castoro.woff2'); shutil.copy(ROOT + '/node_modules/gsap/dist/gsap.min.js', A)
    for n in ('lounge', 'hillspale', 'hills', 'climb0', 'climb1', 'plaster', 'scan', 'scan-mask', 'float', 'float-mask'): shutil.copy(f'{M}{n}-{k}.webp', A + '/m')
    for n in ('drops.webp', 'logo-green.png'): shutil.copy(M + n, A + '/m')
    for n in ('rings',): shutil.copytree(f'{HERE}/{n}', f'{A}/m/{n}', dirs_exist_ok=True)
    os.makedirs(A + '/run', exist_ok=True); sh(FF, '-v', 'error', '-y', '-i', f'{M}run-{k}.mp4', '-frames:v', '40', '-start_number', '0', '-q:v', '2', f'{A}/run/%d.jpg')
    # the day in the clinic, six times as fast: from late afternoon until the lamps are on (CLINIC = folder of frames from tools/mini.cjs)
    if os.environ.get('CLINIC'):
        os.makedirs(A + '/mini', exist_ok=True); [cv2.imwrite(f'{A}/mini/{i}.jpg', soft(cv2.imread(f"{os.environ['CLINIC']}/{k}/{140 + i * 5:04d}.jpg")), [cv2.IMWRITE_JPEG_QUALITY, 96]) for i in range(44)]
    if not clips: continue
    # clip, first frame, how many: one source frame to one film frame, so nothing stutters
    for n, s, c in (('drop', 18 if k == 't' else 9, 92), ('dusk', 30, 54), ('rise', 38, 72)):
        os.makedirs(f'{A}/{n}', exist_ok=True); sh(FF, '-v', 'error', '-y', '-i', f'{clips}/{n}-{k}.mp4', '-vf', f"select='gte(n,{s})'", '-fps_mode', 'passthrough', '-frames:v', str(c), '-start_number', '0', '-q:v', '2', f'{A}/{n}/%d.jpg')
    sh(FF, '-v', 'error', '-y', '-sseof', '-0.05', '-i', f'{clips}/drop-{k}.mp4', '-frames:v', '1', '-q:v', '2', f'{A}/m/drop-{k}-water.jpg')
    sh(FF, '-v', 'error', '-y', '-ss', '72.96', '-t', '21', '-i', MUSIC, '-af', 'afade=t=in:d=0.25,afade=t=out:st=18.2:d=2.6,loudnorm=I=-15:TP=-1.2:LRA=11', '-ar', '48000', A + '/music.wav')
    sh(sys.executable, HERE + '/plink.py', A + '/music.wav')

#!/usr/bin/env python3
"""Turn reel.json into a finished vertical video.

  python3 reel.py check   my-reel            environment + config check, prints the timeline
  python3 reel.py sheet   my-reel            preview.jpg: 3 stills per scene (look at it before rendering)
  python3 reel.py still   my-reel 4.2 7.0    single frames at those seconds
  python3 reel.py render  my-reel            reel.mp4 (stops after --budget seconds; run again to resume)

my-reel is a folder holding reel.json and every picture/voice file it names.
"""
import argparse,base64,glob,hashlib,http.server,json,os,platform,shutil,subprocess,sys,threading,time

SK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE=b'<!doctype html><meta charset=utf8><body style="margin:0"><script src=/assets/engine.js></script>'
def die(m):sys.exit('ERROR: '+m)
def ffmpeg():
    f=shutil.which('ffmpeg')
    if f:return f
    try:
        import imageio_ffmpeg;return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:die('ffmpeg is missing. Install it, or: pip install imageio-ffmpeg')
def serve(proj):
    class Q(http.server.SimpleHTTPRequestHandler):
        def do_GET(s):
            p=s.path.split('?')[0]
            if p=='/':s.send_response(200);s.send_header('Content-Type','text/html');s.end_headers();s.wfile.write(PAGE);return
            super().do_GET()
        def translate_path(s,p):
            from urllib.parse import unquote
            p=unquote(p.split('?')[0]);base,rest=(proj,p[9:]) if p.startswith('/project/') else (SK+'/assets',p[8:])
            q=os.path.realpath(os.path.join(base,rest));return q if q.startswith(os.path.realpath(base)+os.sep) else base+'/_none_'
        def log_message(s,*a):pass
    v=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=v.serve_forever,daemon=True).start();return v.server_port
def browser(p):
    lin=platform.system()=='Linux'
    a=['--ignore-gpu-blocklist']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if lin else ['--use-angle='+('metal' if platform.system()=='Darwin' else 'd3d11')])
    tries=[{},{'channel':'chrome'},{'channel':'msedge'}]+[{'executable_path':x} for x in sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome'))+glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')+[shutil.which(n) or '' for n in('chromium','chromium-browser','google-chrome')]) if x]
    err=''
    for t in tries:
        try:return p.chromium.launch(args=a,**t)
        except Exception as e:err=str(e).strip().split('\n')[0]
    die('no Chromium browser found. Run: python3 -m playwright install chromium\n'+err)
class Page:
    def __init__(s,proj,cfg):
        from playwright.sync_api import sync_playwright
        s.pw=sync_playwright().start();s.b=browser(s.pw);s.p=s.b.new_page();errs=[]
        s.p.on('pageerror',lambda e:errs.append(str(e)));s.p.goto(f'http://127.0.0.1:{serve(proj)}/')
        try:s.info=s.p.evaluate('c=>boot(c)',cfg)
        except Exception as e:die(str(e).split('\n')[0]+(' | '+errs[0] if errs else ''))
    def jpg(s,t,n):return base64.b64decode(s.p.evaluate('([t,n])=>frame(t,n)',[t,n]).split(',')[1])
    def close(s):s.b.close();s.pw.stop()
def load(proj):
    f=os.path.join(proj,'reel.json')
    if not os.path.exists(f):die('no reel.json in '+proj)
    try:c=json.load(open(f,encoding='utf8'))
    except json.JSONDecodeError as e:die(f'reel.json is not valid JSON: {e}')
    if not c.get('scenes'):die('reel.json has no scenes')
    names=[c.get('product'),c.get('logo'),c.get('voice')]
    for s in c['scenes']:names+=[s.get('image'),s.get('product')]+(s.get('images') or [])+[q.get('image') for q in s.get('commands',[])]
    miss=sorted({n for n in names if n and not os.path.exists(os.path.join(proj,n))})
    if miss:die('files named in reel.json but not in the folder: '+', '.join(miss))
    need={'photos':'images','shot':'image','prompt':'commands','number':'value'}
    for i,s in enumerate(c['scenes'],1):
        k=need.get(s.get('type'))
        if k and s.get(k) in(None,[],''):die(f"scene {i} ({s['type']}) needs \"{k}\"")
    if any(s.get('type') in('product','colors','prompt') and not(s.get('product') or c.get('product')) for s in c['scenes']):die('a product/colors/prompt scene is used but "product" is not set')
    return c
def worker(a):
    proj,cfg,idx,out,n,end=a;pg=Page(proj,cfg);k=0
    for i in idx:
        if time.time()>end:break
        d=pg.jpg(i/30,n);tmp=f'{out}/.{i:05d}.tmp'
        open(tmp,'wb').write(d);os.replace(tmp,f'{out}/{i:05d}.jpg');k+=1
    pg.close();return k
def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd',choices=['check','sheet','still','render']);ap.add_argument('project');ap.add_argument('times',nargs='*',type=float)
    ap.add_argument('--budget',type=int,default=240,help='seconds before render pauses (default 240)');ap.add_argument('--quality',type=int,default=4,help='motion-blur passes: 1 fast draft, 4 final');ap.add_argument('--workers',type=int,default=0)
    x=ap.parse_args();t0=time.time();proj=os.path.abspath(x.project);ff=ffmpeg();cfg=load(proj)
    try:import playwright,numpy  # noqa
    except ImportError as e:die(f'missing Python package: {e.name}. Run: pip install playwright numpy')
    pg=Page(proj,cfg);inf=pg.info;tot=inf['total'];N=round(tot*30)
    print(f'{tot:.1f} s, {N} frames');[print(f'  {i+1}. {t:8} {a:6.2f} - {b:6.2f}') for i,(t,a,b) in enumerate(inf['scenes'])]
    if x.cmd=='check':pg.close();print('OK');return
    if x.cmd in('sheet','still'):
        ts=x.times or [a+(b-a)*k for _,a,b in inf['scenes'] for k in(.3,.62,.88)];d=os.path.join(proj,'_stills');os.makedirs(d,exist_ok=True)
        fs=[]
        for t in ts:
            f=f'{d}/{t:07.2f}.jpg';open(f,'wb').write(pg.jpg(min(t,tot-.04),1));fs.append(f)
        pg.close()
        if x.cmd=='still':print('\n'.join(fs));return
        cols=6;lst=d+'/list.txt';open(lst,'w',encoding='utf8').write(''.join(f"file '{os.path.basename(f)}'\n" for f in fs))
        subprocess.run([ff,'-v','error','-y','-f','concat','-safe','0','-i',lst,'-vf',f'scale=300:-2,tile={cols}x{-(-len(fs)//cols)}:padding=6:color=white','-frames:v','1',proj+'/preview.jpg'],check=True);print('wrote',proj+'/preview.jpg');return
    pg.close()
    pics=b''.join(open(os.path.join(r,f),'rb').read() for r,ds,fs in os.walk(proj) if not os.path.basename(r).startswith('_') and '/_' not in r for f in sorted(fs) if f.lower().endswith(('.png','.jpg','.jpeg','.webp')) and f!='preview.jpg')
    key=hashlib.sha1(json.dumps({**cfg,'voice':0},sort_keys=True).encode()+pics+bytes([x.quality])+open(SK+'/assets/engine.js','rb').read()).hexdigest()[:10];out=f'{proj}/_frames_{key}';os.makedirs(out,exist_ok=True)
    todo=[i for i in range(N) if not os.path.exists(f'{out}/{i:05d}.jpg')]
    if todo:
        nw=x.workers or max(1,min(4,(os.cpu_count() or 2)));import multiprocessing as mp
        with mp.get_context('spawn').Pool(nw) as po:done=sum(po.map(worker,[(proj,cfg,todo[k::nw],out,x.quality,t0+x.budget) for k in range(nw)],chunksize=1))
        left=len(todo)-done
        if left:
            r=done/max(1,time.time()-t0);print(f'PAUSED {N-left}/{N} frames done, about {left/max(r,.01)/60:.1f} min left. Run the same command again to continue.');sys.exit(3)
    sys.path.insert(0,SK+'/scripts');import sfx;au=f'{out}/audio.wav';sfx.build(inf['events'],tot,au+'.fx.wav',cfg.get('sfx',1) if not isinstance(cfg.get('sfx'),bool) else float(cfg['sfx']))
    v=cfg.get('voice');fx=au+'.fx.wav'
    if v:g=f'[1:a]aresample=48000,aformat=channel_layouts=mono,apad=whole_dur={tot},asplit[v][k];[2:a]volume=.34[s];[s][k]sidechaincompress=threshold=.03:ratio=3:attack=8:release=180[d];[v]volume=1.4[w];[w][d]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5,aresample=48000[a]';ins=['-i',os.path.join(proj,v),'-i',fx]
    else:g='[1:a]volume=.7[a]';ins=['-i',fx]
    mp4=proj+'/reel.mp4';subprocess.run([ff,'-v','error','-y','-framerate','30','-i',out+'/%05d.jpg',*ins,'-filter_complex',g,'-map','0:v','-map','[a]','-frames:v',str(N),'-t',f'{tot:.3f}','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',mp4],check=True);print(f'DONE {mp4} ({os.path.getsize(mp4)/1e6:.1f} MB)')
if __name__=='__main__':main()

"""The page the team looks at before the email goes out: public/review/.
python3 tools/review.py <folder with phone-<id>.jpg pictures of the pages that changed>"""
import os, sys, shutil
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = R + '/public/review/'; os.makedirs(O + 'p', exist_ok=True); shots = sys.argv[1]
P = [('start', 'Your year with Optimal.'), ('year', '2026'), ('members', '700+ members served'), ('messages', 'You got a direct line.'), ('menopause', 'Menopause got a program of its own.'), ('inbody', 'What are you made of?'), ('door', 'We got our own front door.'), ('core', 'One hour, all about you.'), ('hbot', 'Breathe in. And out.'), ('guides', 'Two books. Both free.'), ('cycle', 'Care for every phase.'), ('iron', 'Iron makes these hills red.'), ('blood', 'Blood draws at the clinic.'), ('mini', 'The whole clinic, in miniature.'), ('trt', 'Testosterone therapy is here.'), ('mens', 'TRT gets a dashboard. (2027)'), ('marks', 'On your marks. January 2027'), ('vo2', 'How much oxygen can you use?'), ('run', 'How do you run?'), ('iv', 'Wellness IVs.'), ('dash', '39 markers, one tree.'), ('labs', 'And later, lab panels.'), ('wish', 'What do you want most in 2027? (Members see this once answers can be saved.)'), ('drops', 'Every last drop.'), ('thanks', 'Thank you for being here.')]
for i, _ in P:
  if os.path.exists(f'{shots}/phone-{i}.jpg'): Image.open(f'{shots}/phone-{i}.jpg').convert('RGB').resize((390, 844), Image.LANCZOS).save(f'{O}p/{i}.webp', quality=80, method=6)
for a, b in (('castoro/files/castoro-latin-400-normal', 'castoro'), ('public-sans/files/public-sans-latin-400-normal', 'sans'), ('public-sans/files/public-sans-latin-600-normal', 'sans6')): shutil.copy(f'{R}/node_modules/@fontsource/{a}.woff2', f'{O}{b}.woff2')
e = open(R + '/email/member-email.html').read().replace('https://optimal-research-team.github.io/optimal-2026/email/', '../email/').replace('href="{{unsubscribe_url}}"', 'href="#"').replace('<title>', '<base target="_blank"><meta name="robots" content="noindex"><title>'); open(O + 'email.html', 'w').write(e)
grid = ''.join(f'<li><a href="../?ask#{i}" target="_blank" rel="noopener"><img src="p/{i}.webp" width="390" height="844" loading="lazy" alt=""><span><b>{n}</b>{t}</span></a></li>' for n, (i, t) in enumerate(P, 1))
open(O + 'index.html', 'w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>For review: Your year with Optimal</title>
<meta property="og:title" content="For review: Your year with Optimal"><meta property="og:description" content="The story, the email and the trailer, before they go to our members."><meta property="og:image" content="https://optimal-research-team.github.io/optimal-2026/share.jpg">
<link rel="icon" href="../m/symbol-green-nobg.png">
<style>
@font-face{{font-family:Castoro;src:url(castoro.woff2) format("woff2");font-display:swap}}@font-face{{font-family:PS;src:url(sans.woff2) format("woff2");font-weight:400;font-display:swap}}@font-face{{font-family:PS;src:url(sans6.woff2) format("woff2");font-weight:600;font-display:swap}}
*{{box-sizing:border-box;margin:0}}html{{scroll-behavior:smooth;-webkit-text-size-adjust:100%}}body{{background:#FFFCF7;color:#1C3118;font:400 18px/1.55 PS,system-ui,sans-serif;-webkit-font-smoothing:antialiased}}
.w{{width:min(1240px,100% - 48px);margin:auto}}h1,h2{{font-family:Castoro,Georgia,serif;font-weight:400;letter-spacing:-.022em;line-height:1.03;text-wrap:balance}}h1{{font-size:clamp(46px,7.4vw,104px)}}h2{{font-size:clamp(36px,4.6vw,62px)}}p{{max-width:34em;color:#3B4A36;text-wrap:pretty}}a{{color:inherit}}:focus-visible{{outline:3px solid #2C4E25;outline-offset:4px;border-radius:6px}}
header{{padding:30px 0 0}}header img{{height:34px;width:auto;display:block}}
.top{{display:grid;grid-template-columns:1.25fr 1fr;gap:clamp(32px,6vw,96px);align-items:center;padding:clamp(44px,7vw,96px) 0 clamp(64px,8vw,120px)}}.top p{{margin:26px 0 34px;font-size:21px}}
.go{{display:inline-block;background:#2C4E25;color:#FFFCF7;font-weight:600;padding:19px 38px;border-radius:40px;text-decoration:none;transition:background .2s,transform .2s}}.go:hover{{background:#1C3118}}.go:active{{transform:scale(.98)}}
.drop{{display:block;border-radius:28px;overflow:hidden;background:#B4C6A6}}.drop img{{width:100%;height:auto;display:block}}
section{{padding:clamp(56px,7vw,104px) 0;border-top:1px solid #DDE2D3}}section>p,.hd p{{margin-top:18px}}
ol{{list-style:none;padding:0;margin-top:48px;display:grid;grid-template-columns:repeat(6,1fr);gap:40px 22px}}li a{{display:block;text-decoration:none}}li img{{width:100%;height:auto;display:block;border-radius:16px;box-shadow:0 0 0 1px rgba(28,49,24,.09);transition:transform .35s cubic-bezier(.2,.7,.2,1)}}li a:hover img{{transform:translateY(-6px)}}
li span{{display:flex;gap:10px;margin-top:14px;font-size:16px;line-height:1.35;color:#3B4A36}}li b{{font:400 24px/1 Castoro,Georgia,serif;color:#1C3118;min-width:1.05em;font-variant-numeric:lining-nums}}
.mail{{display:grid;grid-template-columns:390px minmax(0,1fr);gap:40px;margin-top:48px;align-items:start}}iframe{{width:100%;border:0;border-radius:18px;display:block;background:#E8EDE2;box-shadow:0 0 0 1px rgba(28,49,24,.09)}}.mail iframe:first-child{{height:1130px}}.mail iframe:last-child{{height:1430px}}
dl{{margin-top:26px;display:grid;grid-template-columns:auto 1fr;gap:8px 22px;max-width:46em}}dt{{color:#5A6854}}dd{{margin:0;font-weight:600}}
.films{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3.16fr);gap:28px;margin-top:48px;align-items:end}}video{{width:100%;height:auto;display:block;border-radius:18px;background:#2C4E25}}
footer{{padding:44px 0 72px;border-top:1px solid #DDE2D3;color:#5A6854;font-size:16px}}
@media(max-width:1000px){{ol{{grid-template-columns:repeat(4,1fr)}}.mail{{grid-template-columns:minmax(0,1fr)}}.mail iframe:last-child{{display:none}}.mail iframe:first-child{{max-width:430px}}}}
@media(max-width:700px){{.w{{width:calc(100% - 40px)}}.top{{grid-template-columns:1fr;gap:36px;padding-top:40px}}.top p{{font-size:19px;margin:20px 0 28px}}ol{{grid-template-columns:1fr 1fr;gap:32px 16px;margin-top:36px}}.films{{grid-template-columns:1fr}}.mail iframe:first-child{{width:calc(100% + 40px);max-width:none;margin:0 -20px;border-radius:0}}}}
@media(prefers-reduced-motion:reduce){{*{{transition:none!important;scroll-behavior:auto!important}}}}
</style>
</head>
<body>
<header class="w"><img src="../m/logo-green.png" alt="Optimal"></header>
<main class="w">
  <div class="top"><div><h1>See it before our members do.</h1><p>A story of our 2026, the email that brings people to it, and a short trailer. Play it on your phone first, then on a computer.</p><a class="go" href="../?ask" target="_blank" rel="noopener">Open the story</a></div><a class="drop" href="../?ask" target="_blank" rel="noopener" aria-label="Open the story"><img src="../email/drop.gif" width="600" height="560" alt="A drop of water about to fall, with a lake and forest inside it"></a></div>
  <section><div class="hd"><h2>The story, page by page</h2><p>Tap a page to jump straight to it. When you send notes, use its number.</p></div><ol>{grid}</ol></section>
  <section><div class="hd"><h2>The email</h2><dl><dt>Subject</dt><dd>Your year with Optimal</dd><dt>Preview</dt><dd>Everything your clinic built this year, and what opens in January. Tap the drop to begin.</dd></dl></div><div class="mail"><iframe src="email.html" title="The email on a phone" loading="lazy"></iframe><iframe src="email.html" title="The email on a computer" loading="lazy"></iframe></div></section>
  <section><div class="hd"><h2>The trailer</h2><p>Twenty-one seconds, with music. Tall for phones and social, wide for screens.</p></div><div class="films"><video src="trailer-9x16.mp4" poster="trailer-9x16.jpg" width="720" height="1280" controls playsinline preload="none"></video><video src="trailer-16x9.mp4" poster="trailer-16x9.jpg" width="1280" height="720" controls playsinline preload="none"></video></div></section>
</main>
<footer class="w">A draft for the Optimal team. Nothing here has gone to members yet.</footer>
</body>
</html>
''')

"""Puts the drop pictures on one sheet, five across. python3 tools/drops.py <dir>
A place with no picture in <dir> keeps the one it has, so one drop can be changed by itself."""
import os, sys
from PIL import Image
ids='members messages menopause door inbody core hbot guides blood cycle iron mini trt vo2 run iv dash mens labs'.split(); C=400
o=Image.open('public/m/drops.webp').convert('RGB') if os.path.exists('public/m/drops.webp') else Image.new('RGB',(C*5,C*4),(232,237,226))
for i,n in enumerate(ids):
  if os.path.exists(f'{sys.argv[1]}/{n}.png'): o.paste(Image.open(f'{sys.argv[1]}/{n}.png').convert('RGB').resize((C,C),Image.LANCZOS),((i%5)*C,(i//5)*C))
o.save('public/m/drops.webp',quality=86,method=6); o.resize((1000,800)).save(sys.argv[1]+'/sheet.jpg')

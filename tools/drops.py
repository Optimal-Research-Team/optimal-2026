"""Puts the drop pictures on one sheet, five across. python3 tools/drops.py <dir>"""
import sys
from PIL import Image
ids='members messages menopause inbody door core hbot guides cycle iron blood mini trt vo2 run iv dash mens labs'.split(); C=400
o=Image.new('RGB',(C*5,C*4),(232,237,226))
for i,n in enumerate(ids): o.paste(Image.open(f'{sys.argv[1]}/{n}.png').convert('RGB').resize((C,C),Image.LANCZOS),((i%5)*C,(i//5)*C))
o.save('public/m/drops.webp',quality=82,method=6); o.resize((1000,800)).save(sys.argv[1]+'/sheet.jpg')

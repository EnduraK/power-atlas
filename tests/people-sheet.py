# 16 cut-out people -> one 2048x1024 sheet, 8 across, 2 down; feet on the bottom edge, greyscale ivory
import sys,glob
from PIL import Image
fs=sys.argv[2:];S=Image.new('RGBA',(2048,1024),(150,140,128,0))
for i,f in enumerate(fs[:16]):
    im=Image.open(f).convert('RGBA');b=im.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox();im=im.crop(b)
    k=min(500/im.height,248/im.width);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    S.paste(im,(i%8*256+(256-im.width)//2,(i//8+1)*512-3-im.height),im)
S.save(sys.argv[1],quality=86,method=6)

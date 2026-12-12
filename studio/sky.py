from PIL import Image
import sys
w=int(sys.argv[1])
im=Image.frombytes("RGB",(w,w//5),open('sky.raw','rb').read())
im.save('sky.webp',quality=94)
im.crop((int(w*.73),int(w*.1),w,w//5)).save('skyprev.jpg',quality=95)

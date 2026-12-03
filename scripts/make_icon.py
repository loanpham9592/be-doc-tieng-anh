from PIL import Image, ImageDraw, ImageFont
import os
APP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "app")
S = 512
im = Image.new("RGB", (S, S), "#FFB547")
d = ImageDraw.Draw(im)
d.ellipse((60, 40, 452, 432), fill="#FFF4D6")
try:
    f = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf", 150)
except Exception:
    f = ImageFont.load_default()
d.text((256, 236), "ABC", font=f, fill="#FF6B8B", anchor="mm")
d.rounded_rectangle((120, 420, 392, 480), 30, fill="#4DABF7")
im.save(os.path.join(APP, "icon.png"))

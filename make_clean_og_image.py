import math
from PIL import Image, ImageDraw, ImageFilter

W, H = 800, 800
# Pure, bright warm cream studio background
img = Image.new('RGBA', (W, H), (252, 250, 247, 255))

# 1. Very subtle, clean floor shadow (crisp & soft)
shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sh_draw = ImageDraw.Draw(shadow)
cx, cy = 400, 430
sh_draw.ellipse([cx - 200, 560, cx + 200, 630], fill=(35, 75, 65, 45))
shadow = shadow.filter(ImageFilter.GaussianBlur(16))
img.alpha_composite(shadow)

# 2. Slime Body - Plump, Upright, Chubby Mochi Droplet (Smooth, Bright & Translucent!)
# We will draw a smooth polygon/path with a bright pastel mint gradient
# Top is bright & glowing, bottom is juicy mint jelly
body_mask = Image.new('L', (W, H), 0)
m_draw = ImageDraw.Draw(body_mask)

# Generate plump mochi droplet curve
points = []
num_pts = 120
# Width ~ 460, Height ~ 360
for i in range(num_pts):
    angle = 2 * math.pi * i / num_pts
    # Polar droplet formula
    cos_a = math.cos(angle)
    sin_a = math.sin(angle)
    
    # Base radius
    rx = 220
    ry = 175
    
    # Droplet taper: top is rounded taper, bottom is flat chubby spread
    if sin_a < 0: # Top half
        t = -sin_a
        r_scale = 1.0 - 0.18 * (t ** 1.8)
    else: # Bottom half
        t = sin_a
        r_scale = 1.0 + 0.12 * math.sin(t * math.pi)
        
    x = cx + rx * cos_a * r_scale
    y = cy + ry * sin_a * (0.88 if sin_a > 0 else 1.0)
    points.append((x, y))

m_draw.polygon(points, fill=255)
body_mask = body_mask.filter(ImageFilter.GaussianBlur(1.5))

# Create smooth, luminous gradient (Bright top-left, soft rich mint bottom)
grad_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
g_draw = ImageDraw.Draw(grad_layer)

# Fill with smooth linear gradient from (300, 200) to (400, 600)
for y in range(200, 620):
    t = (y - 200) / 420.0
    # Clean bright mint: #E6FFF8 at top to #4EE0BC at middle to #2DC7A2 at bottom
    if t < 0.4:
        sub_t = t / 0.4
        r = int(235 * (1 - sub_t) + 120 * sub_t)
        g = int(255 * (1 - sub_t) + 242 * sub_t)
        b = int(248 * (1 - sub_t) + 215 * sub_t)
    else:
        sub_t = (t - 0.4) / 0.6
        r = int(120 * (1 - sub_t) + 52 * sub_t)
        g = int(242 * (1 - sub_t) + 215 * sub_t)
        b = int(215 * (1 - sub_t) + 175 * sub_t)
    g_draw.line([(0, y), (W, y)], fill=(r, g, b, 255), width=1)

# Apply mask
slime_body = Image.new('RGBA', (W, H), (0, 0, 0, 0))
slime_body.paste(grad_layer, (0, 0), body_mask)
img.alpha_composite(slime_body)

# 3. Inner Candy Glow & Highlights (NO DARK BLURS!)
hl_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
hl_draw = ImageDraw.Draw(hl_layer)

# Top highlight glow
hl_draw.ellipse([cx - 160, cy - 140, cx + 40, cy], fill=(255, 255, 255, 120))
hl_layer = hl_layer.filter(ImageFilter.GaussianBlur(25))
img.alpha_composite(hl_layer)

# 4. Crisp White 3D Jelly Gloss Reflections (Top-Left)
gloss = Image.new('RGBA', (W, H), (0, 0, 0, 0))
gl_draw = ImageDraw.Draw(gloss)
# Primary curved candy shine
gl_draw.ellipse([cx - 120, cy - 110, cx - 40, cy - 65], fill=(255, 255, 255, 240))
# Secondary cute droplet shine
gl_draw.ellipse([cx - 30, cy - 60, cx - 5, cy - 38], fill=(255, 255, 255, 210))
# Tiny sparkle glint
gl_draw.ellipse([cx - 135, cy - 50, cx - 120, cy - 35], fill=(255, 255, 255, 190))
img.alpha_composite(gloss)

# 5. Crisp, Adorable Mascot Face (Matches our 3D slime face!)
face = Image.new('RGBA', (W, H), (0, 0, 0, 0))
f_draw = ImageDraw.Draw(face)

eye_y = cy - 5
eye_dx = 80
eye_r = 25

# Cheerful soft peach blush (delicate, crisp, no dirt)
f_draw.ellipse([cx - eye_dx - 60, eye_y + 14, cx - eye_dx - 14, eye_y + 44], fill=(255, 175, 188, 175))
f_draw.ellipse([cx + eye_dx + 14, eye_y + 14, cx + eye_dx + 60, eye_y + 44], fill=(255, 175, 188, 175))

# Eyes
for sign in [-1, 1]:
    ex = cx + sign * eye_dx
    # Rich warm dark espresso
    f_draw.ellipse([ex - eye_r, eye_y - eye_r, ex + eye_r, eye_y + eye_r], fill=(32, 46, 42, 255))
    # Bottom mint reflection crescent
    f_draw.ellipse([ex - eye_r + 4, eye_y + 3, ex + eye_r - 4, eye_y + eye_r - 2], fill=(85, 235, 200, 230))
    # Crisp white primary circular highlight (10:30)
    f_draw.ellipse([ex - 13, eye_y - 16, ex - 1, eye_y - 4], fill=(255, 255, 255, 255))
    # Crisp secondary highlight (4:30)
    f_draw.ellipse([ex + 4, eye_y + 4, ex + 12, eye_y + 12], fill=(255, 255, 255, 240))

# Sweet Open Smile with pink tongue
f_draw.chord([cx - 16, eye_y + 10, cx + 16, eye_y + 34], start=0, end=180, fill=(32, 46, 42, 255))
f_draw.chord([cx - 11, eye_y + 18, cx + 11, eye_y + 33], start=0, end=180, fill=(255, 130, 155, 255))

face = face.filter(ImageFilter.GaussianBlur(0.4))
img.alpha_composite(face)

# 6. Floating Pastel Dream Confetti (Cute, clean pastel bubbles & stars)
decor = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d_draw = ImageDraw.Draw(decor)

# Floating bubble 1
d_draw.ellipse([cx + 170, cy - 170, cx + 215, cy - 125], fill=(255, 255, 255, 150), outline=(190, 245, 230, 230), width=3)
d_draw.ellipse([cx + 180, cy - 163, cx + 192, cy - 151], fill=(255, 255, 255, 230))

# Floating bubble 2
d_draw.ellipse([cx - 230, cy - 120, cx - 190, cy - 80], fill=(255, 255, 255, 130), outline=(190, 245, 230, 210), width=2)
d_draw.ellipse([cx - 222, cy - 114, cx - 214, cy - 106], fill=(255, 255, 255, 220))

# Tiny soft pastel hearts
def draw_heart(d, hx, hy, size, color):
    for a in range(360):
        t = math.radians(a)
        x = 16 * (math.sin(t) ** 3)
        y = -(13 * math.cos(t) - 5 * math.cos(2*t) - 2 * math.cos(3*t) - math.cos(4*t))
        d.ellipse([hx + x * size - 2, hy + y * size - 2, hx + x * size + 2, hy + y * size + 2], fill=color)

draw_heart(d_draw, cx + 205, cy - 50, 1.2, (255, 175, 195, 240))
draw_heart(d_draw, cx - 210, cy + 60, 1.0, (255, 185, 205, 210))

# Gold Sparkle Star
def draw_star(d, sx, sy, r, color):
    pts = []
    for i in range(8):
        rad = r if i % 2 == 0 else r * 0.42
        angle = math.pi / 4 * i - math.pi / 2
        pts.append((sx + rad * math.cos(angle), sy + rad * math.sin(angle)))
    d.polygon(pts, fill=color)

draw_star(d_draw, cx - 175, cy - 170, 16, (255, 230, 130, 240))
draw_star(d_draw, cx + 135, cy - 190, 13, (255, 235, 145, 220))

decor = decor.filter(ImageFilter.GaussianBlur(0.6))
img.alpha_composite(decor)

# Save high quality PNG
final_img = img.convert('RGB')
final_img.save('e:/ai랩/카운터다운(이모티콘)/og-image.png', 'PNG', quality=95)
# Also update icon-192 and icon-512
final_img.resize((192, 192), Image.Resampling.LANCZOS).save('e:/ai랩/카운터다운(이모티콘)/icon-192.png', 'PNG')
final_img.resize((512, 512), Image.Resampling.LANCZOS).save('e:/ai랩/카운터다운(이모티콘)/icon-512.png', 'PNG')
print("Clean, bright mochi og-image and PWA icons saved successfully!")

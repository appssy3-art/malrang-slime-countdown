import math
from PIL import Image, ImageDraw, ImageFilter

W, H = 800, 800
# Soft warm cream background
img = Image.new('RGBA', (W, H), (252, 250, 246, 255))

cx, cy = 400, 430

# 1. Very faint, soft floor shadow
shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sh_draw = ImageDraw.Draw(shadow)
sh_draw.ellipse([cx - 180, 560, cx + 180, 620], fill=(40, 80, 70, 35))
shadow = shadow.filter(ImageFilter.GaussianBlur(15))
img.alpha_composite(shadow)

# 2. Slime Body Contour Mask (Chubby, bouncy mochi droplet)
mask = Image.new('L', (W, H), 0)
m_draw = ImageDraw.Draw(mask)

points = []
num_pts = 140
for i in range(num_pts):
    angle = 2 * math.pi * i / num_pts
    cos_a = math.cos(angle)
    sin_a = math.sin(angle)
    
    rx = 215
    ry = 170
    if sin_a < 0: # Top rounded taper
        t = -sin_a
        r_scale = 1.0 - 0.16 * (t ** 1.8)
    else: # Bottom chubby spread
        t = sin_a
        r_scale = 1.0 + 0.12 * math.sin(t * math.pi)
        
    x = cx + rx * cos_a * r_scale
    y = cy + ry * sin_a * (0.86 if sin_a > 0 else 1.0)
    points.append((x, y))

m_draw.polygon(points, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(1.2))

# 3. Pure, Bright, Radiant Pastel Mint Body Gradient
# The ENTIRE face area is bright, luminous cream mint (Red 230+, Green 255, Blue 245+)
# Zero dark discoloration!
grad = Image.new('RGBA', (W, H), (0, 0, 0, 0))
g_draw = ImageDraw.Draw(grad)

for y in range(220, 600):
    t = (y - 220) / 380.0
    # Top is almost pure sparkling white mint (#F2FFFB)
    # Middle (Face area) is luminous pastel mint (#D2FFF3)
    # Only the very bottom rim has juicy mint (#70ECCF)
    if t < 0.65:
        sub_t = t / 0.65
        r = int(245 * (1 - sub_t) + 215 * sub_t)
        g = 255
        b = int(252 * (1 - sub_t) + 242 * sub_t)
    else:
        sub_t = (t - 0.65) / 0.35
        r = int(215 * (1 - sub_t) + 110 * sub_t)
        g = int(255 * (1 - sub_t) + 236 * sub_t)
        b = int(242 * (1 - sub_t) + 208 * sub_t)
    g_draw.line([(0, y), (W, y)], fill=(r, g, b, 255), width=1)

body = Image.new('RGBA', (W, H), (0, 0, 0, 0))
body.paste(grad, (0, 0), mask)
img.alpha_composite(body)

# 4. Soft Top-Left Gloss Highlight
gloss = Image.new('RGBA', (W, H), (0, 0, 0, 0))
gl_draw = ImageDraw.Draw(gloss)
# Primary crisp jelly gloss
gl_draw.ellipse([cx - 110, cy - 105, cx - 45, cy - 65], fill=(255, 255, 255, 230))
# Secondary cute drop shine
gl_draw.ellipse([cx - 35, cy - 60, cx - 12, cy - 40], fill=(255, 255, 255, 200))
img.alpha_composite(gloss)

# 5. Adorable Mascot Face (Matches our 3D slime face!)
face = Image.new('RGBA', (W, H), (0, 0, 0, 0))
f_draw = ImageDraw.Draw(face)

eye_y = cy - 2
eye_dx = 76
eye_r = 23

# Cheerful soft peach-pink blush (pure pastel, bright and adorable)
f_draw.ellipse([cx - eye_dx - 55, eye_y + 14, cx - eye_dx - 12, eye_y + 42], fill=(255, 172, 185, 185))
f_draw.ellipse([cx + eye_dx + 12, eye_y + 14, cx + eye_dx + 55, eye_y + 42], fill=(255, 172, 185, 185))

# Eyes: Anime Glass Beads
for sign in [-1, 1]:
    ex = cx + sign * eye_dx
    # Warm dark espresso
    f_draw.ellipse([ex - eye_r, eye_y - eye_r, ex + eye_r, eye_y + eye_r], fill=(32, 46, 42, 255))
    # Bottom mint bounce reflection
    f_draw.ellipse([ex - eye_r + 3, eye_y + 3, ex + eye_r - 3, eye_y + eye_r - 2], fill=(70, 230, 195, 230))
    # Crisp white primary circular highlight (10:30)
    f_draw.ellipse([ex - 12, eye_y - 15, ex - 1, eye_y - 4], fill=(255, 255, 255, 255))
    # Crisp secondary circular highlight (4:30)
    f_draw.ellipse([ex + 4, eye_y + 4, ex + 11, eye_y + 11], fill=(255, 255, 255, 240))

# Sweet Open Smile with pink tongue
f_draw.chord([cx - 15, eye_y + 10, cx + 15, eye_y + 33], start=0, end=180, fill=(32, 46, 42, 255))
f_draw.chord([cx - 10, eye_y + 18, cx + 10, eye_y + 32], start=0, end=180, fill=(255, 125, 150, 255))

face = face.filter(ImageFilter.GaussianBlur(0.3))
img.alpha_composite(face)

# 6. Floating Pastel Bubbles, Hearts, Stars
decor = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d_draw = ImageDraw.Draw(decor)

# Floating bubble 1
d_draw.ellipse([cx + 160, cy - 160, cx + 205, cy - 115], fill=(255, 255, 255, 160), outline=(200, 245, 235, 240), width=3)
d_draw.ellipse([cx + 170, cy - 153, cx + 182, cy - 141], fill=(255, 255, 255, 240))

# Floating bubble 2
d_draw.ellipse([cx - 220, cy - 115, cx - 180, cy - 75], fill=(255, 255, 255, 140), outline=(200, 245, 235, 220), width=2)
d_draw.ellipse([cx - 212, cy - 109, cx - 204, cy - 101], fill=(255, 255, 255, 220))

# Soft pink heart
def draw_heart(d, hx, hy, size, color):
    for a in range(360):
        t = math.radians(a)
        x = 16 * (math.sin(t) ** 3)
        y = -(13 * math.cos(t) - 5 * math.cos(2*t) - 2 * math.cos(3*t) - math.cos(4*t))
        d.ellipse([hx + x * size - 2, hy + y * size - 2, hx + x * size + 2, hy + y * size + 2], fill=color)

draw_heart(d_draw, cx + 195, cy - 45, 1.2, (255, 175, 195, 240))
draw_heart(d_draw, cx - 200, cy + 55, 1.0, (255, 185, 205, 210))

# Gold Star
def draw_star(d, sx, sy, r, color):
    pts = []
    for i in range(8):
        rad = r if i % 2 == 0 else r * 0.42
        angle = math.pi / 4 * i - math.pi / 2
        pts.append((sx + rad * math.cos(angle), sy + rad * math.sin(angle)))
    d.polygon(pts, fill=color)

draw_star(d_draw, cx - 165, cy - 165, 16, (255, 230, 130, 240))
draw_star(d_draw, cx + 130, cy - 180, 13, (255, 235, 145, 220))

decor = decor.filter(ImageFilter.GaussianBlur(0.5))
img.alpha_composite(decor)

# Convert to RGB & Save
final_img = img.convert('RGB')
final_img.save('e:/ai랩/카운터다운(이모티콘)/og-image.png', 'PNG', quality=95)
final_img.resize((192, 192), Image.Resampling.LANCZOS).save('e:/ai랩/카운터다운(이모티콘)/icon-192.png', 'PNG')
final_img.resize((512, 512), Image.Resampling.LANCZOS).save('e:/ai랩/카운터다운(이모티콘)/icon-512.png', 'PNG')
print("Successfully generated clean, radiant, luminous mochi slime images!")

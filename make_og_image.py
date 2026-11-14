import math
from PIL import Image, ImageDraw, ImageFilter

# Create 800x800 high-resolution cute slime preview image for KakaoTalk & SNS
W, H = 800, 800
img = Image.new('RGBA', (W, H), (250, 248, 245, 255)) # Soft warm cream studio background
draw = ImageDraw.Draw(img)

# 1. Ambient Pastel Soft Studio Glow
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
glow_draw = ImageDraw.Draw(glow)
# Mint ambient glow
glow_draw.ellipse([W//2 - 280, H//2 - 160, W//2 + 280, H//2 + 240], fill=(160, 245, 225, 110))
# Pink ambient warmth at bottom right
glow_draw.ellipse([W//2 + 60, H//2 + 40, W//2 + 320, H//2 + 300], fill=(255, 205, 220, 85))
glow = glow.filter(ImageFilter.GaussianBlur(55))
img.alpha_composite(glow)

# 2. Soft Floor Drop Shadow for 3D depth
shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sh_draw = ImageDraw.Draw(shadow)
sh_draw.ellipse([W//2 - 220, 570, W//2 + 220, 655], fill=(36, 68, 60, 65))
shadow = shadow.filter(ImageFilter.GaussianBlur(28))
img.alpha_composite(shadow)

# 3. Chubby Mochi Slime Body
# Cute mochi droplet shape: wide bottom, plump cheeks, gentle rounded apex
slime_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
s_draw = ImageDraw.Draw(slime_layer)

cx, cy = W // 2, 450
rx_base, ry_base = 230, 165

# Multi-layer radial shading for luminous 3D translucent jelly effect
for r_step in range(120, 0, -2):
    t = r_step / 120.0
    rx = int(rx_base * t)
    ry = int(ry_base * t)
    # Taper top
    top_y = cy - int(ry * 0.95)
    bot_y = cy + int(ry * 0.95)
    left_x = cx - rx
    right_x = cx + rx
    
    # Color interpolation: Light mint apex (#C8FFF2) to juicy vibrant mint (#3AE8BF) to rich mint teal base (#1EB894)
    red = int(200 * t + 30 * (1 - t))
    green = int(255 * t + 220 * (1 - t))
    blue = int(242 * t + 180 * (1 - t))
    alpha = int(250 - 40 * t)
    
    # Draw droplet slice
    s_draw.ellipse([left_x, top_y, right_x, bot_y], fill=(red, green, blue, alpha))

slime_layer = slime_layer.filter(ImageFilter.GaussianBlur(3))
img.alpha_composite(slime_layer)

# 4. Inner Luminous Bounce & Rim Light
rim = Image.new('RGBA', (W, H), (0, 0, 0, 0))
r_draw = ImageDraw.Draw(rim)
# Bottom bounce light (warm peach-mint)
r_draw.ellipse([cx - 180, cy + 40, cx + 180, cy + 140], fill=(220, 255, 248, 90))
# Top-left glossy highlight pool
r_draw.ellipse([cx - 140, cy - 120, cx - 20, cy - 30], fill=(255, 255, 255, 140))
rim = rim.filter(ImageFilter.GaussianBlur(18))
img.alpha_composite(rim)

# 5. Crisp 3D Candy Gloss Shine Spots (Top Left)
shine = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sh2_draw = ImageDraw.Draw(shine)
# Primary elongated gloss arc
sh2_draw.ellipse([cx - 125, cy - 105, cx - 55, cy - 65], fill=(255, 255, 255, 230))
# Secondary cute glossy drop
sh2_draw.ellipse([cx - 50, cy - 60, cx - 28, cy - 38], fill=(255, 255, 255, 200))
# Tiny sparkle glint
sh2_draw.ellipse([cx - 135, cy - 50, cx - 122, cy - 37], fill=(255, 255, 255, 180))
img.alpha_composite(shine)

# 6. Adorable Mascot Face (Matches our 3D slime face!)
face = Image.new('RGBA', (W, H), (0, 0, 0, 0))
f_draw = ImageDraw.Draw(face)

eye_y = cy - 5
eye_dx = 82
eye_r = 27

# Soft peach blush on cheeks
f_draw.ellipse([cx - eye_dx - 62, eye_y + 16, cx - eye_dx - 12, eye_y + 46], fill=(255, 168, 184, 180))
f_draw.ellipse([cx + eye_dx + 12, eye_y + 16, cx + eye_dx + 62, eye_y + 46], fill=(255, 168, 184, 180))

# Left and Right Eyes: Anime Glass Beads
for sign in [-1, 1]:
    ex = cx + sign * eye_dx
    # Deep warm cocoa-forest base
    f_draw.ellipse([ex - eye_r, eye_y - eye_r, ex + eye_r, eye_y + eye_r], fill=(30, 48, 43, 255))
    # Lower mint crescent bounce
    f_draw.ellipse([ex - eye_r + 4, eye_y + 4, ex + eye_r - 4, eye_y + eye_r - 3], fill=(80, 230, 195, 220))
    # Crisp white primary circular highlight (10:30)
    f_draw.ellipse([ex - 14, eye_y - 17, ex - 1, eye_y - 4], fill=(255, 255, 255, 255))
    # Crisp secondary highlight (4:30)
    f_draw.ellipse([ex + 4, eye_y + 5, ex + 13, eye_y + 14], fill=(255, 255, 255, 240))

# Sweet Open Smile with pink tongue
# Mouth background
f_draw.chord([cx - 16, eye_y + 12, cx + 16, eye_y + 36], start=0, end=180, fill=(35, 52, 47, 255))
# Cute pink tongue
f_draw.chord([cx - 10, eye_y + 20, cx + 10, eye_y + 35], start=0, end=180, fill=(255, 125, 150, 255))

face = face.filter(ImageFilter.GaussianBlur(0.6))
img.alpha_composite(face)

# 7. Dreamy Floating Pastel Bubbles, Pink Hearts & Gold Stars
decor = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d_draw = ImageDraw.Draw(decor)

# Floating bubble 1 (top right)
d_draw.ellipse([cx + 175, cy - 175, cx + 225, cy - 125], fill=(255, 255, 255, 140), outline=(210, 250, 240, 220), width=3)
d_draw.ellipse([cx + 185, cy - 168, cx + 198, cy - 155], fill=(255, 255, 255, 220))

# Floating bubble 2 (top left)
d_draw.ellipse([cx - 240, cy - 110, cx - 195, cy - 65], fill=(255, 255, 255, 120), outline=(210, 250, 240, 200), width=2)
d_draw.ellipse([cx - 232, cy - 104, cx - 222, cy - 94], fill=(255, 255, 255, 200))

# Little Pink Heart (top right)
def draw_heart(d, hx, hy, size, color):
    for a in range(360):
        t = math.radians(a)
        x = 16 * (math.sin(t) ** 3)
        y = -(13 * math.cos(t) - 5 * math.cos(2*t) - 2 * math.cos(3*t) - math.cos(4*t))
        d.ellipse([hx + x * size - 2, hy + y * size - 2, hx + x * size + 2, hy + y * size + 2], fill=color)

draw_heart(d_draw, cx + 210, cy - 50, 1.3, (255, 175, 195, 240))
draw_heart(d_draw, cx - 215, cy + 80, 1.0, (255, 185, 205, 210))

# Golden Sparkle Stars
def draw_star(d, sx, sy, r, color):
    pts = []
    for i in range(8):
        rad = r if i % 2 == 0 else r * 0.42
        angle = math.pi / 4 * i - math.pi / 2
        pts.append((sx + rad * math.cos(angle), sy + rad * math.sin(angle)))
    d.polygon(pts, fill=color)

draw_star(d_draw, cx - 180, cy - 180, 18, (255, 230, 130, 240))
draw_star(d_draw, cx + 140, cy - 195, 14, (255, 235, 145, 220))

decor = decor.filter(ImageFilter.GaussianBlur(0.8))
img.alpha_composite(decor)

# Convert to RGB and save high quality PNG
final_img = img.convert('RGB')
final_img.save('e:/ai랩/카운터다운(이모티콘)/og-image.png', 'PNG', quality=95)
print("Saved og-image.png successfully!")


import math
import os
from PIL import Image, ImageDraw

out_dir = r"e:\ai랩\카운터다운(이모티콘)\desktop_assets"
os.makedirs(out_dir, exist_ok=True)

def draw_jelly_slime(w=160, h=160, pose='sit', frame=0):
    # RGBA transparent canvas
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx = w // 2
    cy = h // 2 + 18

    # Base dimensions
    rx = 52
    ry = 46

    if pose == 'walk':
        # Bouncy squash & stretch
        squash = math.sin(frame * math.pi) * 8
        rx += int(squash)
        ry -= int(squash * 0.8)
        cy -= int(abs(math.sin(frame * math.pi)) * 14)
    elif pose == 'grab':
        # Stretched vertically
        rx = 42
        ry = 58
    elif pose == 'fall':
        # Aerodynamic droplet
        rx = 46
        ry = 54
    elif pose == 'sleep':
        # Flat puddle
        rx = 64
        ry = 30
        cy += 14

    # 1. Soft Shadow
    shadow_w = rx + 6
    shadow_h = 10
    draw.ellipse([cx - shadow_w, cy + ry - 4, cx + shadow_w, cy + ry + shadow_h], fill=(30, 45, 40, 45))

    # 2. Outer Translucent Slime Body
    body_box = [cx - rx, cy - ry, cx + rx, cy + ry]
    draw.ellipse(body_box, fill=(50, 225, 185, 205), outline=(25, 175, 140, 240), width=3)

    # 3. Inner Glowing Gradient / Core
    core_box = [cx - rx + 9, cy - ry + 9, cx + rx - 9, cy + ry - 7]
    draw.ellipse(core_box, fill=(115, 248, 220, 160))

    # 4. Floating Ruby Pink Heart inside
    if pose != 'sleep':
        hx, hy = cx, cy - 2
        hw = 12
        # Simple heart shape
        draw.polygon([
            (hx, hy + hw + 2),
            (hx - hw, hy),
            (hx - hw // 2, hy - hw // 2 - 2),
            (hx, hy - 2),
            (hx + hw // 2, hy - hw // 2 - 2),
            (hx + hw, hy)
        ], fill=(255, 95, 135, 230))

    # 5. Glossy Specular Highlights (Top-left & Top-right)
    # Big primary shine
    draw.ellipse([cx - rx + 14, cy - ry + 10, cx - rx + 36, cy - ry + 22], fill=(255, 255, 255, 220))
    draw.ellipse([cx - rx + 38, cy - ry + 21, cx - rx + 46, cy - ry + 29], fill=(255, 255, 255, 180))
    # Subtle rim shine
    draw.ellipse([cx + rx - 28, cy - ry + 16, cx + rx - 16, cy - ry + 24], fill=(255, 255, 255, 140))

    # 6. Blush cheeks
    blush_color = (255, 110, 135, 180)
    draw.ellipse([cx - rx + 18, cy + 2, cx - rx + 32, cy + 10], fill=blush_color)
    draw.ellipse([cx + rx - 32, cy + 2, cx + rx - 18, cy + 10], fill=blush_color)

    # 7. Facial Expressions
    eye_color = (30, 42, 38, 255)
    
    if pose == 'sleep':
        # Sleeping closed arcs
        draw.arc([cx - 20, cy - 6, cx - 8, cy + 4], 0, 180, fill=eye_color, width=3)
        draw.arc([cx + 8, cy - 6, cx + 20, cy + 4], 0, 180, fill=eye_color, width=3)
    elif pose in ('grab', 'fall'):
        # Winking "X <" face
        # Left eye X
        ex = cx - 14
        draw.line([ex - 5, cy - 7, ex + 5, cy + 3], fill=eye_color, width=3)
        draw.line([ex - 5, cy + 3, ex + 5, cy - 7], fill=eye_color, width=3)
        # Right eye <
        rx_eye = cx + 14
        draw.line([rx_eye + 5, cy - 8, rx_eye - 4, cy - 2], fill=eye_color, width=3)
        draw.line([rx_eye - 4, cy - 2, rx_eye + 5, cy + 4], fill=eye_color, width=3)
        # Playful tongue
        draw.chord([cx - 4, cy + 4, cx + 4, cy + 13], 0, 180, fill=(255, 80, 110, 255))
    else:
        # Normal cute kawaii eyes with highlights
        draw.ellipse([cx - 19, cy - 7, cx - 9, cy + 5], fill=eye_color)
        draw.ellipse([cx - 17, cy - 6, cx - 12, cy - 1], fill=(255, 255, 255, 255))
        draw.ellipse([cx + 9, cy - 7, cx + 19, cy + 5], fill=eye_color)
        draw.ellipse([cx + 11, cy - 6, cx + 16, cy - 1], fill=(255, 255, 255, 255))
        # Cute 'w' mouth
        draw.arc([cx - 6, cy + 1, cx, cy + 8], 0, 180, fill=eye_color, width=2)
        draw.arc([cx, cy + 1, cx + 6, cy + 8], 0, 180, fill=eye_color, width=2)

    return img

# Generate frames
draw_jelly_slime(pose='sit').save(os.path.join(out_dir, "slime_sit.png"))
draw_jelly_slime(pose='walk', frame=0.25).save(os.path.join(out_dir, "slime_walk1.png"))
draw_jelly_slime(pose='walk', frame=0.75).save(os.path.join(out_dir, "slime_walk2.png"))
draw_jelly_slime(pose='grab').save(os.path.join(out_dir, "slime_grab.png"))
draw_jelly_slime(pose='fall').save(os.path.join(out_dir, "slime_fall.png"))
draw_jelly_slime(pose='sleep').save(os.path.join(out_dir, "slime_sleep.png"))

# Wall climbing frames (rotated 90 degrees)
sit_img = draw_jelly_slime(pose='walk', frame=0.3)
sit_img.rotate(90, expand=True).save(os.path.join(out_dir, "slime_climb_r.png"))
sit_img.rotate(-90, expand=True).save(os.path.join(out_dir, "slime_climb_l.png"))

print("All transparent slime frames generated successfully!")


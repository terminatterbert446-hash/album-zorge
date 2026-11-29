from PIL import Image, ImageDraw, ImageFont

src = r"D:\Rabochaya\ПРОЕКТИРОВАНИЕ\Подольский\III этап Калараша 7г\СОВМЕСТНЫЙ ПРОЕКТ КАЛАРАША\б. МКД_III этап\БУКЛЕТ МАРКЕТОЛОГАМ\album-zorge\public\plans\floor-block1.png"
im = Image.open(src).convert("RGBA")
overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
dr = ImageDraw.Draw(overlay)
S = im.width / 1786
boxes = {
    4: (198, 45, 430, 252),
    5: (430, 45, 640, 252),
    6: (640, 45, 895, 252),
    7: (895, 45, 1075, 252),
    8: (1075, 45, 1255, 252),
    9: (1255, 45, 1460, 252),
    3: (198, 308, 446, 536),
    2: (446, 308, 558, 536),
    1: (558, 308, 760, 536),
    13: (915, 308, 1078, 536),
    12: (1078, 308, 1252, 536),
    11: (1252, 308, 1428, 536),
    10: (1428, 308, 1548, 536),
}
for n, (x0, y0, x1, y1) in boxes.items():
    box = (x0 * S, y0 * S, x1 * S, y1 * S)
    dr.rectangle(box, fill=(14, 107, 86, 70), outline=(14, 107, 86, 220), width=3)
    dr.text((box[0] + 8, box[1] + 8), str(n), fill=(20, 30, 40, 255))
out = Image.alpha_composite(im, overlay).convert("RGB")
out.thumbnail((1600, 800))
out.save(r"C:\Users\ONE\AppData\Local\Temp\zorge_hot.png")
print(im.size, "scale", round(S, 3))

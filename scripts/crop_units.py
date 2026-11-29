"""Вырезает планировки 13 мест с листа АР и кладёт в public/plans/units."""
import fitz
from pathlib import Path

pdf = r"D:\Rabochaya\ПРОЕКТИРОВАНИЕ\Подольский\III этап Калараша 7г\СОВМЕСТНЫЙ ПРОЕКТ КАЛАРАША\б. МКД_III этап\БУКЛЕТ МАРКЕТОЛОГАМ\02_Прототип_Буклет Зорге 11А\Буклет Зорге 11А_корр.pdf"
out = Path(__file__).resolve().parents[1] / "public" / "plans" / "units"
out.mkdir(parents=True, exist_ok=True)

# Прямоугольники в координатах листа PDF: x0, y0, x1, y1.
# Северный ряд — сверху листа, южный — снизу. С запасом на лоджию и стену.
NORTH = (40, 258)
SOUTH = (300, 542)
BOXES = {
    1: (548, *SOUTH[:1], 748, SOUTH[1]),
    2: (442, SOUTH[0], 562, SOUTH[1]),
    3: (196, SOUTH[0], 452, SOUTH[1]),
    4: (196, NORTH[0], 452, NORTH[1]),
    5: (430, NORTH[0], 652, NORTH[1]),
    6: (618, NORTH[0], 905, NORTH[1]),
    7: (900, NORTH[0], 1088, NORTH[1]),
    8: (1078, NORTH[0], 1265, NORTH[1]),
    9: (1255, NORTH[0], 1450, NORTH[1]),
    10: (1425, SOUTH[0], 1555, SOUTH[1]),
    11: (1250, SOUTH[0], 1438, SOUTH[1]),
    12: (1072, SOUTH[0], 1262, SOUTH[1]),
    13: (905, SOUTH[0], 1086, SOUTH[1]),
}

# На этажах с увеличенной лоджией места 3 и 4 чуть шире к фасаду.
ENLARGED = {
    3: (196, 300, 470, 548),
    4: (196, 36, 470, 258),
}

doc = fitz.open(pdf)
SCALE = 3.2


def save(page, box, dest):
    clip = fitz.Rect(*box)
    pix = page.get_pixmap(matrix=fitz.Matrix(SCALE, SCALE), clip=clip, alpha=False)
    pix.save(str(dest))
    print(dest.name, pix.width, pix.height)


page_b1 = doc[3]
page_b1x = doc[12]
for pos, box in BOXES.items():
    save(page_b1, box, out / f"b1-{pos:02d}.png")
for pos, box in ENLARGED.items():
    save(page_b1x, box, out / f"b1x-{pos:02d}.png")

# Блок 2 на чертеже зеркальный: те же места, но слева направо наоборот.
MIRROR = 1768

def mirror(box):
    x0, y0, x1, y1 = box
    return (MIRROR - x1, y0, MIRROR - x0, y1)

page_b2 = doc[26]
page_b2x = doc[33]
for pos, box in BOXES.items():
    save(page_b2, mirror(box), out / f"b2-{pos:02d}.png")
for pos, box in ENLARGED.items():
    save(page_b2x, mirror(box), out / f"b2x-{pos:02d}.png")

print("ok", out)

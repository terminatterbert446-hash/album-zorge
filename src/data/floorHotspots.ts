/** Прямоугольники квартир в координатах листа АР, 1786×842. */
export interface Hotspot {
  position: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const SHEET = { width: 1786, height: 842 };

const RAW: Hotspot[] = [
  { position: 4, x: 198, y: 45, w: 232, h: 207 },
  { position: 5, x: 430, y: 45, w: 210, h: 207 },
  { position: 6, x: 640, y: 45, w: 255, h: 207 },
  { position: 7, x: 895, y: 45, w: 180, h: 207 },
  { position: 8, x: 1075, y: 45, w: 180, h: 207 },
  { position: 9, x: 1255, y: 45, w: 205, h: 207 },
  { position: 3, x: 198, y: 308, w: 248, h: 228 },
  { position: 2, x: 446, y: 308, w: 112, h: 228 },
  { position: 1, x: 558, y: 308, w: 202, h: 228 },
  { position: 13, x: 915, y: 308, w: 163, h: 228 },
  { position: 12, x: 1078, y: 308, w: 174, h: 228 },
  { position: 11, x: 1252, y: 308, w: 176, h: 228 },
  { position: 10, x: 1428, y: 308, w: 120, h: 228 },
];

/** Блок 2 на листе зеркальный относительно x = 1768. */
export function hotspotsFor(section: 1 | 2): Hotspot[] {
  if (section === 1) return RAW;
  const mirror = 1768;
  return RAW.map((spot) => ({
    ...spot,
    x: mirror - (spot.x + spot.w),
  }));
}

import type { Apartment, RoomCount, RoomPart, Status, SummerKind } from "../types";

/**
 * Площади — из таблицы буклета «Зорге 11А» (лист плана 2 этажа, блок-секция 1):
 * 13 квартир на этаж, в том же порядке.
 * На отдельных этажах 3-я и 4-я квартиры крупнее за счёт лоджии.
 */

interface Proto {
  rooms: RoomCount;
  totalArea: number;
  summerKind: SummerKind;
  summerCoef: 0.5 | 0.3;
  summerArea: number;
}

export const PROTOS: Proto[] = [
  { rooms: "1", totalArea: 37.79, summerKind: "loggia", summerCoef: 0.5, summerArea: 3.6 },
  { rooms: "studio", totalArea: 22.36, summerKind: "balcony", summerCoef: 0.3, summerArea: 3.2 },
  { rooms: "2", totalArea: 61.92, summerKind: "loggia", summerCoef: 0.5, summerArea: 6.4 },
  { rooms: "2", totalArea: 53.33, summerKind: "loggia", summerCoef: 0.5, summerArea: 5.2 },
  { rooms: "1", totalArea: 34.32, summerKind: "balcony", summerCoef: 0.3, summerArea: 3.4 },
  { rooms: "2", totalArea: 53.27, summerKind: "loggia", summerCoef: 0.5, summerArea: 5 },
  { rooms: "1", totalArea: 35.1, summerKind: "loggia", summerCoef: 0.5, summerArea: 3.2 },
  { rooms: "1", totalArea: 34.84, summerKind: "balcony", summerCoef: 0.3, summerArea: 2.8 },
  { rooms: "1", totalArea: 36.13, summerKind: "loggia", summerCoef: 0.5, summerArea: 3.4 },
  { rooms: "2", totalArea: 47.33, summerKind: "loggia", summerCoef: 0.5, summerArea: 4.8 },
  { rooms: "1", totalArea: 39.29, summerKind: "loggia", summerCoef: 0.5, summerArea: 3.8 },
  { rooms: "1", totalArea: 37.96, summerKind: "balcony", summerCoef: 0.3, summerArea: 3.2 },
  { rooms: "1", totalArea: 27.36, summerKind: "balcony", summerCoef: 0.3, summerArea: 2.2 },
];

export const FLOORS = Array.from({ length: 23 }, (_, i) => 24 - i);
export const AREA_MIN = 22.36;
export const AREA_MAX = 69.04;
export const BASE_PRICE = 158_000;

export function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function special(section: 1 | 2, floor: number, position: number, proto: Proto) {
  const block1 = section === 1 && floor >= 11 && floor <= 18;
  const block2 = section === 2 && floor >= 9 && floor <= 15;
  if (!(block1 || block2)) return { totalArea: proto.totalArea, summerArea: proto.summerArea };
  if (position === 3) return { totalArea: 69.04, summerArea: round2(proto.summerArea + 14.24) };
  if (position === 4) return { totalArea: 59.6, summerArea: round2(proto.summerArea + 12.54) };
  return { totalArea: proto.totalArea, summerArea: proto.summerArea };
}

function makeParts(rooms: RoomCount, net: number): RoomPart[] {
  const bath = rooms === "studio" ? 3.1 : 3.5;
  const hall = rooms === "2" ? 5.8 : rooms === "studio" ? 2.6 : 4.2;
  const kitchen = rooms === "studio" ? 0 : rooms === "1" ? 9.8 : 11.4;
  const fixed = bath + hall + kitchen;
  const rest = round2(net - fixed);
  let parts: RoomPart[];
  if (rooms === "2") {
    const second = round2(rest * 0.44);
    parts = [
      { name: "Жилая комната", area: round2(rest - second) },
      { name: "Жилая комната", area: second },
      { name: "Кухня", area: kitchen },
      { name: "Прихожая", area: hall },
      { name: "Санузел", area: bath },
    ];
  } else if (rooms === "1") {
    parts = [
      { name: "Жилая комната", area: rest },
      { name: "Кухня", area: kitchen },
      { name: "Прихожая", area: hall },
      { name: "Санузел", area: bath },
    ];
  } else {
    parts = [
      { name: "Комната-студия", area: round2(net - bath - hall) },
      { name: "Прихожая", area: hall },
      { name: "Санузел", area: bath },
    ];
  }
  const sum = round2(parts.reduce((s, p) => s + p.area, 0));
  const delta = round2(net - sum);
  const livingIdx = parts.findIndex((p) => p.name !== "Санузел" && p.name !== "Прихожая" && p.name !== "Кухня");
  parts[livingIdx] = { ...parts[livingIdx], area: round2(parts[livingIdx].area + delta) };
  return parts;
}

function priceFor(floor: number, rooms: RoomCount) {
  const floorK = 1 + (floor - 2) * 0.012;
  const typeK = rooms === "studio" ? 1.07 : rooms === "1" ? 1 : 0.96;
  return Math.round((BASE_PRICE * floorK * typeK) / 500) * 500;
}

export function defaultStatus(id: number): Status {
  const n = id % 19;
  if (n === 0 || n === 7 || n === 15) return "sold";
  if (n === 3 || n === 11) return "booked";
  return "free";
}

function buildOne(section: 1 | 2, floor: number, position: number): Apartment {
  const proto = PROTOS[position - 1];
  const sized = special(section, floor, position, proto);
  const coefPart = round2(sized.summerArea * proto.summerCoef);
  const netArea = round2(sized.totalArea - coefPart);
  const parts = makeParts(proto.rooms, netArea);
  const livingArea = round2(
    parts
      .filter((p) => p.name.startsWith("Жилая") || p.name.startsWith("Комната"))
      .reduce((s, p) => s + p.area, 0),
  );
  const index = (floor - 2) * 13 + (position - 1);
  const id = section === 1 ? index + 1 : 300 + index;
  return {
    id,
    section,
    floor,
    position,
    rooms: proto.rooms,
    totalArea: sized.totalArea,
    livingArea,
    netArea,
    summerArea: sized.summerArea,
    summerKind: proto.summerKind,
    summerCoef: proto.summerCoef,
    parts,
    pricePerM2: priceFor(floor, proto.rooms),
  };
}

export function buildApartments(): Apartment[] {
  const list: Apartment[] = [];
  for (const section of [1, 2] as const) {
    for (let floor = 2; floor <= 24; floor += 1) {
      for (let position = 1; position <= 13; position += 1) {
        list.push(buildOne(section, floor, position));
      }
    }
  }
  return list;
}

export const apartments = buildApartments();

const byId = new Map(apartments.map((a) => [a.id, a]));

export function getApartment(id: number) {
  return byId.get(id);
}

function assertData() {
  if (apartments.length !== 598) throw new Error("Ожидалось 598 квартир");
  const b1 = apartments.filter((a) => a.section === 1);
  const b2 = apartments.filter((a) => a.section === 2);
  if (b1.length !== 299 || b1[0].id !== 1 || b1[b1.length - 1].id !== 299) {
    throw new Error("Нумерация блок-секции 1");
  }
  if (b2.length !== 299 || b2[0].id !== 300 || b2[b2.length - 1].id !== 598) {
    throw new Error("Нумерация блок-секции 2");
  }
  const big = apartments.find((a) => a.section === 1 && a.floor === 12 && a.position === 3);
  const mid = apartments.find((a) => a.section === 2 && a.floor === 10 && a.position === 4);
  if (big?.totalArea !== 69.04 || mid?.totalArea !== 59.6) throw new Error("Площади лоджий");
  for (const a of apartments) {
    const back = round2(a.netArea + round2(a.summerArea * a.summerCoef));
    if (Math.abs(back - a.totalArea) > 0.02) {
      throw new Error(`Площадь не сходится у кв. ${a.id}`);
    }
    if (a.parts.some((p) => p.area <= 0)) throw new Error(`Комната кв. ${a.id}`);
  }
}

assertData();

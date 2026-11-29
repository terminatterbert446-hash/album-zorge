import type { RoomCount, Status, SummerKind } from "../types";

export function area(n: number) {
  return n.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function rub(n: number) {
  return `${Math.round(n).toLocaleString("ru-RU")} ₽`;
}

export function roomShort(rooms: RoomCount) {
  if (rooms === "studio") return "С";
  return rooms;
}

export function roomLabel(rooms: RoomCount) {
  if (rooms === "studio") return "Студия";
  if (rooms === "1") return "1-комнатная";
  return "2-комнатная";
}

export function statusLabel(status: Status) {
  if (status === "free") return "Свободна";
  if (status === "booked") return "Бронь";
  return "Продана";
}

export function summerLabel(kind: SummerKind) {
  return kind === "loggia" ? "Лоджия" : "Балкон";
}

export function monthlyPayment(principal: number, annualPercent: number, years: number) {
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  const r = annualPercent / 100 / 12;
  if (r === 0) return principal / n;
  const k = (1 + r) ** n;
  return (principal * r * k) / (k - 1);
}

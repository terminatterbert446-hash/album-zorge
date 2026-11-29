export type RoomCount = "studio" | "1" | "2";
export type Status = "free" | "booked" | "sold";
export type SummerKind = "loggia" | "balcony";
export type Mode = "client" | "manager";
export type ViewId = "chess" | "plan" | "about";

export interface RoomPart {
  name: string;
  area: number;
}

export interface Apartment {
  id: number;
  section: 1 | 2;
  floor: number;
  position: number;
  rooms: RoomCount;
  /** Площадь для продажи, м²: квартира + летнее помещение × коэффициент. */
  totalArea: number;
  livingArea: number;
  netArea: number;
  summerArea: number;
  summerKind: SummerKind;
  summerCoef: 0.5 | 0.3;
  parts: RoomPart[];
  pricePerM2: number;
}

export interface Filters {
  rooms: "all" | RoomCount;
  floorMin: number;
  floorMax: number;
  areaMin: number;
  areaMax: number;
  onlyFree: boolean;
}

export interface Override {
  status?: Status;
  pricePerM2?: number;
}

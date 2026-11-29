import { useState } from "react";
import { getApartment } from "../data/apartments";
import { hotspotsFor, SHEET } from "../data/floorHotspots";
import { useAlbum } from "../context/AlbumContext";
import { area, roomLabel } from "../lib/format";
import type { Status } from "../types";

const stroke: Record<Status, string> = {
  free: "#0E6B56",
  booked: "#B45309",
  sold: "#8A847A",
};

const fill: Record<Status, string> = {
  free: "rgba(14,107,86,0.16)",
  booked: "rgba(180,83,9,0.22)",
  sold: "rgba(90,84,74,0.28)",
};

export function FloorPlan() {
  const { section, floor, setFloor, openApartment, statusOf, matches, selected } = useAlbum();
  const [hover, setHover] = useState<number | null>(null);
  const spots = hotspotsFor(section);
  const plan =
    section === 1
      ? `${import.meta.env.BASE_URL}plans/floor-block1.png`
      : `${import.meta.env.BASE_URL}plans/floor-block2.png`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white px-4 py-3 ring-1 ring-line">
        <div>
          <p className="text-sm text-ink/55">Блок-секция {section}</p>
          <h2 className="text-2xl font-semibold">Этаж {floor}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="rounded-full bg-paper px-3 py-1.5 text-sm" onClick={() => setFloor(Math.max(2, floor - 1))}>
            Ниже
          </button>
          <input
            aria-label="Номер этажа"
            type="range"
            min={2}
            max={24}
            value={floor}
            onChange={(e) => setFloor(Number(e.target.value))}
            className="w-40 accent-emerald"
          />
          <button type="button" className="rounded-full bg-paper px-3 py-1.5 text-sm" onClick={() => setFloor(Math.min(24, floor + 1))}>
            Выше
          </button>
        </div>
      </div>

      <figure className="overflow-hidden rounded-3xl bg-white ring-1 ring-line">
        <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm text-ink/70">
          <span>Наведите на квартиру и нажмите, чтобы открыть карточку.</span>
          <span className="flex flex-wrap gap-3 text-xs">
            <Legend color="#0E6B56" label="Свободна" />
            <Legend color="#B45309" label="Бронь" />
            <Legend color="#8A847A" label="Продана" />
          </span>
        </figcaption>
        <div className="relative bg-[#f7f6f3]">
          <img src={plan} alt={`План ${floor} этажа, блок-секция ${section}`} className="block w-full" />
          <svg
            viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
            className="absolute inset-0 h-full w-full"
          >
            {spots.map((spot) => {
              const index = (floor - 2) * 13 + (spot.position - 1);
              const id = section === 1 ? index + 1 : 300 + index;
              const apt = getApartment(id);
              if (!apt) return null;
              const status = statusOf(apt);
              const visible = matches(apt);
              const active = selected?.id === apt.id || hover === spot.position;
              return (
                <g
                  key={spot.position}
                  onMouseEnter={() => setHover(spot.position)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => visible && openApartment(id)}
                  style={{ cursor: visible ? "pointer" : "default" }}
                >
                  <rect
                    x={spot.x}
                    y={spot.y}
                    width={spot.w}
                    height={spot.h}
                    rx={6}
                    fill={visible ? fill[status] : "rgba(255,255,255,0.55)"}
                    stroke={active ? "#0A4A3C" : stroke[status]}
                    strokeWidth={active ? 4 : 2}
                    opacity={visible ? 1 : 0.45}
                  />
                  <text
                    x={spot.x + spot.w / 2}
                    y={spot.y + spot.h / 2}
                    textAnchor="middle"
                    fontSize={spot.w < 150 ? 16 : 20}
                    fontWeight="700"
                    fill="#1A2332"
                    style={{ pointerEvents: "none" }}
                  >
                    {apt.id}
                  </text>
                </g>
              );
            })}
          </svg>
          {hover != null && <Tip section={section} floor={floor} position={hover} />}
        </div>
      </figure>
    </div>
  );
}

function Tip({ section, floor, position }: { section: 1 | 2; floor: number; position: number }) {
  const index = (floor - 2) * 13 + (position - 1);
  const id = section === 1 ? index + 1 : 300 + index;
  const apt = getApartment(id);
  const spot = hotspotsFor(section).find((item) => item.position === position);
  if (!apt || !spot) return null;
  const left = ((spot.x + spot.w / 2) / SHEET.width) * 100;
  const top = (spot.y / SHEET.height) * 100;
  return (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-2xl bg-ink px-3 py-2 text-sm text-white shadow-card"
      style={{ left: `${left}%`, top: `calc(${top}% - 8px)` }}
    >
      <p className="font-semibold">№ {apt.id}</p>
      <p className="text-white/80">
        {roomLabel(apt.rooms)} · {area(apt.totalArea)} м²
      </p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

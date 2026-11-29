import { AREA_MAX, AREA_MIN } from "../data/apartments";
import { useAlbum } from "../context/AlbumContext";
import type { RoomCount } from "../types";

const rooms: { id: "all" | RoomCount; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "studio", label: "Студии" },
  { id: "1", label: "1-комнатные" },
  { id: "2", label: "2-комнатные" },
];

export function FiltersBar({ shown, total }: { shown: number; total: number }) {
  const { filters, setFilters } = useAlbum();

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-line">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/45">Комнаты</p>
          <div className="flex flex-wrap gap-1.5">
            {rooms.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilters({ rooms: item.id })}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  filters.rooms === item.id ? "bg-emerald text-white" : "bg-paper text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <RangeField
          label="Этаж"
          min={2}
          max={24}
          step={1}
          valueMin={filters.floorMin}
          valueMax={filters.floorMax}
          onMin={(floorMin) => setFilters({ floorMin: Math.min(floorMin, filters.floorMax) })}
          onMax={(floorMax) => setFilters({ floorMax: Math.max(floorMax, filters.floorMin) })}
        />
        <RangeField
          label="Площадь, м²"
          min={AREA_MIN}
          max={AREA_MAX}
          step={0.01}
          valueMin={filters.areaMin}
          valueMax={filters.areaMax}
          onMin={(areaMin) => setFilters({ areaMin: Math.min(areaMin, filters.areaMax) })}
          onMax={(areaMax) => setFilters({ areaMax: Math.max(areaMax, filters.areaMin) })}
        />

        <label className="mb-1 inline-flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={filters.onlyFree}
            onChange={(e) => setFilters({ onlyFree: e.target.checked })}
            className="h-4 w-4 accent-emerald"
          />
          Только свободные
        </label>
      </div>
      <p className="mt-3 text-sm text-ink/55">
        Показано {shown} из {total}
      </p>
    </section>
  );
}

function RangeField({
  label,
  min,
  max,
  step,
  valueMin,
  valueMax,
  onMin,
  onMax,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  valueMin: number;
  valueMax: number;
  onMin: (n: number) => void;
  onMax: (n: number) => void;
}) {
  return (
    <div className="min-w-[180px]">
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/45">
        {label}: {valueMin} — {valueMax}
      </p>
      <div className="flex gap-2">
        <input
          aria-label={`${label} от`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={valueMin}
          onChange={(e) => onMin(Number(e.target.value))}
          className="w-full accent-emerald"
        />
        <input
          aria-label={`${label} до`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={valueMax}
          onChange={(e) => onMax(Number(e.target.value))}
          className="w-full accent-emerald"
        />
      </div>
    </div>
  );
}

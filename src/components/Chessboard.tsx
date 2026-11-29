import { FLOORS, getApartment, PROTOS } from "../data/apartments";
import { useAlbum } from "../context/AlbumContext";
import { area, roomShort, statusLabel } from "../lib/format";
import type { Status } from "../types";

const cellTone: Record<Status, string> = {
  free: "bg-white text-ink ring-emerald/30 hover:ring-emerald",
  booked: "bg-amber-50 text-amber-950 ring-amber-300",
  sold: "bg-stone-200/80 text-stone-400 ring-stone-300",
};

export function Chessboard() {
  const { section, openApartment, statusOf, matches, selected } = useAlbum();

  return (
    <div className="overflow-x-auto rounded-3xl bg-white p-3 shadow-sm ring-1 ring-line md:p-4">
      <div className="min-w-[760px]">
        <div className="mb-2 grid grid-cols-[52px_repeat(13,minmax(0,1fr))] gap-1.5 text-center text-[11px] font-medium text-ink/45">
          <span>этаж</span>
          {PROTOS.map((proto, i) => (
            <span key={proto.totalArea + i}>{roomShort(proto.rooms)}</span>
          ))}
        </div>
        <div className="space-y-1.5">
          {FLOORS.map((floor) => (
            <div key={floor} className="grid grid-cols-[52px_repeat(13,minmax(0,1fr))] gap-1.5">
              <div className="flex items-center justify-center rounded-xl bg-paper text-sm font-semibold text-ink/70">
                {floor}
              </div>
              {Array.from({ length: 13 }, (_, i) => {
                const index = (floor - 2) * 13 + i;
                const id = section === 1 ? index + 1 : 300 + index;
                const apt = getApartment(id);
                if (!apt) return null;
                const status = statusOf(apt);
                const visible = matches(apt);
                const active = selected?.id === apt.id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!visible}
                    onClick={() => openApartment(apt.id)}
                    title={`№ ${apt.id}, ${statusLabel(status)}, ${area(apt.totalArea)} м²`}
                    className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl px-1 py-1 text-center ring-1 transition ${cellTone[status]} ${
                      visible ? "" : "pointer-events-none opacity-25"
                    } ${active ? "ring-2 ring-emerald" : ""}`}
                  >
                    <span className="text-[11px] font-semibold leading-none">{apt.id}</span>
                    <span className="mt-1 text-[10px] leading-none opacity-80">
                      {roomShort(apt.rooms)} · {area(apt.totalArea)}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink/60">
        <span className="inline-flex items-center gap-1.5">
          <i className="h-3 w-3 rounded bg-white ring-1 ring-emerald/40" /> Свободна
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="h-3 w-3 rounded bg-amber-100 ring-1 ring-amber-300" /> Бронь
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="h-3 w-3 rounded bg-stone-300" /> Продана
        </span>
        <span>В шапке колонки — комнатность этого места: С, 1 или 2.</span>
      </div>
    </div>
  );
}

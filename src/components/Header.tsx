import { Building2, LayoutGrid, Map, Trees } from "lucide-react";
import { useAlbum } from "../context/AlbumContext";
import type { ViewId } from "../types";

const views: { id: ViewId; label: string; icon: typeof LayoutGrid }[] = [
  { id: "plan", label: "План этажа", icon: Map },
  { id: "chess", label: "Шахматка", icon: LayoutGrid },
  { id: "about", label: "Инфраструктура", icon: Trees },
];

export function Header() {
  const { mode, setMode, view, setView, section, setSection } = useAlbum();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald text-white">
              <Building2 size={20} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald">Ростов-на-Дону</p>
              <h1 className="text-xl font-semibold leading-tight text-ink md:text-2xl">ул. Зорге, 11а</h1>
              <p className="text-sm text-ink/60">Альбом продаж · 2 блок-секции · этажи 2–24</p>
            </div>
          </div>
          <div className="flex rounded-full bg-white p-1 shadow-sm ring-1 ring-line">
            <ModeButton active={mode === "client"} onClick={() => setMode("client")} label="Клиент" />
            <ModeButton active={mode === "manager"} onClick={() => setMode("manager")} label="Менеджер" />
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {views.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition ${
                    active ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-line hover:bg-emerald-soft"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>
          {view !== "about" && (
            <div className="flex rounded-full bg-white p-1 ring-1 ring-line">
              <SectionButton active={section === 1} onClick={() => setSection(1)} label="Блок 1 · 1–299" />
              <SectionButton active={section === 2} onClick={() => setSection(2)} label="Блок 2 · 300–598" />
            </div>
          )}
        </div>
        {mode === "manager" && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
            Режим менеджера. Статус и цена сохраняются в этом браузере. Ссылка для клиента уходит без этого режима.
          </p>
        )}
      </div>
    </header>
  );
}

function ModeButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-semibold ${active ? "bg-emerald text-white" : "text-ink/70"}`}
    >
      {label}
    </button>
  );
}

function SectionButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium ${active ? "bg-emerald-soft text-emerald-deep" : "text-ink/70"}`}
    >
      {label}
    </button>
  );
}

import { useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Printer, Share2, X } from "lucide-react";
import { useAlbum } from "../context/AlbumContext";
import { area, monthlyPayment, roomLabel, rub, statusLabel, summerLabel } from "../lib/format";
import type { Status } from "../types";
import { UnitPlan } from "./UnitPlan";

const statuses: Status[] = ["free", "booked", "sold"];

export function ApartmentPanel() {
  const {
    selected,
    closeApartment,
    statusOf,
    priceOf,
    mode,
    setStatus,
    setPrice,
    shareLink,
  } = useAlbum();
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(16);
  const [years, setYears] = useState(20);
  const [lead, setLead] = useState({ name: "", phone: "", when: "" });
  const [sent, setSent] = useState(false);

  const apt = selected;
  const priceM2 = apt ? priceOf(apt) : 0;
  const total = apt ? priceM2 * apt.totalArea : 0;
  const loan = total * (1 - down / 100);
  const pay = useMemo(() => monthlyPayment(loan, rate, years), [loan, rate, years]);

  if (!apt) return null;
  const current = apt;
  const status = statusOf(current);

  function submitLead(e: FormEvent) {
    e.preventDefault();
    const key = "zorge11a-leads";
    const prev = JSON.parse(localStorage.getItem(key) || "[]") as unknown[];
    prev.push({ ...lead, apt: current.id, at: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(prev));
    setSent(true);
  }

  return (
    <motion.div
      className="no-print fixed inset-0 z-40 flex justify-end bg-ink/40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeApartment}
    >
      <motion.aside
        initial={{ x: 48 }}
        animate={{ x: 0 }}
        exit={{ x: 48 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="grid h-full w-full max-w-6xl grid-cols-1 overflow-y-auto bg-paper shadow-card md:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white p-4 md:p-6">
          <UnitPlan apt={apt} />
        </div>
        <div className="p-5 md:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-emerald">Квартира № {apt.id}</p>
            <h2 className="text-2xl font-semibold">
              {roomLabel(apt.rooms)} · {area(apt.totalArea)} м²
            </h2>
            <p className="text-sm text-ink/60">
              Блок-секция {apt.section} · этаж {apt.floor} · место {apt.position}
            </p>
          </div>
          <button type="button" onClick={closeApartment} className="rounded-full bg-white p-2 ring-1 ring-line" aria-label="Закрыть">
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-line">{statusLabel(status)}</span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <Fact label="Общая, для продажи" value={`${area(apt.totalArea)} м²`} />
          <Fact label="Жилая" value={`${area(apt.livingArea)} м²`} />
          <Fact label="Без летних помещений" value={`${area(apt.netArea)} м²`} />
          <Fact
            label={`${summerLabel(apt.summerKind)} × ${apt.summerCoef}`}
            value={`${area(apt.summerArea)} м²`}
          />
        </dl>

        <table className="mt-4 w-full text-sm">
          <tbody>
            {apt.parts.map((part) => (
              <tr key={part.name + part.area} className="border-b border-line">
                <td className="py-1.5">{part.name}</td>
                <td className="py-1.5 text-right">{area(part.area)} м²</td>
              </tr>
            ))}
            <tr>
              <td className="py-1.5">{summerLabel(apt.summerKind)}, в продажу с коэффициентом</td>
              <td className="py-1.5 text-right">{area(apt.summerArea * apt.summerCoef)} м²</td>
            </tr>
          </tbody>
        </table>

        <section className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-line">
          <p className="text-xs uppercase tracking-wide text-ink/45">Стоимость</p>
          {mode === "manager" ? (
            <label className="mt-2 block text-sm">
              Цена за м²
              <input
                type="number"
                defaultValue={priceM2}
                key={apt.id + priceM2}
                onBlur={(e) => setPrice(apt.id, Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
          ) : (
            <p className="mt-1 text-sm text-ink/70">{rub(priceM2)} за м²</p>
          )}
          <p className="mt-2 text-2xl font-semibold">{rub(total)}</p>
          <p className="text-xs text-ink/45">Ориентир для показа. Не оферта банка и не цена договора.</p>

          <div className="mt-4 grid gap-3 text-sm">
            <Slider label={`Взнос ${down}%`} min={10} max={80} value={down} onChange={setDown} />
            <Slider label={`Ставка ${rate}%`} min={4} max={25} step={0.1} value={rate} onChange={setRate} />
            <Slider label={`Срок ${years} лет`} min={5} max={30} value={years} onChange={setYears} />
            <p>
              Платёж в месяц: <strong>{rub(pay)}</strong>
            </p>
          </div>
        </section>

        {mode === "manager" && (
          <div className="mt-4 flex flex-wrap gap-2">
            {statuses.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStatus(apt.id, item)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  status === item ? "bg-ink text-white" : "bg-white ring-1 ring-line"
                }`}
              >
                {statusLabel(item)}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => shareLink(apt.id)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald px-4 py-2 text-sm font-semibold text-white"
          >
            <Share2 size={16} /> Поделиться ссылкой
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line"
          >
            <Printer size={16} /> PDF-карточка / печать
          </button>
        </div>

        <form onSubmit={submitLead} className="mt-5 space-y-2 rounded-2xl bg-white p-4 ring-1 ring-line">
          <p className="font-semibold">Записаться на просмотр</p>
          {sent ? (
            <p className="text-sm text-emerald">Заявка сохранена на этом устройстве. Менеджер увидит её в браузере.</p>
          ) : (
            <>
              <input required placeholder="Имя" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2" />
              <input required placeholder="Телефон" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2" />
              <input placeholder="Удобный день" value={lead.when} onChange={(e) => setLead({ ...lead, when: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2" />
              <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
                Забронировать / оставить заявку
              </button>
            </>
          )}
        </form>
        </div>
      </motion.aside>
    </motion.div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white px-3 py-2 ring-1 ring-line">
      <dt className="text-xs text-ink/45">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-emerald"
      />
    </label>
  );
}

import { useAlbum } from "../context/AlbumContext";
import { area, roomLabel, rub, summerLabel } from "../lib/format";
import { UnitPlan } from "./UnitPlan";

export function PrintSheet() {
  const { selected, priceOf } = useAlbum();
  if (!selected) return null;
  const price = priceOf(selected) * selected.totalArea;
  return (
    <article id="print-sheet" className="print-only mx-auto max-w-[190mm] text-ink">
      <p className="text-xs uppercase tracking-[0.16em] text-emerald">Ростов-на-Дону · ул. Зорге, 11а</p>
      <h1 className="mt-1 text-3xl font-semibold">Квартира № {selected.id}</h1>
      <p className="mt-1 text-sm">
        Блок-секция {selected.section} · этаж {selected.floor} · {roomLabel(selected.rooms)}
      </p>
      <div className="mt-4">
        <UnitPlan apt={selected} />
      </div>
      <table className="mt-4 w-full text-sm">
        <tbody>
          <tr>
            <td className="py-1">Площадь для продажи</td>
            <td className="py-1 text-right">{area(selected.totalArea)} м²</td>
          </tr>
          <tr>
            <td className="py-1">Жилая</td>
            <td className="py-1 text-right">{area(selected.livingArea)} м²</td>
          </tr>
          <tr>
            <td className="py-1">
              {summerLabel(selected.summerKind)} {area(selected.summerArea)} м² × {selected.summerCoef}
            </td>
            <td className="py-1 text-right">{area(selected.summerArea * selected.summerCoef)} м²</td>
          </tr>
          {selected.parts.map((part) => (
            <tr key={part.name}>
              <td className="py-1">{part.name}</td>
              <td className="py-1 text-right">{area(part.area)} м²</td>
            </tr>
          ))}
          <tr>
            <td className="py-2 text-base font-semibold">Стоимость</td>
            <td className="py-2 text-right text-base font-semibold">{rub(price)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-6 text-xs text-ink/60">
        Лист для печати, формат А4. Площади по типовым этажам буклета. Цена — ориентир менеджера, не оферта.
      </p>
    </article>
  );
}

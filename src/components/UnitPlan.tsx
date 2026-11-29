import type { Apartment } from "../types";

function planSrc(apt: Apartment) {
  const enlarged =
    (apt.position === 3 || apt.position === 4) &&
    ((apt.section === 1 && apt.floor >= 11 && apt.floor <= 18) ||
      (apt.section === 2 && apt.floor >= 9 && apt.floor <= 15));
  const prefix = enlarged ? `b${apt.section}x` : `b${apt.section}`;
  const position = String(apt.position).padStart(2, "0");
  return `${import.meta.env.BASE_URL}plans/units/${prefix}-${position}.png`;
}

export function UnitPlan({ apt }: { apt: Apartment }) {
  return (
    <figure className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
      <img src={planSrc(apt)} alt={`Планировка квартиры ${apt.id}`} className="h-auto w-full bg-white" />
      <figcaption className="px-3 py-2 text-xs text-ink/55">
        Планировка с поэтажного чертежа. На одинаковых местах этажей она совпадает.
      </figcaption>
    </figure>
  );
}

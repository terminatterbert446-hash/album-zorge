import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apartments, AREA_MAX, AREA_MIN, defaultStatus, getApartment } from "../data/apartments";
import type { Apartment, Filters, Mode, Override, Status, ViewId } from "../types";

const STORAGE_KEY = "zorge11a-album";

interface Saved {
  overrides: Record<string, Override>;
}

function readSaved(): Record<number, Override> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Saved;
    const out: Record<number, Override> = {};
    for (const [key, value] of Object.entries(parsed.overrides ?? {})) {
      out[Number(key)] = value;
    }
    return out;
  } catch {
    return {};
  }
}

function writeQuery(apt: number | null, mode: Mode) {
  const url = new URL(window.location.href);
  if (apt) url.searchParams.set("apt", String(apt));
  else url.searchParams.delete("apt");
  if (mode === "manager") url.searchParams.set("mode", "manager");
  else url.searchParams.delete("mode");
  window.history.replaceState({}, "", url);
}

interface AlbumContextValue {
  mode: Mode;
  setMode: (mode: Mode) => void;
  view: ViewId;
  setView: (view: ViewId) => void;
  section: 1 | 2;
  setSection: (section: 1 | 2) => void;
  floor: number;
  setFloor: (floor: number) => void;
  filters: Filters;
  setFilters: (patch: Partial<Filters>) => void;
  selected: Apartment | null;
  openApartment: (id: number) => void;
  closeApartment: () => void;
  statusOf: (apt: Apartment) => Status;
  priceOf: (apt: Apartment) => number;
  setStatus: (id: number, status: Status) => void;
  setPrice: (id: number, pricePerM2: number) => void;
  matches: (apt: Apartment) => boolean;
  notice: string | null;
  flash: (text: string) => void;
  shareLink: (id: number) => void;
}

const AlbumContext = createContext<AlbumContextValue | null>(null);

const initialFilters: Filters = {
  rooms: "all",
  floorMin: 2,
  floorMax: 24,
  areaMin: AREA_MIN,
  areaMax: AREA_MAX,
  onlyFree: false,
};

export function AlbumProvider({ children }: { children: ReactNode }) {
  const params = new URLSearchParams(window.location.search);
  const startId = Number(params.get("apt"));
  const startApt = Number.isFinite(startId) ? getApartment(startId) : undefined;

  const [mode, setModeState] = useState<Mode>(params.get("mode") === "manager" ? "manager" : "client");
  const [view, setView] = useState<ViewId>("plan");
  const [section, setSection] = useState<1 | 2>(startApt?.section ?? 1);
  const [floor, setFloor] = useState(startApt?.floor ?? 8);
  const [filters, setFiltersState] = useState<Filters>(initialFilters);
  const [selectedId, setSelectedId] = useState<number | null>(startApt?.id ?? null);
  const [overrides, setOverrides] = useState<Record<number, Override>>(() => readSaved());
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ overrides }));
  }, [overrides]);

  useEffect(() => {
    writeQuery(selectedId, mode);
  }, [selectedId, mode]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const setMode = useCallback((next: Mode) => setModeState(next), []);

  const setFilters = useCallback((patch: Partial<Filters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const statusOf = useCallback(
    (apt: Apartment) => overrides[apt.id]?.status ?? defaultStatus(apt.id),
    [overrides],
  );

  const priceOf = useCallback(
    (apt: Apartment) => overrides[apt.id]?.pricePerM2 ?? apt.pricePerM2,
    [overrides],
  );

  const matches = useCallback(
    (apt: Apartment) => {
      if (filters.rooms !== "all" && apt.rooms !== filters.rooms) return false;
      if (apt.floor < filters.floorMin || apt.floor > filters.floorMax) return false;
      if (apt.totalArea < filters.areaMin - 0.001 || apt.totalArea > filters.areaMax + 0.001) return false;
      if (filters.onlyFree && statusOf(apt) !== "free") return false;
      return true;
    },
    [filters, statusOf],
  );

  const openApartment = useCallback((id: number) => {
    const apt = getApartment(id);
    if (!apt) return;
    setSelectedId(id);
    setSection(apt.section);
    setFloor(apt.floor);
  }, []);

  const closeApartment = useCallback(() => setSelectedId(null), []);

  const setStatus = useCallback((id: number, status: Status) => {
    setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], status } }));
  }, []);

  const setPrice = useCallback((id: number, pricePerM2: number) => {
    if (!Number.isFinite(pricePerM2) || pricePerM2 <= 0) return;
    setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], pricePerM2: Math.round(pricePerM2) } }));
  }, []);

  const flash = useCallback((text: string) => setNotice(text), []);

  const shareLink = useCallback(
    async (id: number) => {
      const url = new URL(window.location.href);
      url.searchParams.set("apt", String(id));
      url.searchParams.delete("mode");
      try {
        await navigator.clipboard.writeText(url.toString());
        setNotice("Ссылка на квартиру скопирована");
      } catch {
        setNotice(url.toString());
      }
    },
    [],
  );

  const selected = selectedId ? getApartment(selectedId) ?? null : null;

  const value = useMemo(
    () => ({
      mode,
      setMode,
      view,
      setView,
      section,
      setSection,
      floor,
      setFloor,
      filters,
      setFilters,
      selected,
      openApartment,
      closeApartment,
      statusOf,
      priceOf,
      setStatus,
      setPrice,
      matches,
      notice,
      flash,
      shareLink,
    }),
    [
      mode,
      setMode,
      view,
      section,
      floor,
      filters,
      setFilters,
      selected,
      openApartment,
      closeApartment,
      statusOf,
      priceOf,
      setStatus,
      setPrice,
      matches,
      notice,
      flash,
      shareLink,
    ],
  );

  return <AlbumContext.Provider value={value}>{children}</AlbumContext.Provider>;
}

export function useAlbum() {
  const ctx = useContext(AlbumContext);
  if (!ctx) throw new Error("useAlbum вне провайдера");
  return ctx;
}

export { apartments };

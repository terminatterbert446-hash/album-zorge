import { AnimatePresence } from "framer-motion";
import { apartments } from "./data/apartments";
import { useAlbum } from "./context/AlbumContext";
import { Header } from "./components/Header";
import { FiltersBar } from "./components/FiltersBar";
import { Chessboard } from "./components/Chessboard";
import { FloorPlan } from "./components/FloorPlan";
import { Infrastructure } from "./components/Infrastructure";
import { ApartmentPanel } from "./components/ApartmentPanel";
import { PrintSheet } from "./components/PrintSheet";

export default function App() {
  const { view, section, matches, notice, selected } = useAlbum();
  const inSection = apartments.filter((apt) => apt.section === section);
  const shown = inSection.filter(matches).length;

  return (
    <>
      <div className="no-print min-h-screen">
        <Header />
        <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 md:px-6">
          {view !== "about" && <FiltersBar shown={shown} total={inSection.length} />}
          {view === "chess" && <Chessboard />}
          {view === "plan" && <FloorPlan />}
          {view === "about" && <Infrastructure />}
        </main>
        <AnimatePresence>{selected && <ApartmentPanel key={selected.id} />}</AnimatePresence>
        {notice && (
          <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm text-white shadow-card">
            {notice}
          </div>
        )}
      </div>
      <PrintSheet />
    </>
  );
}

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AlbumProvider } from "./context/AlbumContext";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AlbumProvider>
      <App />
    </AlbumProvider>
  </StrictMode>,
);

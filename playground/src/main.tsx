import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider } from "../../packages/react/src/styles/ThemeProvider";
import themeVerde from "../../../material-theme-verde.json";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* <ThemeProvider theme={"light"}> */}
    <ThemeProvider theme={themeVerde.schemes.light}>
      <App />
    </ThemeProvider>
  </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider } from "../../packages/react/src/styles/ThemeProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={"light"}>
      <App />
    </ThemeProvider>
  </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import results from "./demo-results.json";
import "./globals.css";
import { Playground, type Scenario } from "./playground";

createRoot(document.getElementById("root")!).render(
  <StrictMode><Playground scenarios={results as unknown as Scenario[]} /></StrictMode>,
);

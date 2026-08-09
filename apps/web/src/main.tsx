import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./globals.css";
import { DecisionReview } from "./playground";

createRoot(document.getElementById("root")!).render(<StrictMode><DecisionReview /></StrictMode>);

import React from "react";
import { createRoot } from "react-dom/client";
import GreenAiView from "../components/green-ai-view";
import "./styles.css";

function App() {
  return <>
    <header className="app-header">
      <a href="/" className="app-brand" aria-label="GRS BUD Green AI assessment home"><span className="app-mark">G</span><span>GRS BUD <small>OPEN ASSESSMENT</small></span></a>
      <nav aria-label="Assessment navigation">
        <a href="#getting-started">Method</a>
        <a href="#greengrid-case">Case review</a>
        <a href="#workload-calculator">Calculator</a>
      </nav>
    </header>
    <main className="app-main"><GreenAiView /></main>
    <footer className="app-footer">
      <p>GRS BUD · Built for open, reproducible assessment. Calculations are not certification or investment advice.</p>
      <p><a href="https://github.com/Green-Reliable-Software-Budapest">Source organisation</a> · Apache-2.0</p>
    </footer>
  </>;
}
const element = document.getElementById("root");
if (!element) throw new Error("Missing root element");
createRoot(element).render(<React.StrictMode><App /></React.StrictMode>);

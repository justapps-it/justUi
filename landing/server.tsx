// Durante la build: la pagina diventa HTML, così si vede subito anche prima del JavaScript
import { renderToString } from "react-dom/server";
import { App, bootScript } from "./app";

export function render() {
  return renderToString(<App />);
}

// Lo script in <head> che rimette lo sfondo prima che la pagina si disegni
export function boot() {
  return `<script>${bootScript()}</script>`;
}

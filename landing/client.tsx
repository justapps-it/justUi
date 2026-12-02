// Nel browser: React prende in carico l'HTML già generato dalla build
import { hydrateRoot } from "react-dom/client";
import { App } from "./app";

hydrateRoot(document.getElementById("root")!, <App />);

import { createRoot } from "react-dom/client";
import Portfolio from "./page";
import Nexora from "./nexora/page";
import Guide from "./api-guide/page";

const view = new URLSearchParams(location.search).get("view");

const pages = {
  nexora: { title: "Nexora — Abi Tena", Page: Nexora },
  "api-guide": { title: "Nexora API guide — Abi Tena", Page: Guide },
  home: { title: document.title, Page: Portfolio },
};

const { title, Page } =
  pages[view === "nexora" || view === "api-guide" ? view : "home"];
document.title = title;
createRoot(document.getElementById("app")!).render(<Page />);

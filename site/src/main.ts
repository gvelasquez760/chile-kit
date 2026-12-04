// Live playground widgets. Each page marks a container with data-widget="…";
// the matching widget is loaded on demand, so pages only ship what they use.
import "./style.css";

type Widget = (root: HTMLElement) => void | Promise<void>;

const widgets: Record<string, () => Promise<{ default: Widget }>> = {
  rut: () => import("./widgets/rut"),
  "rut-input": () => import("./widgets/rut-input"),
  "rut-check-digit": () => import("./widgets/rut-check-digit"),
  zod: () => import("./widgets/zod"),
  clp: () => import("./widgets/clp"),
  iva: () => import("./widgets/iva"),
  phone: () => import("./widgets/phone"),
  wa: () => import("./widgets/wa"),
  name: () => import("./widgets/name"),
  date: () => import("./widgets/date"),
  regions: () => import("./widgets/regions"),
  banks: () => import("./widgets/banks"),
  indicators: () => import("./widgets/indicators"),
};

for (const root of document.querySelectorAll<HTMLElement>("[data-widget]")) {
  const load = widgets[root.dataset.widget ?? ""];
  if (load) void load().then((module) => module.default(root));
}

// Copy buttons for code blocks.
for (const pre of document.querySelectorAll<HTMLPreElement>("pre")) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  button.textContent = "Copy";
  button.addEventListener("click", async () => {
    await navigator.clipboard.writeText(pre.querySelector("code")?.textContent ?? "");
    button.textContent = "Copied";
    setTimeout(() => {
      button.textContent = "Copy";
    }, 1500);
  });
  pre.append(button);
}

// Light/dark toggle; the choice is remembered (the inline head script applies it before paint).
document.querySelector(".theme")?.addEventListener("click", () => {
  const root = document.documentElement;
  const dark =
    root.dataset.theme === "dark" ||
    (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = dark ? "light" : "dark";
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {
    // storage blocked: the toggle still works for this page view
  }
});

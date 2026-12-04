/** English or Spanish text, following the page's <html lang>. */
export function t(en: string, es: string): string {
  return document.documentElement.lang === "es" ? es : en;
}

/** Build a widget: a labelled input row plus an <output>, wired to `update`. */
export function inputWidget(
  root: HTMLElement,
  options: { label: string; value: string; placeholder?: string; type?: string },
  update: (value: string, output: HTMLOutputElement) => void,
): void {
  const id = `w-${root.dataset.widget}`;
  root.classList.add("play");
  root.innerHTML = `<label for="${id}"></label><div class="row"><input id="${id}" autocomplete="off"></div><output for="${id}" aria-live="polite"></output>`;
  const label = root.querySelector("label") as HTMLLabelElement;
  const input = root.querySelector("input") as HTMLInputElement;
  const output = root.querySelector("output") as HTMLOutputElement;
  label.textContent = options.label;
  input.type = options.type ?? "text";
  input.value = options.value;
  input.placeholder = options.placeholder ?? options.value;
  const run = () => update(input.value, output);
  input.addEventListener("input", run);
  run();
}

/** Write `lines` to an output; a line starting with ✓ or ✗ is colored. */
export function show(output: HTMLOutputElement, lines: string[]): void {
  output.replaceChildren(
    ...lines.map((line) => {
      const div = document.createElement("div");
      div.textContent = line;
      if (line.startsWith("✓")) div.className = "ok";
      if (line.startsWith("✗")) div.className = "bad";
      return div;
    }),
  );
}

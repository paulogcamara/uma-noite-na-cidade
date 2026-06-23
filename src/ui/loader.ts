/** Overlay de loading inicial; some quando a primeira cena estiver pronta. */
export function createLoader(): { done: () => void } {
  const el = document.createElement("div");
  el.className = "loader";
  el.innerHTML = `<span class="loader-text">A cidade adormece...</span>`;
  document.body.appendChild(el);
  return {
    done: () => {
      el.classList.add("loader-hidden");
      setTimeout(() => el.remove(), 800);
    },
  };
}

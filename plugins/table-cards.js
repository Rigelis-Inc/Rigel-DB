export default function tableCards() {
  const labelTableCards = () => {
    document.querySelectorAll("table").forEach((table) => {
      const heads = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").trim()
      );
      table.querySelectorAll("tbody tr").forEach((tr) => {
        const cells = tr.querySelectorAll("td");
        if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
          tr.classList.add("is-span-row");
          return;
        }
        cells.forEach((td, index) => {
          const label = heads[index] || "";
          if (td.getAttribute("data-label") !== label) {
            td.setAttribute("data-label", label);
          }
        });
      });
    });
  };

  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(labelTableCards);
  };

  const observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("resize", schedule);
  schedule();
};

/* Phone menu */
{
  const b = document.getElementById("mb");
  const n = document.getElementById("nav");
  const set = (open) => {
    b.setAttribute("aria-expanded", String(open));
    b.textContent = open ? "Close" : "Menu";
    n.classList.toggle("open", open);
  };
  b.hidden = false;
  b.addEventListener("click", () => set(b.getAttribute("aria-expanded") !== "true"));
  n.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && n.classList.contains("open")) { set(false); b.focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".top")) set(false); });
}

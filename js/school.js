/* Schools page: end-of-term roll call. Nothing is stored or sent. */
{
  const $ = (id) => document.getElementById(id);
  const rooms = [...document.querySelectorAll(".rs button")];
  const pane = (k) => document.querySelector(`[data-p=${k}]`);
  const num = (i) => Number(i.value.replace(/[^0-9]/g, ""));
  const read = (k) => [...pane(k).querySelectorAll("tbody tr")].map((r) => {
    const [a, b] = r.querySelectorAll("input");
    return { r, name: r.querySelector("th").textContent, want: num(a), got: num(b) };
  });
  const short = (list) => list.reduce((n, x) => n + Math.max(x.want - x.got, 0), 0);
  const draw = () => {
    rooms.forEach((b) => {
      const n = short(read(b.dataset.r));
      b.querySelector("b").textContent = n ? `${n} missing` : "";
    });
    const on = rooms.find((b) => b.getAttribute("aria-pressed") === "true");
    const list = read(on.dataset.r);
    const title = on.querySelector("span").textContent;
    list.forEach((x) => {
      const m = x.r.querySelector(".mk");
      const d = x.want - x.got;
      m.className = `mk ${d > 0 ? "no" : d < 0 ? "up" : "ok"}`;
      m.textContent = d > 0 ? `${d} missing` : d < 0 ? `${-d} extra` : "Present";
    });
    const n = short(list);
    const extra = list.reduce((s, x) => s + Math.max(x.got - x.want, 0), 0);
    $("sum").textContent = n ? `${title}: ${n} ${n === 1 ? "item" : "items"} to look for.` : extra ? `${title}: ${extra} extra. Check which room ${extra === 1 ? "it" : "they"} came from.` : `${title}: everything is present.`;
    const day = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const lines = list.map((x) => {
      const d = x.want - x.got;
      return `${x.name}: ${x.got} of ${x.want}${d > 0 ? ` (${d} missing)` : d < 0 ? ` (${-d} extra)` : ""}`;
    });
    $("snd").href = `https://wa.me/?text=${encodeURIComponent([`${title} count, ${day}`, ...lines].join("\n"))}`;
  };
  rooms.forEach((b) => b.addEventListener("click", () => {
    rooms.forEach((o) => {
      o.setAttribute("aria-pressed", String(o === b));
      pane(o.dataset.r).hidden = o !== b;
    });
    draw();
  }));
  $("roll").addEventListener("click", (e) => {
    const s = e.target.closest("[data-d]");
    if (!s) return;
    const i = s.parentElement.querySelector("input");
    i.value = Math.min(Math.max(num(i) + Number(s.dataset.d), 0), 9999);
    draw();
  });
  $("roll").addEventListener("input", draw);
  draw();
  const strip = document.querySelector(".rs");
  const first = rooms.find((b) => b.getAttribute("aria-pressed") === "true");
  strip.scrollLeft = first.offsetLeft - strip.offsetLeft - 60;
}

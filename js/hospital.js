/* Hospital page: service planner and floor plan */
{
  const $ = (id) => document.getElementById(id);
  const ids = ["fu", "ri", "ma", "hi"];
  const day = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const add = (d, m) => {
    const x = new Date(d.getFullYear(), d.getMonth() + m, 1);
    x.setDate(Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
    return x;
  };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  /* WHO, Medical equipment maintenance programme overview, Appendix A.1 */
  const months = (score, need) => (score < 12 ? 0 : score >= 19 ? 4 : score >= 15 || need >= 4 ? 6 : 12);

  const draw = () => {
    const v = ids.map((i) => Number($(i).value));
    const score = v.reduce((a, b) => a + b, 0);
    const m = months(score, v[2]);
    v.forEach((n, i) => { $(`q${i + 1}`).textContent = String(n).replace("-", "\u2212"); });
    $("q5").textContent = score;
    $("ps").textContent = !m ? "It does not need a fixed service date." : m === 12 ? "Service it once a year." : `Service it every ${m} months.`;
    const strip = $("py");
    strip.replaceChildren();
    strip.hidden = !m;
    if (!m) { $("pn").textContent = "It scores below 12. Look it over when you count, and repair it when it fails."; return; }
    const [y, mo, d] = $("ls").value.split("-").map(Number);
    if (!y || y < 1990) { strip.hidden = true; $("pn").textContent = "Enter the date of the last service to see the next one."; return; }
    const last = new Date(y, mo - 1, d);
    if (last > today) { strip.hidden = true; $("pn").textContent = "The last service cannot be in the future. Check the date."; return; }
    const next = add(last, m);
    const late = Math.round((today - next) / 864e5);
    $("pn").textContent = late > 0 ? `It was due on ${day(next)}. It is ${late} ${late === 1 ? "day" : "days"} late.` : late === 0 ? "The next service is due today." : `The next service is due on ${day(next)}.`;
    $("pn").classList.toggle("late", late > 0);
    const first = late > 0 ? today : next;
    const due = new Set();
    for (let i = 0; i < 12; i += m) { const x = add(first, i); due.add(x.getFullYear() * 12 + x.getMonth()); }
    const names = [];
    for (let i = 0; i < 12; i++) {
      const x = new Date(today.getFullYear(), today.getMonth() + i, 1);
      const on = due.has(x.getFullYear() * 12 + x.getMonth());
      const s = document.createElement("span");
      s.textContent = x.toLocaleDateString("en-GB", { month: "short" }).slice(0, 3);
      if (on) { s.className = "on"; names.push(x.toLocaleDateString("en-GB", { month: "long", year: "numeric" })); }
      strip.append(s);
    }
    strip.setAttribute("aria-label", `Services in the next 12 months: ${names.join(", ")}`);
  };
  $("ls").value = iso(add(today, -4));
  $("ls").max = iso(today);
  $("ex").addEventListener("change", () => {
    if ($("ex").value) $("ex").value.split(",").forEach((n, i) => { $(ids[i]).value = n; });
    draw();
  });
  ids.forEach((i) => $(i).addEventListener("change", () => {
    const now = ids.map((k) => $(k).value).join(",");
    $("ex").value = [...$("ex").options].some((o) => o.value === now) ? now : "";
    draw();
  }));
  $("ls").addEventListener("input", draw);
  $("plan").addEventListener("submit", (e) => e.preventDefault());
  draw();

  const rooms = [...document.querySelectorAll(".fl button")];
  rooms.forEach((b) => b.addEventListener("click", () => {
    rooms.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    document.querySelectorAll("[data-p]").forEach((p) => { p.hidden = p.dataset.p !== b.dataset.r; });
  }));
}

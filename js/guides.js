/* Asset Pilot guides: sample register tabs and the depreciation calculator */
{
  const $ = (id) => document.getElementById(id);

  const tabs = [...document.querySelectorAll(".tabs button")];
  tabs.forEach((b) => b.addEventListener("click", () => {
    tabs.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    document.querySelectorAll("[data-tab]").forEach((p) => { p.hidden = p.dataset.tab !== b.dataset.t; });
  }));

  if ($("calc")) {
    /* rate: KRA, equal instalments. first: share claimed in year 1. life: Treasury Appendix 4 */
    const kinds = {
      ict: { rate: 0.25, life: 3.33, from: "about 3.33 years", cost: 96000 },
      car: { rate: 0.25, life: 6, from: "6 years", cap: 3000000, cost: 4500000 },
      pick: { rate: 0.25, life: 6, from: "6 years", cost: 3600000 },
      util: { rate: 0.25, life: 8, from: "8 years", cost: 5000000 },
      lorry: { rate: 0.25, life: 10, from: "10 years", cost: 8000000 },
      soft: { rate: 0.25, life: 5, from: "5 to 8 years", cost: 200000 },
      furn: { rate: 0.1, life: 8, from: "8 years", cost: 24000 },
      mach: { rate: 0.1, life: 10, cost: 850000 },
      fact: { rate: 0.125, first: 0.5, life: 10, cost: 2000000 },
      bldg: { rate: 0.1, life: 50, from: "50 years for a permanent building", cost: 20000000 }
    };
    const num = (id) => Number($(id).value.replace(/[^\d.]/g, "")) || 0;
    const ksh = (n) => Math.round(n).toLocaleString("en-KE");
    const draw = () => {
      const k = kinds[$("kind").value];
      const cost = num("cost");
      const life = num("life");
      const end = Math.min(num("left"), cost);
      const claim = k.cap ? Math.min(cost, k.cap) : cost;
      $("hint").textContent = k.from ? `The Treasury guideline for this class is ${k.from}.` : "The Treasury gives no fixed figure for this class. 10 years is only a starting point, so enter your own.";
      $("yr").textContent = "";
      $("note").textContent = "";
      if (!cost || !life) {
        $("sum").textContent = !cost ? "Enter what the item cost." : "Enter a useful life above zero.";
        return;
      }
      const book = (cost - end) / life;
      const perYear = life < 1 ? cost - end : book;
      const tax = k.first ? `KSh ${ksh(claim * k.first)} in the first year, then KSh ${ksh(claim * k.rate)} a year,` : `KSh ${ksh(claim * k.rate)} a year`;
      $("sum").textContent = `You deduct ${tax} for tax. Your books show KSh ${ksh(perYear)} a year.`;
      const kraLeft = (y) => Math.max(0, claim * (1 - (k.first ? k.first + k.rate * (y - 1) : k.rate * y)));
      const bookLeft = (y) => Math.max(end, cost - book * y);
      const kraYears = k.first ? 5 : Math.round(1 / k.rate);
      const all = Math.max(kraYears, Math.ceil(life));
      const years = [];
      for (let y = 1; y <= Math.min(all, 10); y++) years.push(y);
      if (all > 10) for (let y = 20; y <= Math.min(all, 50); y += 10) years.push(y);
      years.forEach((y) => {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = `Year ${y}`;
        tr.append(th);
        [kraLeft(y), bookLeft(y)].forEach((v) => {
          const td = document.createElement("td");
          const bar = document.createElement("i");
          bar.style.width = `${(v / cost) * 100}%`;
          td.append(ksh(v), bar);
          tr.append(td);
        });
        $("yr").append(tr);
      });
      const notes = [];
      if (k.cap && cost > k.cap) notes.push("KRA lets you claim on KSh 3 million only, because this is not a commercial vehicle.");
      if (k.first) notes.push("We take the second half over years 2 to 5.");
      if (all > 10) notes.push("After year 10, the table shows every tenth year.");
      if (life % 1) notes.push("In your books, the last year is only part of a year.");
      $("note").textContent = notes.join(" ");
    };
    $("kind").addEventListener("change", () => {
      const k = kinds[$("kind").value];
      $("life").value = k.life;
      $("cost").value = ksh(k.cost);
      $("left").value = "0";
      draw();
    });
    ["cost", "left"].forEach((id) => $(id).addEventListener("blur", () => { $(id).value = ksh(num(id)); }));
    ["cost", "left", "life"].forEach((id) => $(id).addEventListener("input", draw));
    $("calc").addEventListener("submit", (e) => e.preventDefault());
    draw();
  }
}

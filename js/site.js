/* Asset Pilot website. No libraries, no tracking. */
{
  const $ = (id) => document.getElementById(id);

  /* 1. Map: three sample transfers, played once when the page opens */
  const moves = [...$("moves").children];
  const tag = $("tag");
  const tagText = $("tagt");
  const again = $("again");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const names = ["ICT-0125", "GEN-0007", "AV-0042"];
  let run = 0;

  const setRow = (i, state, text) => {
    moves[i].className = state;
    moves[i].querySelector("strong").textContent = text;
  };
  const place = (path, at) => {
    const p = path.getPointAtLength(path.getTotalLength() * at);
    const x = Math.min(Math.max(p.x, 92), 684);
    tag.setAttribute("transform", `translate(${x} ${Math.max(p.y - 42, 26)})`);
  };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const travel = (i, id) => new Promise((done) => {
    const line = $("d" + i);
    const total = line.getTotalLength();
    const began = performance.now();
    const step = (now) => {
      if (id !== run) return done();
      const t = Math.min((now - began) / 1900, 1);
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      line.style.strokeDashoffset = total * (1 - e);
      place(line, e);
      if (t < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });

  const play = async () => {
    const id = ++run;
    moves.forEach((_, i) => {
      const line = $("d" + i);
      const total = line.getTotalLength();
      line.style.strokeDasharray = `${total} ${total}`;
      line.style.strokeDashoffset = total;
      setRow(i, "wait", "Waiting");
    });
    for (let i = 0; i < moves.length; i++) {
      tagText.textContent = names[i];
      place($("d" + i), 0);
      setRow(i, "now", "Sent");
      await wait(600);
      if (id !== run) return;
      await travel(i, id);
      if (id !== run) return;
      setRow(i, "now", "Arrived");
      await wait(500);
      if (id !== run) return;
      setRow(i, "", "Accepted");
      await wait(350);
      if (id !== run) return;
    }
  };
  if (!still) {
    again.hidden = false;
    again.addEventListener("click", play);
    play();
  }

  /* 2. Sample record: one answer for each question */
  const answers = {
    place: "The location changes when the receiving branch accepts a transfer, so the register shows where the item really went.",
    person: "You assign an item to an employee, department or project. When it comes back, you record the return.",
    value: "KSh 96,000 spread over 60 months is KSh 1,600 a month. After 24 months, KSh 57,600 is left. Included from the Business package.",
    care: "The dashboard counts warranties and insurance that have ended, so you can act before you need them.",
    past: "Transfers, audits, repairs and disposals stay on the record, even after the person responsible has left."
  };
  const questions = [...document.querySelectorAll(".qs button")];
  questions.forEach((b) => b.addEventListener("click", () => {
    questions.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    $("rec").dataset.on = b.dataset.q;
    $("ans").textContent = answers[b.dataset.q];
  }));

  /* Laptop: choose a screen, accept a sample transfer */
  const screens = [...document.querySelectorAll(".side button")];
  screens.forEach((b) => b.addEventListener("click", () => {
    screens.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    document.querySelectorAll("[data-pane]").forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.s; });
  }));
  $("acc").addEventListener("click", () => {
    document.querySelector("[data-pane=move]").classList.add("got");
    $("trs").textContent = "Accepted just now";
    $("trl").textContent = "Mombasa";
    $("acc").textContent = "Accepted";
    $("acc").disabled = true;
  });

  /* Depreciation: KSh 96,000 over 60 months */
  const cols = $("cols");
  for (let m = 0; m <= 60; m += 5) {
    const bar = document.createElement("i");
    bar.style.height = `${100 - m / 0.6}%`;
    bar.dataset.m = m;
    cols.append(bar);
  }
  const grow = () => {
    const m = Number($("age").value);
    $("mo").textContent = m === 0 ? "New" : `Month ${m}`;
    $("worth").textContent = `KSh ${(96000 - m * 1600).toLocaleString("en-KE")}`;
    [...cols.children].forEach((b) => b.classList.toggle("gone", Number(b.dataset.m) < m));
  };
  $("age").addEventListener("input", grow);
  grow();

  /* Scenes move once, when they come into view */
  if (!still && "IntersectionObserver" in window) {
    const scenes = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      scenes.unobserve(e.target);
      e.target.classList.add("go");
      if (e.target.querySelector("#plan")) audit();
    }), { threshold: 0.5 });
    document.querySelectorAll(".life ol>li").forEach((li) => scenes.observe(li));
  }
  const audit = async () => {
    const items = [...document.querySelectorAll(".items circle")];
    items.forEach((c) => { c.style.fill = "#b9c4c6"; });
    $("cnt").textContent = "0";
    for (let i = 0; i < items.length; i++) {
      await wait(170);
      items[i].style.fill = "";
      $("cnt").textContent = i + 1;
    }
  };

  /* 3. Yearly or monthly prices */
  const periods = [...document.querySelectorAll(".per button")];
  periods.forEach((b) => b.addEventListener("click", () => {
    periods.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    document.querySelectorAll(".cost [data-y]").forEach((c) => { c.textContent = c.dataset[b.dataset.p]; });
    fit();
  }));

  /* 4. Package finder: the smallest package that covers users, assets and features. Prices before VAT. */
  const packs = [
    { n: "Starter", u: 3, a: 250, y: 30000, m: 3000 },
    { n: "Business", u: 10, a: 1500, y: 75000, m: 7500 },
    { n: "Professional", u: 25, a: 5000, y: 150000, m: 15000 }
  ];
  const cards = [...document.querySelectorAll(".plans article")];
  const num = (id) => Number($(id).value.replace(/[^0-9]/g, ""));
  const say = (n) => n.toLocaleString("en-KE");
  const count = (n, one) => `${say(n)} ${one}${n === 1 ? "" : "s"}`;
  function fit() {
    const u = num("fu"), a = num("fa"), need = Number($("fn").value);
    const month = document.querySelector(".per [data-p=m]").getAttribute("aria-pressed") === "true";
    const ok = u > 0 && a > 0;
    let i = packs.findIndex((p, k) => k >= need && u <= p.u && a <= p.a);
    if (i < 0) i = 3;
    cards.forEach((c, k) => c.classList.toggle("fit", ok && k === i));
    $("fg").hidden = !ok;
    if (!ok) {
      $("fw").textContent = "Enter your users and assets.";
      $("fy").textContent = "A rough number is fine.";
      return;
    }
    const p = packs[i];
    if (p) {
      const cost = Math.round((month ? p.m : p.y) * 1.16);
      const left = [];
      if (p.u > u) left.push(count(p.u - u, "more user"));
      if (p.a > a) left.push(count(p.a - a, "more asset"));
      $("fw").textContent = `${p.n}: KSh ${say(cost)} a ${month ? "month" : "year"}, VAT included`;
      $("fy").textContent = left.length ? `It leaves room for ${left.join(" and ")}.` : "This is exactly its limit. Ask us if you expect to grow.";
    } else {
      $("fw").textContent = "Enterprise: we will quote for your size";
      $("fy").textContent = "You need more than Professional covers, which is 25 users and 5,000 assets.";
    }
    const text = `Hello, I am interested in the Asset Pilot ${p ? p.n : "Enterprise"} package${p ? ", paid " + (month ? "monthly" : "yearly") : ""}. Users: ${say(u)}. Assets: ${say(a)}. Need: ${$("fn").selectedOptions[0].text}.`;
    $("fg").href = `https://wa.me/254719747910?text=${encodeURIComponent(text)}`;
  }
  $("find").hidden = false;
  $("find").addEventListener("input", fit);
  $("find").addEventListener("submit", (e) => e.preventDefault());
  fit();

}

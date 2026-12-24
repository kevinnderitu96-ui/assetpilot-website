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

  /* Disposal: which method fits */
  if ($("way")) {
    const pick = () => {
      const pub = $("who").value === "pub";
      const what = $("what").value;
      const state = $("state").value;
      let title;
      let steps;
      if (what === "land") {
        title = pub ? "Get the approvals first" : "Sell through an advocate";
        steps = pub
          ? ["Prepare the reasons for the sale and get a valuation.", "Get approval from the National Treasury or your county treasury, and from the National Lands Commission.", "Take it through the disposal committee and sell by an allowed method.", "Send a disposal report to the same treasury afterwards."]
          : ["Get a valuation from a registered valuer.", "Get approval from the owners or the board, in writing.", "Let an advocate handle the sale agreement and the transfer of title.", "Record the sale and the gain or loss in your books."];
      } else if (state === "dead") {
        title = what === "elec" ? "Use a licensed e-waste handler" : "Scrap it and keep the proof";
        steps = [pub ? "The disposal committee writes why it has no value and recommends waste disposal." : "Write why it has no value, and get the write-off approved.", what === "elec" ? "Give it only to a company licensed to handle electronic waste." : "Use a scrap dealer or waste company you can name in the file.", "Get a certificate or receipt that lists the asset number.", "Close the record, and write off any value left in your books."];
      } else if (state === "swap") {
        title = "Consider a trade-in";
        steps = pub
          ? ["Check that the new item is in your procurement plan.", "Compare the cost and benefit of a trade-in with an ordinary sale.", "Set and disclose the reserve price. Negotiation cannot change it.", "Record the old item as disposed and the new one as a separate asset."]
          : ["Ask the supplier for the price with and without the trade-in.", "Compare the difference with what you could sell the old item for.", "Show the trade-in value on the invoice.", "Record the old item as disposed and the new one as a separate asset."];
      } else if (pub) {
        title = state === "works" ? "Transfer it, or sell it in public" : "Public tender or public auction";
        steps = [state === "works" ? "Ask whether another public body can use it. A transfer needs papers signed by both sides." : "Get a technical report on what is wrong and what it could fetch.", "The disposal committee sets the reserve price and recommends a method.", "The accounting officer decides within 14 days.", "Advertise the sale. An auction needs at least 14 days of notice."];
      } else {
        title = state === "works" ? "Sell it or pass it on" : "Sell it as it is";
        steps = [state === "works" ? "Get at least three written offers, or ask staff and the public to bid." : "Describe the faults honestly, and sell it “as is, where is”.", "Set the lowest price before you see any offer.", state === "works" ? "If you donate it, get a signed letter from the receiver." : "Compare the offers with what a scrap dealer would pay."];
      }
      if (what === "veh") steps.push("Transfer the logbook to the new owner, and cancel the insurance.");
      if (what === "elec") steps.unshift("Wipe all data. Deleting files is not enough.");
      $("wh").textContent = title;
      $("wl").replaceChildren(...steps.map((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        return li;
      }));
    };
    ["who", "what", "state"].forEach((id) => $(id).addEventListener("change", pick));
    $("way").addEventListener("submit", (e) => e.preventDefault());
    pick();
  }

  /* Disposal: gain or loss, with the journal entry */
  if ($("gain")) {
    const num = (id) => Number($(id).value.replace(/[^\d.]/g, "")) || 0;
    const ksh = (n) => Math.round(n).toLocaleString("en-KE");
    const work = () => {
      const cost = num("gc");
      const dep = num("gd");
      const got = num("gr");
      if (dep > cost) {
        $("gs").textContent = "Depreciation cannot be more than the cost. Check the figures.";
        $("jr").replaceChildren();
        return;
      }
      const diff = got - (cost - dep);
      const end = diff > 0 ? `so you made a gain of KSh\u00a0${ksh(diff)}.` : diff < 0 ? `so you made a loss of KSh\u00a0${ksh(-diff)}.` : "so there is no gain or loss.";
      $("gs").textContent = `Value in books is KSh\u00a0${ksh(cost - dep)}, ${end}`;
      const rows = [["Bank or cash", got, 0], ["Accumulated depreciation", dep, 0]];
      if (diff < 0) rows.push(["Loss on disposal", -diff, 0]);
      rows.push(["Asset at cost", 0, cost]);
      if (diff > 0) rows.push(["Gain on disposal", 0, diff]);
      $("jr").replaceChildren(...rows.filter((r) => r[1] || r[2]).map((r) => {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = r[0];
        tr.append(th);
        [r[1], r[2]].forEach((v) => {
          const td = document.createElement("td");
          td.textContent = v ? ksh(v) : "";
          tr.append(td);
        });
        return tr;
      }));
    };
    ["gc", "gd", "gr"].forEach((id) => {
      $(id).addEventListener("input", work);
      $(id).addEventListener("blur", () => { $(id).value = ksh(num(id)); });
    });
    $("gain").addEventListener("submit", (e) => e.preventDefault());
    work();
  }

  /* Policy: fill in the Word template in the browser. Nothing is sent anywhere. */
  if ($("pol")) {
    const law = {
      co: "Where the law, a donor agreement or a contract sets a stricter rule, that rule comes first.",
      ngo: "Where the law or a contract sets a stricter rule, that rule comes first. Items paid for by a donor follow the donor’s rules until the donor releases them.",
      pub: "As a public body, we follow the Public Finance Management Act, the Public Procurement and Asset Disposal Act, their regulations and the National Treasury guidelines. Where they set a stricter rule than this policy, they come first."
    };
    const sell = "We choose the method that gives a fair price: written offers, sealed bids, auction, trade-in, donation or scrapping. Staff may buy an item only if they had no part in valuing or approving it.";
    const disp = {
      co: sell,
      ngo: `${sell} We ask the donor first when the item was bought with donor funds.`,
      pub: "Disposals go through the disposal committee and use only the methods in the Public Procurement and Asset Disposal Act. Land and buildings also need the approvals set by law."
    };
    const usual = { co: "Managing Director", ngo: "Executive Director", pub: "Accounting Officer" };
    const text = (id) => $(id).value.replace(/\s+/g, " ").trim();
    const read = () => {
      const type = $("p-type").value;
      const n = Number($("p-val").value.replace(/[^\d]/g, ""));
      return {
        ORG: text("p-org") || "[Organisation name]",
        VAL: n ? `KSh ${n.toLocaleString("en-KE")}` : "KSh [amount]",
        APPR: text("p-appr").replace(/^the /i, "") || "[position]",
        KEEP: text("p-keep").replace(/^the /i, "") || "[position]",
        COUNT: $("p-count").value,
        LAW: law[type],
        DISP: disp[type]
      };
    };
    const show = () => {
      const v = read();
      document.querySelectorAll(".pdoc [data-v]").forEach((e) => {
        const key = e.dataset.v.toUpperCase();
        e.textContent = key === "ORG" && !text("p-org") ? "Your organisation" : v[key];
      });
    };
    $("p-type").addEventListener("change", () => {
      if (Object.values(usual).includes(text("p-appr"))) $("p-appr").value = usual[$("p-type").value];
      if (["10,000", "50,000"].includes($("p-val").value)) $("p-val").value = $("p-type").value === "pub" ? "50,000" : "10,000";
    });
    $("p-val").addEventListener("blur", () => {
      const n = Number($("p-val").value.replace(/[^\d]/g, ""));
      $("p-val").value = n ? n.toLocaleString("en-KE") : "";
    });
    ["input", "change"].forEach((e) => $("pol").addEventListener(e, show));

    /* A .docx is a zip file. This writes one without compression. */
    const table = Array.from({ length: 256 }, (_, i) => {
      let c = i;
      for (let b = 0; b < 8; b++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      return c >>> 0;
    });
    const crc = (bytes) => {
      let c = 0xffffffff;
      for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    };
    const zip = (files) => {
      const enc = new TextEncoder();
      const body = [];
      const index = [];
      let at = 0;
      let size = 0;
      files.forEach(([name, content]) => {
        const n = enc.encode(name);
        const data = enc.encode(content);
        const sum = crc(data);
        const head = (len, sig) => {
          const h = new DataView(new ArrayBuffer(len));
          const o = sig === 0x02014b50 ? 2 : 0;
          h.setUint32(0, sig, true);
          if (o) h.setUint16(4, 20, true);
          h.setUint16(4 + o, 20, true);
          h.setUint16(6 + o, 0x0800, true);
          h.setUint16(12 + o, 0x21, true);
          h.setUint32(14 + o, sum, true);
          h.setUint32(18 + o, data.length, true);
          h.setUint32(22 + o, data.length, true);
          h.setUint16(26 + o, n.length, true);
          return h;
        };
        const local = head(30, 0x04034b50);
        const entry = head(46, 0x02014b50);
        entry.setUint32(42, at, true);
        body.push(new Uint8Array(local.buffer), n, data);
        index.push(new Uint8Array(entry.buffer), n);
        at += 30 + n.length + data.length;
        size += 46 + n.length;
      });
      const tail = new DataView(new ArrayBuffer(22));
      tail.setUint32(0, 0x06054b50, true);
      tail.setUint16(8, files.length, true);
      tail.setUint16(10, files.length, true);
      tail.setUint32(12, size, true);
      tail.setUint32(16, at, true);
      return new Blob([...body, ...index, new Uint8Array(tail.buffer)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    };
    const safe = (s) => s.replace(/[\u0000-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    $("pol").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!text("p-org")) {
        $("p-msg").textContent = "Enter the name of your organisation first.";
        $("p-org").focus();
        return;
      }
      $("p-msg").textContent = "Preparing your policy…";
      try {
        const res = await fetch("files/policy-parts.json");
        if (!res.ok) throw new Error("missing");
        const parts = await res.json();
        const v = read();
        const files = Object.entries(parts).map(([name, s]) => [name, s.replace(/\{\{(\w+)\}\}/g, (all, k) => (k in v ? safe(v[k]) : all))]);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(zip(files));
        a.download = "Asset management policy.docx";
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        $("p-msg").textContent = "Your policy has downloaded. Read it with your accountant or lawyer before you sign it.";
      } catch {
        $("p-msg").textContent = "The policy could not be prepared. Use the blank Word template below instead.";
      }
    });
    show();
  }
}

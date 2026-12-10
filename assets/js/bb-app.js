/* =========================================================
   Peta Produk Batubara · aplikasi
   Navigasi bab, pencarian, kartu istilah, peta pikiran,
   pohon industri, kamus HS, kalkulator, latihan, glosarium.
   ========================================================= */
(function () {
  "use strict";
  const D = window.BB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (x, d = 1) => (isFinite(x) ? new Intl.NumberFormat("id-ID", { maximumFractionDigits: d, minimumFractionDigits: d }).format(x) : "–");
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const CL = D.clusters, IT = D.items, PR = D.processes;
  const tint = (c) => `color-mix(in srgb, ${c} 14%, var(--surface))`;
  const SRC = D.src;
  const srcNo = Object.fromEntries(Object.keys(SRC).map((k, i) => [k, i + 1]));
  const srcRefs = (keys) => keys.split(",").filter((k) => SRC[k]).map((k) => `<a class="src-ref" href="#src-${k}" title="${esc(SRC[k][1])}">[${srcNo[k]}] ${esc(SRC[k][0])}</a>`).join("; ");
  const srcLine = (keys, note) => `<p class="src no-term"><b>Sumber:</b> ${srcRefs(keys)}.${note ? " " + esc(note) : ""}</p>`;
  const cvar = (k) => `--c:${CL[k].c};--t:${tint(CL[k].c)}`;
  const clLegend = () => `<div class="bb-cl-legend no-term" role="note"><span class="bb-cl-lbl">Arti warna titik pada label produk:</span>${Object.entries(CL).map(([k, c]) => `<a class="bb-cl-key" href="#klaster/${k}" style="${cvar(k)}">${esc(c.name)}</a>`).join("")}<span class="bb-cl-key ext" style="--c:#999">Bahan dari luar batubara</span></div>`;

  /* =====================================================
     HS helpers
     ===================================================== */
  const isFull = (hs) => /^\d{4}\.\d{2}\.\d{2}/.test(hs);
  function hsChain(code) {
    // "2701.12.10" → ["27","27.01","2701.1"?, "2701.12","2701.12.10"] (yang ada di kamus)
    const c = String(code).replace(/[–-].*$/, "").trim();
    const digits = c.replace(/\./g, "");
    if (!/^\d{2,}/.test(digits)) return [];
    const keys = [digits.slice(0, 2)];
    if (digits.length >= 4) keys.push(digits.slice(0, 2) + "." + digits.slice(2, 4));
    if (digits.length >= 5) keys.push(digits.slice(0, 4) + "." + digits.slice(4, 5));
    if (digits.length >= 6) keys.push(digits.slice(0, 4) + "." + digits.slice(4, 6));
    if (digits.length >= 8) keys.push(digits.slice(0, 4) + "." + digits.slice(4, 6) + "." + digits.slice(6, 8));
    return keys.filter((k) => D.hsDict[k]);
  }
  const hsBadge = (hs) => (/^\d/.test(hs) && !isFull(hs) ? `<span class="bb-unv" title="Kode 4/6 digit, belum dicocokkan pada 8 digit">6d</span>` : "");
  function hsPill(hs) {
    if (!/^\d/.test(hs)) return `<span class="code-pill">${esc(hs)}</span>`;
    const key = hs.replace(/[–-].*$/, "").trim();
    return `<a class="code-pill" href="#kode/${encodeURIComponent(key)}">${esc(hs)}</a>${hsBadge(hs)}`;
  }
  function itemsOfCode(code) {
    return Object.values(IT).filter((it) => {
      if (!/^\d/.test(it.hs)) return false;
      if (it.id === "xilena" && (code === "29" || code === "29.02" || /^2902\.4/.test(code))) return true;
      return hsChain(it.hs).includes(code);
    });
  }

  /* =====================================================
     Halaman & navigasi
     ===================================================== */
  const pages = $$(".page");
  const PAGE = {};
  let num = 0;
  pages.forEach((p) => {
    const part = p.dataset.part || "";
    PAGE[p.id] = { id: p.id, el: p, part, short: p.dataset.short || $("h1", p).textContent, title: $("h1", p).textContent, n: ++num, ch: /^[A-Z] ·/.test(part) };
    const eb = $(".eyebrow[data-auto-eb]", p);
    if (eb && /^[A-Z] ·/.test(part)) eb.textContent = `Bagian ${part.charAt(0)} · Bab ${num}`;
  });
  const ORDER = pages.map((p) => p.id);
  const pkOf = (part) => (part === "Overview" ? "mulai" : part === "Tools" ? "alat" : part === "Appendix" ? "lampiran" : part.charAt(0).toLowerCase());
  const side = $("#sidebar");

  function drawSide() {
    let html = "", part = null;
    ORDER.forEach((id) => {
      const P = PAGE[id];
      if (P.part !== part) {
        if (part !== null) html += `</ol>`;
        part = P.part;
        html += `<p class="side-part" data-pk="${pkOf(part)}">${part}</p><ol class="side-list" data-pk="${pkOf(part)}">`;
      }
      html += `<li><a href="#${id}" data-page="${id}"><span class="side-n">${P.n}</span><span class="side-t">${P.short}</span></a>`;
      if (id === "pohon") html += `<ol class="side-sub">${Object.entries(CL).map(([k, c]) => `<li><a href="#klaster/${k}" data-clu-nav="${k}">${esc(c.name)}</a></li>`).join("")}</ol>`;
      html += `</li>`;
    });
    html += `</ol><p class="side-foot">${Object.keys(IT).length} produk · ${Object.keys(PR).length} proses · ${D.glos.length} istilah</p>`;
    side.innerHTML = html;
  }
  drawSide();

  const menuBtn = $("#menuBtn"), scrim = $("#scrim");
  function setMenu(open) { document.body.classList.toggle("menu-open", open); menuBtn.setAttribute("aria-expanded", String(open)); scrim.hidden = !open; }
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  scrim.addEventListener("click", () => setMenu(false));

  let current = null;
  const inited = {};
  function show(id) {
    const P = PAGE[id]; if (!P) return;
    if (current !== id) {
      pages.forEach((p) => { p.hidden = p.id !== id; });
      current = id;
      document.body.dataset.part = pkOf(P.part);
      const so = document.getElementById("gResults"); if (so) so.hidden = true;
      document.title = (id === "mulai" ? "" : P.short.replace(/&amp;/g, "&") + " · ") + "Peta Produk Batubara";
      $$("a[data-page]", side).forEach((a) => a.classList.toggle("active", a.dataset.page === id));
      drawPager();
      if (INIT[id] && !inited[id]) { inited[id] = true; INIT[id](); }
      if (id === "mulai") drawJourney();
      if (!P.linked) { P.linked = true; linkify(P.el); }
      window.scrollTo({ top: 0, behavior: "instant" });
      document.dispatchEvent(new CustomEvent("pagechange", { detail: { id } }));
    }
    setMenu(false);
  }
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("klaster/")) { show("pohon"); selectCluster(h.slice(8)); markClu(h.slice(8)); return; }
    if (h.startsWith("kode/")) { show("kamus"); selectCode(h.slice(5)); return; }
    if (h.startsWith("fokus/")) { show("fokus"); selectFokus(h.slice(6)); return; }
    if (h.startsWith("produk/")) { const id = h.slice(7); if (IT[id]) { if (!current) show("mulai"); openItem(id); } return; }
    markClu(null);
    if (PAGE[h]) show(h);
    else if (!h) show("mulai");
    else { const el = document.getElementById(h); const pg = el && el.closest(".page"); if (pg) { show(pg.id); el.scrollIntoView(); } else show("mulai"); }
  }
  function markClu(k) { $$("a[data-clu-nav]", side).forEach((a) => a.classList.toggle("active", a.dataset.cluNav === k)); }
  window.addEventListener("hashchange", route);

  function drawPager() {
    const i = ORDER.indexOf(current);
    const card = (id, dir) => {
      if (!id) return `<span></span>`;
      const P = PAGE[id];
      return `<a class="pager-card ${dir}" href="#${id}"><span class="pager-dir">${dir === "prev" ? "← Sebelumnya" : "Berikutnya →"}</span><b>${P.n}. ${P.short}</b></a>`;
    };
    $("#pager").innerHTML = card(ORDER[i - 1], "prev") + card(ORDER[i + 1], "next");
  }

  const bar = $("#progressBar");
  const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 0) + "%"; };
  addEventListener("scroll", onScroll, { passive: true });

  $("#themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("bb-theme", root.dataset.theme); } catch (e) {}
  });

  /* =====================================================
     Beranda
     ===================================================== */
  const DESC = {
    mindmap: "Seluruh topik dalam satu gambar yang bisa dibuka-tutup.",
    pembentukan: "Gambut sampai antrasit, tangga peringkat, ASTM D388.",
    mutu: "Air, abu, zat terbang, karbon tetap; basis ar, adb, db, daf, dmmf.",
    jenis: "Nama dagang vs kode HS.",
    pohon: "Lima klaster produk dengan bagan proses.",
    proses: "31 proses: apa yang terjadi dan apakah pos berubah.",
    hs: "Anatomi kode, Catatan Bab 27, KUMHS.",
    subpos: "Hitung VM dmmf dan nilai kalori mmmf dari CoA.",
    kamus: "Semua pos dan pos tarif yang dipakai.",
    tabel: "Semua produk dan kodenya dalam satu tabel.",
    sampling: "Lot, inkremen, gross sample, jenis sampling, standar.",
    ujilab: "Uji, metode ASTM/ISO, dan kegunaannya.",
    konversi: "Ubah basis, satuan kalori, perkiraan NAR.",
    latihan: "Soal otomatis dengan pembahasan.",
    glosarium: "Semua istilah dalam satu daftar."
  };
  function drawJourney() {
    const groups = {};
    ORDER.filter((id) => id !== "mulai" && PAGE[id].part !== "Appendix").forEach((id) => { (groups[PAGE[id].part] = groups[PAGE[id].part] || []).push(id); });
    $("#journey").innerHTML = Object.entries(groups).map(([part, ids]) => `<div><p class="j-part">${part}</p><div class="j-list">${ids.map((id) => `<a class="j-item" href="#${id}"><span class="j-n">${PAGE[id].n}</span><span><b>${PAGE[id].short}</b><span class="j-d">${DESC[id] || ""}</span></span></a>`).join("")}</div></div>`).join("");
    $("#homeStats").textContent = `${Object.keys(IT).length} produk · ${Object.keys(PR).length} proses · ${Object.keys(D.hsDict).length} entri Kamus HS · ${D.glos.length} istilah · ${D.tests.length} uji laboratorium`;
  }

  /* =====================================================
     Dialog produk & proses
     ===================================================== */
  const dlg = $("#detail"), dBody = $("#detailBody");
  function allFlows() { return Object.values(D.flows).flat(); }
  function procOf(node) { return node.startsWith("@") ? node.slice(1).split(/[#|]/)[0] : null; }
  function makersOf(id) {
    // [{p: proses, ins: [bahan]}]
    const F = allFlows(), res = {};
    F.filter(([a, b]) => b === id && a.startsWith("@")).forEach(([a]) => {
      const ins = F.filter(([x, y]) => y === a).map(([x]) => x);
      const key = procOf(a);
      res[key] = res[key] || new Set();
      ins.forEach((x) => res[key].add(x));
    });
    F.filter(([a, b]) => b === id && a.startsWith("!")).forEach(([a]) => { res["!" + a.slice(1)] = new Set(); });
    return Object.entries(res).map(([p, s]) => ({ p, ins: [...s] }));
  }
  function usesOf(id) {
    const F = allFlows(), res = {};
    F.filter(([a, b]) => a === id && b.startsWith("@")).forEach(([, b]) => {
      const outs = F.filter(([x]) => x === b).map(([, y]) => y);
      const key = procOf(b);
      res[key] = res[key] || new Set();
      outs.forEach((y) => res[key].add(y));
    });
    F.filter(([a, b]) => a === id && IT[b]).forEach(([, b]) => { res["~"] = res["~"] || new Set(); res["~"].add(b); });
    return Object.entries(res).map(([p, s]) => ({ p, outs: [...s] }));
  }
  const chip = (id) => { const it = IT[id]; if (!it) return `<span class="chip" style="--c:#999;--t:transparent">${esc(id.replace(/^!/, ""))}</span>`; return `<button type="button" class="chip" style="${cvar(it.k)}" data-item="${id}">${esc(it.n)} <span class="hs">${esc(it.hs)}</span></button>`; };
  const procLink = (p) => (PR[p] ? `<button type="button" class="link-btn" data-proc="${p}">${esc(PR[p].n)}</button>` : esc(p));

  function hsPathHtml(hs) {
    const ch = hsChain(hs);
    if (!ch.length) return "";
    return `<div class="dd-path">${ch.map((k) => `<span><b>${esc(k)}</b> ${esc(D.hsDict[k])}</span>`).join(" → ")}</div>`;
  }
  function openItem(id) {
    const it = IT[id]; if (!it) return;
    const c = CL[it.k];
    const mk = makersOf(id), us = usesOf(id);
    dBody.innerHTML = `<div class="dd" style="${cvar(it.k)}">
      <p class="dd-kind">${esc(c.name)}</p>
      <h2 id="dTitle">${esc(it.n)}</h2>
      ${it.a ? `<p class="dd-alias">${esc(it.a)}</p>` : ""}
      <div class="dd-hs"><span class="small muted">Kode HS (analisis penyusun)</span> ${hsPill(it.hs)} ${hsPathHtml(it.hs)}</div>
      <h3>Apa ini</h3><p>${esc(it.d)}</p>
      <h3>Dipakai untuk</h3><p>${esc(it.u)}</p>
      <h3>Alasan kode</h3><p>${esc(it.h)}</p>
      ${mk.length ? `<h3>Dibuat dari</h3><div class="dd-flow">${mk.map((m) => m.p.startsWith("!") ? `<div>${esc(m.p.slice(1))}</div>` : `<div>${procLink(m.p)} dari <span class="chips-row" style="display:inline-flex">${m.ins.map(chip).join(" ")}</span></div>`).join("")}</div>` : ""}
      ${us.length ? `<h3>Diolah menjadi</h3><div class="dd-flow">${us.map((u) => u.p === "~" ? `<div class="chips-row">${u.outs.map(chip).join(" ")}</div>` : `<div>${procLink(u.p)} → <span class="chips-row" style="display:inline-flex">${u.outs.map(chip).join(" ")}</span></div>`).join("")}</div>` : ""}
      <p style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn small primary" href="#fokus/${it.id}">Fokus produk ini</a><a class="btn small" href="#klaster/${it.k}">Lihat di pohon industri</a></p>
    </div>`;
    linkify(dBody);
    if (!dlg.open) dlg.showModal();
    dBody.scrollTop = 0; dlg.scrollTop = 0;
  }
  function procIO(p) {
    const F = allFlows();
    const nodes = F.flat().filter((n) => n.startsWith("@") && procOf(n) === p);
    const ins = new Set(), outs = new Set();
    nodes.forEach((n) => { F.forEach(([a, b]) => { if (b === n) ins.add(a); if (a === n) outs.add(b); }); });
    return { ins: [...ins], outs: [...outs] };
  }
  function openProc(p) {
    const P = PR[p]; if (!P) return;
    const io = procIO(p);
    dBody.innerHTML = `<div class="dd">
      <p class="dd-kind">Proses</p>
      <h2 id="dTitle">${esc(P.n)}</h2>
      <p class="dd-alias mono">${esc(P.t)}</p>
      <h3>Apa yang terjadi</h3><p>${esc(P.d)}</p>
      <h3>Kenapa dilakukan</h3><p>${esc(P.why)}</p>
      <h3>Bahan masuk</h3><div class="chips-row">${io.ins.map(chip).join("")}</div>
      <h3>Hasil</h3><div class="chips-row">${io.outs.map(chip).join("")}</div>
      <h3>Pengaruh pada kode HS</h3><p>${esc(P.out)}</p>
    </div>`;
    linkify(dBody);
    if (!dlg.open) dlg.showModal();
  }
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-item]"); if (a) { e.preventDefault(); closeTips(); openItem(a.dataset.item); return; }
    const p = e.target.closest("[data-proc]"); if (p) { e.preventDefault(); closeTips(); openProc(p.dataset.proc); return; }
    const k = e.target.closest('a[href^="#kode/"], a[href^="#klaster/"], a[href^="#fokus/"], a.btn[href^="#"]'); if (k && dlg.open) dlg.close();
  });

  /* =====================================================
     Kartu istilah (term) + tautan otomatis
     ===================================================== */
  const TERMS = [];
  const NOLINK = new Set(["Pos", "Subpos"]);
  D.glos.forEach((g, i) => { if (NOLINK.has(g.t)) return; [g.t, ...g.a].forEach((w) => { if (w && w.length >= 2) TERMS.push({ w, kind: "g", ref: i }); }); });
  Object.values(IT).forEach((it) => TERMS.push({ w: it.n, kind: "p", ref: it.id }));
  const TMAP = new Map();
  TERMS.forEach((t) => { const k = norm(t.w); if (!TMAP.has(k)) TMAP.set(k, t); });
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = [...TMAP.keys()].sort((a, b) => b.length - a.length);
  const hsKeys = Object.keys(D.hsDict).filter((k) => k.length >= 5 && k !== "2701.1").sort((a, b) => b.length - a.length);
  const TERM_RE = new RegExp(`(?<![\\p{L}\\d])(${hsKeys.map(reEsc).join("|")}|${words.map(reEsc).join("|")})(?![\\p{L}\\d])`, "giu");
  const SKIP = "a,button,h1,h2,h3,h4,label,select,option,input,textarea,summary,code,kbd,svg,.term,.code-pill,.chip,.tip,.dd-path,.formula,.res-code .cd,.bb-kt,.qz-opts,.dd-kind,.bb-gl dt,.pager,.anat-big,.no-term,.crumbs,.toc,.toc-inline,.page-meta,.search-results,.sidebar,.topbar,.side-foot";
  const keyOf = (sp) => (sp.dataset.g != null ? "g:" + sp.dataset.g : sp.dataset.p ? "p:" + sp.dataset.p : "hs:" + sp.dataset.hs);
  const SKIP_IN_TIP = SKIP.replace(",.tip,", ",");  // isi popup sendiri boleh ditautkan
  let linking = false;
  function linkify(root) {
    if (!root) return;
    linking = true;
    const skipSel = root.closest && root.closest(".tip") ? SKIP_IN_TIP : SKIP;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim().length < 2 || !n.parentElement || n.parentElement.closest(skipSel) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    const seen = new Map();
    nodes.forEach((node) => {
      const block = node.parentElement.closest("p,li,td,dd,figcaption,div,dt") || root;
      // istilah yang sudah bertaut di blok ini tidak ditautkan lagi (aman bila dijalankan berulang)
      if (!seen.has(block)) seen.set(block, new Set($$(".term", block).map(keyOf)));
      const used = seen.get(block);
      const selfEl = node.parentElement.closest("[data-self-term]");
      const self = selfEl ? selfEl.dataset.selfTerm : null;
      const text = node.nodeValue;
      TERM_RE.lastIndex = 0;
      let m, last = 0, frag = null;
      while ((m = TERM_RE.exec(text))) {
        const raw = m[1];
        let key, an, av;
        if (D.hsDict[raw]) { key = "hs:" + raw; an = "data-hs"; av = raw; }
        else { const t = TMAP.get(norm(raw)); if (!t) continue; key = t.kind + ":" + t.ref; an = t.kind === "g" ? "data-g" : "data-p"; av = t.ref; }
        if (used.has(key) || key === self) continue;
        used.add(key);
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const span = document.createElement("span");
        span.className = "term" + (key.startsWith("hs:") ? " term-hs" : "");
        span.tabIndex = 0;
        span.setAttribute("role", "button");
        span.setAttribute(an, av);
        span.textContent = raw;
        frag.appendChild(span);
        last = m.index + raw.length;
      }
      if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.parentNode.replaceChild(frag, node); }
    });
    if (obs) obs.takeRecords();
    linking = false;
  }
  // isi yang digambar ulang (kalkulator, tabel, bagan, kuis, dialog) otomatis ikut ditautkan
  let obs = null, pend = new Set(), lt = 0;
  function watch(el) {
    if (!obs) obs = new MutationObserver((ms) => {
      if (linking) return;
      ms.forEach((m) => m.addedNodes.forEach((n) => { const e = n.nodeType === 1 ? n : n.parentElement; if (e && !(e.classList && e.classList.contains("term"))) pend.add(e); }));
      if (!pend.size) return;
      clearTimeout(lt);
      lt = setTimeout(() => { const list = [...pend]; pend.clear(); list.filter((e) => e.isConnected && !list.some((o) => o !== e && o.contains(e))).forEach(linkify); }, 40);
    });
    obs.observe(el, { childList: true, subtree: true });
  }

  /* Popup istilah bertingkat (seperti situs CPO): istilah di dalam popup bisa
     di-hover/klik lagi dan membuka popup baru di atasnya; popup sebelumnya tetap. */
  const layer = $("#tipLayer");
  const tipStack = [];          // tipStack[level] = { el, anchor, key, pinned, timer }
  let showT = null;
  const isSheet = () => matchMedia("(max-width: 640px), (pointer: coarse)").matches;
  function tipContent(el) {
    if (el.dataset.g != null) {
      const g = D.glos[+el.dataset.g];
      return { kind: "Istilah · " + g.c, title: g.t, alias: g.a.join(", "), body: `<p>${esc(g.d)}</p>`, key: "g:" + el.dataset.g, actions: `<a class="btn small" href="#glosarium">Glosarium</a>` };
    }
    if (el.dataset.p) {
      const it = IT[el.dataset.p];
      return { kind: "Produk · " + CL[it.k].name, title: it.n, alias: it.a, body: `<p>${esc(it.d)}</p><div class="tip-hs"><span class="tip-hs-l">Kode HS</span>${hsPill(it.hs)}</div>`, key: "p:" + it.id, actions: `<button class="btn small primary" type="button" data-item="${it.id}">Detail produk</button>` };
    }
    if (el.dataset.hs) {
      const k = el.dataset.hs, its = itemsOfCode(k);
      return { kind: "Kode HS", title: k, alias: "", body: `<p>${esc(D.hsDict[k])}</p>${hsPathHtml(k)}${its.length ? `<div class="tip-rel"><span class="tip-rel-l">Produk di kode ini</span><div class="chips-row">${its.slice(0, 8).map((it) => chip(it.id)).join("")}</div></div>` : ""}`, key: "hs:" + k, actions: `<a class="btn small" href="#kode/${k}">Buka di Kamus HS</a>` };
    }
  }
  function placeTip(t) {
    const el = t.el;
    if (isSheet()) { el.style.left = el.style.top = ""; return; }
    const a = t.anchor && t.anchor.isConnected ? t.anchor.getBoundingClientRect() : null;
    const w = el.offsetWidth, h = el.offsetHeight, vw = innerWidth, vh = innerHeight;
    let x, y;
    if (a) {
      x = Math.min(Math.max(8, a.left - 16), vw - w - 8);
      y = a.bottom + 8;
      if (y + h > vh - 8 && a.top - h - 8 > 8) y = a.top - h - 8;
      if (y + h > vh - 8) y = Math.max(8, vh - h - 8);
    } else { x = (vw - w) / 2; y = Math.max(8, (vh - h) / 3); }
    el.style.left = x + "px"; el.style.top = y + "px";
  }
  function closeFrom(level) {
    for (let i = tipStack.length - 1; i >= level; i--) {
      const t = tipStack[i]; if (!t) continue;
      clearTimeout(t.timer);
      if (t.anchor && t.anchor.classList) t.anchor.classList.remove("term-open");
      t.el.remove();
    }
    tipStack.length = Math.min(tipStack.length, level);
    if (!tipStack.length) layer.classList.remove("sheet");
  }
  function closeTips() { closeFrom(0); }
  function laterClose(level) {
    const t = tipStack[level]; if (!t || t.pinned) return;
    clearTimeout(t.timer);
    t.timer = setTimeout(() => closeFrom(level), 280);
  }
  const levelOf = (node) => { const c = node.closest(".tip"); return c ? +c.dataset.level + 1 : 0; };
  function openTip(anchor, level, pinned) {
    const c = tipContent(anchor); if (!c) return;
    closeFrom(level);
    const el = document.createElement("div");
    el.className = "tip" + (pinned ? " pinned" : "");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", c.title);
    el.dataset.level = level;
    el.style.zIndex = 1000 + level;
    el.innerHTML = `<div class="tip-head">${level > 0 ? `<button class="tip-back" type="button" aria-label="Tutup popup ini, kembali ke istilah sebelumnya">←</button>` : ""}<div class="tip-titles"><span class="tip-kind">${esc(c.kind)}</span><span class="tip-title">${esc(c.title)}</span>${c.alias ? `<span class="tip-alias">${esc(c.alias)}</span>` : ""}</div><button class="tip-x-btn" type="button" aria-label="Tutup">✕</button></div>
      <div class="tip-body">${c.body}</div><div class="tip-actions">${c.actions || ""}</div>`;
    layer.appendChild(el);
    const t = { el, anchor, key: c.key, pinned: !!pinned, timer: null };
    tipStack[level] = t; tipStack.length = level + 1;
    const body = $(".tip-body", el);
    // jangan tautkan istilah yang sedang dibuka di popup ini maupun di popup induknya
    body.dataset.selfTerm = c.key; linkify(body); obs && obs.takeRecords();
    tipStack.slice(0, level).forEach((p) => $$(".term", body).forEach((sp) => { if (keyOf(sp) === p.key) sp.replaceWith(document.createTextNode(sp.textContent)); }));
    layer.classList.toggle("sheet", isSheet());
    placeTip(t);
    if (anchor && anchor.classList) anchor.classList.add("term-open");
    el.addEventListener("mouseenter", () => { for (let i = 0; i <= level; i++) if (tipStack[i]) clearTimeout(tipStack[i].timer); });
    el.addEventListener("mouseleave", (ev) => {
      const to = ev.relatedTarget;
      if (to && to.closest && to.closest(".tip")) return;
      for (let i = level; i >= 0; i--) laterClose(i);
    });
    return t;
  }
  // hover (mouse)
  document.addEventListener("mouseover", (e) => {
    if (isSheet()) return;
    const term = e.target.closest && e.target.closest(".term"); if (!term) return;
    const lvl = levelOf(term);
    for (let i = 0; i < lvl; i++) if (tipStack[i]) clearTimeout(tipStack[i].timer);
    const cur = tipStack[lvl];
    if (cur && cur.anchor === term) { clearTimeout(cur.timer); return; }
    if (cur && cur.pinned) return;
    clearTimeout(showT);
    showT = setTimeout(() => openTip(term, lvl, false), 220);
  });
  document.addEventListener("mouseout", (e) => {
    const term = e.target.closest && e.target.closest(".term"); if (!term) return;
    clearTimeout(showT);
    const lvl = levelOf(term), to = e.relatedTarget;
    if (to && to.closest && to.closest(".tip")) return;
    if (tipStack[lvl] && tipStack[lvl].anchor === term) laterClose(lvl);
    for (let i = lvl - 1; i >= 0; i--) laterClose(i);
  });
  // klik / ketuk: menyematkan popup (tidak hilang saat kursor pergi)
  document.addEventListener("click", (e) => {
    const term = e.target.closest(".term");
    if (term) {
      e.preventDefault();
      clearTimeout(showT);
      const lvl = levelOf(term), cur = tipStack[lvl];
      for (let i = 0; i < lvl; i++) if (tipStack[i]) { tipStack[i].pinned = true; tipStack[i].el.classList.add("pinned"); clearTimeout(tipStack[i].timer); }
      if (cur && cur.anchor === term) { cur.pinned = true; cur.el.classList.add("pinned"); clearTimeout(cur.timer); return; }
      openTip(term, lvl, true);
      return;
    }
    const tip = e.target.closest(".tip");
    if (tip) {
      const lvl = +tip.dataset.level;
      if (e.target.closest(".tip-x-btn, .tip-back")) { closeFrom(lvl); return; }
      if (e.target.closest("a, [data-item], [data-proc]")) { closeTips(); return; }
      const t = tipStack[lvl]; if (t) { t.pinned = true; tip.classList.add("pinned"); }
      return;
    }
    if (tipStack.length) closeTips();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && tipStack.length) { closeFrom(tipStack.length - 1); return; }
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("term")) {
      e.preventDefault();
      const t = openTip(e.target, levelOf(e.target), true);
      const f = t && t.el.querySelector(".term, button"); if (f) f.focus({ preventScroll: true });
    }
  });
  const repositionTips = () => tipStack.forEach((t) => {
    if (!t) return;
    if (!t.pinned && t.anchor && t.anchor.isConnected) { const r = t.anchor.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return closeFrom(+t.el.dataset.level); }
    placeTip(t);
  });
  addEventListener("scroll", () => { if (tipStack.length && !isSheet()) requestAnimationFrame(repositionTips); }, { passive: true, capture: true });
  addEventListener("resize", () => requestAnimationFrame(repositionTips));

  /* =====================================================
     Pencarian
     ===================================================== */
  const INDEX = [];
  ORDER.forEach((id) => {
    INDEX.push({ g: "Bab", l: PAGE[id].short.replace(/&amp;/g, "&"), s: PAGE[id].title, go: () => (location.hash = id) });
    $$(".h-sec", PAGE[id].el).forEach((h) => { if (!h.id) h.id = id + "-" + norm(h.textContent).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); const hid = h.id; INDEX.push({ g: "Bagian bab", l: h.textContent.trim(), s: PAGE[id].short.replace(/&amp;/g, "&"), go: () => { location.hash = hid; } }); });
  });
  Object.values(IT).forEach((it) => INDEX.push({ g: "Produk", l: it.n, s: `${it.hs} · ${it.a}`, x: it.a + " " + it.hs, go: () => openItem(it.id) }));
  Object.entries(PR).forEach(([k, p]) => INDEX.push({ g: "Proses", l: p.n, s: p.t, go: () => openProc(k) }));
  D.glos.forEach((g) => INDEX.push({ g: "Istilah", l: g.t, s: g.d.slice(0, 90) + "…", x: g.a.join(" "), go: () => { location.hash = "glosarium"; setTimeout(() => { const q = $("#glQ"); q.value = g.t; q.dispatchEvent(new Event("input")); }, 30); } }));
  Object.entries(D.hsDict).forEach(([k, d]) => { if (k.length > 2) INDEX.push({ g: "Kode HS", l: k, s: d, go: () => (location.hash = "kode/" + k) }); });
  INDEX.forEach((r) => { r.n = norm(r.l); r.a = norm((r.x || "") + " " + r.s); });

  const sIn = $("#gSearch"), sOut = $("#gResults");
  let sSel = 0, sRes = [];
  function doSearch() {
    const q = norm(sIn.value.trim());
    if (!q) { sOut.hidden = true; sIn.setAttribute("aria-expanded", "false"); return; }
    const toks = q.split(/\s+/);
    sRes = INDEX.map((r) => {
      let sc = 0;
      if (r.n === q) sc = 100; else if (r.n.startsWith(q)) sc = 60; else if (r.n.includes(q)) sc = 40;
      else if (toks.every((t) => r.n.includes(t) || r.a.includes(t))) sc = 15;
      return { r, sc };
    }).filter((x) => x.sc).sort((a, b) => b.sc - a.sc).slice(0, 24).map((x) => x.r);
    sSel = 0;
    if (!sRes.length) { sOut.innerHTML = `<div class="sr-empty">Tidak ada hasil untuk "${esc(sIn.value)}".</div>`; }
    else {
      let html = "", g = null;
      sRes.forEach((r, i) => { if (r.g !== g) { g = r.g; html += `<div class="sr-g">${g}</div>`; } html += `<button type="button" class="sr-item${i === 0 ? " sel" : ""}" data-i="${i}" role="option"><span class="sr-l">${esc(r.l)}</span><span class="sr-s">${esc(r.s)}</span></button>`; });
      sOut.innerHTML = html;
    }
    sOut.hidden = false; sIn.setAttribute("aria-expanded", "true");
  }
  function pick(i) { const r = sRes[i]; if (!r) return; sOut.hidden = true; sIn.value = ""; sIn.blur(); r.go(); }
  sIn.addEventListener("input", doSearch);
  sIn.addEventListener("focus", () => { if (sIn.value) doSearch(); });
  sIn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sSel = Math.max(0, Math.min(sRes.length - 1, sSel + (e.key === "ArrowDown" ? 1 : -1))); $$(".sr-item", sOut).forEach((b, i) => b.classList.toggle("sel", i === sSel)); const s = $(".sr-item.sel", sOut); if (s) s.scrollIntoView({ block: "nearest" }); }
    else if (e.key === "Enter") { e.preventDefault(); pick(sSel); }
    else if (e.key === "Escape") { sOut.hidden = true; sIn.blur(); }
  });
  sOut.addEventListener("mousedown", (e) => { const b = e.target.closest(".sr-item"); if (b) { e.preventDefault(); pick(+b.dataset.i); } });
  sIn.addEventListener("blur", () => setTimeout(() => (sOut.hidden = true), 150));
  document.addEventListener("keydown", (e) => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); sIn.focus(); } });

  /* =====================================================
     Peta pikiran
     ===================================================== */
  function initMind() {
    const box = $("#mmBox");
    const fl = $("#mmFlows");
    if (fl) {
      const seenE = new Set(), allE = [];
      Object.values(D.flows).flat().forEach((e) => { const key = e.join("→"); if (!seenE.has(key)) { seenE.add(key); allE.push(e); } });
      fl.innerHTML = `<h2 class="h-sec" id="mindmap-bagan">Bagan alir lengkap</h2>
      <p>Semua alur dari kelima klaster Pohon industri digabung dalam satu bagan, dari bahan mentah di kiri sampai produk akhir di kanan. Warnanya mengikuti warna standar klaster, sama dengan titik pada label produk; kotak proses ikut warna klaster hasilnya. Arahkan kursor ke kotak untuk melihat jalurnya; klik kotak untuk detail.</p>
      ${clLegend()}${bagHint()}<div class="bb-bagan" style="color:var(--ink)">${drawBagan(null, allE, null, true)}</div>
      <p class="small muted">Bagan bisa digeser ke samping. Bagan per klaster ada di <a href="#pohon">Pohon industri</a>.</p>`;
    }
    const ctx = document.createElement("canvas").getContext("2d");
    const tw = (s, d) => { ctx.font = d === 0 ? "600 16px Georgia, serif" : d === 1 ? "650 13px system-ui, sans-serif" : "13px system-ui, sans-serif"; return ctx.measureText(s).width; };
    let uid = 0;
    const build = (a, d) => ({ id: uid++, t: a[0], kids: (a[1] || []).map((c) => build(c, d + 1)), link: a[2], d, open: d < 1 });
    const root = build(D.mind, 0);
    const setAll = (n, v) => { if (n.d > 0) n.open = v; else n.open = true; n.kids.forEach((k) => setAll(k, v)); };
    function draw() {
      const ROW = 30, colX = [0];
      const depthW = {};
      (function mw(n) { depthW[n.d] = Math.max(depthW[n.d] || 0, tw(n.t, n.d) + (n.d < 2 ? 28 : 12)); if (n.open) n.kids.forEach(mw); })(root);
      for (let d = 1; d < 6; d++) colX[d] = colX[d - 1] + (depthW[d - 1] || 0) + 46;
      let row = 0;
      (function lay(n) {
        n.x = colX[n.d];
        if (n.open && n.kids.length) { n.kids.forEach(lay); n.y = (n.kids[0].y + n.kids[n.kids.length - 1].y) / 2; }
        else n.y = row++ * ROW + 20;
      })(root);
      const W = Math.max(...Object.keys(depthW).map((d) => colX[d] + depthW[d])) + 40, H = row * ROW + 20;
      let links = "", nodes = "";
      (function dr(n) {
        const w = tw(n.t, n.d);
        const right = n.x + w + (n.d < 2 ? 24 : 4);
        if (n.open) n.kids.forEach((k) => { const x1 = right + (n.kids.length ? 14 : 0), x2 = k.x - 4; links += `<path class="bbm-link" d="M${x1},${n.y} C${(x1 + x2) / 2},${n.y} ${(x1 + x2) / 2},${k.y} ${x2},${k.y}"/>`; dr(k); });
        const code = n.t.match(/·\s*([\d.–\s]+(?:\s*\/\s*[\d.]+)?)$/);
        const label = code ? `${esc(n.t.slice(0, code.index))}<tspan class="bbm-code">· ${esc(code[1])}</tspan>` : esc(n.t);
        if (n.d === 0) nodes += `<rect class="bbm-pill" x="${n.x - 4}" y="${n.y - 15}" width="${w + 28}" height="30" rx="15"/>`;
        if (n.d === 1) nodes += `<rect class="bbm-pill1" x="${n.x - 4}" y="${n.y - 13}" width="${w + 28}" height="26" rx="6"/>`;
        nodes += `<text class="bbm-t d${n.d}${n.link ? " lnk" : ""}" x="${n.x + (n.d < 2 ? 10 : 0)}" y="${n.y + 4.5}" ${n.link ? `data-go="${n.link}"` : ""}>${label}</text>`;
        if (n.kids.length) nodes += `<g class="bbm-tog" data-id="${n.id}" transform="translate(${right + 8},${n.y})" role="button" aria-label="buka/tutup"><circle r="8"/><text y="4" text-anchor="middle">${n.open ? "−" : n.kids.length}</text></g>`;
      })(root);
      box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${links}${nodes}</svg>`;
    }
    const find = (n, id) => (n.id === id ? n : n.kids.reduce((r, k) => r || find(k, id), null));
    box.addEventListener("click", (e) => {
      const g = e.target.closest(".bbm-tog"); if (g) { const n = find(root, +g.dataset.id); n.open = !n.open; draw(); return; }
      const t = e.target.closest("[data-go]"); if (t) location.hash = t.dataset.go;
    });
    $("#mmOpen").onclick = () => { setAll(root, true); draw(); };
    $("#mmClose").onclick = () => { setAll(root, false); draw(); };
    draw();
  }

  /* =====================================================
     Tangga peringkat & basis
     ===================================================== */
  function initRank() {
    const R = [["Gambut", "#8a6a3f"], ["Lignit", "#6b4a2b"], ["Subbitumen", "#4a3a2c"], ["Bitumen", "#2f2c2a"], ["Antrasit", "#111214"]];
    const PROP = {
      c: { s: "kira", n: "Kisaran kasar penyusun.", l: "Karbon (daf, %)", min: 40, max: 100, v: [[50, 60], [60, 70], [70, 77], [77, 90], [90, 96]], u: "%" },
      vm: { s: "d388,kira", n: "Batas 14 % (bitumen/antrasit) dari ASTM D388 (basis dmmf); ujung lain dan gambut perkiraan penyusun.", l: "Zat terbang (daf, %)", min: 0, max: 80, v: [[60, 75], [45, 60], [40, 50], [14, 45], [2, 14]], u: "%" },
      m: { s: "kira", n: "Kisaran kasar penyusun.", l: "Air bawaan (%)", min: 0, max: 95, v: [[75, 90], [30, 60], [15, 30], [2, 15], [1, 5]], u: "%" },
      cv: { s: "d388,kira", n: "Batas 4.611, 5.833, dan 6.389 kkal/kg dari ASTM D388 (8.300, 10.500, 11.500 Btu/lb); ujung lain dan gambut perkiraan penyusun.", l: "Nilai kalori (kkal/kg, mmmf)", min: 0, max: 9000, v: [[1000, 2500], [2500, 4611], [4611, 6389], [5833, 8600], [7700, 8300]], u: "" }
    };
    const box = $("#rankLadder");
    let cur = "c";
    function draw() {
      const p = PROP[cur];
      const sc = (x) => ((x - p.min) / (p.max - p.min)) * 100;
      box.innerHTML = `<div class="seg">${Object.entries(PROP).map(([k, v]) => `<button type="button" class="seg-btn" data-k="${k}" aria-pressed="${k === cur}">${v.l.split(" (")[0]}</button>`).join("")}</div>
        <div class="rk-bars">${R.map(([n, col], i) => `<div class="rk-row"><b>${n}</b><div class="rk-track"><i style="left:${sc(p.v[i][0])}%;width:${Math.max(1.5, sc(p.v[i][1]) - sc(p.v[i][0]))}%;background:${col}"></i></div><span class="rk-val">${fmt(p.v[i][0], 0)}–${fmt(p.v[i][1], 0)}${p.u}</span></div>`).join("")}
        <div class="rk-scale"><span></span><span><i>${fmt(p.min, 0)}</i><i>${fmt((p.min + p.max) / 2, 0)}</i><i>${fmt(p.max, 0)}</i></span><span></span></div></div>
        <p class="small muted rk-note">${p.l}. ${cur === "vm" ? "Batas antrasit menurut HS: ≤ 14 % pada basis dmmf." : cur === "cv" ? "Garis batas HS batubara bitumen: 5.833 kkal/kg mmmf." : cur === "m" ? "Air di lapisan (bed moisture) saat masih di tambang." : "Makin tinggi peringkat, makin kaya karbon."}</p>${srcLine(p.s, p.n)}`;
    }
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) { cur = b.dataset.k; draw(); } });
    draw();
  }
  function initKarbon() {
    // C dan H: Speight (2008) Tabel D.1, kecuali subbitumen (interpolasi) dan antrasit (perkiraan); O + N + S = 100 - C - H
    const R = [["Kayu (bahan asal)", 50, 6, 43, 1], ["Gambut", 55, 6, 37, 2], ["Lignit", 68, 5, 25, 2], ["Subbitumen*", 73, 5, 20, 2], ["Bitumen", 78, 5, 15, 2], ["Antrasit*", 93, 3, 2.5, 1.5]];
    const C = [["Karbon (C)", "#2b2e33"], ["Hidrogen (H)", "#4f8fcf"], ["Oksigen (O)", "#d9822b"], ["N + S", "#a8a29a"]];
    $("#chEl").innerHTML = `<h3 class="h-card">Komposisi unsur dari kayu sampai antrasit</h3>
      <div class="el-rows">${R.map(([n, ...v]) => `<div class="el-row"><b>${n}</b><div class="el-bar">${v.map((x, i) => `<i style="flex:${x};background:${C[i][1]}" title="${C[i][0]} ${fmt(x, 1)} %">${x >= 8 ? fmt(x, 0) + " %" : ""}</i>`).join("")}</div></div>`).join("")}</div>
      <div class="bs-leg" style="margin-top:8px">${C.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>
      <div class="el-out"><div><b>Yang keluar</b><span>H2O · CO2 · CH4</span></div><div><b>Yang tertinggal</b><span>kerangka karbon aromatik yang makin rapat</span></div><div><b>Akibatnya</b><span>karbon %, nilai kalori naik; zat terbang, air turun</span></div></div>
      ${srcLine("speight,kira", "Persen berat basis kering bebas abu (daf), dibulatkan. Karbon dan hidrogen kayu, gambut, lignit, dan bitumen dari Speight (2008) Tabel D.1; oksigen dan N + S dihitung sebagai sisa (100 − C − H). *Subbitumen diisi di antara lignit dan bitumen; antrasit perkiraan penyusun, sejalan dengan karbon tetap antrasit ≥ 92 % dmmf di ASTM D388. Batubara bitumen sendiri berkisar lebar, sekitar 78–90 % C.")}`;
  }
  function initBasis() {
    const box = $("#basisViz");
    // contoh (adb): IM 15, abu 5, zat terbang 40, karbon tetap 40, belerang 0,3; TM 28 % ar
    const TM = 28, IM = 15, A = 5, V = 40, F = 40, S = 0.3;
    const f = (100 - TM) / (100 - IM);
    const MM = 1.08 * A + 0.55 * S;            // bahan mineral (Parr), adb
    const FCd = ((F - 0.15 * S) / (100 - (IM + 1.08 * A + 0.55 * S))) * 100;
    const VOMa = 100 - IM - MM - (F - 0.15 * S); // zat terbang organik, adb
    const VMMa = V - VOMa;                        // bahan mineral terbang, adb
    const ar = { fm: TM - IM * f, im: IM * f, a: A * f, vmm: VMMa * f, vom: VOMa * f, fc: F * f };
    const ROWS = [
      ["fm", "Air bebas (permukaan)", "#8fb8de", "free / surface moisture"],
      ["im", "Air lembab (IM, residual)", "#5b8fc7", "inherent / residual moisture"],
      ["a", "Abu", "#c98a5e", "ash"],
      ["vmm", "Bahan mineral terbang", "#a9744f", "volatile mineral matter"],
      ["vom", "Zat terbang organik", "#6b6e73", "volatile organic matter"],
      ["fc", "Karbon tetap", "#2f3136", "fixed carbon"]
    ];
    const BASES = [
      ["ar", "As received (ar)", "fm"], ["adb", "Air dried (adb)", "im"], ["db", "Dry (db)", "a"], ["daf", "Dry ash free (daf)", "vmm"], ["dmmf", "Dry mineral matter free (dmmf)", "vom"]
    ];
    const keysFrom = (k) => ROWS.slice(ROWS.findIndex((r) => r[0] === k)).map((r) => r[0]);
    let cur = "ar";
    function svg() {
      const H = {}, Y = {}; let y = 10;
      ROWS.forEach(([k]) => { H[k] = Math.max(32, ar[k] * 4.4); Y[k] = y; y += H[k]; });
      const bot = y, X1 = 34, X2 = 176, X3 = 400, XV = 412, XA = 466, STEP = 58, W = XA + STEP * BASES.length + 10;
      const inc = keysFrom(BASES.find((b) => b[0] === cur)[2]);
      const op = (k) => (inc.includes(k) ? 1 : 0.18);
      let g = `<rect x="0" y="10" width="${X1 - 4}" height="${bot - 10}" rx="4" fill="#3b2a4a"/><text x="${X1 / 2 - 2}" y="${(10 + bot) / 2}" transform="rotate(-90 ${X1 / 2 - 2} ${(10 + bot) / 2})" text-anchor="middle" class="bv-tw" font-weight="700">Sampel batubara</text>`;
      const grp = [["Kadar air total (TM)", ["fm", "im"], "#3f6fa8"], ["Bahan mineral", ["a", "vmm"], "#8a5a3a"], ["Bahan organik (batubara murni)", ["vom", "fc"], "#1f2023"]];
      grp.forEach(([n, ks, c]) => { const y0 = Y[ks[0]], h = ks.reduce((t, k) => t + H[k], 0); const o = Math.max(...ks.map(op)); const ln = wrap(n, 18); g += `<g opacity="${o}"><rect x="${X1}" y="${y0}" width="${X2 - X1 - 4}" height="${h - 2}" rx="4" fill="${c}"/>${ln.map((t, j) => `<text x="${(X1 + X2) / 2 - 2}" y="${y0 + h / 2 + 4 + (j - (ln.length - 1) / 2) * 15}" text-anchor="middle" class="bv-tw">${esc(t)}</text>`).join("")}</g>`; });
      ROWS.forEach(([k, n, c, en]) => { g += `<g opacity="${op(k)}"><rect x="${X2}" y="${Y[k]}" width="${X3 - X2}" height="${H[k] - 2}" rx="3" fill="${c}"/><text x="${X2 + 10}" y="${Y[k] + H[k] / 2 - (H[k] > 44 ? 3 : -4)}" class="bv-tw">${esc(n)}</text>${H[k] > 44 ? `<text x="${X2 + 10}" y="${Y[k] + H[k] / 2 + 13}" class="bv-tw bv-en">${esc(en)}</text>` : ""}<text x="${X3 - 8}" y="${Y[k] + H[k] / 2 + 4}" text-anchor="end" class="bv-tw bv-num">${fmt(ar[k], 1)} %</text></g>`; });
      const vy = Y.vmm, vh = H.vmm + H.vom;
      g += `<g opacity="${Math.max(op("vmm"), op("vom"))}"><rect x="${XV - 8}" y="${vy}" width="${XA - XV - 16}" height="${vh - 2}" rx="3" fill="#56514c"/><text x="${(XV + XA) / 2 - 12}" y="${vy + vh / 2}" transform="rotate(-90 ${(XV + XA) / 2 - 12} ${vy + vh / 2})" text-anchor="middle" class="bv-tw">Zat terbang (VM)</text></g>`;
      BASES.forEach(([b, n, from], i) => {
        const x = XA + 18 + i * STEP, y0 = Y[from], on = b === cur;
        g += `<g class="bv-arrow${on ? " on" : ""}" data-b="${b}" role="button" tabindex="0" aria-label="Basis ${esc(n)}">
          <rect x="${x - 20}" y="${y0 - 6}" width="40" height="${bot - y0 + 12}" fill="transparent"/>
          <path d="M${X3 + 2},${y0} H${x}" class="bv-dash"/>
          <path d="M${x},${y0} V${bot}" class="bv-line" marker-end="url(#bvA)" marker-start="url(#bvA)"/>
          <text x="${x + 13}" y="${bot - 8}" transform="rotate(-90 ${x + 13} ${bot - 8})" class="bv-lab">${esc(n)}</text></g>`;
      });
      return `<svg viewBox="0 0 ${W} ${bot + 12}" width="${W}" role="img" aria-label="Bagan komponen sampel batubara dan basis analisis"><defs><marker id="bvA" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>${g}</svg>`;
    }
    function table() {
      const inc = keysFrom(BASES.find((b) => b[0] === cur)[2]);
      const tot = inc.reduce((t, k) => t + ar[k], 0);
      const v = {}; inc.forEach((k) => (v[k] = (ar[k] / tot) * 100));
      if (cur === "dmmf") { v.vom = 100 - FCd; v.fc = FCd; }
      const rows = ROWS.filter((r) => inc.includes(r[0])).map(([k, n, c]) => `<tr><td><i class="bv-sw" style="background:${c}"></i>${n}</td><td class="v">${fmt(v[k], 2)} %</td></tr>`).join("");
      const vm = (v.vmm || 0) + (v.vom || 0);
      const tm = inc.includes("fm") ? `<tr class="sum"><td>Kadar air total (air bebas + air lembab)</td><td class="v">${fmt(v.fm + v.im, 2)} %</td></tr>` : "";
      const note = { ar: "Semua isi sampel seperti saat diterima. Dasar kontrak dagang (GAR, NAR).", adb: "Air bebas sudah hilang saat dikeringkan di udara; ini basis hasil laboratorium. Perhatikan angkanya kembali ke data CoA: IM 15, abu 5, VM 40, FC 40.", db: "Semua air dikeluarkan. Abu masih dihitung.", daf: "Air dan abu dikeluarkan. Zat terbang di sini masih memuat bahan mineral terbang.", dmmf: "Air dan seluruh bahan mineral dikeluarkan (rumus Parr). Basis zat terbang di Catatan Subpos 1 dan 2 Bab 27." }[cur];
      const how = {
        ar: "Sampel seperti saat tiba di lab, disimpan tertutup agar airnya tidak berubah. Belum ada perlakuan.",
        adb: "Dari ar: sampel diangin-anginkan (oven maks 40 °C) sampai berat tetap sehingga air bebas hilang, lalu digerus lolos 250 µm. Semua uji dilakukan pada basis ini.",
        db: "Dari adb: air lembab diukur di oven 104–110 °C (±1 jam), lalu hasil lain dibagi (100 − IM). Sampel untuk uji lain tidak ikut dikeringkan; angkanya dihitung.",
        daf: "Dari db: abu diukur dengan membakar sampel di muffle furnace 700–750 °C (ASTM) atau 815 °C (ISO), lalu abu dikeluarkan dari penyebut.",
        dmmf: "Dari daf: tanpa pemanasan. Bahan mineral diperkirakan 1,08 × abu + 0,55 × belerang (Parr), lalu dikeluarkan dari penyebut."
      }[cur];
      return `<p class="bv-how"><b>Perlakuan:</b> ${how}</p><table class="cv-table bv-table"><thead><tr><th>Komponen pada basis ${cur}</th><th>%</th></tr></thead><tbody>${rows}${tm}${inc.includes("vom") && inc.includes("vmm") ? `<tr class="sum"><td>Zat terbang (mineral + organik)</td><td class="v">${fmt(vm, 2)} %</td></tr>` : ""}</tbody></table><p class="small">${note}</p>${srcLine("contoh,d3180,iso1170,d388")}`;
    }
    function draw() {
      box.innerHTML = `<div class="seg">${BASES.map(([b]) => `<button type="button" class="seg-btn" data-b="${b}" aria-pressed="${b === cur}">${b}</button>`).join("")}</div>
        <div class="bv-wrap"><div class="bv-svg">${svg()}</div><div class="bv-side">${table()}</div></div>
        <details class="more mini"><summary>Arti tiap lapisan</summary><ul class="tight small">
          <li><b>Air bebas</b>: air yang menempel di permukaan butir; hilang bila sampel diangin-anginkan sampai beratnya tetap.</li>
          <li><b>Air lembab</b>: air yang masih tertahan di pori sampel kering udara dan baru keluar pada 104–110 °C (IM, ASTM D3173). Di sebagian buku disebut residual moisture; istilah inherent moisture kadang dipakai untuk air bawaan di lapisan (air lapisan), yang sedikit lebih besar dari IM.</li>
          <li><b>Abu</b>: sisa pembakaran sempurna. Lebih ringan dari bahan mineral aslinya karena sebagian mineral terurai.</li>
          <li><b>Bahan mineral terbang</b>: bagian mineral yang ikut lepas saat uji zat terbang (air kristal lempung, CO2 dari karbonat, belerang pirit). Bersama abu membentuk bahan mineral ≈ 1,08 × abu + 0,55 × S.</li>
          <li><b>Zat terbang organik</b> dan <b>karbon tetap</b>: bagian organik murni, yang dinilai pada basis dmmf.</li>
        </ul></details>`;
    }
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-b]"); if (b) { cur = b.dataset.b; draw(); } });
    box.addEventListener("keydown", (e) => { const b = e.target.closest("g[data-b]"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); cur = b.dataset.b; draw(); } });
    draw();
  }

  /* =====================================================
     Pohon industri
     ===================================================== */
  let selCluster = null;
  function initPohon() {
    $("#cluGrid").innerHTML = Object.entries(CL).map(([k, c]) => {
      const n = Object.values(IT).filter((it) => it.k === k).length;
      return `<button type="button" class="clu-card" data-clu="${k}" style="${cvar(k)}" aria-pressed="false"><span class="clu-pos">${esc(c.pos)}</span><span class="clu-name"><b>${esc(c.name)}</b></span><span class="clu-desc small">${esc(c.desc)}</span><span class="clu-meta small muted">${n} produk</span></button>`;
    }).join("");
    $("#cluGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-clu]"); if (b) location.hash = "klaster/" + b.dataset.clu; });
    if (!selCluster) selectCluster("bentuk", true);
  }
  function wrap(s, max) {
    const w = s.split(" "), lines = [""];
    w.forEach((x) => { const L = lines[lines.length - 1]; if ((L + " " + x).trim().length > max && L) lines.push(x); else lines[lines.length - 1] = (L + " " + x).trim(); });
    if (lines.length > 2) { lines[1] = lines.slice(1).join(" "); lines.length = 2; if (lines[1].length > max + 2) lines[1] = lines[1].slice(0, max) + "…"; }
    return lines;
  }
  function drawBagan(k, E0, focus, std) {
    const E = E0 || D.flows[k];
    const nodes = []; const idx = {};
    E.flat().forEach((n) => { if (!(n in idx)) { idx[n] = nodes.length; nodes.push({ id: n, ins: [], outs: [] }); } });
    E.forEach(([a, b]) => { nodes[idx[a]].outs.push(idx[b]); nodes[idx[b]].ins.push(idx[a]); });
    // lapis: jalur terpanjang dari sumber
    const layer = new Array(nodes.length).fill(0);
    let changed = true, guard = 0;
    while (changed && guard++ < 50) { changed = false; E.forEach(([a, b]) => { if (layer[idx[b]] < layer[idx[a]] + 1) { layer[idx[b]] = layer[idx[a]] + 1; changed = true; } }); }
    // tarik sumber mendekati anaknya
    nodes.forEach((n, i) => { if (!n.ins.length && n.outs.length) layer[i] = Math.min(...n.outs.map((o) => layer[o])) - 1; });
    const L = Math.max(...layer) + 1;
    const cols = Array.from({ length: L }, () => []);
    nodes.forEach((n, i) => cols[layer[i]].push(i));
    // urutan: barycenter dua kali
    const pos = new Array(nodes.length).fill(0);
    cols.forEach((c) => c.forEach((i, j) => (pos[i] = j)));
    for (let pass = 0; pass < 4; pass++) {
      for (let l = 1; l < L; l++) { cols[l].sort((a, b) => bc(a, "ins") - bc(b, "ins")); cols[l].forEach((i, j) => (pos[i] = j)); }
      for (let l = L - 2; l >= 0; l--) { cols[l].sort((a, b) => bc(a, "outs") - bc(b, "outs")); cols[l].forEach((i, j) => (pos[i] = j)); }
    }
    function bc(i, dir) { const r = nodes[i][dir]; return r.length ? r.reduce((s, x) => s + pos[x], 0) / r.length : pos[i]; }
    const BW = 168, PW = 150, BH = 50, GAP = 60, ROWH = 64;
    const maxRows = Math.max(...cols.map((c) => c.length));
    const H = maxRows * ROWH + 20;
    const xs = [], X = [], Y = [];
    let x = 10; for (let l = 0; l < L; l++) { xs[l] = x; const isP = cols[l].some((i) => nodes[i].id.startsWith("@")); x += (isP && cols[l].every((i) => nodes[i].id.startsWith("@")) ? PW : BW) + GAP; }
    const W = x - GAP + 20;
    cols.forEach((c, l) => { const off = (H - c.length * ROWH) / 2; c.forEach((i, j) => { X[i] = xs[l]; Y[i] = off + j * ROWH + 7; }); });
    const wOf = (n) => (n.id.startsWith("@") ? PW : BW);
    const uid = "bg" + (++bagUid);
    let ci = 0;
    const COL = []; cols.flat().forEach((i) => { COL[i] = nodes[i].id.startsWith("!") ? "#8a8f98" : BAG_PAL[ci++ % BAG_PAL.length]; });
    if (std) {
      /* warna standar: warna klaster; proses ikut klaster mayoritas hasilnya */
      const kOf = (i) => { const n = nodes[i].id; return n.startsWith("!") || n.startsWith("@") ? null : (IT[n] || {}).k; };
      nodes.forEach((n, i) => { const kk = kOf(i); if (kk) COL[i] = CL[kk].c; });
      nodes.forEach((n, i) => {
        if (!n.id.startsWith("@")) return;
        const cnt = {}; [...n.outs, ...n.ins].forEach((j, r) => { const kk = kOf(j); if (kk) cnt[kk] = (cnt[kk] || 0) + (r < n.outs.length ? 10 : 1); });
        const best = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0] || k;
        if (best) COL[i] = CL[best].c;
      });
    }
    const marks = {};
    let edges = "", boxes = "", defs = "";
    E.forEach(([a, b], e) => {
      const A = idx[a], B = idx[b];
      const x1 = X[A] + (nodes[A].id.startsWith("!") ? BW : wOf(nodes[A])), y1 = Y[A] + BH / 2, x2 = X[B], y2 = Y[B] + BH / 2, mx = (x1 + x2) / 2;
      const cA = COL[A], cB = COL[B], mk = uid + "m" + cB.slice(1);
      if (!marks[mk]) { marks[mk] = 1; defs += `<marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${cB}"/></marker>`; }
      defs += `<linearGradient id="${uid}g${e}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${cA}"/><stop offset="1" stop-color="${cB}"/></linearGradient>`;
      edges += `<path class="bg-edge" data-a="${A}" data-b="${B}" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2 - 6},${y2}" stroke="url(#${uid}g${e})" marker-end="url(#${mk})"/>`;
    });
    nodes.forEach((n, i) => {
      const id = n.id, x0 = X[i], y0 = Y[i];
      if (id.startsWith("!")) {
        const ln = wrap(id.slice(1), 22);
        boxes += `<g class="bg-src" data-n="${i}"><text x="${x0 + BW - 4}" y="${y0 + BH / 2 - (ln.length - 1) * 7 + 4}" text-anchor="end">${ln.map((t, j) => `<tspan x="${x0 + BW - 4}" dy="${j ? 14 : 0}">${esc(t)}</tspan>`).join("")}</text></g>`;
        return;
      }
      if (id.startsWith("@")) {
        const p = procOf(id), ln = wrap(PR[p].n, 20), pc = COL[i];
        boxes += `<g class="bg-node bg-proc" data-n="${i}" tabindex="0" role="button" data-proc="${p}" aria-label="Proses ${esc(PR[p].n)}"><rect x="${x0}" y="${y0}" width="${PW}" height="${BH}" rx="${BH / 2}" style="fill:${tint(pc)};stroke:${pc}"/>${ln.map((t, j) => `<text class="bg-name" x="${x0 + PW / 2}" y="${y0 + BH / 2 + 4 + (j - (ln.length - 1) / 2) * 14}" text-anchor="middle">${esc(t)}</text>`).join("")}</g>`;
        return;
      }
      const it = IT[id]; if (!it) return;
      const ext = k ? it.k !== k : false, c = CL[it.k], foc = id === focus;
      const ln = wrap(it.n, 22);
      boxes += `<g class="bg-node${ext ? " bg-ext" : ""}${foc ? " bg-focus" : ""}" data-n="${i}" tabindex="0" role="button" data-item="${id}" aria-label="${esc(it.n)}"><rect x="${x0}" y="${y0}" width="${BW}" height="${BH}" rx="7" style="fill:${ext ? `color-mix(in srgb, ${COL[i]} 7%, var(--surface))` : tint(COL[i])};stroke:${COL[i]}"/>${ext ? "" : `<rect class="bg-bar" x="${x0}" y="${y0}" width="5" height="${BH}" rx="2" style="fill:${COL[i]}"/>`}${ln.map((t, j) => `<text class="bg-name" x="${x0 + 12}" y="${y0 + 17 + j * 14 - (ln.length === 1 ? 0 : 3)}">${esc(t)}</text>`).join("")}<text class="bg-hs" x="${x0 + 12}" y="${y0 + BH - 7}" style="fill:${COL[i]}">${esc(it.hs)}</text></g>`;
    });
    return `<svg class="bg-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${k ? "Bagan klaster " + esc(CL[k].name) : focus ? "Bagan asal-usul " + esc((IT[focus] || {}).n || "") : "Bagan alir semua produk batubara"}"><defs>${defs}</defs><g class="bg-edges">${edges}</g>${boxes}</svg>`;
  }
  /* sorotan arah saat kursor di atas kotak bagan */
  let bagUid = 0;
  const BAG_PAL = ["#7c3aed", "#2563eb", "#0d9488", "#d97706", "#dc2626", "#059669", "#c026d3", "#0891b2", "#ea580c", "#4f46e5", "#65a30d", "#db2777", "#b45309", "#0284c7"];
  const HINT0 = "Arahkan kursor (atau tekan Tab) ke sebuah kotak: jalur asal (hulu) dan hasilnya (hilir) menyala, dan garisnya bergerak searah alur.";
  const bagHint = () => `<p class="bg-hint small no-term" aria-live="polite">${HINT0}</p>`;
  function bagHL(svg, n) {
    const bx = svg.closest(".bb-bagan"), pv = bx && bx.previousElementSibling;
    const hint = pv && pv.classList.contains("bg-hint") ? pv : null;
    const paths = $$(".bg-edge", svg);
    $$(".on, .cur, .up, .down", svg).forEach((x) => x.classList.remove("on", "cur", "up", "down"));
    if (n == null) { svg.classList.remove("hl"); if (hint) hint.textContent = HINT0; return; }
    const walk = (start, from, to, cls) => {
      const seen = new Set([start]), q = [start];
      while (q.length) { const v = q.shift(); paths.forEach((p) => { if (+p.dataset[from] === v) { p.classList.add("on", cls); const w = +p.dataset[to]; if (!seen.has(w)) { seen.add(w); q.push(w); } } }); }
      seen.delete(start); return seen;
    };
    const up = walk(n, "b", "a", "up"), down = walk(n, "a", "b", "down");
    $$("[data-n]", svg).forEach((g) => { const i = +g.dataset.n; if (i === n) g.classList.add("on", "cur"); else if (up.has(i)) g.classList.add("on", "up"); else if (down.has(i)) g.classList.add("on", "down"); });
    svg.classList.add("hl");
    if (hint) {
      const name = (i) => { const g = $(`[data-n="${i}"]`, svg); return g ? (g.getAttribute("aria-label") || g.textContent).replace(/^Proses /, "").trim() : ""; };
      const near = (set, from, to) => paths.filter((p) => +p.dataset[from] === n).map((p) => name(+p.dataset[to])).filter((x, j, a) => a.indexOf(x) === j);
      const ins = near(up, "b", "a"), outs = near(down, "a", "b");
      hint.innerHTML = `<b>${esc(name(n))}</b> · ${ins.length ? `← dari: ${esc(ins.join(", "))}` : "titik awal"} · ${outs.length ? `→ menjadi: ${esc(outs.join(", "))}` : "titik akhir"}`;
    }
  }
  ["mouseover", "focusin"].forEach((ev) => document.addEventListener(ev, (e) => {
    const g = e.target.closest && e.target.closest(".bg-svg [data-n]");
    if (g) bagHL(g.ownerSVGElement || g.closest("svg"), +g.dataset.n);
  }));
  ["mouseout", "focusout"].forEach((ev) => document.addEventListener(ev, (e) => {
    const g = e.target.closest && e.target.closest(".bg-svg [data-n]");
    if (!g) return;
    const to = e.relatedTarget;
    if (to && to.closest && to.closest("[data-n]") === g) return;
    bagHL(g.ownerSVGElement || g.closest("svg"), null);
  }));
  function selectCluster(k, quiet) {
    if (!CL[k]) return;
    if (!inited.pohon) { inited.pohon = true; initPohon(); }
    selCluster = k;
    $$("#cluGrid [data-clu]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.clu === k)));
    const c = CL[k];
    const list = Object.values(IT).filter((it) => it.k === k);
    const box = $("#cluBagan");
    box.innerHTML = `<div class="bb-bagan-head"><h2 class="h-sec" id="bagan-${k}">${esc(c.name)}</h2><span class="clu-pos">${esc(c.pos)}</span></div>
      <p>${esc(c.desc)}</p>
      <div class="bb-legend"><span><i style="background:linear-gradient(90deg,#ede4fd,#dbe7fd,#d5f0ec);border-color:#7c3aed"></i>Produk klaster ini (tiap kotak berwarna sendiri)</span><span><i style="background:var(--surface);border-color:#2563eb;border-style:dotted"></i>Bahan dari klaster lain</span><span><i style="background:linear-gradient(90deg,#fde7c8,#cdeef5,#f8d3e4);border-color:#d97706;border-style:dashed;border-radius:8px"></i>Proses</span><span><i style="background:linear-gradient(90deg,#7b3fa0,#a8741a);border:0;height:4px;align-self:center"></i>Garis: warna asal → warna tujuan</span></div>
      ${bagHint()}<div class="bb-bagan" style="color:var(--ink)">${drawBagan(k)}</div>
      <p class="small muted">Bagan bisa digeser ke samping di layar kecil. Klik kotak untuk detail.</p>
      <h3 class="h-card">Semua produk klaster ini</h3>
      <div class="chips-row">${list.map((it) => chip(it.id)).join("")}</div>`;
    linkify($("p", box));
    if (!quiet) requestAnimationFrame(() => box.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  /* =====================================================
     Fokus produk
     ===================================================== */
  const GE = []; Object.entries(D.flows).forEach(([k, list]) => list.forEach(([a, b]) => GE.push({ k, a, b })));
  const isP = (n) => n[0] === "@";
  const RECIPE = { benzena: ["benzol"], toluena: ["toluol"], xilena: ["xilol"], naftalena: ["naftalena_kasar"], antrasena: ["antrasena_oil"], kokas_lignit: ["lignit", "gambut"], pasta_elek: ["antrasit_kalsin", "pek"], grafit_art: ["pek_kokas", "pek"] };
  function lineage(target) {
    const edges = new Set(), seen = new Set(), q = [{ n: target }];
    while (q.length) {
      const cur = q.shift();
      if (!isP(cur.n)) {
        if (seen.has(cur.n)) continue; seen.add(cur.n);
        GE.filter((e) => e.b === cur.n).forEach((e) => {
          if (isP(e.a)) { const pn = e.a + "|" + e.k; edges.add(pn + ">" + e.b); q.push({ n: e.a, k: e.k, pn, forItem: cur.n }); }
          else { edges.add(e.a + ">" + e.b); q.push({ n: e.a }); }
        });
      } else {
        const key = cur.pn + "|" + cur.forItem; if (seen.has(key)) continue; seen.add(key);
        const rec = RECIPE[cur.forItem];
        GE.filter((e) => e.k === cur.k && e.b === cur.n).filter((e) => isP(e.a) || !rec || rec.includes(e.a)).forEach((e) => {
          if (isP(e.a)) { const pn = e.a + "|" + e.k; edges.add(pn + ">" + cur.pn); q.push({ n: e.a, k: e.k, pn, forItem: cur.forItem }); }
          else { edges.add(e.a + ">" + cur.pn); q.push({ n: e.a }); }
        });
      }
    }
    return [...edges].map((x) => x.split(">"));
  }
  function downstream(target) {
    const out = new Map();
    GE.filter((e) => e.a === target).forEach((e) => {
      if (!isP(e.b)) { if (IT[e.b]) out.set(e.b, null); return; }
      GE.filter((x) => x.k === e.k && x.a === e.b && !isP(x.b)).forEach((x) => { const rec = RECIPE[x.b]; if (!rec || rec.includes(target)) out.set(x.b, procOf(e.b)); });
    });
    out.delete(target);
    return out;
  }
  let fkCur = null;
  function initFokus() {
    const list = Object.values(IT).sort((a, b) => a.i - b.i);
    $("#fkList").innerHTML = list.map((it) => `<option value="${esc(it.n)}"></option>`).join("");
    $("#fkSelect").innerHTML = `<option value="">— pilih produk —</option>` + Object.entries(CL).map(([k, c]) => `<optgroup label="${esc(c.name)}">${list.filter((it) => it.k === k).map((it) => `<option value="${it.id}">${esc(it.n)}</option>`).join("")}</optgroup>`).join("");
    $("#fkQuick").innerHTML = ["coking", "subbitumen", "briket", "kokas_met", "pek", "benzena", "metanol", "urea", "karbon_aktif", "faba"].map((id) => chip(id).replace('data-item=', 'data-fk=')).join("");
    $("#fkSelect").addEventListener("change", (e) => { if (e.target.value) location.hash = "fokus/" + e.target.value; });
    const pickByName = () => { const v = norm($("#fkSearch").value.trim()); const it = list.find((x) => norm(x.n) === v) || (v.length > 2 && list.find((x) => norm(x.n + " " + x.a).includes(v))); if (it) location.hash = "fokus/" + it.id; };
    $("#fkSearch").addEventListener("change", pickByName);
    $("#fkSearch").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); pickByName(); } });
    $("#fkQuick").addEventListener("click", (e) => { const b = e.target.closest("[data-fk]"); if (b) location.hash = "fokus/" + b.dataset.fk; });
    if (!fkCur) selectFokus("coking", true);
  }
  function selectFokus(id, quiet) {
    if (!IT[id]) return;
    if (!inited.fokus) { inited.fokus = true; initFokus(); }
    fkCur = id;
    const it = IT[id], c = CL[it.k];
    $("#fkSelect").value = id; $("#fkSearch").value = "";
    const lin = lineage(id), down = downstream(id);
    // urutan proses dari hulu ke hilir
    const procNodes = [...new Set(lin.flat().filter(isP))];
    const depth = {}; const dOf = (n) => { if (depth[n] != null) return depth[n]; depth[n] = 0; const ins = lin.filter(([, b]) => b === n).map(([a]) => a); depth[n] = ins.length ? 1 + Math.max(...ins.map(dOf)) : 0; return depth[n]; };
    procNodes.sort((a, b) => dOf(a) - dOf(b));
    const steps = procNodes.map((pn) => { const pk = procOf(pn); const ins = lin.filter(([, b]) => b === pn).map(([a]) => a).filter((a) => !isP(a)); const outs = GE.filter((e) => e.k === pn.split("|")[1] && e.a === pn.split("|")[0] && !isP(e.b)).map((e) => e.b); return { pk, ins, outs }; });
    const spec = D.specs[id];
    const chain = hsChain(it.hs);
    const isCoal = ["antrasit", "coking", "bitumen", "pci", "subbitumen", "batubara_cuci", "coal_dust", "briket"].includes(id);
    $("#fkOut").innerHTML = `
      <div class="fk-hero" style="${cvar(it.k)}">
        <div class="fk-hero-main"><span class="fk-label">${esc(c.name)}</span><h3>${esc(it.n)}</h3>${it.a ? `<p class="muted small">${esc(it.a)}</p>` : ""}<p>${esc(it.d)}</p><p><b>Dipakai untuk:</b> ${esc(it.u)}</p></div>
        <div class="fk-hero-hs"><span class="fk-label">Kode HS (analisis penyusun)</span><div class="fk-bigcode">${esc(it.hs)}${hsBadge(it.hs)}</div><p class="small">${esc(D.hsDict[chain[chain.length - 1]] || "")}</p><p class="small" style="display:flex;gap:6px;flex-wrap:wrap">${/^\d/.test(it.hs) ? `<a class="btn small" href="#kode/${it.hs.replace(/[–-].*$/, "").trim()}">Kamus HS</a>` : ""}${isCoal ? `<a class="btn small" href="#subpos">Cek subpos</a>` : ""}<a class="btn small" href="#klaster/${it.k}">Pohon industri</a></p></div>
      </div>
      <nav class="fk-toc" aria-label="Bagian fokus produk"><a href="#fk-asal">Asal-usul</a><a href="#fk-proses">Proses</a><a href="#fk-mutu">Mutu khas</a><a href="#fk-hs">Kode HS</a><a href="#fk-lanjut">Produk lanjutan</a></nav>
      <h2 class="h-sec" id="fk-asal">Asal-usul: dari batubara mentah sampai ${esc(it.n)}</h2>
      ${lin.length ? `${bagHint()}<div class="bb-bagan" style="color:var(--ink)">${drawBagan(null, lin, id)}</div><p class="small muted">Kotak bergaris tebal = produk yang sedang difokuskan. Klik kotak lain untuk detail.</p>` : `<p>${esc(it.n)} adalah bahan dari alam (ditambang atau terbentuk langsung), tidak dibuat dari produk lain di situs ini.</p>`}
      <h2 class="h-sec" id="fk-proses">Proses yang dilalui (${steps.length})</h2>
      ${steps.length ? clLegend() : ""}
      ${steps.length ? `<ol class="fk-steps bb-fk-steps">${steps.map((st, i) => { const P = PR[st.pk]; return `<li class="card fk-step"><p class="fk-label">Langkah ${i + 1} · <span class="mono">${esc(P.t)}</span></p><h3 class="h-card"><button type="button" class="link-btn" data-proc="${st.pk}">${esc(P.n)}</button></h3><p>${esc(P.d)}</p><p><b>Kenapa:</b> ${esc(P.why)}</p><div class="bb-io"><div><b>Masuk</b><div class="chips-row">${st.ins.map(chip).join("")}</div></div><div><b>Keluar</b><div class="chips-row">${st.outs.map(chip).join("")}</div></div></div><p class="bb-hsout"><b>Kode HS:</b> ${esc(P.out)}</p></li>`; }).join("")}</ol>` : `<p class="muted">Tidak ada proses pengolahan sebelum produk ini.</p>`}
      <h2 class="h-sec" id="fk-mutu">Mutu khas</h2>
      ${spec ? `<div class="table-wrap plain"><table class="simple-table"><thead><tr><th>Parameter</th><th>Nilai</th><th>Sumber</th></tr></thead><tbody>${spec.map(([a, b, k]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td class="small">${k ? srcRefs(k) : `<span class="muted">dihitung dari rumus kimia</span>`}</td></tr>`).join("")}</tbody></table></div><p class="small muted">${spec.some((r) => r[2] === "platts") ? "Angka S&amp;P Global Platts adalah spesifikasi acuan pasar untuk satu kelas (mis. Peak Downs, Low Vol PCI, kokas 62/60), bukan batas wajib; batubara lain bisa berbeda. " : ""}${spec.some((r) => r[2] === "kira") ? "Baris bersumber \"Perkiraan penyusun\" belum punya rujukan tunggal. " : ""}Metode ujinya ada di <a href="#ujilab">Uji laboratorium</a>.</p>` : `<p class="muted">Belum ada data mutu khas untuk produk ini. Lihat <a href="#ujilab">Uji laboratorium</a> untuk parameter yang umum diuji.</p>`}
      <h2 class="h-sec" id="fk-hs">Kode HS dan alasannya</h2>
      <div class="card">${chain.length ? `<ol class="fk-path">${chain.map((k) => `<li><a class="code-pill" href="#kode/${k}">${k.length === 2 ? "Bab " + k : k}</a> ${esc(D.hsDict[k])}</li>`).join("")}</ol>` : `<p><span class="code-pill">${esc(it.hs)}</span></p>`}
        <h5>Alasan</h5><p>${esc(it.h)}</p>
        ${steps.length ? `<h5>Proses yang mengubah pos</h5><ul class="tight small">${steps.map((st) => `<li><b>${esc(PR[st.pk].n)}</b>: ${esc(PR[st.pk].out)}</li>`).join("")}</ul>` : ""}</div>
      <h2 class="h-sec" id="fk-lanjut">Produk lanjutan</h2>
      ${down.size ? `<div class="fk-down-list">${[...down].map(([d, pk]) => `<div class="card bb-fk-down"><div class="chips-row">${chip(d)}</div><p class="small">${pk ? `lewat <button type="button" class="link-btn" data-proc="${pk}">${esc(PR[pk].n)}</button> · ` : ""}${esc(IT[d].d)}</p><a class="btn small" href="#fokus/${d}">Fokus ke produk ini →</a></div>`).join("")}</div>` : `<p class="muted">Di situs ini ${esc(it.n)} adalah produk akhir.</p>`}`;
    if (!quiet) requestAnimationFrame(() => { const o = $("#fkOut"); const r = o.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.6) o.scrollIntoView({ block: "start" }); });
  }

  /* =====================================================
     Katalog proses
     ===================================================== */
  function initProses() {
    const grid = $("#procGrid");
    grid.insertAdjacentHTML("beforebegin", clLegend());
    grid.innerHTML = Object.entries(PR).map(([k, p]) => {
      const io = procIO(k);
      return `<article class="card bb-proc" data-q="${esc(norm(p.n + " " + p.d + " " + p.out))}"><h3><button type="button" class="link-btn" data-proc="${k}">${esc(p.n)}</button></h3><span class="pt">${esc(p.t)}</span><p>${esc(p.d)}</p>
        <div class="bb-io"><div><b>Masuk</b><div class="chips-row">${io.ins.map(chip).join("")}</div></div><div><b>Keluar</b><div class="chips-row">${io.outs.map(chip).join("")}</div></div></div>
        <p class="bb-hsout"><b>Kode HS:</b> ${esc(p.out)}</p></article>`;
    }).join("");
    $("#procQ").addEventListener("input", (e) => { const q = norm(e.target.value); $$(".bb-proc", grid).forEach((c) => (c.hidden = q && !c.dataset.q.includes(q))); });
  }

  /* =====================================================
     Anatomi kode
     ===================================================== */
  function initHS() {
    const L = [["Bab", "27", "Bahan bakar mineral, minyak mineral dan produk penyulingannya", "#3d4148"], ["Pos", "27.01", "Batu bara; briket, ovoid dan bahan bakar padat semacam itu", "#b4560f"], ["Subpos", "2701.12", "Batu bara mengandung bitumen (Catatan Subpos 2)", "#6f4a9a"], ["Pos tarif AHTN", "2701.12.10", "Batu bara kokas (coking coal)", "#1f6b3a"]];
    $("#anatomy").innerHTML = `<p class="small muted">Contoh: coking coal</p><div class="anat-big"><span style="--c:${L[0][3]}">27</span><span style="--c:${L[1][3]}">01</span>.<span style="--c:${L[2][3]}">12</span>.<span style="--c:${L[3][3]}">10</span></div>
      <div class="anat">${L.map(([lv, cd, d, c]) => `<div style="--c:${c}"><span class="lv">${lv}</span><div class="cd">${cd}</div><p>${d}</p></div>`).join("")}</div>
      <p class="small muted" style="margin-top:10px">6 digit pertama sama di seluruh dunia (HS WCO). Digit 7–8 adalah perincian ASEAN (AHTN) yang dipakai BTKI.</p>`;
  }

  /* =====================================================
     Kalkulator subpos
     ===================================================== */
  const BTU = 1.8;
  function classify(o) {
    // o: {jenis, bentuk, M, A, V, S, Q, Mb, kokas}
    const r = { steps: [], warn: [] };
    const Mb = isFinite(o.Mb) && o.Mb !== null ? o.Mb : o.M;
    r.FC = 100 - (o.M + o.A + o.V);
    r.FCd = ((r.FC - 0.15 * o.S) / (100 - (o.M + 1.08 * o.A + 0.55 * o.S))) * 100;
    r.VMd = 100 - r.FCd;
    const f = (100 - Mb) / (100 - o.M);
    const Qm = o.Q * f, Am = o.A * f, Sm = o.S * f;
    r.Qm = Qm;
    r.Qmm = ((Qm - 27.78 * Sm) / (100 - (1.08 * Am + 0.55 * Sm))) * 100;
    r.MM = 1.08 * o.A + 0.55 * o.S;
    r.Mb = Mb;
    // peringkat ASTM D388
    const btu = r.Qmm * BTU;
    if (r.FCd >= 69) r.rank = r.FCd >= 98 ? "Meta-antrasit" : r.FCd >= 92 ? "Antrasit" : r.FCd >= 86 ? "Semi-antrasit" : r.FCd >= 78 ? "Bitumen volatil rendah" : "Bitumen volatil sedang";
    else r.rank = btu >= 14000 ? "Bitumen volatil tinggi A" : btu >= 13000 ? "Bitumen volatil tinggi B" : btu >= 11500 ? "Bitumen volatil tinggi C" : btu >= 10500 ? (o.kokas === "ya" ? "Bitumen volatil tinggi C (menggumpal)" : "Subbitumen A") : btu >= 9500 ? "Subbitumen B" : btu >= 8300 ? "Subbitumen C" : btu >= 6300 ? "Lignit A" : "Lignit B";
    const S = (cls, t) => r.steps.push([cls, t]);
    if (r.FC < 0) r.warn.push("Air + abu + zat terbang melebihi 100 %. Periksa kembali angka masukan.");
    if (o.jenis === "kok") { S("go", "Barang sudah dikarbonisasi penuh: bukan lagi batubara pos 27.01. Kokas dan semikokas masuk pos 27.04 (dari batubara 2704.00.10; dari lignit atau gambut 2704.00.20)."); r.code = "2704.00.10"; r.desc = "Kokas dan semi-kokas dari batu bara"; return r; }
    if (o.jenis === "gam") { S("go", "Gambut punya pos tersendiri: 27.03."); r.code = o.bentuk === "agl" ? "2703.00.20" : "2703.00.10"; r.desc = o.bentuk === "agl" ? "Gambut diaglomerasi" : "Gambut, tidak diaglomerasi"; return r; }
    if (o.jenis === "lig") {
      S("go", "Lignit punya pos tersendiri: 27.02 (tidak termasuk jet).");
      r.code = o.bentuk === "agl" ? "2702.20.00" : "2702.10.00"; r.desc = o.bentuk === "agl" ? "Lignit diaglomerasi" : "Lignit, tidak diaglomerasi";
      if (!/^Lignit/.test(r.rank)) r.warn.push(`Data yang dimasukkan menunjukkan peringkat ASTM "${r.rank}", bukan lignit. Pastikan bukti peringkat lignitnya.`);
      return r;
    }
    S("ok", "Barang adalah batubara (bukan lignit, gambut, atau kokas) → pos 27.01.");
    if (/^Lignit/.test(r.rank)) r.warn.push(`Menurut ASTM D388, angka ini setara "${r.rank}" (nilai kalori mmmf < 4.611 kkal/kg). Kaji apakah barang sebenarnya lignit (pos 27.02).`);
    if (o.bentuk === "agl") { S("go", "Diaglomerasi (briket, ovoid): subpos 2701.1x hanya untuk batubara yang tidak diaglomerasi → 2701.20.00."); r.code = "2701.20.00"; r.desc = "Briket, ovoid dan bahan bakar padat semacam itu dibuat dari batu bara"; return r; }
    S("ok", "Tidak diaglomerasi (dihaluskan maupun tidak) → kelompok 2701.1x.");
    if (r.VMd <= 14) { S("go", `Zat terbang dmmf ${fmt(r.VMd, 2)} % ≤ 14 % → antrasit (Catatan Subpos 1).`); r.code = "2701.11.00"; r.desc = "Antrasit"; if (o.kokas === "ya") r.warn.push("Antrasit tidak punya daya kokas berarti; klaim coking perlu ditelaah."); return r; }
    S("no", `Zat terbang dmmf ${fmt(r.VMd, 2)} % > 14 % → bukan antrasit.`);
    if (r.Qmm >= 5833) {
      S("ok", `Nilai kalori mmmf ${fmt(r.Qmm, 0)} kkal/kg ≥ 5.833 → batubara mengandung bitumen (Catatan Subpos 2), subpos 2701.12.`);
      if (o.kokas === "ya") { S("go", "Punya kemampuan mengokas yang dibuktikan → batu bara kokas 2701.12.10 (SEN AHTN)."); r.code = "2701.12.10"; r.desc = "Batu bara kokas (coking coal)"; }
      else { S("go", "Tidak diklaim/dibuktikan daya kokasnya → 2701.12.90 lain-lain."); r.code = "2701.12.90"; r.desc = "Batu bara mengandung bitumen: lain-lain"; }
      return r;
    }
    S("no", `Nilai kalori mmmf ${fmt(r.Qmm, 0)} kkal/kg < 5.833 → tidak memenuhi definisi batubara bitumen.`);
    S("go", "Bukan antrasit dan bukan bitumen → batu bara lainnya 2701.19.00.");
    r.code = "2701.19.00"; r.desc = "Batu bara lainnya";
    if (o.kokas === "ya") r.warn.push("Daya kokas diklaim, tetapi nilai kalori mmmf di bawah batas bitumen. Coking coal 2701.12.10 mensyaratkan barang lebih dulu memenuhi definisi batubara bitumen.");
    return r;
  }
  function initSubpos() {
    const PRE = {
      "Subbitumen Kalimantan": { M: 15, A: 5, V: 40, S: 0.3, Q: 5400, Mb: "", jenis: "bb", bentuk: "lepas", kokas: "tidak" },
      "Bitumen termal": { M: 6, A: 9, V: 36, S: 0.6, Q: 6600, Mb: "", jenis: "bb", bentuk: "lepas", kokas: "tidak" },
      "Coking coal": { M: 1.2, A: 9, V: 24, S: 0.5, Q: 7500, Mb: "", jenis: "bb", bentuk: "lepas", kokas: "ya" },
      "Antrasit": { M: 2, A: 10, V: 6, S: 0.6, Q: 7000, Mb: "", jenis: "bb", bentuk: "lepas", kokas: "tidak" },
      "Briket": { M: 8, A: 12, V: 35, S: 0.5, Q: 5800, Mb: "", jenis: "bb", bentuk: "agl", kokas: "tidak" }
    };
    const ids = { M: "cfM", A: "cfA", V: "cfV", S: "cfS", Q: "cfQ", Mb: "cfMb", jenis: "cfJenis", bentuk: "cfBentuk", kokas: "cfKokas" };
    $("#cfPresets").innerHTML = Object.keys(PRE).map((n) => `<button type="button" class="seg-btn" data-pre="${n}">${n}</button>`).join("");
    $("#cfPresets").addEventListener("click", (e) => { const b = e.target.closest("[data-pre]"); if (!b) return; const p = PRE[b.dataset.pre]; Object.entries(ids).forEach(([k, id]) => ($("#" + id).value = p[k])); $$("#cfPresets .seg-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); run(); });
    function read() { const v = (id) => parseFloat($("#" + id).value); const mb = $("#cfMb").value.trim(); return { M: v("cfM"), A: v("cfA"), V: v("cfV"), S: v("cfS") || 0, Q: v("cfQ"), Mb: mb === "" ? null : parseFloat(mb), jenis: $("#cfJenis").value, bentuk: $("#cfBentuk").value, kokas: $("#cfKokas").value }; }
    function run() {
      const o = read();
      if ([o.M, o.A, o.V, o.Q].some((x) => !isFinite(x))) { $("#cfOut").innerHTML = `<p class="muted">Isi IM, abu, zat terbang, dan nilai kalori.</p>`; return; }
      const r = classify(o);
      $("#cfOut").innerHTML = `<h3 class="h-card">Hasil</h3>
        <div class="res-code"><span class="cd">${esc(r.code)}</span><span class="ds">${esc(r.desc)}</span></div>
        <div class="res-num">
          <div><b>${fmt(r.FC, 2)} %</b><span>Karbon tetap, adb</span></div>
          <div><b>${fmt(r.VMd, 2)} %</b><span>Zat terbang, dmmf</span></div>
          <div><b>${fmt(r.FCd, 2)} %</b><span>Karbon tetap, dmmf</span></div>
          <div><b>${fmt(r.Qmm, 0)}</b><span>Nilai kalori mmmf, kkal/kg</span></div>
          <div><b>${fmt(r.Qmm * BTU, 0)}</b><span>idem, Btu/lb</span></div>
          <div><b>${fmt(r.MM, 2)} %</b><span>Bahan mineral (Parr), adb</span></div>
        </div>
        <p class="res-rank">Peringkat ASTM D388 (petunjuk): <b>${esc(r.rank)}</b>${r.Mb !== o.M ? ` · basis lembap memakai air lapisan ${fmt(r.Mb, 1)} %` : ""}</p>
        <ol class="res-steps">${r.steps.map(([c, t]) => `<li><span class="${c}">${c === "ok" ? "✓" : c === "no" ? "✗" : "→"}</span><span>${esc(t)}</span></li>`).join("")}</ol>
        ${r.warn.map((w) => `<div class="res-warn">${esc(w)}</div>`).join("")}
        <p style="margin-top:12px"><a class="btn small" href="#kode/${r.code}">Buka ${esc(r.code)} di Kamus HS</a></p>`;
    }
    $("#cfForm").addEventListener("input", run);
    $("#cfForm").addEventListener("change", run);
    run();
  }

  /* =====================================================
     Kamus HS
     ===================================================== */
  let selCode = null;
  function kamusLevel(k) { return k.length === 2 ? 0 : k.length === 5 && k.includes(".") && k.indexOf(".") === 2 ? 1 : k.length <= 7 ? 2 : 3; }
  function initKamus() {
    const keys = Object.keys(D.hsDict).sort((a, b) => a.replace(/\./g, "").localeCompare(b.replace(/\./g, "")) || a.length - b.length);
    const tree = $("#kTree");
    tree.innerHTML = keys.map((k) => { const n = itemsOfCode(k).length; return `<button type="button" class="bb-kt l${kamusLevel(k)}" data-code="${k}" data-q="${esc(norm(k + " " + D.hsDict[k]))}"><span class="k">${k.length === 2 ? "Bab " + k : k}</span><span class="d">${esc(D.hsDict[k])}</span><span class="n">${n || ""}</span></button>`; }).join("");
    tree.addEventListener("click", (e) => { const b = e.target.closest("[data-code]"); if (b) { history.replaceState(null, "", "#kode/" + b.dataset.code); selectCode(b.dataset.code, true); } });
    $("#kamusQ").addEventListener("input", (e) => { const q = norm(e.target.value.trim()).replace(/\s+/g, " "); $$(".bb-kt", tree).forEach((b) => (b.hidden = q && !b.dataset.q.includes(q) && !b.dataset.code.replace(/\./g, "").startsWith(q.replace(/\./g, "")))); });
    if (!selCode) selectCode("27.01", true);
  }
  function selectCode(k, quiet) {
    if (!inited.kamus) { inited.kamus = true; initKamus(); }
    if (!D.hsDict[k]) { const ch = hsChain(k); k = ch[ch.length - 1] || "27.01"; }
    selCode = k;
    $$("#kTree .bb-kt").forEach((b) => b.classList.toggle("sel", b.dataset.code === k));
    const its = itemsOfCode(k);
    const kids = Object.keys(D.hsDict).filter((x) => x !== k && hsChain(x).includes(k) && hsChain(x)[hsChain(x).indexOf(k) + 1] === x);
    const card = $("#kCard");
    card.innerHTML = `<div class="kc-code">${k.length === 2 ? "Bab " + k : k}</div><div class="kc-desc">${esc(D.hsDict[k])}</div>
      ${hsChain(k).length > 1 ? hsPathHtml(k) : ""}
      ${kids.length ? `<div class="kc-sec"><h4>Turunan kode</h4><div class="chips-row">${kids.map((x) => `<a class="code-pill" href="#kode/${x}">${x}</a>`).join("")}</div></div>` : ""}
      <div class="kc-sec"><h4>Produk di situs ini</h4>${its.length ? `<div class="chips-row">${its.map((it) => chip(it.id)).join("")}</div>` : `<p class="small muted">Tidak ada produk yang langsung masuk kode ini.</p>`}</div>
      ${its.length ? `<div class="kc-sec"><h4>Alasan singkat</h4><ul class="tight small">${its.slice(0, 8).map((it) => `<li><b>${esc(it.n)}</b>: ${esc(it.h)}</li>`).join("")}</ul></div>` : ""}`;
    linkify($$(".kc-sec ul", card)[0] || document.createElement("div"));
    const sel = $("#kTree .bb-kt.sel"); if (sel) sel.scrollIntoView({ block: "nearest" });
    if (!quiet && innerWidth < 960) card.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* =====================================================
     Tabel produk
     ===================================================== */
  function initTabel() {
    let fk = "all", q = "", sortHS = false;
    $("#tabSeg").innerHTML = [["all", "Semua"], ...Object.entries(CL).map(([k, c]) => [k, c.name.split(":")[0].split(" & ")[0]])].map(([k, n]) => `<button type="button" class="seg-btn" data-k="${k}" aria-pressed="${k === "all"}">${esc(n)}</button>`).join("");
    function draw() {
      let rows = Object.values(IT).filter((it) => (fk === "all" || it.k === fk) && (!q || norm(it.n + " " + it.a + " " + it.hs).includes(q)));
      if (sortHS) rows = rows.slice().sort((a, b) => a.hs.localeCompare(b.hs));
      $("#tabT").innerHTML = `<thead><tr><th>Produk</th><th>Klaster</th><th class="srt" data-sort>Kode HS ${sortHS ? "▲" : "↕"}</th><th>Alasan singkat</th></tr></thead><tbody>${rows.map((it) => `<tr><td><button type="button" class="link-btn pn" data-item="${it.id}">${esc(it.n)}</button><span class="pa">${esc(it.a)}</span></td><td class="small"><span class="cl-dot" style="${cvar(it.k)}"></span>${esc(CL[it.k].name)}</td><td>${hsPill(it.hs)}</td><td class="small">${esc(it.h)}</td></tr>`).join("")}</tbody>`;
    }
    $("#tabSeg").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; fk = b.dataset.k; $$("#tabSeg .seg-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); });
    $("#tabQ").addEventListener("input", (e) => { q = norm(e.target.value.trim()); draw(); });
    $("#tabT").addEventListener("click", (e) => { if (e.target.closest("[data-sort]")) { sortHS = !sortHS; draw(); } });
    draw();
  }

  /* =====================================================
     Uji lab
     ===================================================== */
  function initLab() {
    const KEY = ["Air lembab (IM)", "Kadar abu", "Zat terbang (VM)", "Belerang total (TS)", "Nilai kalori (GCV)", "CSN / FSI", "Fluiditas Gieseler", "Dilatasi"];
    function draw(q) {
      const rows = D.tests.filter((t) => !q || norm(t.join(" ")).includes(q));
      $("#labT").innerHTML = `<thead><tr><th>Uji</th><th>ASTM</th><th>ISO</th><th>Satuan / basis</th><th>Cara uji (alat, suhu)</th><th>Kenapa penting</th></tr></thead><tbody>${rows.map((t) => `<tr><td><b>${esc(t[0])}</b>${KEY.includes(t[0]) ? `<span class="lab-hs" title="Dipakai untuk penentuan subpos/pos tarif">HS</span>` : ""}</td><td class="mono small">${esc(t[1])}</td><td class="mono small">${esc(t[2])}</td><td class="small">${esc(t[3])}</td><td class="small">${esc(t[5] || "—")}</td><td class="small">${esc(t[4])}</td></tr>`).join("")}</tbody>`;
      linkify($("#labT tbody"));
    }
    $("#labQ").addEventListener("input", (e) => draw(norm(e.target.value.trim())));
    draw("");
  }

  /* =====================================================
     Konversi
     ===================================================== */
  function initKonversi() {
    function basis() {
      const x = parseFloat($("#cvX").value), from = $("#cvFrom").value, TM = parseFloat($("#cvTM").value), IM = parseFloat($("#cvIM").value), A = parseFloat($("#cvA").value);
      const k = { adb: 1, db: 100 / (100 - IM), ar: (100 - TM) / (100 - IM), daf: 100 / (100 - IM - A) };
      const adb = x / k[from];
      const L = { ar: "As received (ar)", adb: "Air dried (adb)", db: "Dry (db)", daf: "Dry ash free (daf)" };
      const ok = [x, TM, IM, A].every(isFinite) && TM < 100 && IM < 100 && IM + A < 100 && TM >= IM;
      $("#cvOut").innerHTML = ok ? `<table class="cv-table"><tbody>${Object.keys(L).map((b) => `<tr class="${b === from ? "from" : ""}"><td>${L[b]}</td><td class="v">${fmt(adb * k[b], 2)}</td></tr>`).join("")}</tbody></table>` : `<p class="res-warn">Periksa angka: TM harus ≥ IM, dan IM + abu &lt; 100.</p>`;
    }
    ["cvX", "cvFrom", "cvTM", "cvIM", "cvA"].forEach((id) => { $("#" + id).addEventListener("input", basis); $("#" + id).addEventListener("change", basis); });
    basis();
    const uK = $("#uK"), uM = $("#uM"), uB = $("#uB");
    const r = (v, d) => Math.round(v * 10 ** d) / 10 ** d;
    function from(src) {
      let k;
      if (src === "K") k = parseFloat(uK.value); else if (src === "M") k = parseFloat(uM.value) / 0.0041868; else k = parseFloat(uB.value) / 1.8;
      if (!isFinite(k)) return;
      if (src !== "K") uK.value = r(k, 0); if (src !== "M") uM.value = r(k * 0.0041868, 3); if (src !== "B") uB.value = r(k * 1.8, 0);
    }
    uK.addEventListener("input", () => from("K")); uM.addEventListener("input", () => from("M")); uB.addEventListener("input", () => from("B"));
    from("K");
    function nar() {
      const G = parseFloat($("#nG").value), T = parseFloat($("#nTM").value), H = parseFloat($("#nH").value);
      const N = G - 50.6 * H - 5.85 * T;
      $("#nOut").innerHTML = [G, T, H].every(isFinite) ? `<p class="nout">NAR ≈ <b>${fmt(N, 0)}</b> kkal/kg <span class="muted small">(selisih ${fmt(G - N, 0)} kkal/kg)</span></p>` : "";
    }
    ["nG", "nTM", "nH"].forEach((id) => $("#" + id).addEventListener("input", nar));
    nar();
  }

  /* =====================================================
     Latihan
     ===================================================== */
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b, d = 1) => Math.round((a + Math.random() * (b - a)) * 10 ** d) / 10 ** d;
  const KONSEP = [
    ["Batubara bitumen yang digiling menjadi serbuk halus diklasifikasikan ke…", ["Tetap pos 27.01, subpos mengikuti jenis batubaranya", "Pos 38.24 karena sudah diolah", "Pos 27.04 karena berubah bentuk", "Pos 25.30 sebagai bahan galian"], "EN 27.01: batubara dihaluskan maupun tidak tetap di pos 27.01."],
    ["Briket batubara masuk subpos…", ["2701.20.00", "2701.19.00", "2704.00.10", "2702.20.00"], "Briket, ovoid, dan bahan bakar padat semacam itu dari batubara → 2701.20.00."],
    ["Batas zat terbang antrasit menurut Catatan Subpos 1 Bab 27 adalah…", ["Tidak melebihi 14 %, bebas mineral dan kering", "Tidak melebihi 14 %, as received", "Kurang dari 10 %, air dried", "Tidak melebihi 31 %, dmmf"], "Antrasit: zat terbang ≤ 14 % pada keadaan bebas mineral, kering (dmmf)."],
    ["Batas nilai kalori batubara mengandung bitumen (2701.12) adalah…", ["≥ 5.833 kkal/kg, bebas mineral dan lembap", "≥ 6.000 kkal/kg GAR", "≥ 5.833 kkal/kg adb", "≥ 7.000 kkal/kg db"], "Catatan Subpos 2: ≥ 5.833 kkal/kg pada keadaan bebas mineral, lembap (mmmf), dan VM > 14 % dmmf."],
    ["Kokas yang dibuat dari batubara diklasifikasikan ke…", ["2704.00.10", "2701.12.10", "2708.20.00", "3801.10.00"], "Karbonisasi penuh mengubah pos: kokas dan semikokas dari batubara → 2704.00.10."],
    ["Jet (varietas lignit untuk perhiasan) masuk…", ["Pos 25.30", "Pos 27.02", "Pos 71.03", "Pos 27.01"], "Teks pos 27.02 mengecualikan jet; EN menempatkannya di pos 25.30."],
    ["Benzena murni yang diperoleh dari ter batubara masuk…", ["2902.20.00", "2707.10.00", "2706.00.00", "2711.21"], "Catatan 1 Bab 27: senyawa tunggal terdefinisi keluar dari Bab 27 → Bab 29."],
    ["Lignit yang dikeringkan (upgraded) masuk…", ["2702.10.00", "2701.19.00", "2704.00.20", "2702.20.00"], "EN 27.02: lignit tetap di pos ini walaupun didehidrasi; tidak diaglomerasi → 2702.10.00."],
    ["Slurry coal dengan sedikit surfaktan diklasifikasikan…", ["Tetap pos 27.01", "Pos 38.24 sebagai preparat", "Pos 27.10 sebagai minyak", "Pos 34.02 sebagai surfaktan"], "EN 27.01 secara tegas memasukkan slurry coal dengan sedikit zat pendispersi."],
    ["Minyak hasil pencairan batubara dengan konstituen non-aromatik dominan masuk…", ["Pos 27.10", "Pos 27.07", "Pos 27.06", "Pos 29.02"], "Catatan 2 Bab 27: minyak serupa dengan non-aromatik dominan, bagaimanapun diperoleh, masuk 27.10."],
    ["Briket yang dikarbonisasi ringan agar tidak berasap masuk…", ["2701.20.00", "2704.00.10", "2706.00.00", "3802.10.90"], "EN 27.01: briket yang dikarbonisasi agar tidak berasap tetap pos 27.01."],
    ["Pek kokas (pitch coke) diklasifikasikan ke…", ["2708.20.00", "2704.00.10", "2704.00.30", "3801.10.00"], "Kokas pek disebut di pos 27.08, bukan 27.04."],
    ["Amonium sulfat yang diperoleh dari gas oven kokas masuk…", ["Bab 31 (pupuk)", "Pos 27.05", "Pos 27.07", "Bab 28"], "Amonium sulfat → pupuk nitrogen pos 31.02, subpos 3102.21."],
    ["Karbon tetap pada analisis proksimat diperoleh dengan…", ["100 − (air + abu + zat terbang)", "Dibakar di muffle furnace", "Bom kalorimeter", "Analisator CHN"], "Karbon tetap dihitung sebagai selisih, bukan diukur langsung."],
    ["Top size adalah…", ["Ukuran ayakan yang diloloskan 95 % massa", "Ukuran partikel rata-rata", "Ukuran ayakan yang diloloskan 50 % massa", "Ukuran bongkah terbesar yang terlihat"], "Top size: ukuran partikel terbesar, setara ayakan yang diloloskan 95 % massa."],
    ["Pada rantai pengambilan contoh, penyimpangan terbesar biasanya terjadi di…", ["Tahap pengambilan inkremen (sampling primer)", "Penimbangan di laboratorium", "Penulisan CoA", "Konversi basis"], "Teori sampling Gy: bias tahap primer bisa sangat besar; karena itu sampling paling menentukan."],
    ["Pos tarif coking coal 2701.12.10 berasal dari…", ["Perincian ASEAN (AHTN) di tingkat 8 digit", "HS WCO 6 digit", "Catatan Bab 27", "ASTM D388"], "HS 6 digit hanya membedakan antrasit, bitumen, lainnya; coking coal adalah perincian AHTN."],
    ["Basis yang dipakai Catatan Subpos Bab 27 untuk zat terbang adalah…", ["Bebas mineral, kering (dmmf)", "As received (ar)", "Air dried (adb)", "Dry ash free (daf)"], "Zat terbang dinilai pada keadaan bebas mineral, kering."],
    ["Abu terbang dan abu dasar (FABA) PLTU masuk pos…", ["26.21", "27.01", "38.24", "68.06"], "Abu dari pembakaran → pos 26.21."],
    ["Metanol yang disintesis dari gas sintesis batubara masuk…", ["2905.11.00", "2705.00.00", "2707.50.00", "2710"], "Senyawa organik murni → Bab 29, metanol 2905.11.00."]
  ];
  function genQ(kind) {
    if (kind === "hs") {
      const pool = Object.values(IT).filter((it) => /^\d/.test(it.hs));
      const it = pool[Math.floor(Math.random() * pool.length)];
      const dg = (h) => h.replace(/[–-].*$/, "").replace(/\D/g, "");
      const rel = (a, b) => dg(a).startsWith(dg(b)) || dg(b).startsWith(dg(a));
      const others = shuffle([...new Set(pool.map((x) => x.hs))].filter((h) => !rel(h, it.hs))).slice(0, 3);
      return { kind: "Kode HS produk", q: `Kode HS yang paling tepat untuk <b>${esc(it.n)}</b> (${esc(it.a)}) adalah…`, opts: shuffle([it.hs, ...others]), ans: it.hs, ex: it.h };
    }
    if (kind === "istilah") {
      const g = D.glos[Math.floor(Math.random() * D.glos.length)];
      const same = D.glos.filter((x) => x !== g && x.c === g.c), rest = D.glos.filter((x) => x !== g && x.c !== g.c);
      const ds = shuffle(same).concat(shuffle(rest)).slice(0, 3).map((x) => x.d);
      return { kind: "Istilah · " + g.c, q: `Apa yang dimaksud dengan <b>${esc(g.t)}</b>?`, opts: shuffle([g.d, ...ds]), ans: g.d, ex: `${g.t}${g.a.length ? " (" + g.a.join(", ") + ")" : ""}: ${g.d}` };
    }
    if (kind === "hitung") {
      const t = ["a", "b", "c", "k"][Math.floor(Math.random() * 4)];
      let o;
      if (t === "a") o = { M: rnd(1, 4), A: rnd(5, 14), V: rnd(3, 9), S: rnd(0.3, 0.9, 2), Q: rnd(6600, 7400, 0) };
      else if (t === "b") o = { M: rnd(3, 9), A: rnd(5, 12), V: rnd(30, 40), S: rnd(0.3, 1, 2), Q: rnd(6300, 7100, 0) };
      else if (t === "c") o = { M: rnd(14, 24), A: rnd(2, 8), V: rnd(36, 44), S: rnd(0.1, 0.6, 2), Q: rnd(4300, 5300, 0) };
      else o = { M: rnd(0.8, 2), A: rnd(7, 10), V: rnd(20, 30), S: rnd(0.3, 0.8, 2), Q: rnd(7300, 7800, 0) };
      Object.assign(o, { jenis: "bb", bentuk: "lepas", kokas: t === "k" ? "ya" : "tidak", Mb: null });
      const r = classify(o);
      const opts = ["2701.11.00", "2701.12.10", "2701.12.90", "2701.19.00"];
      return { kind: "Hitungan subpos", data: `IM ${fmt(o.M, 1)} % · abu ${fmt(o.A, 1)} % · VM ${fmt(o.V, 1)} % · S ${fmt(o.S, 2)} % · GCV ${fmt(o.Q, 0)} kkal/kg (semua adb) · daya kokas: ${o.kokas === "ya" ? "dibuktikan ada" : "tidak ada"}`, q: "Batubara tidak diaglomerasi dengan CoA di atas masuk subpos…", opts, ans: r.code, ex: `VM dmmf = ${fmt(r.VMd, 2)} %, nilai kalori mmmf = ${fmt(r.Qmm, 0)} kkal/kg. ${r.steps.map((s) => s[1]).slice(-2).join(" ")}` };
    }
    const k = KONSEP[Math.floor(Math.random() * KONSEP.length)];
    return { kind: "Konsep", q: esc(k[0]), opts: shuffle(k[1]), ans: k[1][0], ex: k[2] };
  }
  function initLatihan() {
    const KINDS = [["campur", "Campuran"], ["konsep", "Konsep"], ["hs", "Kode HS produk"], ["hitung", "Hitungan subpos"], ["istilah", "Istilah"]];
    let kind = "campur", cur = null;
    const sc = store.get("bb-quiz", { b: 0, n: 0 });
    $("#qzSeg").innerHTML = KINDS.map(([k, n]) => `<button type="button" class="seg-btn" data-k="${k}" aria-pressed="${k === kind}">${n}</button>`).join("");
    const score = () => ($("#qzScore").textContent = sc.n ? `Benar ${sc.b} dari ${sc.n} (${Math.round((sc.b / sc.n) * 100)} %)` : "Belum ada jawaban");
    function next() {
      const k = kind === "campur" ? ["konsep", "hs", "hitung", "istilah", "konsep"][Math.floor(Math.random() * 5)] : kind;
      cur = genQ(k);
      $("#qzBox").innerHTML = `<p class="qz-kind">${esc(cur.kind)}</p>${cur.data ? `<div class="qz-data">${esc(cur.data)}</div>` : ""}<p class="qz-q">${cur.q}</p><div class="qz-opts">${cur.opts.map((o, i) => `<button type="button" class="qz-opt" data-i="${i}">${esc(o)}</button>`).join("")}</div><div id="qzEx"></div>`;
    }
    $("#qzBox").addEventListener("click", (e) => {
      const b = e.target.closest(".qz-opt");
      if (b && !b.disabled) {
        const ok = cur.opts[+b.dataset.i] === cur.ans;
        sc.n++; if (ok) sc.b++; store.set("bb-quiz", sc); score();
        $$(".qz-opt", $("#qzBox")).forEach((x) => { x.disabled = true; if (cur.opts[+x.dataset.i] === cur.ans) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        $("#qzEx").innerHTML = `<div class="qz-ex"><b>${ok ? "Benar." : "Belum tepat."}</b> ${esc(cur.ex)}</div><button type="button" class="btn primary qz-next">Soal berikutnya →</button>`;
        linkify($(".qz-ex", $("#qzBox")));
        return;
      }
      if (e.target.closest(".qz-next")) next();
    });
    $("#qzSeg").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; kind = b.dataset.k; $$("#qzSeg .seg-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); next(); });
    score(); next();
  }

  /* =====================================================
     Glosarium
     ===================================================== */
  window.GLOS_AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  function initGlos() {
    const cats = ["Semua", ...new Set(D.glos.map((g) => g.c))];
    let cat = "Semua", q = "";
    $("#glSeg").innerHTML = cats.map((c) => `<button type="button" class="seg-btn" data-c="${c}" aria-pressed="${c === cat}">${c}</button>`).join("");
    function draw() {
      const rows = D.glos.map((g, i) => ({ g, i })).filter(({ g }) => (cat === "Semua" || g.c === cat) && (!q || norm(g.t + " " + g.a.join(" ") + " " + g.d).includes(q))).sort((a, b) => a.g.t.localeCompare(b.g.t, "id"));
      const L = $("#glList");
      let last = "";
      const letter = (t) => { const L = norm(t).charAt(0).toUpperCase(); return /[A-Z]/.test(L) ? L : "#"; };
      L.innerHTML = rows.length ? rows.map(({ g, i }) => { const Lt = letter(g.t); const h = Lt !== last ? `<h3 class="glos-letter no-term" id="gl-${Lt}">${Lt}</h3>` : ""; last = Lt; return h + `<div class="gl-i" data-self="g:${i}"><dt>${esc(g.t)}${g.a.length ? `<small>${esc(g.a.join(" · "))}</small>` : ""}<span class="gl-c">${esc(g.c)}</span></dt><dd>${esc(g.d)}</dd></div>`; }).join("") : `<p class="muted">Tidak ada istilah yang cocok.</p>`;
      $$(".gl-i", L).forEach((el) => { const dd = $("dd", el); dd.dataset.selfTerm = el.dataset.self; linkify(dd); });
      document.dispatchEvent(new CustomEvent("pagechange", { detail: { id: "glosarium" } }));
    }
    $("#glSeg").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (!b) return; cat = b.dataset.c; $$("#glSeg .seg-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); });
    $("#glQ").addEventListener("input", (e) => { q = norm(e.target.value.trim()); draw(); });
    draw();
  }

  /* =====================================================
     Inisialisasi per bab
     ===================================================== */
  const INIT = {
    mindmap: initMind,
    pembentukan: () => { initKarbon(); initRank(); },
    mutu: initBasis,
    pohon: initPohon,
    proses: initProses,
    hs: initHS,
    subpos: initSubpos,
    kamus: initKamus,
    tabel: initTabel,
    ujilab: initLab,
    konversi: initKonversi,
    latihan: initLatihan,
    glosarium: initGlos,
    fokus: initFokus
  };
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const n = e.target.closest && e.target.closest("g[data-item], g[data-proc]");
    if (n) { e.preventDefault(); n.dataset.item ? openItem(n.dataset.item) : openProc(n.dataset.proc); }
  });
  $$("[data-src]").forEach((el) => { el.classList.add("no-term"); el.insertAdjacentHTML("afterbegin", `<b>Sumber:</b> ${srcRefs(el.dataset.src)}. `); });
  $("#srcList").innerHTML = Object.entries(SRC).map(([k, [l, full, url]]) => `<li id="src-${k}"><b>${esc(l)}</b>: ${esc(full)}${url ? ` <a href="${url}" target="_blank" rel="noopener">tautan</a>` : ""}</li>`).join("");
  watch($("#main")); watch(dBody);
  window.APP = { show, route, PAGE, ORDER, current: () => current };
  route();
})();

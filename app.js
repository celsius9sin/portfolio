"use strict";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;
const $ = (id) => document.getElementById(id);

/* Section order. `key` is the data.json field that must be non-empty for the section to show. */
const SECTIONS = [
  { id: "works", key: null, en: "SHOWCASE", title: "作品例" },
  { id: "strengths", key: "strengths", en: "BUFFS", title: "強み" },
  { id: "experience", key: "experience", en: "QUEST LOG", title: "経験領域" },
  { id: "agents", key: "agents", en: "PARTY", title: "使用AIエージェント", rail: "AIエージェント" },
  { id: "setup", key: "dev_setup", en: "SYSTEM MAP", title: "開発構成" },
  { id: "skills", key: "skills", en: "LOADOUT", title: "スキル" },
  { id: "certs", key: "certifications", en: "ACHIEVEMENTS", title: "資格" },
  { id: "principles", key: "principles", en: "RULES OF ENGAGEMENT", title: "開発の流儀" },
  { id: "learning", key: "learning", en: "NEXT STREAM", title: "学習中・取り組み中", rail: "取り組み中" }
];
const TIERS = ["MAIN WEAPON", "SIDEARM", "IN TRAINING"];
const AGENT_TIERS = { lead: "主力 // LEAD", support: "併用 // SUPPORT", trial: "試用 // TRIAL" };
const pad2 = (n) => String(n).padStart(2, "0");

/* Works are fixed site content (data.json is regenerated automatically, so they live here).
   wide: spans the full row. gallery: media are separate views (no arrow, equal heights). */
const WORKS = [
  {
    name: "Crowmaster's Whistle（カラス使いの指笛）",
    kind: "Steam 向けゲーム（Unity / 開発中）",
    wide: true,
    gallery: true,
    body: "一羽のカラスに硬貨の拾い方を教えるところから始まり、やがて街の空を覆う群れを自分の合図で動かすようになる、インクリメンタル × 育成 × 自動化のゲーム。影絵と夕日の縁取りに、足輪の赤と硬貨の金だけを差す画風です。8つの段階と終幕までの通しの流れ、8言語のローカライズ、Steam の実績・クラウドセーブまで実装しました。背景・音楽・効果音は別PCのローカルAIで作り、プレイ動画のレビューは Antigravity が担っています。",
    tech: ["Unity 6", "C#", "Steamworks.NET", "ローカルAI生成の背景・音楽", "8言語"],
    media: [
      { type: "video", src: "media/crow-highlight.mp4", poster: "media/crow-poster.jpg", w: 1280, h: 720, alt: "夕暮れの街で、電線に並んだカラスの群れが飛び立ち、空を覆っていくハイライト動画", cap: "ハイライト（10秒）" },
      { src: "media/crow-hud.jpg", w: 1280, h: 720, alt: "電線に何十羽ものカラスが並び、画面の右に強化の一覧、左上に所持金が出ているプレイ画面", cap: "プレイ画面" }
    ]
  },
  {
    name: "ARCATHERIA（アルカテリア）",
    kind: "Steam 向けゲーム（Unity / 開発中）",
    wide: true,
    gallery: true,
    body: "戦わない料理人が、料理でモンスターを仲間にし、10〜20体の群れを「ついてこい・突撃・下がれ」の号令で動かして旅するアクション。一体ずつ操作するのではなく、群れ全体への指揮の判断を楽しむ設計です。拠点での料理・配膳・かばん、遠征と戦闘、仲間の配合までを一通り遊べる形にしています。キービジュアルは Codex が生成し、テストは Unity の batchmode で無人実行しています。",
    tech: ["Unity 6", "C#", "UI Toolkit", "MCP for Unity", "Codex 生成のキービジュアル"],
    media: [
      { src: "media/arcatheria-key.jpg", w: 1400, h: 452, alt: "山と湖を見下ろす丘で、料理人の青年と2体のモンスターが並んで遠くを眺めるキービジュアル", cap: "キービジュアル" },
      { src: "media/arcatheria-battle.jpg", w: 1280, h: 720, alt: "料理人が20体の仲間の群れを率いて、円で示されたボスと向き合う戦闘画面。下に号令のボタンが3つ並ぶ", cap: "戦闘画面（仲間20体）" }
    ]
  },
  {
    name: "スマホの画面を歩く猫",
    kind: "Android アプリ",
    body: "スマホの画面を猫が歩き回り、昼寝をし、画面の端にぶら下がる。ホーム画面のアイコンやアプリのボタンにも飛び乗る、常駐型のオーバーレイアプリ。行動ロジックは Android に依存しない純 Kotlin の状態機械にして、テストで検証しています。通信は一切しません。",
    tech: ["Kotlin", "Android", "AccessibilityService", "AI生成スプライト"],
    media: [{ src: "media/cat-overlay-demo.gif", w: 420, h: 436, alt: "スマホのホーム画面の検索バーの上を、茶トラの猫が歩いているデモ" }]
  },
  {
    name: "1枚の絵から3Dキャラクターを作る",
    kind: "ローカルAI 3Dパイプライン",
    body: "1枚の2Dキャラクター絵から3Dモデルを作り、リグと歩きのアニメーションまで付けるパイプライン。画像生成と3D生成は、手元のGPUで動くローカルAIで行っています。Blender での形の修正やリギングなどの工程は、Claude Code に操作させて進めています。",
    tech: ["ComfyUI", "画像編集AI", "画像→3D生成", "Blender", "Claude Code"],
    media: [
      { src: "media/knight-2d.jpg", w: 600, h: 900, alt: "盾と剣を持つ女性騎士の2Dイラスト", cap: "2D 元絵" },
      { src: "media/knight-3d-walk.gif", w: 600, h: 760, alt: "同じ騎士の3Dモデルが歩くアニメーション", cap: "3D モデル" }
    ]
  }
];

/* ---------- DOM helpers ---------- */
function el(tag, opts = {}, children = []) {
  const node = document.createElement(tag);
  if (opts.cls) node.className = opts.cls;
  if (opts.id) node.id = opts.id;
  if (opts.text != null) node.textContent = opts.text;
  if (opts.i != null) node.style.setProperty("--i", opts.i);
  for (const [k, v] of Object.entries(opts.attrs || {})) node.setAttribute(k, v);
  for (const c of children) node.appendChild(c);
  return node;
}
const tags = (items, cls = "") => el("div", { cls: `tag-row ${cls}`.trim() }, items.map((t) => el("span", { text: t })));
const panel = (children) => el("div", { cls: "panel" }, [el("div", { cls: "inner" }, children)]);

function sectionHead(s) {
  const title = el("h2", { cls: "sec-title", text: s.title, attrs: { "data-scramble": s.title } });
  return el("div", { cls: "sec-head rv" }, [
    el("span", { cls: "sec-num", text: s.num, attrs: { "aria-hidden": "true" } }),
    el("div", {}, [el("span", { cls: "sec-en", text: s.en }), title])
  ]);
}
function section(s, body) {
  const node = el("section", { id: s.id, attrs: { "data-hud": `${s.num} // ${s.en}` } }, [sectionHead(s), body]);
  return node;
}

/* ---------- Renderers ---------- */
function renderHero(d) {
  const h1 = $("headline");
  const phrases = d.headline.split(/(?<=、)/);
  const key = "AIエージェント";
  h1.replaceChildren(...phrases.map((ph) => {
    const line = el("span", { cls: "ph" });
    const at = ph.indexOf(key);
    if (at < 0) { line.textContent = ph; return line; }
    line.append(ph.slice(0, at), el("em", { text: key }), ph.slice(at + key.length));
    return line;
  }));
  $("summary").textContent = d.summary;

  const skillCount = d.skills.reduce((n, s) => n + s.items.length, 0);
  const stats = [
    ["経験領域", d.experience.length],
    ["スキル", skillCount],
    ["開発の流儀", d.principles.length]
  ];
  $("stats").replaceChildren(...stats.map(([label, n]) =>
    el("div", { cls: "stat" }, [el("b", { text: "0", attrs: { "data-count": n } }), el("span", { text: label })])));

  $("heroCerts").replaceChildren(...(d.certifications || []).map((c) =>
    el("div", { cls: "cert" }, [
      el("span", { cls: "cert-label", text: "ACHIEVEMENT UNLOCKED" }),
      el("b", { text: c.name }),
      el("span", { cls: "cert-issuer", text: c.year ? `${c.issuer} · ${c.year}年取得` : c.issuer })
    ])));
}

function mediaNode(m) {
  if (m.type !== "video") {
    return el("img", { attrs: { src: m.src, width: m.w, height: m.h, alt: m.alt, loading: "lazy", decoding: "async" } });
  }
  const v = el("video", { attrs: { src: m.src, poster: m.poster, width: m.w, height: m.h, "aria-label": m.alt, muted: "", loop: "", playsinline: "", preload: "metadata" } });
  v.muted = true;
  if (reduceMotion) v.controls = true; else v.autoplay = true;
  return v;
}

function renderWorks() {
  const cards = WORKS.map((w, i) => {
    const figs = w.media.flatMap((m, j) => {
      const parts = [mediaNode(m)];
      if (m.cap) parts.push(el("figcaption", { text: m.cap }));
      const fig = el("figure", { cls: "work-fig" }, parts);
      if (w.gallery) { fig.style.flex = `${(m.w / m.h).toFixed(3)} 1 0`; return [fig]; }
      return j > 0 ? [el("span", { cls: "work-arrow", text: "→", attrs: { "aria-hidden": "true" } }), fig] : [fig];
    });
    return el("article", { cls: `work rv${w.wide ? " wide" : ""}`, i }, [panel([
      el("div", { cls: `work-media${w.gallery ? " gallery" : ""}` }, figs),
      el("span", { cls: "q-id", text: w.kind }),
      el("h3", { text: w.name }),
      el("p", { cls: "q-sum", text: w.body }),
      tags(w.tech, "hot")
    ])]);
  });
  return el("div", { cls: "works" }, cards);
}

function renderStrengths(d) {
  const items = d.strengths.map((s, i) =>
    el("div", { cls: "alert rv", i }, [panel([
      el("span", { cls: "alert-label", text: "BUFF UNLOCKED" }),
      el("h3", { text: s.title }),
      el("p", { text: s.body })
    ])]));
  return el("div", { cls: "alerts" }, items);
}

function renderExperience(d) {
  const quests = d.experience.map((e, i) =>
    el("article", { cls: "quest rv" }, [panel([
      el("div", { cls: "quest-inner" }, [
        el("div", {}, [
          el("span", { cls: "q-id", text: `Q-${String(i + 1).padStart(2, "0")}` }),
          el("h3", { text: e.area }),
          el("p", { cls: "q-sum", text: e.summary }),
          tags(e.tech, "hot")
        ]),
        el("ul", { cls: "q-points" }, e.points.map((p) => el("li", { text: p })))
      ])
    ])]));
  return el("div", { cls: "quests" }, quests);
}

function renderSkills(d) {
  const slots = d.skills.map((s, i) =>
    el("div", { cls: "slot rv", i, attrs: { "data-tier": String(i) } }, [panel([
      el("div", { cls: "slot-label", text: TIERS[i] || "SLOT" }),
      el("h3", { text: s.level }),
      tags(s.items)
    ])]));
  return el("div", { cls: "loadout" }, slots);
}

function renderPrinciples(d) {
  const rows = d.principles.map((p, i) =>
    el("div", { cls: "msg rv", i: Math.min(i, 4) }, [
      el("span", { cls: "msg-id", text: `#${String(i + 1).padStart(2, "0")}` }),
      el("div", {}, [el("strong", { text: p.title }), el("p", { text: p.body })])
    ]));
  return el("div", { cls: "rv" }, [panel([
    el("div", { cls: "chat-head" }, [el("i"), el("span", { text: "Pinned rules" })]),
    ...rows
  ])]);
}

function renderAgents(d) {
  const cards = d.agents.map((a, i) =>
    el("div", { cls: `agent tier-${a.tier} rv`, i }, [panel([
      el("div", { cls: "agent-top" }, [
        el("span", { cls: "slot-no", text: `SLOT ${pad2(i + 1)}` }),
        el("span", { cls: "tier-badge", text: AGENT_TIERS[a.tier] || a.tier })
      ]),
      el("h3", { text: a.name }),
      el("div", { cls: "vendor", text: a.vendor }),
      el("p", { cls: "agent-role", text: a.role }),
      ...(a.points && a.points.length ? [el("ul", { cls: "agent-points" }, a.points.map((p) => el("li", { text: p })))] : [])
    ])]));
  const note = d.agents_checked ? [el("p", { cls: "fine-print rv", text: `使用状況は ${d.agents_checked} 時点。「試用」は、継続運用ではなく試した範囲です。` })] : [];
  return el("div", {}, [el("div", { cls: "party" }, cards), ...note]);
}

function renderSetup(d) {
  const s = d.dev_setup;
  const g = s.diagram;
  const diagram = el("figure", { cls: "setup-map rv" }, [
    el("div", { cls: "setup-scroll" }, [el("img", { attrs: { src: g.src, width: g.w, height: g.h, alt: g.alt, loading: "lazy", decoding: "async" } })])
  ]);
  const tools = panel([
    el("div", { cls: "slot-label", text: "TOOLS // IDE" }),
    el("ul", { cls: "setup-list" }, s.tools.map((t) =>
      el("li", {}, [el("b", { text: t.name }), el("span", { cls: "setup-kind", text: t.kind }), el("p", { text: t.use })])))
  ]);
  const local = panel([
    el("div", { cls: "slot-label", text: "LOCAL AI // PC 2" }),
    el("ul", { cls: "setup-list" }, s.local_ai.map((a) =>
      el("li", {}, [el("b", { text: a.area }), el("span", { cls: "setup-kind", text: a.tools }), el("p", { text: a.use })]))),
    ...(s.hardware ? [el("p", { cls: "fine-print", text: s.hardware })] : [])
  ]);
  return el("div", {}, [
    el("p", { cls: "setup-sum rv", text: s.summary }),
    diagram,
    el("div", { cls: "setup-cols" }, [el("div", { cls: "rv" }, [tools]), el("div", { cls: "rv", i: 1 }, [local])]),
    ...(s.note ? [el("p", { cls: "fine-print rv", text: s.note })] : [])
  ]);
}

function renderCerts(d) {
  const rows = d.certifications.map((c) =>
    el("li", {}, [
      el("div", {}, [el("b", { text: c.full || c.name }), el("span", { cls: "cert-org", text: c.issuer })]),
      el("span", { cls: "cert-year", text: c.year ? `${c.year}年取得` : "" })
    ]));
  return el("div", { cls: "rv" }, [
    panel([el("ul", { cls: "certlist" }, rows)]),
    el("p", { cls: "fine-print", text: "取得済みの資格のみ掲載しています。" })
  ]);
}

function renderLearning(d) {
  const rows = d.learning.map((t) => el("li", {}, [el("b", { text: "NEXT ▶" }), el("span", { text: t })]));
  return el("div", { cls: "rv" }, [panel([el("ul", { cls: "next" }, rows)])]);
}

function renderRail(sections) {
  $("rail").replaceChildren(...sections.map((s) =>
    el("a", { attrs: { href: `#${s.id}`, "data-for": s.id } }, [el("b", { text: s.num }), el("span", { text: s.rail || s.title })])));
}

function renderTicker(d) {
  const words = d.skills.flatMap((s) => s.items);
  const one = words.flatMap((w) => [el("span", { text: w }), el("span", { text: "//" })]);
  const two = words.flatMap((w) => [el("span", { text: w }), el("span", { text: "//" })]);
  $("ticker").replaceChildren(...one, ...two);
}

function renderEnd(d) {
  const end = $("end");
  end.append(el("span", { text: "End of stream" }));
  const upd = el("span", { text: "最終更新 " }, [el("b", { text: d.updated_at })]);
  end.append(upd);
}

function render(d) {
  document.title = d.title;
  renderHero(d);
  const has = (v) => Array.isArray(v) ? v.length > 0 : !!v;
  const active = SECTIONS.filter((s) => !s.key || has(d[s.key])).map((s, i) => ({ ...s, num: pad2(i + 1) }));
  renderRail(active);
  renderTicker(d);
  const bodies = {
    works: renderWorks, strengths: renderStrengths, experience: renderExperience, agents: renderAgents, setup: renderSetup, skills: renderSkills,
    certs: renderCerts, principles: renderPrinciples, learning: renderLearning
  };
  $("sections").replaceChildren(...active.map((s) => section(s, bodies[s.id](d))));
  renderEnd(d);
}

/* ---------- Effects ---------- */
const GLYPHS = "▮▯<>/\\[]{}=+*#_01アイウエオカキクケコ";
function scramble(node, final, duration = 700) {
  if (reduceMotion) return;
  node.setAttribute("aria-label", final);
  const start = performance.now();
  (function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const fixed = Math.floor(p * final.length);
    let out = "";
    for (let i = 0; i < final.length; i++) {
      out += i < fixed || final[i] === " " ? final[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    node.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}

function countUp(node) {
  const to = Number(node.dataset.count);
  if (reduceMotion) { node.textContent = String(to); return; }
  const start = performance.now();
  (function tick(now) {
    const p = Math.min(1, (now - start) / 900);
    node.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}

function setupReveal() {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const n = e.target;
      n.classList.add("in");
      n.querySelectorAll("[data-scramble]").forEach((t) => scramble(t, t.dataset.scramble));
      n.querySelectorAll("[data-count]").forEach(countUp);
      io.unobserve(n);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".rv").forEach((n) => io.observe(n));
}

function setupActiveSection() {
  const secs = [...document.querySelectorAll("section[data-hud]")];
  let queued = false;
  const update = () => {
    queued = false;
    const mid = innerHeight * 0.45;
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top <= mid) cur = s;
    $("hudSection").textContent = cur.dataset.hud;
    document.querySelectorAll(".rail a").forEach((a) => a.classList.toggle("on", a.dataset.for === cur.id));
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* The scanner's hand spins on its own; grab it to turn it, and a fling keeps it spinning before it settles back. */
function setupScanner() {
  const sc = $("scanner");
  const hand = sc.querySelector(".sweep");
  const mode = $("scanMode");
  const base = reduceMotion ? 0 : 72; // deg per second (one turn every 5s)
  let ang = 0, vel = base, drag = false, last = 0, lastT = 0, prevT = performance.now();

  const angleAt = (e) => {
    const r = sc.querySelector("svg").getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90;
  };
  sc.addEventListener("pointerdown", (e) => {
    drag = true;
    sc.setPointerCapture(e.pointerId);
    sc.classList.add("dragging");
    mode.textContent = "MANUAL";
    last = angleAt(e); lastT = performance.now(); vel = 0;
  });
  sc.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const a = angleAt(e), now = performance.now();
    const d = ((a - last + 540) % 360) - 180;
    ang += d;
    vel = vel * 0.5 + (d / Math.max((now - lastT) / 1000, 0.008)) * 0.5;
    last = a; lastT = now;
  });
  const release = () => {
    if (!drag) return;
    drag = false;
    sc.classList.remove("dragging");
    if (performance.now() - lastT > 80) vel = 0; // held still before letting go
    vel = Math.max(-1800, Math.min(1800, vel));
  };
  sc.addEventListener("pointerup", release);
  sc.addEventListener("pointercancel", release);

  (function loop(now) {
    const dt = Math.min((now - prevT) / 1000, 0.05);
    prevT = now;
    if (!drag) {
      vel += (base - vel) * Math.min(1, dt * 1.2);
      ang += vel * dt;
      if (mode.textContent !== "AUTO" && Math.abs(vel - base) < 4) mode.textContent = "AUTO";
    }
    hand.style.transform = `rotate(${ang}deg)`;
    requestAnimationFrame(loop);
  })(prevT);
}

/* Header mail icon opens a small popover with the address and a copy icon. */
function setupMail() {
  const toggle = $("mailToggle");
  const pop = $("mailPop");
  const btn = $("copyMail");
  const status = $("copyStatus");
  const addr = $("mailAddr").textContent.trim();
  let timer = 0;

  const setOpen = (open) => {
    pop.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(pop.hidden));
  document.addEventListener("click", (e) => {
    if (!pop.hidden && !pop.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !pop.hidden) { setOpen(false); toggle.focus(); }
  });

  btn.addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(addr); ok = true; } catch (e) {
      // Fallback for browsers without the async clipboard API
      const ta = el("textarea", { attrs: { readonly: "" } });
      ta.value = addr; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
      ta.remove();
    }
    btn.classList.toggle("copied", ok);
    status.textContent = ok ? "コピーしました" : "コピーできませんでした。アドレスを選択してコピーしてください";
    clearTimeout(timer);
    timer = setTimeout(() => { btn.classList.remove("copied"); status.textContent = ""; }, 2000);
  });
}

function setupClock() {
  const t0 = Date.now();
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const s = Math.floor((Date.now() - t0) / 1000);
    $("clock").textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  tick();
  setInterval(tick, 1000);
}

function setupTilt() {
  if (reduceMotion || !finePointer) return;
  document.querySelectorAll(".panel").forEach((p) => {
    p.addEventListener("pointermove", (e) => {
      const r = p.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      p.style.setProperty("--mx", `${px * 100}%`);
      p.style.setProperty("--my", `${py * 100}%`);
      p.style.setProperty("--rx", `${(0.5 - py) * 3}deg`);
      p.style.setProperty("--ry", `${(px - 0.5) * 4}deg`);
    });
    p.addEventListener("pointerleave", () => {
      p.style.setProperty("--rx", "0deg");
      p.style.setProperty("--ry", "0deg");
    });
  });
}

function setupBackground() {
  const cv = $("bg");
  const ctx = cv.getContext("2d");
  let w = 0, h = 0, mx = 0.5, vpx = 0, t = 0, running = true;
  let streaks = [];
  const COLORS = ["25,243,255", "255,46,136", "252,238,10"];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    streaks = Array.from({ length: Math.max(8, Math.round(w / 90)) }, () => ({
      x: Math.random() * w, y: Math.random() * h * 0.62,
      len: 30 + Math.random() * 90, v: 0.4 + Math.random() * 1.4,
      c: COLORS[Math.floor(Math.random() * COLORS.length)], a: 0.12 + Math.random() * 0.3
    }));
    vpx = w / 2;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const hz = h * 0.62;
    vpx += ((w / 2 + (mx - 0.5) * w * 0.1) - vpx) * 0.05;

    const glow = ctx.createLinearGradient(0, hz - 140, 0, hz + 60);
    glow.addColorStop(0, "rgba(255,46,136,0)");
    glow.addColorStop(0.7, "rgba(255,46,136,0.10)");
    glow.addColorStop(1, "rgba(25,243,255,0.02)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, hz - 140, w, 200);

    for (const s of streaks) {
      ctx.fillStyle = `rgba(${s.c},${s.a})`;
      ctx.fillRect(s.x, s.y, 1.5, s.len);
      if (running && !reduceMotion) {
        s.y += s.v;
        if (s.y > hz) { s.y = -s.len; s.x = Math.random() * w; }
      }
    }

    ctx.lineWidth = 1;
    for (let i = -24; i <= 24; i++) {
      ctx.strokeStyle = "rgba(25,243,255,0.13)";
      ctx.beginPath();
      ctx.moveTo(vpx + i * 10, hz);
      ctx.lineTo(vpx + i * (w / 10), h);
      ctx.stroke();
    }
    const rows = 14;
    for (let k = 0; k < rows; k++) {
      const p = ((k + t) % rows) / rows;
      const y = hz + (h - hz) * p * p;
      ctx.strokeStyle = `rgba(25,243,255,${0.04 + 0.26 * p})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(252,238,10,0.2)";
    ctx.beginPath();
    ctx.moveTo(0, hz);
    ctx.lineTo(w, hz);
    ctx.stroke();
  }

  function loop() {
    if (running) { t += 0.012; draw(); }
    requestAnimationFrame(loop);
  }
  addEventListener("resize", () => { resize(); draw(); });
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth; });
  document.addEventListener("visibilitychange", () => { running = !document.hidden; });
  resize();
  draw();
  if (!reduceMotion) loop();
}

function setupBoot() {
  const boot = $("boot");
  const log = $("bootlog");
  const finish = () => {
    boot.classList.add("done");
    try { sessionStorage.setItem("booted", "1"); } catch (e) { /* storage may be blocked */ }
  };
  let seen = false;
  try { seen = sessionStorage.getItem("booted") === "1"; } catch (e) { /* ignore */ }
  if (reduceMotion || seen) { finish(); return; }

  const lines = [
    "> BOOT PORTFOLIO.EXE",
    "> LOAD PROFILE ........ <span class='ok'>OK</span>",
    "> SYNC SKILL TREE ..... <span class='ok'>OK</span>",
    "> CHECK LICENSES ...... <span class='ok'>OK</span>",
    "> STREAM .............. <span class='ok'>ONLINE</span>"
  ];
  let n = 0;
  const timer = setInterval(() => {
    log.innerHTML = lines.slice(0, ++n).join("\n") + "\n<span class='skip'>click to skip</span>";
    if (n >= lines.length) { clearInterval(timer); setTimeout(finish, 450); }
  }, 260);
  const skip = () => { clearInterval(timer); finish(); };
  boot.addEventListener("click", skip);
  addEventListener("keydown", skip, { once: true });
}

/* ---------- Start ---------- */
setupBoot();
setupBackground();
setupScanner();
setupMail();

fetch("data.json", { cache: "no-store" })
  .then((res) => res.json())
  .then((d) => {
    render(d);
    setupReveal();
    setupActiveSection();
    setupClock();
    setupTilt();
  })
  .catch(() => {
    $("error").hidden = false;
    $("boot").classList.add("done");
  });

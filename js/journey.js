/* journey.js — scroll-driven pinned scene: butter → knead → fold → shape → bake.
   Scroll progress (0..1) is read with requestAnimationFrame and mapped to stages. */
(function () {
  const STAGES = [
    { num: "01", word: "BUTTER", desc: "It starts here: a cold block of French-style butter. Everything good begins with butter." },
    { num: "02", word: "KNEAD", desc: "Flour, water, a little yeast. The dough is kneaded until it stretches without tearing." },
    { num: "03", word: "FOLD", desc: "Butter is wrapped in dough and folded again and again — lamination builds 27 flaky layers." },
    { num: "04", word: "ROLL & SHAPE", desc: "The sheet is rolled thin, cut into triangles and curled into the croissant shape." },
    { num: "05", word: "BAKE", desc: "Into a hot oven. The layers rise, the crust turns deep golden, and the kitchen smells like morning." }
  ];
  const track = document.getElementById("stageTrack");
  const pin = document.getElementById("stagePin");
  const bg = document.getElementById("stageBg");
  const glow = document.getElementById("ovenGlow");
  const copy = document.getElementById("stageCopy");
  const dots = document.getElementById("stageDots");
  const bar = document.getElementById("stageBar");
  const arts = ["artButter", "artDough", "artFold", "artShape", "artBake"].map((id) => document.getElementById(id));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // build copy + dots once
  copy.innerHTML = STAGES.map((s, i) =>
    '<p class="stage-num">STAGE ' + s.num + '</p><h2 class="stage-word" data-w="' + i + '">' + s.word + '</h2><p class="stage-desc" data-d="' + i + '">' + s.desc + '</p>').join("");
  dots.innerHTML = STAGES.map((s, i) =>
    '<li><button data-stage="' + i + '" aria-label="Go to stage ' + s.num + " " + s.word + '"></button></li>').join("");

  // background colours: cream warms up toward cocoa as we bake
  const BG_FROM = [250, 245, 234], BG_TO = [244, 214, 160];

  let current = -1;
  function setStage(i, progress) {
    if (i === current) return;
    current = i;
    arts.forEach((a, k) => a.classList.toggle("on", k === i));
    copy.querySelectorAll("[data-w]").forEach((el, k) => el.classList.toggle("on", k === i));
    copy.querySelectorAll("[data-d]").forEach((el, k) => el.classList.toggle("on", k === i));
    dots.querySelectorAll("button").forEach((b, k) => k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    const baking = i === 4;
    pin.classList.toggle("baking", baking);
    glow.style.opacity = baking ? String(Math.min(1, .4 + progress)) : "0";
    const t = baking ? 1 : (i === 3 ? .45 : 0);
    bg.style.backgroundColor = "rgb(" + BG_FROM.map((c, k) => Math.round(c + (BG_TO[k] - c) * t)).join(",") + ")";
  }

  function frame() {
    const rect = track.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const p = Math.min(1, Math.max(0, -rect.top / (total || 1))); // 0..1
    const i = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
    setStage(i, p);
    bar.style.width = (p * 100) + "%";
  }

  if (reduced) {
    // static fallback: show all stages stacked, all art visible in sequence
    arts.forEach((a, k) => { a.style.position = "relative"; a.classList.add("on"); a.style.opacity = "1"; a.style.transform = "none"; });
    setStage(0, 0);
    copy.querySelectorAll(".stage-word,.stage-desc").forEach((el) => el.classList.add("on"));
    // rebuild copy to list all stages as text
    copy.innerHTML = STAGES.map((s) =>
      '<p class="stage-num">STAGE ' + s.num + '</p><h2 class="stage-word on">' + s.word + '</h2><p class="stage-desc on">' + s.desc + '</p>').join("");
  } else {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();
  }

  // dots jump to a stage (scroll to the matching point of the track)
  dots.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    const i = Number(b.dataset.stage);
    const top = track.getBoundingClientRect().top + window.scrollY;
    const seg = (track.offsetHeight - window.innerHeight) / STAGES.length;
    window.scrollTo({ top: top + seg * i + seg * 0.5, behavior: reduced ? "auto" : "smooth" });
  }));
})();
// Many Hats, One Job (Ported from deckerj.com #what / craftTrack, scoped to #page-container)
export function initManyHats() {
  const track = document.getElementById("craftTrack");
  const pin = document.getElementById("craftPin");
  const fbody = document.getElementById("fbody");
  const scroller = document.getElementById("page-container");
  if (!track || !pin || !fbody) return;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  const NOTES = [
    ["Board", "Activation is down 4.8% QoQ. What do we do?", [5, 7], [21.5, 43], "+6.1%", "activation, next quarter"],
    ["CFO", "Where is my money? is 40% of support tickets.", [58, 6], [96, 36], "-38%", "of those tickets"],
    ["Product", "New launch in Q3. Same app, zero bloat.", [66, 36], [15, 37], "Q3", "shipped on time, 0 forks"],
    ["CEO", "Users churn right after their first transfer.", [24, 38], [96, 92], "+11%", "D30 retention"],
    ["Data", "Users who see the trend return 2x more often.", [7, 68], [51, 61], "2.3x", "weekly returning users"],
    ["Mobile", "Three regions, one clean responsive system.", [52, 70], [82, 5], "3 -> 1", "unified design system"],
  ];

  const NOISE = [
    ["IV", "#111111", "Investor", "Can we add AI? Everyone has AI.", [36, -6]],
    ["SA", "#f76b15", "Sales", "Big client wants a custom dashboard by Monday.", [78, 16]],
    ["MK", "#e5484d", "Marketing", "A competitor launched a new page. Copy it?", [-6, 28]],
    ["GR", "#30a46c", "Growth", "Popup with a limited offer on every page.", [40, 22]],
    ["BD", "#8e4ec6", "Partnerships", "Partner wants their logo everywhere.", [82, 54]],
    ["PM", "#0091ff", "PM", "Ship by Friday. This Friday.", [30, 57]],
    ["OP", "#6e56cf", "Ops", "Just one more onboarding step. Only one.", [-4, 50]],
    ["EN", "#12a594", "Eng lead", "Rewrite it in a new framework first?", [62, 88]],
    ["EX", "#5b5bd6", "Exec", "Do we really need research for this?", [14, 90]],
    ["RS", "#d6409f", "Regional", "Can our market get its own version?", [86, 84]],
    ["LG", "#a0a09a", "Legal", "Add a 12-point disclaimer above the fold.", [46, 43]],
  ];

  const IC = {
    home: '<path d="M3.5 10.5 12 3.8l8.5 6.7"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-5.5h4V20"/>',
    pay: '<path d="M7 4 3.5 7.5 7 11"/><path d="M3.5 7.5h13"/><path d="m17 13 3.5 3.5L17 20"/><path d="M20.5 16.5h-13"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h4"/>',
    chart: '<path d="M4 20h16"/><path d="M7 16v-4M12 16V7M17 16v-6"/>',
    invest: '<path d="m3.5 16.5 5.5-5.5 4 4 7.5-7.5"/><path d="M15 7.5h5.5V13"/>',
    gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>',
    bell: '<path d="M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 1.5h-14z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    send: '<path d="M7 17 17 7"/><path d="M8.5 7H17v8.5"/>',
    conv: '<path d="M7 4 3.5 7.5 7 11"/><path d="M3.5 7.5h13"/><path d="m17 13 3.5 3.5L17 20"/><path d="M20.5 16.5h-13"/>',
    check: '<path d="m6 12.5 4 4 8-9"/>',
    repeat: '<path d="m17 3 3.5 3.5L17 10"/><path d="M3.5 12v-1A4.5 4.5 0 0 1 8 6.5h12.5"/><path d="m7 21-3.5-3.5L7 14"/><path d="M20.5 12v1a4.5 4.5 0 0 1-4.5 4.5H3.5"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>',
    spark: '<path d="M12 4v4M12 16v4M4 12h4M16 12h4"/><path d="m7 7 2 2M15 15l2 2M17 7l-2 2M9 15l-2 2"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M4 13h16M12 9v11"/><path d="M12 9c-2-4-6-3-5 0M12 9c2-4 6-3 5 0"/>',
    more: '<circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="12" r="1" fill="currentColor"/>',
  };
  const ic = (n, c = "") => `<svg class="f-ic ${c}" viewBox="0 0 24 24">${IC[n]}</svg>`;

  const FLAG = {
    gh: '<rect width="28" height="9.3" fill="#cf0921"/><rect y="9.3" width="28" height="9.4" fill="#fcd20f"/><rect y="18.7" width="28" height="9.3" fill="#006b3f"/><path d="M14 10.6l1 2.6h2.7l-2.2 1.6.8 2.6-2.3-1.6-2.3 1.6.8-2.6-2.2-1.6H13z" fill="#111"/>',
    us: '<rect width="28" height="28" fill="#fff"/>' + [0, 2, 4, 6, 8, 10, 12].map((k) => `<rect y="${k * 2.154}" width="28" height="2.154" fill="#d62a3a"/>`).join("") + '<rect width="14" height="15.1" fill="#21307a"/>',
    eu: '<rect width="28" height="28" fill="#2341b8"/>' + [...Array(12)].map((_, k) => `<circle cx="${(14 + 6.6 * Math.cos((k * Math.PI) / 6)).toFixed(2)}" cy="${(14 + 6.6 * Math.sin((k * Math.PI) / 6)).toFixed(2)}" r="1.15" fill="#ffd23f"/>`).join(""),
    uk: '<rect width="28" height="28" fill="#21307a"/><path d="M0 0 28 28M28 0 0 28" stroke="#fff" stroke-width="5"/><path d="M0 0 28 28M28 0 0 28" stroke="#d62a3a" stroke-width="1.6"/><path d="M14 0v28M0 14h28" stroke="#fff" stroke-width="7"/><path d="M14 0v28M0 14h28" stroke="#d62a3a" stroke-width="4"/>',
  };
  const flag = (k) => `<span class="f-flag f-b"><svg viewBox="0 0 28 28">${FLAG[k]}</svg></span>`;
  const BARS = [62, 88, 54, 96, 72, 118, 84, 66, 104, 58, 78, 48];
  const MON = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

  const SCREEN = `
    <aside class="f-side"><div class="f-logo"><svg class="f-mark f-b" viewBox="0 0 24 24"><rect width="24" height="24" rx="7" fill="#0f0f10"/><path d="M7 18V12a5 5 0 0 1 10 0v6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="12.6" r="1.7" fill="#fff"/></svg><span class="f-x">Studio404</span></div>
      <div class="f-nav f-on f-b">${ic("home")}<span class="f-x">Overview</span></div><div class="f-nav">${ic("pay")}<span class="f-x">Transfers</span></div><div class="f-nav">${ic("card")}<span class="f-x">Cards</span></div>
      <div class="f-nav">${ic("chart")}<span class="f-x">Insights</span></div><div class="f-nav">${ic("invest")}<span class="f-x">Growth</span><em class="f-b">New</em></div>
      <div class="f-foot2"><div class="f-nav">${ic("gear")}<span class="f-x">Settings</span></div><div class="f-me"><span class="f-av f-b">H4</span><span><b class="f-x">Hanniel</b><small class="f-x">Accra · GH</small></span></div></div></aside>
    <header class="f-top"><div class="f-hi"><span class="f-x">Good morning, Hanniel</span><small><span class="f-x">Here is how the product is performing today.</span></small></div>
      <div class="f-search f-b">${ic("search")}<span class="f-x">Search</span><kbd>Ctrl K</kbd></div>
      <div class="f-reg f-b"><span class="f-on">GH</span><span>US</span><span>EU</span></div><span class="f-iconbtn f-b">${ic("bell")}<i></i></span></header>
    <div class="f-grid">${"<i></i>".repeat(12)}</div>
    <span class="f-spec" style="left:236px;top:72px">Card · 560 × 228 · r20</span>
    <span class="f-spec" style="left:470px;top:150px">Display 46 / tabular</span>
    <span class="f-spec" style="left:540px;top:288px">Primary action</span>
    <span class="f-spec" style="left:812px;top:72px">Status, not a spinner</span>
    <span class="f-spec" style="left:236px;top:316px">Trend over number</span>
    <i class="f-red" style="left:792px;top:200px;width:16px"><span>16</span></i>
    <section class="f-card f-b" style="left:232px;top:88px;width:560px;height:228px"><div class="f-lab f-x">Total balance</div>
      <div class="f-big"><span class="f-x">$48,213<small>.07</small></span></div><div class="f-up f-x">↑ $1,184.20 · 2.5% this month</div>
      <div class="f-chips"><span class="f-chip f-on f-b">USD</span><span class="f-chip f-b">GHS</span><span class="f-chip f-b">EUR</span></div>
      <svg class="f-spark" viewBox="0 0 180 56"><path d="M0 46 C 20 44, 30 38, 45 40 S 70 30, 90 32 S 120 18, 140 20 S 165 8, 180 6" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/></svg>
      <div class="f-trust"><span class="f-x">${ic("shield")}Protected &amp; verified</span><span class="f-x">${ic("clock")}Instant payout, zero hidden fees</span></div>
      <div class="f-acts"><span class="f-btn2 f-pri f-b">${ic("plus")}Add funds</span><span class="f-btn2 f-b">${ic("send")}Send</span><span class="f-btn2 f-b">${ic("conv")}Convert</span></div></section>
    <section class="f-card f-b" style="left:808px;top:88px;width:360px;height:228px"><div class="f-tw"><span class="f-av f-b" style="background:#ffe9dc;color:#b4501f">TC</span><div><b class="f-x">To @TheChubbitz</b><span class="f-x">Launch · Milestone 02</span></div>${ic("more", "f-mr")}</div>
      <div class="f-amt"><span class="f-x">$2,400.00</span></div>
      <div class="f-track"><div class="f-st f-ok"><i>${ic("check")}</i><span class="f-x">Brief</span></div><div class="f-st f-ok"><i>${ic("check")}</i><span class="f-x">Design</span></div><div class="f-st f-now"><i></i><span class="f-x">In build</span></div><div class="f-st"><i></i><span class="f-x">Live</span></div></div>
      <div class="f-eta"><span class="f-x">Ships <b>today, 4:30 PM</b> · on schedule</span></div><div class="f-notify"><span class="f-x">${ic("bell")}Live preview · 60fps verified</span></div></section>
    <section class="f-card f-b" style="left:232px;top:332px;width:560px;height:316px"><div class="f-lab f-x">Engagement this month</div>
      <div class="f-seg2 f-b"><span>Week</span><span class="f-on">Month</span><span>Year</span></div>
      <div class="f-mid"><span class="f-x">24.8k</span></div><div class="f-down f-x"><b>↑ 18%</b> vs. last month</div><span class="f-insight f-b">${ic("spark")}Retention +11% after redesign</span>
      <svg class="f-ch" viewBox="0 0 512 130" preserveAspectRatio="none">
        <g stroke="#f0f0ed" stroke-width="1">${[10, 50, 90, 129].map((y) => `<path d="M0 ${y}H512"/>`).join("")}</g>
        <g fill="#eceefe">${BARS.map((h, i) => `<rect x="${i * 43 + 6}" y="${130 - h}" width="28" height="${h}" rx="6"/>`).join("")}</g>
        <rect x="${11 * 43 + 6}" y="${130 - BARS[11]}" width="28" height="${BARS[11]}" rx="6" fill="#3b5bdb"/>
        <path d="M20 66 C 60 58, 90 46, 134 60 S 220 36, 262 46 S 350 72, 390 64 S 470 86, 496 88" fill="none" stroke="#0f0f10" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/></svg>
      <div class="f-mon">${MON.map((m) => `<span>${m}</span>`).join("")}</div></section>
    <section class="f-card f-acc f-b" style="left:808px;top:332px;width:360px;height:158px"><div class="f-hd"><span class="f-lab f-x">Regions</span><span class="f-link f-x">View all</span></div>
      <div class="f-row">${flag("gh")}<b class="f-x">Ghana · Cedi</b><span class="f-x">GHS 18,400</span></div>
      <div class="f-row">${flag("us")}<b class="f-x">US Dollar</b><span class="f-x">$31,420.18</span></div>
      <div class="f-row">${flag("eu")}<b class="f-x">Euro</b><span class="f-x">€9,880.40</span></div>
      <div class="f-row">${flag("uk")}<b class="f-x">British Pound</b><span class="f-x">£5,112.73</span></div></section>
    <section class="f-card f-nudge f-b" style="left:808px;top:506px;width:360px;height:142px"><span class="f-rep">${ic("repeat")}</span><div class="f-lab f-x">${ic("gift")} Smart recurring flow</div>
      <p><span class="f-x">Automate transfers on the 1st.</span></p><span class="f-btn2 f-b">Set up recurring</span></section>`;

  const CAPS = [
    (n) => `<b>Listen.</b> ${n} asks from every angle. Only some of them actually move the numbers.`,
    () => "<b>Think.</b> Cut the noise. Focus on clarity, flow, and what makes people stay.",
    () => "<b>Design &amp; code.</b> One cohesive interface that answers all six. Designed and built by hand.",
    () => "<b>Ship.</b> Reviewed, tuned, and merged into production.",
    () => "<b>Measure.</b> Every design decision comes back as a real outcome.",
  ];

  const notesEl = document.getElementById("notes");
  const pinsEl = document.getElementById("pins");
  const badge = document.getElementById("fbadge");
  const wf = document.getElementById("scrWf");
  const fin = document.getElementById("fin");
  const scan = document.getElementById("scan");
  const cap = document.getElementById("cap");
  const hint = document.getElementById("fhint");
  const linksSvg = document.getElementById("linksSvg");
  const frameEl = document.getElementById("frame");
  const prEl = document.getElementById("pr");
  const mergedEl = document.getElementById("merged");

  if (!notesEl || !pinsEl || !wf || !fin) return;

  const sig = NOTES.map(([who, txt, lp, pp, num, what], i) => {
    const n = document.createElement("div");
    n.className = "mh-paper note";
    n.style.setProperty("--rot", (i % 2 ? 2.5 : -3) + "deg");
    n.innerHTML = `<small>${who}</small><span class="ntx"><span>${txt}</span></span><span class="nres"><span><b>${num}</b>${what}</span></span>`;
    notesEl.appendChild(n);

    const p = document.createElement("span");
    p.className = "cpin" + (pp[0] > 70 ? " l" : "");
    p.innerHTML = `✓<em>${txt}</em>`;
    p.style.left = pp[0] + "%";
    p.style.top = pp[1] + "%";
    pinsEl.appendChild(p);
    return { n, p, lp, pp, side: i % 2, link: null };
  });

  const noise = NOISE.map(([ini, c, who, txt, lp], j) => {
    const n = document.createElement("div");
    n.className = "bub" + (j >= 5 ? " mx" : "");
    n.style.setProperty("--c", c);
    n.innerHTML = `<i>${ini}</i><span><b>${who}</b>${txt}</span>`;
    notesEl.appendChild(n);
    return { n, lp, rot: ((j % 3) - 1) * 4 + (j % 2 ? 2 : -2), fall: (j % 2 ? 1 : -1) * (18 + j * 3) };
  });

  const order = [];
  for (let k = 0; k < Math.max(sig.length, noise.length); k++) {
    if (noise[k]) order.push(noise[k]);
    if (sig[k]) order.push(sig[k]);
  }
  order.forEach((o, k) => {
    o.k = k;
  });

  wf.innerHTML = fin.innerHTML = SCREEN;
  const fit = () => {
    const k = fbody.clientWidth / 1200;
    wf.style.setProperty("--k", k);
    fin.style.setProperty("--k", k);
  };
  fit();
  window.addEventListener("resize", fit, { passive: true });

  const wires = [...wf.querySelectorAll(".f-b, .f-x, svg.f-ch, .f-spec, .f-red, .f-grid")];
  const si = [...document.querySelectorAll("#steps .si")];
  const bars = [...document.querySelectorAll("#steps .bar b")];
  const CUT = [0, 0.15, 0.32, 0.66, 0.82, 1];
  const STOP = [0.115, 0.3, 0.64, 0.79, 0.975];
  const MOBP = [[3, 4], [51, 11], [3, 36], [51, 43], [10, 69]];

  si.forEach((b, i) => {
    b.addEventListener("click", () => {
      if (!scroller) return;
      const r = track.getBoundingClientRect();
      const topInScroller = r.top + scroller.scrollTop;
      const targetY = topInScroller + (track.offsetHeight - window.innerHeight) * STOP[i];
      if (window.hannielLenis) {
        window.hannielLenis.scrollTo(targetY);
      } else {
        scroller.scrollTo({ top: targetY, behavior: "smooth" });
      }
    });
  });

  let capKey = "";

  function renderProgress(P, rawTop, span) {
    const VH = window.innerHeight;
    const A = seg((-rawTop + VH * 0.55) / span, 0, 0.2);
    const TH = seg(P, CUT[1], CUT[2]);
    const T = TH * 0.82;
    const D = seg(P, 0.32, 0.49);
    const S = seg(P, 0.49, 0.66);
    const SH = seg(P, CUT[3], CUT[4]);
    const R2 = seg(P, CUT[4], 0.97);

    let phase = 0;
    while (phase < 4 && P >= CUT[phase + 1]) phase++;
    si.forEach((e, i) => {
      const on = i === phase;
      e.classList.toggle("on", on);
      if (on) e.setAttribute("aria-current", "step");
      else e.removeAttribute("aria-current");
    });
    bars.forEach((b, i) => b.style.setProperty("--f", seg(P, i ? CUT[i] : 0.02, CUT[i + 1])));

    const pr = pin.getBoundingClientRect();
    const br = fbody.getBoundingClientRect();
    const fx = br.left - pr.left;
    const fy = br.top - pr.top;
    const fw = br.width;
    const fh = br.height;
    const gut = br.left - pr.left;
    const N = order.length;
    let arrived = 0;
    let dropped = 0;
    const mob = window.innerWidth < 701;
    const capR = cap.getBoundingClientRect();
    const zt = fy + fh + 12;
    const zb = capR.top - pr.top - 10;
    const gw = (pr.width - 32 - 8) / 2;
    const rh = Math.max(54, (zb - zt) / 3);

    noise.forEach((o, j) => {
      const a = easeIO(seg(A, (o.k / N) * 0.78, (o.k / N) * 0.78 + 0.2));
      if (a > 0.5) arrived++;
      const x = seg(T, 0.02 + j * 0.035, 0.12 + j * 0.035);
      const f = seg(T, 0.1 + j * 0.035, 0.42 + j * 0.035);
      const fe = f * f;
      if (f > 0.5) dropped++;
      const mp = (mob && MOBP[j]) || o.lp;
      const lx = fx + (fw * mp[0]) / 100;
      const ly = fy + (fh * mp[1]) / 100;
      o.n.style.setProperty("--x", x.toFixed(3));
      o.n.style.opacity = a * (1 - fe);
      o.n.style.transform = `translate3d(${(lx + o.fall * fe * 3).toFixed(1)}px,${(ly + (1 - a) * -26 + fe * fh * 1.1).toFixed(1)}px,0) rotate(${(o.rot + o.fall * fe).toFixed(1)}deg) scale(${(0.9 + 0.1 * a).toFixed(3)})`;
    });

    sig.forEach((o, i) => {
      const a = easeIO(seg(A, (o.k / N) * 0.78, (o.k / N) * 0.78 + 0.2));
      if (a > 0.5) arrived++;
      const t = easeIO(seg(TH, 0.3, 0.78));
      const lx = fx + (fw * o.lp[0]) / 100;
      const ly = fy + (fh * o.lp[1]) / 100;
      const nw = o.n.offsetWidth || 170;
      const out = gut > nw + 36;
      const ax = out ? (o.side ? fx + fw + 24 : fx - nw - 24) : o.side ? fx + fw - nw - 12 : fx + 12;
      const ay = fy + 16 + i * Math.min(72, fh / 6.3);
      const px = fx + (fw * o.pp[0]) / 100;
      const py = fy + (fh * o.pp[1]) / 100;
      const x = lx + (ax - lx) * t;
      const y = ly + (ay - ly) * t;
      const g = easeIO(seg(R2, 0.15 + i * 0.08, 0.5 + i * 0.08));
      const tx = o.n.querySelector(".ntx");

      if (mob) {
        const gx2 = 16 + (i % 2) * (gw + 8);
        const gy2 = zt + Math.floor(i / 2) * rh;
        tx.style.gridTemplateRows = 1 - g + "fr";
        tx.style.opacity = 1 - g;
        o.n.style.width = gw + "px";
        o.n.style.height = rh - 8 + "px";
        o.n.style.opacity = a;
        o.n.style.transform = `translate3d(${gx2.toFixed(1)}px,${(gy2 + (1 - a) * 24).toFixed(1)}px,0) rotate(${i % 2 ? 1.2 : -1.4}deg) scale(${(0.9 + 0.1 * a).toFixed(3)})`;
      } else {
        o.n.style.width = o.n.style.height = "";
        tx.style.gridTemplateRows = tx.style.opacity = "";
        o.n.style.opacity = a * (out ? 1 : 1 - 0.65 * t);
        o.n.style.transform = `translate3d(${x.toFixed(1)}px,${(y + (1 - a) * 30).toFixed(1)}px,0) rotate(${o.side ? 2.5 : -3}deg) scale(${((1 - 0.12 * t) * (0.85 + 0.15 * a)).toFixed(3)})`;
      }
      o.p.style.display = "none";
      const nr = o.n.querySelector(".nres");
      nr.style.gridTemplateRows = g + "fr";
      nr.style.opacity = g;
      o.link = [out, o.side, x, y, nw, px, py, easeIO(seg(S, 0.5 + i * 0.04, 0.78 + i * 0.04))];
    });

    const open = arrived - dropped;
    const shipped = SH > 0.65;
    if (badge) {
      badge.textContent = shipped ? "0 open · shipped ✓" : phase >= 2 ? "6 that matter" : phase === 0 ? `${arrived} new requests` : `${open} that matter`;
      badge.className = "fbadge" + (shipped ? " f-ok" : phase ? " f-mid" : "");
      badge.style.visibility = arrived ? "visible" : "hidden";
    }

    const key = phase + ":" + (phase === 0 ? arrived : "");
    if (key !== capKey && cap) {
      const first = capKey.split(":")[0] !== String(phase);
      capKey = key;
      if (first) {
        cap.style.opacity = 0;
        setTimeout(() => {
          cap.innerHTML = CAPS[phase](arrived || NOISE.length + NOTES.length);
          cap.style.opacity = 1;
        }, 150);
      } else {
        cap.innerHTML = CAPS[phase](arrived);
      }
    }

    if (hint) {
      const hv = easeIO(seg(TH, 0.62, 0.9)) * (1 - seg(D, 0, 0.14));
      hint.style.opacity = hv;
      hint.style.transform = `scale(${(0.94 + 0.06 * hv).toFixed(3)})`;
    }

    const wn = wires.length || 1;
    wires.forEach((w, i) => {
      const v = seg(D, 0.04 + (i / wn) * 0.72, 0.04 + (i / wn) * 0.72 + 0.2);
      w.style.opacity = v;
      w.style.transform = v < 1 ? `translateY(${((1 - v) * 6).toFixed(1)}px)` : "";
    });

    if (linksSvg) {
      linksSvg.innerHTML = sig
        .map((o) => {
          if (!o.link) return "";
          const [out, side, x, y, nw, px, py, v] = o.link;
          if (!out || v <= 0) return "";
          const sx = side ? x : x + nw;
          const sy = y + 30;
          const ex = sx + (px - sx) * v;
          const ey = sy + (py - sy) * v;
          return `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}"/>` + (v > 0.98 ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4"/>` : "");
        })
        .join("");
    }

    if (frameEl && prEl) {
      const fr = frameEl.getBoundingClientRect();
      const prIn = easeIO(seg(SH, 0.02, 0.2));
      const prOut = seg(R2, 0, 0.14);
      const prX = fr.left - pr.left + fr.width * 0.5 - prEl.offsetWidth * 0.5;
      const prY = fr.top - pr.top + fr.height * 0.22;
      prEl.style.opacity = prIn * (1 - prOut);
      prEl.style.transform = `translate3d(${prX.toFixed(1)}px,${(prY + (1 - prIn) * 24).toFixed(1)}px,0) rotate(${(-2 * (1 - prIn)).toFixed(2)}deg)`;
      [...prEl.querySelectorAll("li")].forEach((li, k) => li.classList.toggle("ok", SH > 0.22 + k * 0.1));
    }

    if (mergedEl) {
      mergedEl.classList.toggle("on", shipped);
      mergedEl.textContent = shipped ? "Merged -> production ✓" : "Merge -> production";
    }

    const wipe = easeIO(seg(S, 0.04, 0.6));
    fin.style.clipPath = `inset(0 ${((1 - wipe) * 100).toFixed(2)}% 0 0)`;
    if (scan) {
      scan.style.left = (wipe * 100).toFixed(2) + "%";
      scan.style.opacity = wipe > 0 && wipe < 1 ? 1 : 0;
    }
  }

  ScrollTrigger.create({
    trigger: track,
    scroller: scroller || window,
    start: "top bottom",
    end: "bottom top",
    onUpdate: () => {
      const r = track.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const P = clamp(-r.top / span, 0, 1);
      renderProgress(P, r.top, span);
    },
  });
}

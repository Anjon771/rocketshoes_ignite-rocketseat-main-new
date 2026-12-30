// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Creep, get the shoe, pass the rabbit, miss the finish
  function scene(p) {
    const go = part(p, 0.44, 0.9), slow = Math.min(p, 0.24) * 300, x = slow + go * go * 2700, on = part(p, 0.26, 0.38); $("tr").setAttribute("transform", `translate(${-x} 0)`); $("hl").setAttribute("transform", `translate(${-x * 0.3} 0)`);
    const cr = p < 0.24 ? Math.sin(p * 160) * 0.04 : 0, b = go > 0 ? Math.sin(p * 500) * 3 : 0; $("sn").setAttribute("transform", `translate(${220 + go * 90 + part(p, 0.93, 1) * 500} ${486 + b - Math.sin(on * Math.PI) * 50}) rotate(${go > 0 ? -7 * Math.min(1, go * 5) : 0}) scale(${1 + cr} ${1 - cr})`); $("so").setAttribute("transform", `translate(${(1 - on) * 420} ${(1 - on) * -520}) rotate(${(1 - on) * 90})`); $("so").style.opacity = on > 0 ? 1 : 0; $("sn").firstElementChild.setAttribute("transform", `scale(.8) translate(0 ${on >= 1 ? -14 : 40 - on * 54})`);
    $("fl").style.opacity = go > 0 ? 1 : 0; $("fl").setAttribute("transform", `translate(-214 71) scale(${0.6 + go + Math.sin(p * 800) * 0.14} 1) translate(214 -71)`); $("ln").style.opacity = go > 0.1 ? 1 : 0; $("ln").setAttribute("transform", `translate(${300 - ((p * 3000) % 200)} 330)`);
    const rx = 760 - x; $("rb").setAttribute("transform", `translate(${rx} ${444})`); $("zz").setAttribute("transform", `translate(${rx + 100} ${310 + Math.sin(p * 40) * 6})`); $("zz").style.opacity = rx > 300 ? 1 : 0;
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}

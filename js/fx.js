// Category ring: hold and drag to spin it (loops forever), a letter posts when it stops
let current = 0, target = 0, speed = 0, lastX = null, active = -1, section = null;

function post() {
  const env = section.querySelector(".env"), box = section.querySelector(".post");
  const stage = section.querySelector(".stage").getBoundingClientRect();
  const slot = box.querySelector(".slot").getBoundingClientRect();
  const card = section.querySelector(".orbit").getBoundingClientRect();
  const x = stage.width / 2 - 48;
  const from = card.top - stage.top + 90, to = slot.top - stage.top - 30;
  const at = (dx, y, turn, size) => `translate(${x + dx}px, ${y}px) rotate(${turn}deg) scale(${size})`;
  env.getAnimations().forEach(a => a.cancel());
  env.animate([
    { transform: at(0, from, 0, 0.2), opacity: 0 },
    { transform: at(110, from - 50, 18, 1.2), opacity: 1, offset: 0.35 },
    { transform: at(-40, to - 70, -12, 1), opacity: 1, offset: 0.75 },
    { transform: at(0, to, 0, 0.5), opacity: 0 }
  ], { duration: 950, easing: "ease-in-out" }).onfinish = () => {
    box.animate([{ scale: "1 1" }, { scale: "1.12 .85" }, { scale: ".95 1.08" }, { scale: "1 1" }], 450);
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement("i"), angle = Math.random() * Math.PI * 2;
      dot.className = "spark";
      dot.style.cssText = `left:${slot.left + slot.width / 2}px;top:${slot.top}px;background:hsl(${Math.random() * 360} 90% 60%)`;
      document.body.append(dot);
      dot.animate([{ opacity: 1 }, { transform: `translate(${Math.cos(angle) * 110}px, ${Math.sin(angle) * 80 - 30}px)`, opacity: 0 }], 700).onfinish = () => dot.remove();
    }
  };
}

function frame() {
  requestAnimationFrame(frame);
  const found = document.querySelector(".scroll");
  if (found !== section) { section = found; current = target = 0; active = -1; lastX = null; }
  if (!section) return;
  current += (target - current) * (lastX === null ? 0.1 : 0.5);
  section.querySelector(".ring").style.transform = `translateZ(-270px) rotateY(${current * -51.4286}deg)`;
  const i = ((Math.round(current) % 7) + 7) % 7;
  const cards = section.querySelectorAll(".cat");
  cards.forEach((c, n) => c.classList.toggle("on", n === i));
  section.querySelectorAll(".dot").forEach((d, n) => d.classList.toggle("on", n === i));
  section.querySelector(".stage").style.setProperty("--h", cards[i].style.getPropertyValue("--h"));
  section.querySelector(".env b").textContent = cards[i].querySelector("b").textContent;
  if (lastX === null && Math.abs(target - current) < 0.03 && i !== active) {
    if (active !== -1) post();
    active = i;
  }
}
frame();

// Hold and drag (mouse or finger)
addEventListener("pointerdown", e => {
  if (!e.target.closest(".stage") || e.target.closest("button, a")) return;
  lastX = e.clientX;
  speed = 0;
  target = current;
  e.target.closest(".stage").classList.add("drag");
});
addEventListener("pointermove", e => {
  if (lastX === null) return;
  speed = (lastX - e.clientX) / 110;
  target += speed;
  lastX = e.clientX;
});
function release() {
  if (lastX === null) return;
  lastX = null;
  target = Math.round(target + speed * 6); // a flick keeps spinning, then snaps to a card
  section?.querySelector(".stage").classList.remove("drag");
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

// Tap the box to post a letter, tap an icon or use arrow keys to turn the ring
addEventListener("click", e => {
  if (!section) return;
  if (e.target.closest(".post")) post();
  const dot = e.target.closest(".dot");
  if (!dot) return;
  let step = (dot.dataset.i - Math.round(target)) % 7; // shortest way round
  if (step > 3) step -= 7;
  if (step < -3) step += 7;
  target = Math.round(target) + step;
});
addEventListener("keydown", e => {
  if (!section || e.target.closest("input, textarea, select")) return;
  if (e.key === "ArrowRight") target = Math.round(target) + 1;
  if (e.key === "ArrowLeft") target = Math.round(target) - 1;
});

// A background scene for each category (drawn for this site)
const ART = ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 430Q250 300 600 420T1200 390V600H0Z\" fill=\"#9bd18b\" opacity=\"1\"/><path d=\"M540 390H660L900 600H300Z\" fill=\"#5b6475\" opacity=\"1\"/><rect x=\"595\" y=\"400\" width=\"10\" height=\"28\" rx=\"6\" fill=\"#ffd23f\"/><rect x=\"593\" y=\"450\" width=\"14\" height=\"28\" rx=\"6\" fill=\"#ffd23f\"/><rect x=\"591\" y=\"500\" width=\"18\" height=\"28\" rx=\"6\" fill=\"#ffd23f\"/><rect x=\"589\" y=\"550\" width=\"22\" height=\"28\" rx=\"6\" fill=\"#ffd23f\"/><circle cx=\"1040\" cy=\"120\" r=\"60\" fill=\"#ffd23f\" opacity=\"1\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 450Q150 400 300 450T600 450T900 450T1200 450V600H0Z\" fill=\"#7cc6f2\" opacity=\"1\"/><path d=\"M0 500Q150 460 300 500T600 500T900 500T1200 500V600H0Z\" fill=\"#4aa8e0\" opacity=\"1\"/><path d=\"M90 150q40 55 0 75q-40-20 0-75Z\" fill=\"#4aa8e0\" opacity=\"0.7\"/><path d=\"M250 270q40 55 0 75q-40-20 0-75Z\" fill=\"#4aa8e0\" opacity=\"0.7\"/><path d=\"M950 240q40 55 0 75q-40-20 0-75Z\" fill=\"#4aa8e0\" opacity=\"0.7\"/><path d=\"M1110 130q40 55 0 75q-40-20 0-75Z\" fill=\"#4aa8e0\" opacity=\"0.7\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\" preserveAspectRatio=\"xMidYMax slice\"><rect x=\"0\" y=\"500\" width=\"1200\" height=\"100\" rx=\"0\" fill=\"#b9d8a8\"/><rect x=\"45\" y=\"390\" width=\"90\" height=\"120\" rx=\"6\" fill=\"#2fa866\"/><rect x=\"35\" y=\"372\" width=\"110\" height=\"18\" rx=\"6\" fill=\"#3d4756\"/><rect x=\"205\" y=\"390\" width=\"90\" height=\"120\" rx=\"6\" fill=\"#3b82d6\"/><rect x=\"195\" y=\"372\" width=\"110\" height=\"18\" rx=\"6\" fill=\"#3d4756\"/><rect x=\"905\" y=\"390\" width=\"90\" height=\"120\" rx=\"6\" fill=\"#2fa866\"/><rect x=\"895\" y=\"372\" width=\"110\" height=\"18\" rx=\"6\" fill=\"#3d4756\"/><rect x=\"1065\" y=\"390\" width=\"90\" height=\"120\" rx=\"6\" fill=\"#3b82d6\"/><rect x=\"1055\" y=\"372\" width=\"110\" height=\"18\" rx=\"6\" fill=\"#3d4756\"/><circle cx=\"170\" cy=\"200\" r=\"14\" fill=\"#7bbf5a\" opacity=\"1\"/><circle cx=\"330\" cy=\"320\" r=\"14\" fill=\"#7bbf5a\" opacity=\"1\"/><circle cx=\"900\" cy=\"250\" r=\"14\" fill=\"#7bbf5a\" opacity=\"1\"/><circle cx=\"1060\" cy=\"170\" r=\"14\" fill=\"#7bbf5a\" opacity=\"1\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\" preserveAspectRatio=\"xMidYMax slice\"><rect x=\"0\" y=\"510\" width=\"1200\" height=\"90\" rx=\"0\" fill=\"#8a8fb5\"/><path d=\"M90 200L0 510H180Z\" fill=\"#ffe27a\" opacity=\"0.4\"/><rect x=\"84\" y=\"190\" width=\"12\" height=\"325\" rx=\"6\" fill=\"#3d4170\"/><circle cx=\"90\" cy=\"190\" r=\"24\" fill=\"#ffd23f\" opacity=\"1\"/><path d=\"M250 200L160 510H340Z\" fill=\"#ffe27a\" opacity=\"0.4\"/><rect x=\"244\" y=\"190\" width=\"12\" height=\"325\" rx=\"6\" fill=\"#3d4170\"/><circle cx=\"250\" cy=\"190\" r=\"24\" fill=\"#ffd23f\" opacity=\"1\"/><path d=\"M950 200L860 510H1040Z\" fill=\"#ffe27a\" opacity=\"0.4\"/><rect x=\"944\" y=\"190\" width=\"12\" height=\"325\" rx=\"6\" fill=\"#3d4170\"/><circle cx=\"950\" cy=\"190\" r=\"24\" fill=\"#ffd23f\" opacity=\"1\"/><path d=\"M1110 200L1020 510H1200Z\" fill=\"#ffe27a\" opacity=\"0.4\"/><rect x=\"1104\" y=\"190\" width=\"12\" height=\"325\" rx=\"6\" fill=\"#3d4170\"/><circle cx=\"1110\" cy=\"190\" r=\"24\" fill=\"#ffd23f\" opacity=\"1\"/><circle cx=\"1040\" cy=\"80\" r=\"40\" fill=\"#fff3b0\" opacity=\"1\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 470Q300 390 600 470T1200 450V600H0Z\" fill=\"#86cc7a\" opacity=\"1\"/><rect x=\"80\" y=\"370\" width=\"20\" height=\"110\" rx=\"6\" fill=\"#8a5a3c\"/><circle cx=\"90\" cy=\"330\" r=\"70\" fill=\"#3f9d55\" opacity=\"1\"/><circle cx=\"50\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><circle cx=\"130\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><rect x=\"240\" y=\"370\" width=\"20\" height=\"110\" rx=\"6\" fill=\"#8a5a3c\"/><circle cx=\"250\" cy=\"330\" r=\"70\" fill=\"#3f9d55\" opacity=\"1\"/><circle cx=\"210\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><circle cx=\"290\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><rect x=\"940\" y=\"370\" width=\"20\" height=\"110\" rx=\"6\" fill=\"#8a5a3c\"/><circle cx=\"950\" cy=\"330\" r=\"70\" fill=\"#3f9d55\" opacity=\"1\"/><circle cx=\"910\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><circle cx=\"990\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><rect x=\"1100\" y=\"370\" width=\"20\" height=\"110\" rx=\"6\" fill=\"#8a5a3c\"/><circle cx=\"1110\" cy=\"330\" r=\"70\" fill=\"#3f9d55\" opacity=\"1\"/><circle cx=\"1070\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><circle cx=\"1150\" cy=\"370\" r=\"45\" fill=\"#52b466\" opacity=\"1\"/><rect x=\"380\" y=\"500\" width=\"140\" height=\"14\" rx=\"6\" fill=\"#a8714a\"/><rect x=\"390\" y=\"514\" width=\"12\" height=\"36\" rx=\"6\" fill=\"#a8714a\"/><rect x=\"498\" y=\"514\" width=\"12\" height=\"36\" rx=\"6\" fill=\"#a8714a\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\" preserveAspectRatio=\"xMidYMax slice\"><rect x=\"0\" y=\"520\" width=\"1200\" height=\"80\" rx=\"0\" fill=\"#c9b8c4\"/><rect x=\"30\" y=\"300\" width=\"120\" height=\"220\" rx=\"6\" fill=\"#d98b98\"/><rect x=\"50\" y=\"330\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"50\" y=\"380\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"50\" y=\"430\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"100\" y=\"330\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"100\" y=\"380\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"100\" y=\"430\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"190\" y=\"250\" width=\"120\" height=\"270\" rx=\"6\" fill=\"#d98b98\"/><rect x=\"210\" y=\"280\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"210\" y=\"330\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"210\" y=\"380\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"260\" y=\"280\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"260\" y=\"330\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"260\" y=\"380\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"890\" y=\"270\" width=\"120\" height=\"250\" rx=\"6\" fill=\"#d98b98\"/><rect x=\"910\" y=\"300\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"910\" y=\"350\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"910\" y=\"400\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"960\" y=\"300\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"960\" y=\"350\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"960\" y=\"400\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"1050\" y=\"320\" width=\"120\" height=\"200\" rx=\"6\" fill=\"#d98b98\"/><rect x=\"1070\" y=\"350\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"1070\" y=\"400\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"1070\" y=\"450\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"1120\" y=\"350\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"1120\" y=\"400\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><rect x=\"1120\" y=\"450\" width=\"30\" height=\"28\" rx=\"3\" fill=\"#fff3d6\"/><path d=\"M1040 80l70 25v55q0 60-70 95q-70-35-70-95v-55Z\" fill=\"#e65a6e\" opacity=\"1\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\" preserveAspectRatio=\"xMidYMax slice\"><rect x=\"75\" y=\"160\" width=\"150\" height=\"90\" rx=\"30\" fill=\"#a99cff\"/><path d=\"M115 245l-10 45l45-45Z\" fill=\"#a99cff\" opacity=\"1\"/><circle cx=\"115\" cy=\"205\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"150\" cy=\"205\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"185\" cy=\"205\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><rect x=\"225\" y=\"380\" width=\"150\" height=\"90\" rx=\"30\" fill=\"#7cc6f2\"/><path d=\"M265 465l-10 45l45-45Z\" fill=\"#7cc6f2\" opacity=\"1\"/><circle cx=\"265\" cy=\"425\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"300\" cy=\"425\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"335\" cy=\"425\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><rect x=\"845\" y=\"340\" width=\"150\" height=\"90\" rx=\"30\" fill=\"#ff9db0\"/><path d=\"M885 425l-10 45l45-45Z\" fill=\"#ff9db0\" opacity=\"1\"/><circle cx=\"885\" cy=\"385\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"920\" cy=\"385\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"955\" cy=\"385\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><rect x=\"985\" y=\"140\" width=\"150\" height=\"90\" rx=\"30\" fill=\"#a99cff\"/><path d=\"M1025 225l-10 45l45-45Z\" fill=\"#a99cff\" opacity=\"1\"/><circle cx=\"1025\" cy=\"185\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"1060\" cy=\"185\" r=\"9\" fill=\"#fff\" opacity=\"1\"/><circle cx=\"1095\" cy=\"185\" r=\"9\" fill=\"#fff\" opacity=\"1\"/></svg>"];
setInterval(() => {
  const stage = document.querySelector(".stage");
  if (!stage) return;
  if (!stage.querySelector(".bg")) ART.forEach(svg => {
    const layer = document.createElement("div");
    layer.className = "bg";
    layer.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    stage.prepend(layer);
    stage.insertBefore(layer, stage.querySelector(".orbit"));
  });
  const on = [...stage.querySelectorAll(".cat")].findIndex(c => c.classList.contains("on"));
  stage.querySelectorAll(".bg").forEach((b, i) => b.classList.toggle("show", i === on));
}, 100);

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

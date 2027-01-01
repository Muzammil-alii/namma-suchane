// Scrolling turns the box, picks the category and drops a letter in
addEventListener("scroll", () => {
  const s = document.querySelector(".scroll");
  if (!s) return;
  const r = s.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  s.style.setProperty("--p", p);
  s.style.setProperty("--f", (p * 7) % 1);
  s.querySelectorAll(".panels > div").forEach((d, i) => d.classList.toggle("on", i === Math.round(p * 6)));
}, { passive: true });

// Tap the box to post a letter
addEventListener("click", e => {
  const box = e.target.closest(".scene");
  if (!box) return;
  const mail = box.querySelector(".mail");
  mail.classList.remove("now");
  void mail.offsetWidth;
  mail.classList.add("now");
});

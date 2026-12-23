(() => {
  // ไทม์ไลน์ด้านบน + ไทม์โค้ดตามการเลื่อนหน้า (24 fps)
  const scroll = () => {
    const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    document.getElementById("tl").style.transform = `scaleX(${p})`;
    const f = Math.round(p * 24 * 60), two = n => String(n).padStart(2, "0");
    document.getElementById("tc").dataset.t = `00:${two(Math.floor(f / 1440))}:${two(Math.floor(f / 24) % 60)}:${two(f % 24)}`;
  };
  addEventListener("scroll", scroll, {passive: true}); scroll();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // การ์ดผลงานเอียง 3 มิติตามเมาส์
  document.querySelectorAll(".work").forEach(el => {
    el.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      el.style.transform = `perspective(700px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) translateY(-6px)`;
    });
    el.addEventListener("pointerleave", () => el.style.transform = "");
  });

  // ละอองแสงตามเมาส์ และระเบิดแสงเมื่อคลิกโลโก้
  const cv = document.getElementById("trail"), c = cv.getContext("2d");
  let parts = [], running = false;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  addEventListener("resize", size); size();
  function add(x, y, speed, ring){
    const a = Math.random() * 6.283, v = speed * (.4 + Math.random());
    parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: ring ? .016 : .035});
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  function draw(){
    c.clearRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = "lighter";
    parts = parts.filter(p => (p.life -= p.fade) > 0);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vx *= .95; p.vy *= .95;
      c.strokeStyle = `rgba(150,215,255,${p.life})`; c.lineWidth = 2 * p.life + .5; c.lineCap = "round";
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 3 - .1, p.y - p.vy * 3); c.stroke();
    }
    running = parts.length > 0; if (running) requestAnimationFrame(draw);
  }
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { add(e.clientX, e.clientY, .8); add(e.clientX, e.clientY, .8); } });
  addEventListener("burst", e => { for (let i = 0; i < 130; i++) add(...e.detail, 9, true); });
})();

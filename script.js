/* ==========================================================================
   Mr Faizan AI Solutions | Portfolio scripts
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ------------------------------------------------------------------
     1. 3D network + particle background (canvas)
     ------------------------------------------------------------------ */
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  const NODE_COUNT = 62;
  const nodes = [];
  const particles = [];

  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedNodes() {
    nodes.length = 0;
    // Points distributed on a sphere (golden spiral) for an even 3D cloud
    for (let i = 0; i < NODE_COUNT; i++) {
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = i * 2.399963;
      nodes.push({
        x: Math.cos(theta) * r,
        y: y,
        z: Math.sin(theta) * r,
        hue: i % 3 === 0 ? "pink" : "violet"
      });
    }
  }

  function seedParticles() {
    particles.length = 0;
    const count = Math.round((W * H) / 14000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        s: Math.random() * 2 + 1,
        vy: Math.random() * 0.25 + 0.05,
        a: Math.random() * 0.5 + 0.2
      });
    }
  }

  let t = 0;
  function drawNetwork() {
    // Network sits on the right half of the hero, like the reference design
    const cx = W * (W > 1000 ? 0.7 : 0.5) + mouse.x * 18;
    const cy = H * 0.24 + mouse.y * 14;
    const R = Math.min(W, H) * (W > 1000 ? 0.36 : 0.28);

    const ax = t * 0.0009 + mouse.y * 0.15; // rotate around X
    const ay = t * 0.0013 + mouse.x * 0.2;  // rotate around Y
    const cosX = Math.cos(ax), sinX = Math.sin(ax);
    const cosY = Math.cos(ay), sinY = Math.sin(ay);
    const persp = 3.2;

    const projected = nodes.map((n) => {
      // rotate Y
      let x = n.x * cosY - n.z * sinY;
      let z = n.x * sinY + n.z * cosY;
      let y = n.y;
      // rotate X
      const y2 = y * cosX - z * sinX;
      const z2 = y * sinX + z * cosX;
      const scale = persp / (persp + z2);
      return {
        sx: cx + x * R * scale,
        sy: cy + y2 * R * scale,
        depth: (z2 + 1) / 2,
        hue: n.hue
      };
    });

    const maxDist = R * 0.55;
    ctx.lineWidth = 1;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const a = projected[i], b = projected[j];
        const dx = a.sx - b.sx, dy = a.sy - b.sy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < maxDist) {
          const alpha = (1 - d / maxDist) * 0.5 * (0.35 + Math.min(a.depth, b.depth) * 0.65);
          const grad = ctx.createLinearGradient(a.sx, a.sy, b.sx, b.sy);
          grad.addColorStop(0, `rgba(139, 92, 246, ${alpha})`);
          grad.addColorStop(1, `rgba(236, 72, 153, ${alpha})`);
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    for (const p of projected) {
      const r = 1.2 + p.depth * 2;
      ctx.beginPath();
      ctx.fillStyle = p.hue === "pink"
        ? `rgba(244, 114, 182, ${0.5 + p.depth * 0.5})`
        : `rgba(167, 139, 250, ${0.5 + p.depth * 0.5})`;
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      p.y -= p.vy;
      if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
      ctx.fillStyle = `rgba(200, 190, 240, ${p.a})`;
      ctx.fillRect(p.x + mouse.x * 6, p.y, p.s, p.s);
    }
  }

  function frame() {
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    ctx.clearRect(0, 0, W, H);
    drawParticles();
    drawNetwork();
    t += 16;
    requestAnimationFrame(frame);
  }

  function initCanvas() {
    resize();
    seedNodes();
    seedParticles();
    if (reduceMotion) {
      drawParticles();
      drawNetwork();
      return;
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", () => {
    resize();
    seedParticles();
  });

  window.addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  initCanvas();

  /* ------------------------------------------------------------------
     2. Nav state, scroll progress and year
     ------------------------------------------------------------------ */
  const nav = document.getElementById("nav");
  const progress = document.getElementById("scrollProgress");

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     3. Scroll reveal (triggers once per element)
     ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     4. Marquee: duplicate the track so the loop is seamless
     ------------------------------------------------------------------ */
  document.querySelectorAll("[data-marquee]").forEach((track) => {
    track.innerHTML += track.innerHTML;
  });

  /* ------------------------------------------------------------------
     5. Hover tilt on cards (mouse-follow 3D effect + spotlight)
     Badges are skipped: they use their own CSS float animation.
     ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-tilt]:not(.float-badge)").forEach((el) => {
      const max = el.classList.contains("photo-card") ? 6 : 8;

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * max;
        const ry = (px - 0.5) * max;
        el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
        el.style.setProperty("--mx", `${px * 100}%`);
        el.style.setProperty("--my", `${py * 100}%`);
      });

      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* Floating badges: subtle parallax with the mouse, via a CSS variable
     so it does not clash with their CSS float animation. */
  if (finePointer && !reduceMotion) {
    const visual = document.querySelector(".hero__visual");
    if (visual) {
      visual.addEventListener("pointermove", (e) => {
        const rect = visual.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        visual.querySelectorAll(".float-badge").forEach((b) => {
          const depth = Number(b.dataset.depth) || 24;
          b.style.translate = `${px * depth}px ${py * depth}px`;
        });
      });
      visual.addEventListener("pointerleave", () => {
        visual.querySelectorAll(".float-badge").forEach((b) => (b.style.translate = ""));
      });
    }
  }

  /* ------------------------------------------------------------------
     6. Magnetic buttons
     ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.25}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------
     7. Video modal (YouTube, Vimeo, or any embed URL)
     Put an embed URL in data-video on any play button, for example:
     data-video="https://www.youtube.com/embed/VIDEO_ID"
     ------------------------------------------------------------------ */
  const modal = document.getElementById("videoModal");
  const frame_ = document.getElementById("modalFrame");
  const modalTitle = document.getElementById("modalTitle");
  let lastFocus = null;

  function openModal(src, title) {
    lastFocus = document.activeElement;
    modalTitle.textContent = title || "Video";
    frame_.src = src || "";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal__close").focus();
  }

  function closeModal() {
    modal.hidden = true;
    frame_.src = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll("[data-video]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.video, btn.dataset.title));
  });

  modal.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
})();

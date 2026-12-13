(function () {
  // 1. Fareye Tepki Veren Harmonik Dalgalar + Alt Ekolayzer Barları
  const canvas = document.getElementById("authProCanvas");
  const overlay = document.getElementById("authOverlay");
  if (canvas && overlay) {
    const ctx = canvas.getContext("2d");
    let t = 0;
    let mx = 0.5, my = 0.5, targetMx = 0.5, targetMy = 0.5;

    overlay.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0) {
        targetMx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        targetMy = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      }
    });

    function draw() {
      if (!overlay.hidden) {
        const w = (canvas.width = canvas.clientWidth || 800);
        const h = (canvas.height = canvas.clientHeight || 600);
        mx += (targetMx - mx) * 0.06;
        my += (targetMy - my) * 0.06;

        ctx.clearRect(0, 0, w, h);

        // Alt kısımda nefes alan ve fareye duyarlı ekolayzer çubukları
        const barCount = 46;
        const barGap = 6;
        const barW = Math.max(3, (w - barCount * barGap) / barCount);
        for (let i = 0; i < barCount; i++) {
          const normX = i / barCount;
          const dist = Math.abs(normX - mx);
          const mouseBoost = Math.max(0, 1 - dist * 3.8) * 58;
          const base = 14 + Math.abs(Math.sin(t * 1.4 + i * 0.35)) * 28 + Math.abs(Math.cos(t * 0.9 - i * 0.22)) * 18;
          const bh = base + mouseBoost;
          const x = i * (barW + barGap);
          const alpha = 0.08 + Math.max(0, 1 - dist * 3) * 0.24;
          ctx.fillStyle = `rgba(240, 178, 67, ${alpha.toFixed(3)})`;
          ctx.fillRect(x, h - bh, barW, bh);
        }

        // Çok katmanlı harmonik ses şeritleri
        const ribbons = [
          { amp: 36, freq: 0.0065, speed: 1.1, y: h * (0.44 + (my - 0.5) * 0.08), color: "rgba(240, 178, 67, 0.55)", width: 2 },
          { amp: 24, freq: 0.0105, speed: -1.5, y: h * (0.49 + (my - 0.5) * 0.05), color: "rgba(52, 211, 153, 0.28)", width: 1.4 },
          { amp: 48, freq: 0.0045, speed: 0.75, y: h * (0.47 - (my - 0.5) * 0.06), color: "rgba(240, 178, 67, 0.18)", width: 1.2 },
          { amp: 16, freq: 0.0155, speed: 2.0, y: h * 0.52, color: "rgba(148, 156, 176, 0.2)", width: 1 },
        ];

        ribbons.forEach((r) => {
          ctx.beginPath();
          ctx.strokeStyle = r.color;
          ctx.lineWidth = r.width;
          for (let x = 0; x <= w; x += 4) {
            const env = Math.sin((x / w) * Math.PI);
            const pull = Math.exp(-Math.pow((x / w - mx) * 5, 2)) * 22;
            const y = r.y + Math.sin(x * r.freq + t * r.speed) * (r.amp + pull) * env;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        });

        t += 0.018;
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  // 2. Giriş Kartı Üzerinde Fare Takipli Işık Yansıması (Spotlight)
  const card = document.getElementById("authCard");
  if (card) {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }

  // 3. Hatalı Giriş/Kayıt Durumunda Kart Titreme Animasyonu
  const errEl = document.getElementById("authError");
  if (errEl && card) {
    new MutationObserver(() => {
      if (errEl.textContent.trim()) {
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
      }
    }).observe(errEl, { childList: true, characterData: true, subtree: true });
  }
})();
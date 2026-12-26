const canvases = document.querySelectorAll(".sound-canvas");

function setupSoundCanvas(canvas) {
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frame = 0;

  function resizeCanvas() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function drawWave(y, amplitude, frequency, speed, color, lineWidth) {
    context.beginPath();
    for (let x = -20; x <= width + 20; x += 8) {
      const drift = frame * speed;
      const wave = Math.sin(x * frequency + drift) * amplitude;
      const overtone = Math.sin(x * frequency * 0.43 - drift * 1.6) * amplitude * 0.36;
      const currentY = y + wave + overtone;

      if (x === -20) {
        context.moveTo(x, currentY);
      } else {
        context.lineTo(x, currentY);
      }
    }
    context.strokeStyle = color;
    context.lineWidth = lineWidth;
    context.stroke();
  }

  function drawParticles() {
    for (let i = 0; i < 76; i += 1) {
      const x = ((i * 137 + frame * 0.42) % (width + 120)) - 60;
      const y = height * (0.16 + ((i * 43) % 70) / 100);
      const size = 0.8 + (i % 4) * 0.34;
      const alpha = 0.14 + ((i % 8) / 8) * 0.24;
      context.fillStyle = `rgba(245, 242, 235, ${alpha})`;
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    }
  }

  function render() {
    frame += 1;
    context.clearRect(0, 0, width, height);

    drawParticles();
    drawWave(height * 0.36, 58, 0.009, 0.018, "rgba(215, 180, 106, 0.52)", 1.4);
    drawWave(height * 0.5, 88, 0.006, -0.014, "rgba(119, 215, 213, 0.28)", 1.1);
    drawWave(height * 0.66, 42, 0.013, 0.022, "rgba(217, 95, 80, 0.30)", 1);

    requestAnimationFrame(render);
  }

  resizeCanvas();
  render();
  window.addEventListener("resize", resizeCanvas);
}

canvases.forEach(setupSoundCanvas);

function setupServiceTabs() {
  const tabLinks = Array.from(document.querySelectorAll("[data-service-tab]"));
  const panels = Array.from(document.querySelectorAll("[data-service-panel]"));

  if (!tabLinks.length || !panels.length) return;

  const eventTabs = Array.from(document.querySelectorAll("[data-event-tab]"));
  const records = document.querySelectorAll("[data-event-type]");
  const panelIds = new Set(panels.map((panel) => panel.id));

  const activateTab = (targetId, updateHash = true) => {
    if (eventTabs.length && targetId === "inspection-consulting-construction") {
      targetId = "inspection-consulting";
    }
    const eventTab = eventTabs.find((tab) => tab.hash.slice(1) === targetId);
    const panelId = eventTab ? "installation-operation" : targetId;
    if (!panelIds.has(panelId)) return;

    if (eventTab) {
      const type = eventTab.dataset.eventTab;
      eventTabs.forEach((tab) => {
        tab.setAttribute("aria-selected", String(tab === eventTab));
        tab.tabIndex = tab === eventTab ? 0 : -1;
      });
      records.forEach((record) => {
        record.hidden = type !== "all" && record.dataset.eventType !== type;
      });
      document.getElementById("event-records").setAttribute("aria-label", eventTab.textContent);
    }

    tabLinks.forEach((tab) => {
      const isActive = tab.dataset.serviceTab === panelId;
      tab.setAttribute("aria-selected", String(isActive));
      tab.classList.toggle("is-active", isActive);
    });

    panels.forEach((panel) => {
      const isActive = panel.dataset.servicePanel === panelId;
      panel.hidden = !isActive;

      if (isActive) {
        panel.querySelectorAll(".scroll-reveal").forEach((item) => {
          item.classList.add("is-visible");
        });
      }
    });

    if (updateHash && window.location.hash !== `#${targetId}`) {
      history.replaceState(null, "", `#${targetId}`);
    }
  };

  function bindTabs(links) {
    links.forEach((tab, index) => {
      tab.addEventListener("click", (event) => {
        event.preventDefault();
        activateTab(tab.dataset.serviceTab || tab.hash.slice(1));
      });

      tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const next = links[(index + direction + links.length) % links.length];
        next.focus();
        activateTab(next.dataset.serviceTab || next.hash.slice(1));
      });
    });
  }

  bindTabs(tabLinks);
  bindTabs(eventTabs);
  activateTab(tabLinks[0].dataset.serviceTab, false);
  const syncHash = () => activateTab(window.location.hash.slice(1), false);
  syncHash();
  window.addEventListener("hashchange", syncHash);
}

setupServiceTabs();

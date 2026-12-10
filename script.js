/* ============================================================
   HE Yuqi — portfolio interactions
   No dependencies.
   ============================================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------ reveal on scroll */
  const revealEls = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  // safety net: anything already on screen must never stay invisible,
  // whatever the observer does (some embedded webviews are unreliable).
  window.addEventListener("load", () => {
    setTimeout(() => {
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.05) el.classList.add("is-in");
      });
    }, 260);
  });

  /* ------------------------------------------------ count-up numbers */
  const counters = document.querySelectorAll("[data-count]");

  function runCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const duration = 1500;
    const start = performance.now();

    if (prefersReduced || !target) {
      el.textContent = target.toFixed(decimals);
      return;
    }

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCount(entry.target);
          co.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => co.observe(el));
  } else {
    counters.forEach(runCount);
  }

  /* ------------------------------------------------ internship gantt */
  const ganttRows = document.getElementById("ganttRows");
  const ganttAxis = document.querySelector(".gantt__axis");
  const ganttTicks = document.querySelector(".gantt__ticks");

  const jobs = [
    { name: "China Merchants Bank", start: "2024-07", end: "2024-08" },
    { name: "Schneider Electric", start: "2025-01", end: "2025-03" },
    { name: "Social Touch", start: "2025-07", end: "2025-10" },
    { name: "Shanghai Disney", start: "2025-11", end: "2026-06" }
  ];

  const AXIS_START = new Date(2024, 5, 1);   // Jun 2024
  const AXIS_END = new Date(2026, 7, 1);     // Aug 2026
  const SPAN = AXIS_END - AXIS_START;        // ms

  function pct(dateString) {
    const [y, m] = dateString.split("-").map(Number);
    const d = new Date(y, m - 1, 1);
    return ((d - AXIS_START) / SPAN) * 100;
  }

  function monthLabel(dateString) {
    const [y, m] = dateString.split("-").map(Number);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[m - 1] + " " + y;
  }

  if (ganttRows) {
    jobs.forEach((job) => {
      const left = pct(job.start);
      const width = Math.max(pct(job.end) - left, 1.4);

      const row = document.createElement("div");
      row.className = "grow";

      const name = document.createElement("span");
      name.className = "grow__name";
      name.textContent = job.name;

      const track = document.createElement("span");
      track.className = "grow__track";

      const bar = document.createElement("span");
      bar.className = "grow__bar";
      bar.style.left = left + "%";
      bar.dataset.width = width + "%";

      track.appendChild(bar);
      row.appendChild(name);
      row.appendChild(track);
      ganttRows.appendChild(row);
    });

    // axis labels + grid lines share one scale, so they can never drift apart
    const TICKS = ["2024-07", "2025-01", "2025-07", "2026-01", "2026-07"];

    if (ganttAxis) {
      ganttAxis.innerHTML = "";
      TICKS.forEach((tick) => {
        const span = document.createElement("span");
        span.textContent = monthLabel(tick);
        span.style.left = pct(tick) + "%";
        ganttAxis.appendChild(span);
      });
    }

    if (ganttTicks) {
      ganttTicks.innerHTML = "";
      TICKS.forEach((tick) => {
        const line = document.createElement("span");
        line.style.left = pct(tick) + "%";
        ganttTicks.appendChild(line);
      });
    }

    const growBars = ganttRows.querySelectorAll(".grow__bar");
    if ("IntersectionObserver" in window && !prefersReduced) {
      const go = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            growBars.forEach((bar, i) => {
              setTimeout(() => {
                bar.style.width = bar.dataset.width;
              }, i * 110);
            });
            go.disconnect();
          });
        },
        { threshold: 0.25 }
      );
      go.observe(ganttRows);
    } else {
      growBars.forEach((bar) => (bar.style.width = bar.dataset.width));
    }
  }

  /* ------------------------------------------------ coursework bars */
  const barRows = document.querySelectorAll(".bar");

  function fillBars() {
    barRows.forEach((row, i) => {
      const score = parseFloat(row.dataset.score);
      // narrowed 85–100 scale so differences are readable
      const width = Math.max(0, Math.min(100, ((score - 85) / 15) * 100));
      const fill = row.querySelector(".bar__fill");
      setTimeout(() => {
        fill.style.width = width + "%";
      }, i * 90);
    });
  }

  if (barRows.length) {
    if ("IntersectionObserver" in window && !prefersReduced) {
      const chartBox = document.querySelector(".chart");
      const bo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            fillBars();
            bo.disconnect();
          });
        },
        { threshold: 0.25 }
      );
      if (chartBox) bo.observe(chartBox);
    } else {
      fillBars();
    }
  }

  /* ------------------------------------------------ accordion jobs */
  document.querySelectorAll(".job").forEach((job) => {
    const head = job.querySelector(".job__head");
    const body = job.querySelector(".job__body");

    head.addEventListener("click", () => {
      const open = job.classList.toggle("is-open");
      head.setAttribute("aria-expanded", open ? "true" : "false");

      if (open) {
        body.style.height = body.scrollHeight + "px";
        body.addEventListener(
          "transitionend",
          () => {
            if (job.classList.contains("is-open")) body.style.height = "auto";
          },
          { once: true }
        );
      } else {
        body.style.height = body.scrollHeight + "px";
        requestAnimationFrame(() => {
          body.style.height = "0px";
        });
      }
    });
  });

  // open the most recent role on load so the section never looks empty
  const firstJob = document.querySelector(".job");
  if (firstJob) {
    const head = firstJob.querySelector(".job__head");
    const body = firstJob.querySelector(".job__body");
    firstJob.classList.add("is-open");
    head.setAttribute("aria-expanded", "true");
    body.style.height = "auto";
  }

  /* ------------------------------------------------ nav + progress */
  const nav = document.getElementById("nav");
  const progressBar = document.getElementById("progressBar");
  const spyLinks = Array.from(document.querySelectorAll("[data-spy]"));
  const sections = spyLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY;

    if (nav) nav.classList.toggle("is-stuck", y > 40);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progressBar.style.width = ratio * 100 + "%";
    }

    if (sections.length) {
      const line = window.innerHeight * 0.32;
      let active = sections[0];
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) active = section;
      });
      spyLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === "#" + active.id;
        link.classList.toggle("is-active", isActive);
      });
    }
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    },
    { passive: true }
  );
  onScroll();

  /* ------------------------------------------------ card spotlight */
  document.querySelectorAll("[data-spotlight]").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - rect.top) / rect.height) * 100 + "%");
    });
  });

  /* ------------------------------------------------ keep heights honest on resize */
  document.querySelectorAll(".job.is-open .job__body").forEach((body) => {
    body.style.height = "auto";
  });
})();

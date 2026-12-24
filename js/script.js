/* ============================================================
   PORTFOLIO INTERACTIONS
   Smooth nav close, scroll-aware navbar, clipboard copy, marquee
   ============================================================ */

const startPortfolio = () => {
  initNavbarScrollState();
  //initActiveNavOnScroll();
  initMobileNavClose();
  initEmailCopy();
  initMarqueePause();
  initWireframeLightbox();
  initShowcaseJump();
  initWorkFilter();
  initStaggeredFadeIn('.fade-in-container', '.fade-in', 150);
  initMaskIn();
  animateCursor();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPortfolio);
} else {
  startPortfolio();
}

/* --------------------------------------------------------------
   Navbar: deepen background once the page has been scrolled
   -------------------------------------------------------------- */
function initNavbarScrollState() {
  const nav = document.getElementById("mainNav");
  if (!nav) return;

  const update = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* --------------------------------------------------------------
   Highlight the nav link that matches the section in view
   -------------------------------------------------------------- */
function initActiveNavOnScroll() {
  if (document.body.dataset.lockNav === "true") return;

  const links = document.querySelectorAll(".navbar .nav-link");
  const sections = ["about", "work", "process", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!links.length || !sections.length) return;

  const setActive = (id) => {
    links.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isMatch);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    {
      rootMargin: "-40% 0px -50% 0px",
      threshold: 0.1
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------
   Close the Bootstrap collapse menu after a nav link is chosen
   -------------------------------------------------------------- */
function initMobileNavClose() {
  const collapseEl = document.getElementById("navbarNav");
  if (!collapseEl || typeof bootstrap === "undefined") return;

  const collapse = bootstrap.Collapse.getOrCreateInstance(collapseEl, {
    toggle: false
  });

  collapseEl.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.getComputedStyle(collapseEl).display !== "none" && collapseEl.classList.contains("show")) {
        collapse.hide();
      }
    });
  });
}

/* --------------------------------------------------------------
   Click-to-copy email with a short-lived confirmation tooltip
   -------------------------------------------------------------- */
function initEmailCopy() {
  const copyBtn = document.getElementById("copyEmailBtn");
  const emailLink = document.getElementById("emailLink");
  const tooltip = document.getElementById("copyTooltip");
  if (!copyBtn || !emailLink || !tooltip) return;

  const email = emailLink.dataset.email || emailLink.textContent.trim();

  const showCopied = () => {
    copyBtn.classList.add("is-copied");
    copyBtn.querySelector("span").textContent = "Copied";
    tooltip.classList.add("is-visible");

    window.setTimeout(() => {
      copyBtn.classList.remove("is-copied");
      copyBtn.querySelector("span").textContent = "Copy";
      tooltip.classList.remove("is-visible");
    }, 1800);
  };

  const copyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        fallbackCopy(email);
      }
      showCopied();
    } catch (error) {
      fallbackCopy(email);
      showCopied();
    }
  };

  copyBtn.addEventListener("click", copyEmail);
}

function fallbackCopy(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "absolute";
  field.style.left = "-9999px";
  document.body.appendChild(field);
  field.select();
  document.execCommand("copy");
  document.body.removeChild(field);
}

/* --------------------------------------------------------------
   Marquees: CSS handles the infinite loops and hover pause.
   This JS also pauses a track when it receives keyboard focus.
   -------------------------------------------------------------- */
function initMarqueePause() {
  document.querySelectorAll(".marquee").forEach((marquee) => {
    const track = marquee.querySelector(".marquee-track");
    if (!track) return;

    const pause = () => {
      track.style.animationPlayState = "paused";
    };
    const play = () => {
      track.style.animationPlayState = "running";
    };

    marquee.addEventListener("mouseenter", pause);
    marquee.addEventListener("mouseleave", play);
    marquee.addEventListener("focusin", pause);
    marquee.addEventListener("focusout", play);
  });
}

/* --------------------------------------------------------------
   Wireframe gallery: click a square thumbnail to enlarge it
   -------------------------------------------------------------- */
function initWireframeLightbox() {
  const lightbox = document.getElementById("wireframeLightbox");
  const image = document.getElementById("lightboxImage");
  const caption = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxClose");
  const stage = document.getElementById("lightboxStage");
  if (!lightbox || !image || !caption || !closeBtn) return;

  const open = (src, alt, label) => {
    image.src = src;
    image.alt = alt || label || "Preview";
    caption.textContent = label || "";
    if (stage) stage.scrollTop = 0;
    lightbox.hidden = false;
    closeBtn.focus();
  };

  const close = () => {
    lightbox.hidden = true;
    image.removeAttribute("src");
  };

  document.addEventListener("click", (event) => {
    const thumb = event.target.closest(".wireframe-thumb");
    if (!thumb) return;
    event.preventDefault();
    const img = thumb.querySelector("img");
    open(
      thumb.dataset.full || (img && img.src),
      img && img.alt,
      thumb.dataset.caption || ""
    );
  });

  closeBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    close();
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      close();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }, true);
}

/* --------------------------------------------------------------
   Internal showcase: sticky section dropdown under the navbar
   -------------------------------------------------------------- */
function initShowcaseJump() {
  const bar = document.getElementById("showcaseJumpbar");
  const button = document.getElementById("showcaseJumpBtn");
  const items = document.querySelectorAll(".showcase-jump-menu .dropdown-item");
  if (!bar || !button || !items.length) return;

  const sentinel = document.createElement("div");
  sentinel.className = "showcase-jumpbar-sentinel";
  sentinel.setAttribute("aria-hidden", "true");
  bar.parentNode.insertBefore(sentinel, bar);

  const navHeight = () => {
    const nav = document.getElementById("mainNav");
    return nav ? nav.offsetHeight : 72;
  };

  const applyStuck = (shouldStick) => {
    const isStuck = bar.classList.contains("is-stuck");
    if (shouldStick && !isStuck) {
      sentinel.style.height = `${bar.offsetHeight}px`;
      bar.style.top = `${navHeight()}px`;
      bar.classList.add("is-stuck");
    } else if (!shouldStick && isStuck) {
      bar.classList.remove("is-stuck");
      bar.style.top = "";
      sentinel.style.height = "";
    }
  };

  const pinBar = () => {
    applyStuck(sentinel.getBoundingClientRect().top <= navHeight());
  };

  const pinObserver = new IntersectionObserver(
    ([entry]) => {
      applyStuck(!entry.isIntersecting && entry.boundingClientRect.top <= navHeight());
    },
    {
      root: null,
      threshold: 0,
      rootMargin: `-${navHeight()}px 0px 0px 0px`
    }
  );
  pinObserver.observe(sentinel);

  const setCurrent = (id, label) => {
    if (button.textContent === label) {
      items.forEach((item) => item.classList.toggle("active", item.dataset.section === id));
      return;
    }
    button.textContent = label;
    items.forEach((item) => {
      const isMatch = item.dataset.section === id;
      item.classList.toggle("active", isMatch);
      if (isMatch) {
        item.setAttribute("aria-current", "true");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  };

  items.forEach((item) => {
    item.addEventListener("click", () => {
      setCurrent(item.dataset.section, item.textContent.trim());
    });
  });

  const sections = [...items]
    .map((item) => document.getElementById(item.dataset.section))
    .filter(Boolean);

  const markerOffset = () => navHeight() + bar.offsetHeight + 16;

  const updateFromScroll = () => {
    pinBar();
    if (!sections.length) return;
    const offset = markerOffset();
    let current = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= offset) {
        current = section;
      }
    });
    const item = [...items].find((el) => el.dataset.section === current.id);
    if (item) {
      setCurrent(item.dataset.section, item.textContent.trim());
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateFromScroll();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("hashchange", onScroll);
  updateFromScroll();
}

/* --------------------------------------------------------------
   Work projects: filter visible cards by a tag from data-tags
   -------------------------------------------------------------- */
function initWorkFilter() {
  const filter = document.getElementById("workTagFilter");
  const status = document.getElementById("workFilterStatus");
  const projects = Array.from(document.querySelectorAll("#work .project[data-tags]"));
  if (!filter || !projects.length) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const exitDuration = 280;
  const moveDuration = 420;
  let activeAnimations = [];
  let exitTimer;
  let transitionId = 0;

  const tagLabels = {
    "ai-assisted": "AI-Assisted",
    "brand-identity": "Brand Identity",
    "cms-development": "CMS Development",
    "data-systems": "Data & Database",
    "mobile-app-design": "Mobile App Design",
    "project-coordination": "Project Coordination",
    "prototyping": "Prototyping",
    "system-development": "System Development",
    "uxui-design": "UX/UI Design",
    "web-accessibility": "Web Accessibility",
    "web-design-development": "Web Design & Development",
    "workflow-design": "Workflow Design"
  };

  const tagAliases = {
    "ai-assisted-workflow": "ai-assisted",
    "cms-customization": "cms-development",
    "cms-development-inhouse": "cms-development",
    "cms-development-thirdparty": "cms-development",
    "color-theory": "brand-identity",
    "coordination": "project-coordination",
    "creative-direction": "brand-identity",
    "data-mapping": "data-systems",
    "database": "data-systems",
    "dynamic-data-integration": "data-systems",
    "ecommerce-workflows": "data-systems",
    "front-end-development": "web-design-development",
    "graphics-design": "brand-identity",
    "information-architecture": "uxui-design",
    "journey-mapping": "uxui-design",
    "logo-design": "brand-identity",
    "responsive-layout": "web-design-development",
    "sql": "data-systems",
    "system-design": "system-development",
    "ux-review": "uxui-design",
    "vector-illustration": "brand-identity",
    "wcag": "web-accessibility",
    "web-accessibility": "web-accessibility",
    "website-audit": "ai-assisted",
    "web-development": "web-design-development",
    "web-design": "web-design-development",
    "prototype": "prototyping"
  };

  const normalizeTag = (tag) => tagAliases[tag] || tag;
  const formatTag = (tag) => tagLabels[tag] || tag
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const getProjectTags = (project) => [...new Set(
    project.dataset.tags.split(/\s+/).filter(Boolean).map(normalizeTag)
  )];

  const tags = [...new Set(projects.flatMap(getProjectTags))]
    .sort((a, b) => formatTag(a).localeCompare(formatTag(b)));

  tags.forEach((tag) => {
    const option = document.createElement("option");
    option.value = tag;
    option.textContent = formatTag(tag);
    filter.appendChild(option);
  });

  const finishFilter = (visibleProjects, enteringProjects, currentTransitionId) => {
    const enteringProjectSet = new Set(enteringProjects);
    const finalPositions = new Map(
      visibleProjects.map((project) => [project, project.getBoundingClientRect()])
    );

    activeAnimations = visibleProjects.flatMap((project) => {
      const firstPosition = project.dataset.filterX
        ? {
            left: Number(project.dataset.filterX),
            top: Number(project.dataset.filterY)
          }
        : null;
      const finalPosition = finalPositions.get(project);
      delete project.dataset.filterX;
      delete project.dataset.filterY;

      if (!firstPosition || enteringProjectSet.has(project)) return [];

      const deltaX = firstPosition.left - finalPosition.left;
      const deltaY = firstPosition.top - finalPosition.top;
      if (!deltaX && !deltaY) return [];

      return [project.animate([
        { transform: `translate(${deltaX}px, ${deltaY}px)` },
        { transform: "translate(0, 0)" }
      ], {
        duration: moveDuration,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)"
      })];
    });

    enteringProjects.forEach((project) => {
      activeAnimations.push(project.animate([
        { opacity: 0, transform: "scale(0.94)" },
        { opacity: 1, transform: "scale(1)" }
      ], {
        duration: moveDuration,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)"
      }));
    });

    Promise.all(activeAnimations.map((animation) => animation.finished.catch(() => {})))
      .then(() => {
        if (currentTransitionId !== transitionId) return;
        projects.forEach((project) => {
          project.classList.remove("is-filter-entering", "is-filter-exiting");
          project.style.removeProperty("z-index");
        });
        activeAnimations = [];
      });
  };

  const updateProjects = () => {
    transitionId += 1;
    const currentTransitionId = transitionId;
    window.clearTimeout(exitTimer);
    activeAnimations.forEach((animation) => animation.cancel());
    activeAnimations = [];

    const selectedTag = filter.value;
    let visibleCount = 0;
    const firstPositions = new Map(
      projects
        .filter((project) => !project.classList.contains("d-none"))
        .map((project) => [project, project.getBoundingClientRect()])
    );
    const exitingProjects = [];
    const enteringProjects = [];

    projects.forEach((project) => {
      const projectTags = getProjectTags(project);
      const isVisible = !selectedTag || projectTags.includes(selectedTag);
      const wasHidden = project.classList.contains("d-none")
        || project.classList.contains("is-filter-exiting");
      project.classList.remove("is-filter-entering", "is-filter-exiting");
      project.style.removeProperty("z-index");
      project.removeAttribute("aria-hidden");
      project.removeAttribute("inert");

      if (isVisible) {
        visibleCount += 1;
        if (wasHidden) {
          enteringProjects.push(project);
        }
      } else {
        exitingProjects.push(project);
      }
    });

    if (reduceMotion.matches) {
      projects.forEach((project) => {
        const isVisible = !selectedTag || getProjectTags(project).includes(selectedTag);
        project.classList.toggle("d-none", !isVisible);
        project.toggleAttribute("aria-hidden", !isVisible);
        project.toggleAttribute("inert", !isVisible);
      });
    } else {
      exitingProjects.forEach((project) => {
        project.classList.add("is-filter-exiting");
        project.style.zIndex = "1";
        project.setAttribute("aria-hidden", "true");
        project.setAttribute("inert", "");
        activeAnimations.push(project.animate([
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: "scale(0.88)" }
        ], {
          duration: exitDuration,
          easing: "ease-in"
        }));
      });

      exitTimer = window.setTimeout(() => {
        activeAnimations.forEach((animation) => animation.cancel());
        activeAnimations = [];

        exitingProjects.forEach((project) => {
          project.classList.add("d-none");
          project.classList.remove("is-filter-exiting");
          project.style.removeProperty("z-index");
        });

        const visibleProjects = projects.filter((project) => (
          !selectedTag || getProjectTags(project).includes(selectedTag)
        ));

        enteringProjects.forEach((project) => {
          project.classList.remove("d-none");
          project.classList.add("is-filter-entering");
          project.classList.add("is-visible");
          project.style.zIndex = "3";
          project.removeAttribute("aria-hidden");
          project.removeAttribute("inert");
        });

        visibleProjects.forEach((project) => {
          const firstPosition = firstPositions.get(project);
          if (firstPosition) {
            project.dataset.filterX = String(firstPosition.left);
            project.dataset.filterY = String(firstPosition.top);
          }
          project.removeAttribute("aria-hidden");
          project.removeAttribute("inert");
        });

        finishFilter(visibleProjects, enteringProjects, currentTransitionId);
      }, exitDuration);
    }

    if (status) {
      const label = selectedTag ? formatTag(selectedTag) : "All Projects";
      status.textContent = `${visibleCount} ${visibleCount === 1 ? "project" : "projects"} shown for ${label}.`;
    }
  };

  filter.addEventListener("change", updateProjects);
  updateProjects();
}


/* --------------------------------------------------------------
   Fade in animation on screen
   -------------------------------------------------------------- */

function initStaggeredFadeIn(sectionSelector = '.fade-in-container', itemSelector = '.fade-in', delayStep = 150) {
  const sections = document.querySelectorAll(sectionSelector);

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Find all boxes inside this specific section
        const items = entry.target.querySelectorAll(itemSelector);

        items.forEach((item, index) => {
          // Multiply index by delayStep (e.g., 0ms, 150ms, 300ms, 450ms)
          item.style.transitionDelay = `${index * delayStep}ms`;
          item.classList.add('is-visible');
        });

        // Unobserve the section so the animation only runs once
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.2 // Triggers when 20% of the section is visible
  });

  sections.forEach(section => observer.observe(section));
}


/* --------------------------------------------------------------
   Mask in animation on screen
   -------------------------------------------------------------- */

function initMaskIn() {
  const blocks = document.querySelectorAll(".mask-block");

  // Apply a staggered delay to each line inside a block
  blocks.forEach((block, blockIndex) => {
    const lines = block.querySelectorAll(".mask-text");
    lines.forEach((line, index) => {
      const delay = (blockIndex * 150) + (index * 100);
      line.style.transitionDelay = `${delay}ms`;
    });
  });

  // Trigger animation once when scrolled into view
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target); // Run only once
        }
      });
    },
    { threshold: 0.15 }
  );

  blocks.forEach((block) => observer.observe(block));
}


/* --------------------------------------------------------------
   Cursor Tracker
   -------------------------------------------------------------- */

const circle = document.querySelector(".cursor-follower");

let mouseX = -100;
let mouseY = -100;
let circleX = -100;
let circleY = -100;

// Lower = slower/heavier delay (e.g., 0.08), Higher = snappier (e.g., 0.25)
const ease = 0.2;

window.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor() {
  // Move a percentage of the remaining distance each frame
  circleX += (mouseX - circleX) * ease;
  circleY += (mouseY - circleY) * ease;

  // Subtract half of width/height (16px) to center the 32px circle on the tip
  circle.style.transform = `translate3d(${circleX - 90}px, ${circleY - 90}px, 0)`;

  requestAnimationFrame(animateCursor);
}

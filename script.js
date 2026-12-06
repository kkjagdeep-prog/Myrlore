/* ==========================================
   MYRLORE® — MAIN INTERACTION SYSTEM
   A2 CHROME SCULPTURE · GSAP · UI
   CAPRI CINEMATIC SECRET ARCHIVE
========================================== */

(() => {
  "use strict";

  /* ==========================================
     CORE
  ========================================== */

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const body = document.body;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const touchDevice = window.matchMedia(
    "(hover: none), (pointer: coarse)"
  ).matches;

  const gsapInstance = window.gsap || null;
  const ScrollTriggerPlugin = window.ScrollTrigger || null;

  if (gsapInstance && ScrollTriggerPlugin) {
    gsapInstance.registerPlugin(ScrollTriggerPlugin);
  }

  /* ==========================================
     PAGE LOADER — FAILSAFE
  ========================================== */

  const loader = $("#pageLoader");
  let loaderHidden = false;

  function hideLoader() {
    if (loaderHidden) return;

    loaderHidden = true;
    body.classList.add("loaded");

    if (loader) {
      loader.classList.add("loaded");
      loader.style.pointerEvents = "none";

      window.setTimeout(() => {
        loader.style.display = "none";
      }, 900);
    }
  }

  // Normal page-load completion.
  window.addEventListener("load", () => {
    window.setTimeout(hideLoader, 450);
  }, { once: true });

  // Independent fallback if a script or external resource fails.
  window.setTimeout(hideLoader, 6000);

  // Also recover when the page is restored from browser cache.
  window.addEventListener("pageshow", event => {
    if (event.persisted) hideLoader();
  });

  /* ==========================================
     FOOTER YEAR
  ========================================== */

  const year = $("#year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* ==========================================
     NAVIGATION
  ========================================== */

  const menuToggle = $("#menuToggle");
  const menuClose = $("#menuClose");
  const menuPanel = $("#menuPanel");

  function openMenu() {
    if (!menuPanel) return;

    menuPanel.classList.add("open");
    menuPanel.setAttribute("aria-hidden", "false");
    menuPanel.removeAttribute("inert");

    menuToggle?.setAttribute("aria-expanded", "true");
    menuToggle?.setAttribute("aria-label", "Close menu");

    body.style.overflow = "hidden";
  }

  function closeMenu() {
    if (!menuPanel) return;

    menuPanel.classList.remove("open");
    menuPanel.setAttribute("aria-hidden", "true");
    menuPanel.setAttribute("inert", "");

    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open menu");

    body.style.overflow = "";
  }

  menuToggle?.addEventListener("click", () => {
    menuPanel.classList.contains("open")
      ? closeMenu()
      : openMenu();
  });

  menuClose?.addEventListener("click", closeMenu);

  $$("#menuPanel a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
      closeCaseStudy();
      closeSecretArchive();
    }
  });

  /* ==========================================
     CURSOR GLOW
  ========================================== */

  const cursorGlow = $("#cursorGlow");

  if (cursorGlow && !touchDevice && !reducedMotion) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let currentX = mouseX;
    let currentY = mouseY;

    window.addEventListener("mousemove", event => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    }, { passive: true });

    function animateCursor() {
      currentX += (mouseX - currentX) * 0.12;
      currentY += (mouseY - currentY) * 0.12;

      cursorGlow.style.left = `${currentX}px`;
      cursorGlow.style.top = `${currentY}px`;

      requestAnimationFrame(animateCursor);
    }

    animateCursor();

    $$("a, button, .work-card").forEach(element => {
      element.addEventListener("mouseenter", () => {
        cursorGlow.classList.add("is-active", "cursor-hover");

        if (element.matches(".work-card")) {
          cursorGlow.classList.add("cursor-project");
          cursorGlow.dataset.label = "VIEW PROJECT";
        }
      });

      element.addEventListener("mouseleave", () => {
        cursorGlow.classList.remove(
          "is-active",
          "cursor-hover",
          "cursor-project"
        );

        cursorGlow.removeAttribute("data-label");
      });
    });
  }

  /* ==========================================
     GSAP REVEALS
  ========================================== */

  const revealElements = $$(".reveal");

  if (gsapInstance && !reducedMotion) {
    revealElements.forEach(element => {
      gsapInstance.fromTo(
        element,
        {
          y: 45,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: ScrollTriggerPlugin
            ? {
                trigger: element,
                start: "top 88%",
                once: true
              }
            : undefined,
          onComplete: () => {
            element.classList.add("is-visible");
          }
        }
      );
    });

    const heroCopy = $(".hero-copy");

    if (heroCopy) {
      gsapInstance.fromTo(
        heroCopy,
        {
          y: 35,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          delay: 0.3,
          ease: "power3.out",
          clearProps: "transform"
        }
      );
    }
  } else {
    revealElements.forEach(element => {
      element.classList.add("is-visible");
      element.style.opacity = "1";
      element.style.transform = "none";
    });
  }

  /* ==========================================
     SERVICES ACCORDION
  ========================================== */

  const serviceItems = $$(".service-item");

  serviceItems.forEach(item => {
    const trigger = $(".service-trigger", item);
    const panel = $(".service-details", item);

    if (!trigger || !panel) return;

    const initiallyOpen =
      trigger.getAttribute("aria-expanded") === "true";

    panel.hidden = !initiallyOpen;

    item.classList.toggle("is-open", initiallyOpen);
    item.classList.toggle("is-active", initiallyOpen);

    trigger.addEventListener("click", () => {
      const isOpen =
        trigger.getAttribute("aria-expanded") === "true";

      serviceItems.forEach(otherItem => {
        const otherTrigger = $(".service-trigger", otherItem);
        const otherPanel = $(".service-details", otherItem);

        if (!otherTrigger || !otherPanel) return;

        otherTrigger.setAttribute("aria-expanded", "false");
        otherPanel.hidden = true;

        otherItem.classList.remove("is-open", "is-active");
      });

      if (!isOpen) {
        trigger.setAttribute("aria-expanded", "true");
        panel.hidden = false;

        item.classList.add("is-open", "is-active");
      }
    });
  });

  /* ==========================================
     PROJECT DATA
  ========================================== */

  const projects = {
    corroguard: {
      number: "PROJECT / 001",
      title: "CorroGuard",
      category: "ENGINEERING · DIGITAL PLATFORM",
      summary: "An interactive engineering chemistry platform exploring corrosion analysis and prevention.",
      overview: "CorroGuard is an educational engineering chemistry project designed to explain corrosion risk through interactive analysis, material information and prevention concepts.",
      features: [
        "Interactive corrosion risk calculator",
        "Metal material information",
        "Metal compatibility checker",
        "Corrosion type explanations",
        "Case studies and prevention information"
      ],
      technologies: ["HTML", "CSS", "JavaScript", "Chart.js"],
      status: "ACADEMIC CAPSTONE PROJECT",
      symbol: "CG",
      caption: "MATERIAL INTELLIGENCE",
      visual: "corro"
    },

    floodwatch: {
      number: "PROJECT / 002",
      title: "FloodWatch Chennai",
      category: "DATA · MAPPING · WEB PLATFORM",
      summary: "A web-based flood awareness and risk analysis platform focused on Chennai.",
      overview: "FloodWatch Chennai brings rainfall information, drainage infrastructure and geographic data together in an interactive platform for exploring urban flood-related information.",
      features: [
        "Rainfall statistics and visualisations",
        "Annual rainfall comparisons",
        "Interactive drainage infrastructure map",
        "Zone and ward search",
        "Drainage condition information",
        "Flood risk and awareness sections"
      ],
      technologies: ["HTML", "CSS", "JavaScript", "Leaflet", "Chart.js", "Python"],
      status: "ACADEMIC CAPSTONE PROJECT",
      symbol: "FW",
      caption: "CHENNAI / INDIA",
      visual: "flood"
    },

    aether: {
      number: "PROJECT / 003",
      title: "AETHER",
      category: "DIGITAL EXPERIENCE",
      summary: "An exploration of immersive digital environments and expressive 3D design.",
      overview: "AETHER is a creative concept exploring how three-dimensional visuals and interactive interfaces can create distinctive digital experiences.",
      features: [
        "Immersive visual direction",
        "3D interface concepts",
        "Interactive experience planning",
        "Experimental digital layouts"
      ],
      technologies: ["Three.js", "JavaScript", "WebGL", "CSS"],
      status: "INDEPENDENT CONCEPT",
      symbol: "A",
      caption: "IMMERSIVE DIGITAL WORLDS",
      visual: "aether"
    },

    nexus: {
      number: "PROJECT / 004",
      title: "NEXUS AI",
      category: "DIGITAL PRODUCT",
      summary: "A concept for an intelligent interface and unified command dashboard.",
      overview: "NEXUS AI is a conceptual product direction exploring how complex information and AI-assisted workflows might be presented through a clear digital interface.",
      features: [
        "Dashboard interface concept",
        "Information hierarchy",
        "AI interaction concepts",
        "Visual system exploration"
      ],
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "INDEPENDENT CONCEPT",
      symbol: "N",
      caption: "INTELLIGENCE INTERFACE",
      visual: "nexus"
    },

    monolith: {
      number: "PROJECT / 005",
      title: "MONOLITH",
      category: "DIGITAL EXPERIENCE",
      summary: "A study in minimal digital architecture and bold visual composition.",
      overview: "MONOLITH is a conceptual exploration of structured layouts, restrained visual language and digital presentation.",
      features: [
        "Minimal interface direction",
        "Editorial layout exploration",
        "Typography studies",
        "Visual composition"
      ],
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "INDEPENDENT CONCEPT",
      symbol: "M",
      caption: "STRUCTURE / FORM",
      visual: "monolith"
    },

    sentinel: {
      number: "PROJECT / 006",
      title: "SENTINEL",
      category: "DATA · DIGITAL PRODUCT",
      summary: "A conceptual monitoring dashboard focused on clarity and information.",
      overview: "SENTINEL explores a dashboard concept for presenting system information and monitoring data through a structured interface.",
      features: [
        "Monitoring dashboard concept",
        "Information visualisation",
        "Interface hierarchy",
        "Data presentation"
      ],
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "INDEPENDENT CONCEPT",
      symbol: "S",
      caption: "SYSTEM MONITORING",
      visual: "sentinel"
    },

    form01: {
      number: "PROJECT / 007",
      title: "FORM 01",
      category: "CREATIVE EXPERIMENT",
      summary: "An experimental study of geometry, typography and digital form.",
      overview: "FORM 01 explores the relationship between simple geometry, visual rhythm and expressive digital composition.",
      features: [
        "Geometric compositions",
        "Typography experiments",
        "Motion studies",
        "Visual exploration"
      ],
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "CREATIVE EXPERIMENT",
      symbol: "F",
      caption: "FORM / STUDY 001",
      visual: "form"
    },

    orbital: {
      number: "PROJECT / 008",
      title: "ORBITAL",
      category: "CREATIVE EXPERIMENT",
      summary: "A motion and interaction study inspired by orbital movement.",
      overview: "ORBITAL is an experimental visual concept using circular movement and spatial composition to explore motion in digital interfaces.",
      features: [
        "Orbital motion studies",
        "Animated visual elements",
        "Spatial composition",
        "Interaction exploration"
      ],
      technologies: ["JavaScript", "CSS", "Three.js"],
      status: "CREATIVE EXPERIMENT",
      symbol: "O",
      caption: "MOTION / ORBIT",
      visual: "orbital"
    },

    sonora: {
      number: "PROJECT / 009",
      title: "SONORA",
      category: "DIGITAL EXPERIENCE",
      summary: "A conceptual digital experience exploring sound and visual identity.",
      overview: "SONORA is a creative concept exploring the visual language of sound through digital composition and interface design.",
      features: [
        "Sound-inspired visual direction",
        "Interface concept",
        "Typography exploration",
        "Digital identity studies"
      ],
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "INDEPENDENT CONCEPT",
      symbol: "SO",
      caption: "SOUND / EXPERIENCE",
      visual: "sonora"
    },

    atlas: {
      number: "PROJECT / 010",
      title: "ATLAS",
      category: "DATA · MAPPING",
      summary: "A conceptual exploration of geographic information and digital mapping.",
      overview: "ATLAS explores how geographic information can be organised and presented through accessible digital interfaces.",
      features: [
        "Mapping interface concept",
        "Geographic data presentation",
        "Location-based information",
        "Visual hierarchy"
      ],
      technologies: ["JavaScript", "Leaflet", "HTML", "CSS"],
      status: "INDEPENDENT CONCEPT",
      symbol: "AT",
      caption: "GEOGRAPHIC EXPLORATION",
      visual: "atlas"
    },

    apex: {
      number: "PROJECT / 011",
      title: "APEX",
      category: "DIGITAL EXPERIENCE",
      summary: "A concept exploring high-impact digital presentation and interaction.",
      overview: "APEX is a conceptual study of digital presentation, expressive typography and a confident visual system.",
      features: [
        "Visual identity direction",
        "Digital layout concept",
        "Typography studies",
        "Interaction planning"
      ],
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "INDEPENDENT CONCEPT",
      symbol: "A",
      caption: "BEYOND THE EXPECTED",
      visual: "apex"
    },

    echo: {
      number: "PROJECT / 012",
      title: "ECHO",
      category: "CREATIVE EXPERIMENT",
      summary: "A digital identity study exploring personal data and visual expression.",
      overview: "ECHO is a creative experiment exploring how digital identity and personal information might be represented through a distinctive visual system.",
      features: [
        "Digital identity exploration",
        "Personal data concept",
        "Visual system studies",
        "Experimental interface direction"
      ],
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "CREATIVE EXPERIMENT",
      symbol: "E",
      caption: "DIGITAL IDENTITY STUDY",
      visual: "echo"
    }
  };

  /* ==========================================
     PROJECT FILTERS
  ========================================== */

  const projectCards = $$("[data-case-study]");
  const filterButtons = $$("[data-filter]");

  function applyProjectFilter(filter) {
    projectCards.forEach(card => {
      const category = card.dataset.projectCategory || "";
      const visible = filter === "all" || category === filter;

      card.hidden = !visible;
      card.classList.toggle("is-filtered-out", !visible);
    });

    filterButtons.forEach(button => {
      const active = button.dataset.filter === filter;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      applyProjectFilter(button.dataset.filter || "all");
    });
  });

  /* ==========================================
     CASE STUDY MODAL
  ========================================== */

  const caseModal = $("#caseStudyModal");
  const casePanel = $(".case-panel", caseModal || document);

  const caseHeroArt = $("#caseHeroArt");
  const caseIndex = $("#caseIndex");
  const caseSymbol = $("#caseSymbol");
  const caseArtCaption = $("#caseArtCaption");
  const caseCategory = $("#caseCategory");
  const caseTitle = $("#caseTitle");
  const caseSummary = $("#caseSummary");
  const caseOverview = $("#caseOverview");
  const caseFeatures = $("#caseFeatures");
  const caseTech = $("#caseTech");
  const caseStatusText = $("#caseStatusText");

  let lastFocusedElement = null;

  function populateCaseStudy(projectId) {
    const project = projects[projectId];

    if (!project) return false;

    if (caseIndex) caseIndex.textContent = project.number;
    if (caseSymbol) caseSymbol.textContent = project.symbol;
    if (caseArtCaption) caseArtCaption.textContent = project.caption;
    if (caseCategory) caseCategory.textContent = project.category;
    if (caseTitle) caseTitle.textContent = project.title;
    if (caseSummary) caseSummary.textContent = project.summary;
    if (caseOverview) caseOverview.textContent = project.overview;

    if (caseStatusText) {
      caseStatusText.textContent = project.status;
    }

    if (caseHeroArt) {
      Object.values(projects).forEach(entry => {
        caseHeroArt.classList.remove(`case-art-${entry.visual}`);
      });

      caseHeroArt.dataset.project = projectId;
      caseHeroArt.classList.add(`case-art-${project.visual}`);
    }

    if (caseFeatures) {
      caseFeatures.replaceChildren();

      project.features.forEach(feature => {
        const item = document.createElement("li");
        item.textContent = feature;
        caseFeatures.appendChild(item);
      });
    }

    if (caseTech) {
      caseTech.replaceChildren();

      project.technologies.forEach(technology => {
        const tag = document.createElement("span");
        tag.className = "case-tech-tag";
        tag.textContent = technology;
        caseTech.appendChild(tag);
      });
    }

    return true;
  }

  function openCaseStudy(projectId, trigger) {
    if (!caseModal || !populateCaseStudy(projectId)) return;

    lastFocusedElement = trigger || document.activeElement;

    caseModal.classList.add("is-open");
    caseModal.setAttribute("aria-hidden", "false");
    caseModal.removeAttribute("inert");

    body.classList.add("case-open");

    if (gsapInstance && !reducedMotion && casePanel) {
      gsapInstance.fromTo(
        casePanel,
        { opacity: 0.65 },
        {
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
          clearProps: "opacity"
        }
      );
    }

    window.setTimeout(() => {
      casePanel?.focus();
    }, 50);
  }

  function closeCaseStudy() {
    if (!caseModal) return;

    caseModal.classList.remove("is-open");
    caseModal.setAttribute("aria-hidden", "true");
    caseModal.setAttribute("inert", "");

    body.classList.remove("case-open");

    if (lastFocusedElement?.isConnected) {
      lastFocusedElement.focus();
    }
  }

  projectCards.forEach(card => {
    card.addEventListener("click", event => {
      const projectId = card.dataset.caseStudy;

      if (!projects[projectId]) return;

      event.preventDefault();
      openCaseStudy(projectId, card);
    });
  });

  $$("[data-case-close]").forEach(button => {
    button.addEventListener("click", closeCaseStudy);
  });

  $("#caseClose")?.addEventListener("click", closeCaseStudy);

  caseModal?.addEventListener("click", event => {
    if (event.target === caseModal) {
      closeCaseStudy();
    }
  });

  casePanel?.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;

    const focusable = $$(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      casePanel
    ).filter(element => element.offsetParent !== null);

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === last
    ) {
      event.preventDefault();
      first.focus();
    }
  });

  /* ==========================================
     MAGNETIC ELEMENTS
  ========================================== */

  if (!touchDevice && !reducedMotion && gsapInstance) {
    $$("[data-magnetic], .magnetic, .nav-cta").forEach(element => {
      element.addEventListener("mousemove", event => {
        const rect = element.getBoundingClientRect();

        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;

        gsapInstance.to(element, {
          x: x * 0.15,
          y: y * 0.15,
          duration: 0.3,
          ease: "power2.out"
        });
      });

      element.addEventListener("mouseleave", () => {
        gsapInstance.to(element, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: "elastic.out(1, 0.4)"
        });
      });
    });
  }

  /* ==========================================
     PAGE TRANSITIONS
  ========================================== */

  const pageTransition = $("#pageTransition");
  const transitionCurtain = $(".transition-curtain");

  let transitionRunning = false;

  function setTransitionState(active) {
    if (!pageTransition) return;

    pageTransition.classList.toggle("active", active);
    pageTransition.classList.toggle("is-active", active);

    pageTransition.setAttribute(
      "aria-hidden",
      active ? "false" : "true"
    );

    if (active) {
      pageTransition.removeAttribute("inert");
    } else {
      pageTransition.setAttribute("inert", "");
    }
  }

  function runPageTransition(url) {
    if (transitionRunning || !pageTransition) {
      window.location.href = url;
      return;
    }

    transitionRunning = true;
    setTransitionState(true);

    if (gsapInstance && !reducedMotion) {
      const timeline = gsapInstance.timeline({
        onComplete: () => {
          window.location.href = url;
        }
      });

      let hasAnimation = false;

      if (transitionCurtain) {
        timeline.to(transitionCurtain, {
          scaleY: 1,
          duration: 0.65,
          ease: "power4.inOut",
          transformOrigin: "bottom center"
        });

        hasAnimation = true;
      }

      if (!hasAnimation) {
        window.location.href = url;
      }
    } else {
      if (transitionCurtain) {
        transitionCurtain.style.transform = "scaleY(1)";
      }

      window.setTimeout(() => {
        window.location.href = url;
      }, 200);
    }
  }

  $$("a[href]").forEach(link => {
    link.addEventListener("click", event => {
      const href = link.getAttribute("href");

      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        link.target === "_blank" ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) return;

      let destination;

      try {
        destination = new URL(href, window.location.href);
      } catch {
        return;
      }

      if (destination.origin !== location.origin) return;
      if (destination.pathname === location.pathname) return;

      event.preventDefault();
      runPageTransition(destination.href);
    });
  });

  /* ==========================================
     THREE.JS — A2 CHROME SCULPTURE
     DYNAMIC IMPORT: UI SURVIVES IMPORT FAILURE
  ========================================== */

  async function initialiseThree() {
    const canvas = $("#webgl");

    if (!canvas) return;

    try {
      const THREE = await import("three");

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(
        38,
        1,
        0.1,
        100
      );

      camera.position.z = 7;

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });

      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio || 1,
          touchDevice ? 1.25 : 1.5
        )
      );

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      scene.add(new THREE.AmbientLight(0xffffff, 1.15));

      const keyLight = new THREE.DirectionalLight(0xffffff, 3.5);
      keyLight.position.set(4, 5, 6);
      scene.add(keyLight);

      const fillLight = new THREE.PointLight(0xc6d4e8, 30, 20);
      fillLight.position.set(-4, 1, 3);
      scene.add(fillLight);

      const rimLight = new THREE.PointLight(0xffffff, 25, 20);
      rimLight.position.set(3, -4, -2);
      scene.add(rimLight);

      const warmLight = new THREE.PointLight(0xc6b69a, 12, 18);
      warmLight.position.set(0, 4, -4);
      scene.add(warmLight);

      const sculpture = new THREE.Group();
      scene.add(sculpture);

      const chromeMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xd6d9dc,
        metalness: 1,
        roughness: 0.025,
        clearcoat: 1,
        clearcoatRoughness: 0.015,
        envMapIntensity: 3.5
      });

      const darkChromeMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x777e86,
        metalness: 1,
        roughness: 0.045,
        clearcoat: 1,
        clearcoatRoughness: 0.025,
        envMapIntensity: 3.5
      });

      const geometryList = [];
      const materialList = [
        chromeMaterial,
        darkChromeMaterial
      ];

      // Central polished core.
      const coreGeometry = new THREE.SphereGeometry(0.48, 64, 48);
      geometryList.push(coreGeometry);

      const core = new THREE.Mesh(coreGeometry, chromeMaterial);
      sculpture.add(core);

      // Nine curved blades form the A2 liquid-metal silhouette.
      const bladeCount = 9;

      for (let i = 0; i < bladeCount; i++) {
        const angle = (i / bladeCount) * Math.PI * 2;

        const bladeGeometry = new THREE.TorusGeometry(
          0.95,
          0.115,
          20,
          100,
          Math.PI * 1.22
        );

        geometryList.push(bladeGeometry);

        const blade = new THREE.Mesh(
          bladeGeometry,
          i % 2 === 0 ? chromeMaterial : darkChromeMaterial
        );

        blade.position.set(
          Math.cos(angle) * 0.22,
          Math.sin(angle) * 0.22,
          Math.sin(angle * 2) * 0.18
        );

        blade.rotation.set(
          Math.sin(angle) * 0.9,
          Math.cos(angle) * 0.8,
          angle
        );

        blade.scale.set(
          1 + Math.sin(angle) * 0.12,
          0.78 + Math.cos(angle) * 0.12,
          0.72
        );

        sculpture.add(blade);
      }

      // Three fine metallic filaments.
      for (let i = 0; i < 3; i++) {
        const filamentGeometry = new THREE.TorusGeometry(
          1.55 + i * 0.13,
          0.012,
          8,
          180
        );

        geometryList.push(filamentGeometry);

        const filamentMaterial = new THREE.MeshBasicMaterial({
          color: i === 1 ? 0xc6b69a : 0xd9e0e7,
          transparent: true,
          opacity: 0.55
        });

        materialList.push(filamentMaterial);

        const filament = new THREE.Mesh(
          filamentGeometry,
          filamentMaterial
        );

        filament.rotation.set(
          0.5 + i * 0.65,
          0.2 + i * 0.45,
          i * 0.8
        );

        sculpture.add(filament);
      }

      // Fine floating particles.
      const particleCount = touchDevice ? 65 : 130;

      const particleGeometry = new THREE.BufferGeometry();
      geometryList.push(particleGeometry);

      const positions = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 5.5;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
      }

      particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );

      const particleMaterial = new THREE.PointsMaterial({
        color: 0xd4dbe3,
        size: 0.018,
        transparent: true,
        opacity: 0.55,
        sizeAttenuation: true
      });

      materialList.push(particleMaterial);

      const particles = new THREE.Points(
        particleGeometry,
        particleMaterial
      );

      scene.add(particles);

      const pointer = { x: 0, y: 0 };

      if (!touchDevice) {
        window.addEventListener("mousemove", event => {
          pointer.x =
            (event.clientX / window.innerWidth - 0.5) * 2;

          pointer.y =
            (event.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
      }

      function resizeRenderer() {
        const rect = canvas.getBoundingClientRect();

        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);

        renderer.setSize(width, height, false);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }

      resizeRenderer();

      let resizeObserver;

      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(resizeRenderer);
        resizeObserver.observe(canvas);
      } else {
        window.addEventListener("resize", resizeRenderer);
      }

      let animationFrame = null;
      let pageVisible = !document.hidden;
      const clock = new THREE.Clock();

      const baseScale = touchDevice ? 0.76 : 0.88;

      sculpture.scale.setScalar(baseScale);

      function animate() {
        if (!pageVisible || document.hidden) return;

        animationFrame = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        if (!reducedMotion) {
          sculpture.rotation.y +=
            (pointer.x * 0.16 - sculpture.rotation.y) * 0.025;

          sculpture.rotation.x +=
            (-pointer.y * 0.12 - sculpture.rotation.x) * 0.025;

          sculpture.rotation.y += 0.0012;

          particles.rotation.y = elapsed * 0.012;
          particles.rotation.x = elapsed * 0.006;
        }

        renderer.render(scene, camera);
      }

      function startAnimation() {
        if (animationFrame !== null) return;

        pageVisible = true;
        clock.start();
        animate();
      }

      function stopAnimation() {
        pageVisible = false;

        if (animationFrame !== null) {
          cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
      }

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopAnimation();
        } else {
          startAnimation();
        }
      });

      // Gentle scroll response.
      if (gsapInstance && !reducedMotion) {
        gsapInstance.to(sculpture.scale, {
          x: baseScale * 0.76,
          y: baseScale * 0.76,
          z: baseScale * 0.76,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        });
      }

      startAnimation();

      window.addEventListener("pagehide", () => {
        stopAnimation();
        resizeObserver?.disconnect();

        geometryList.forEach(geometry => geometry.dispose());
        materialList.forEach(material => material.dispose());

        renderer.dispose();
      }, { once: true });

    } catch (error) {
      console.error(
        "MYRLORE: Three.js could not initialise. The rest of the site will continue.",
        error
      );

      canvas.classList.add("webgl-unavailable");
    }
  }

  const canvas = $("#webgl");

  if (canvas) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          initialiseThree();
        }
      }, {
        rootMargin: "250px"
      });

      observer.observe(canvas);
    } else {
      initialiseThree();
    }
  }

  /* ==========================================
     CAPRI CINEMATIC SECRET ARCHIVE
  ========================================== */

  const konamiSequence = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a"
  ];

  let konamiProgress = 0;
  let secretOverlay = null;
  let secretActive = false;

  function createSecretArchive() {
    if (secretOverlay) return secretOverlay;

    secretOverlay = document.createElement("div");
    secretOverlay.className = "secret-archive";
    secretOverlay.id = "secretArchive";

    secretOverlay.innerHTML = `
      <div class="secret-flash" aria-hidden="true"></div>

      <div id="capriFlight" aria-hidden="true">
        <canvas id="capriCanvas" width="384" height="256"></canvas>
      </div>

      <div class="secret-content">
        <p class="secret-kicker">MYRLORE® / RESTRICTED ARCHIVE</p>

        <h2 class="secret-title">
          Stay curious.
          <span>YOU FOUND SOMETHING THAT WASN'T MEANT TO BE FOUND</span>
        </h2>

        <button class="secret-return" id="secretClose" type="button">
          RETURN TO THE STUDIO
        </button>
      </div>

      <div class="secret-corner">ARCHIVE ACCESS / 001</div>
    `;

    body.appendChild(secretOverlay);

    secretOverlay.addEventListener("click", event => {
      if (event.target === secretOverlay) {
        closeSecretArchive();
      }
    });

    $("#secretClose", secretOverlay)?.addEventListener(
      "click",
      closeSecretArchive
    );

    return secretOverlay;
  }

  function drawCapriFrame() {
    const canvas = $("#capriCanvas");

    if (!canvas) return;

    const context = canvas.getContext("2d");

    if (!context) return;

    const image = new Image();

    image.onload = () => {
      const columns = 4;
      const rows = 4;
      const frameWidth = image.width / columns;
      const frameHeight = image.height / rows;

      let frame = 0;
      let lastTime = 0;
      const frameDelay = 85;

      function renderFrame(time) {
        if (!secretActive) return;

        if (time - lastTime >= frameDelay) {
          lastTime = time;

          const column = frame % columns;
          const row = Math.floor(frame / columns);

          context.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
          );

          context.drawImage(
            image,
            column * frameWidth,
            row * frameHeight,
            frameWidth,
            frameHeight,
            0,
            0,
            canvas.width,
            canvas.height
          );

          frame = (frame + 1) % (columns * rows);
        }

        requestAnimationFrame(renderFrame);
      }

      requestAnimationFrame(renderFrame);
    };

    image.onerror = () => {
      console.warn("MYRLORE: Capri sprite image could not be loaded.");
    };

    image.src = "capri-spritesheet.png";
  }

  function openSecretArchive() {
    if (secretActive) return;

    secretActive = true;

    const overlay = createSecretArchive();

    overlay.classList.add("is-active");

    body.classList.add("secret-open");

    drawCapriFrame();

    if (gsapInstance && !reducedMotion) {
      gsapInstance.fromTo(
        overlay.querySelector(".secret-content"),
        {
          opacity: 0,
          y: 35
        },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: 0.5,
          ease: "power3.out"
        }
      );

      gsapInstance.fromTo(
        overlay.querySelector("#capriFlight"),
        {
          opacity: 0,
          scale: 0.65,
          rotation: -12
        },
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 1.2,
          ease: "power3.out"
        }
      );
    }
  }

  function closeSecretArchive() {
    if (!secretOverlay || !secretActive) return;

    secretActive = false;

    secretOverlay.classList.remove("is-active");
    body.classList.remove("secret-open");

    if (gsapInstance && !reducedMotion) {
      gsapInstance.to(
        secretOverlay.querySelector(".secret-content"),
        {
          opacity: 0,
          y: 20,
          duration: 0.3,
          ease: "power2.in"
        }
      );
    }
  }

  document.addEventListener("keydown", event => {
    const key = event.key.length === 1
      ? event.key.toLowerCase()
      : event.key;

    const expected = konamiSequence[konamiProgress];

    if (key === expected) {
      konamiProgress++;

      if (konamiProgress === konamiSequence.length) {
        konamiProgress = 0;
        openSecretArchive();
      }
    } else {
      konamiProgress = key === konamiSequence[0] ? 1 : 0;
    }
  });

  /* ==========================================
     INITIAL STATE
  ========================================== */

  // Ensure hidden panels start in the correct state.
  if (menuPanel) {
    menuPanel.setAttribute("aria-hidden", "true");
    menuPanel.setAttribute("inert", "");
  }

  if (caseModal) {
    caseModal.setAttribute("aria-hidden", "true");
    caseModal.setAttribute("inert", "");
  }

  console.info("MYRLORE interaction system initialised.");

})();

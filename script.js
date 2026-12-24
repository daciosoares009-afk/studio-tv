"use strict";

document.documentElement.classList.add("js-enabled");

const WHATSAPP_NUMBER = "558994373691";
const WHATSAPP_MESSAGE = "Olá, gostaria de agendar um horário.";
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

document.querySelectorAll(".js-whatsapp, .js-booking").forEach((link) => {
  link.href = whatsappUrl;
  link.target = "_blank";
  link.rel = "noopener";
});

document.querySelectorAll(".js-service-booking").forEach((link) => {
  const message = `Olá, gostaria de agendar o serviço ${link.dataset.service}.`;
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  link.target = "_blank";
  link.rel = "noopener";
});

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const siteHeader = document.querySelector(".site-header");

function closeMenu() {
  menuButton.classList.remove("open");
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menu");
}

navigation.querySelectorAll("a").forEach((link, index) => {
  link.style.setProperty("--menu-delay", `${index * 55 + 80}ms`);
  link.addEventListener("click", closeMenu);
});

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.classList.toggle("open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});

let scrollFrame = 0;
function updateHeaderState() {
  siteHeader.classList.toggle("scrolled", window.scrollY > 16);
  scrollFrame = 0;
}
window.addEventListener("scroll", () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeaderState);
}, { passive: true });
updateHeaderState();

const navLinks = [...navigation.querySelectorAll("a")];
const observedSections = navLinks
  .map((link) => link.getAttribute("href"))
  .filter((href) => href && href.startsWith("#"))
  .map((href) => document.querySelector(href))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });
observedSections.forEach((section) => sectionObserver.observe(section));

const revealSelector = ".reveal, .reveal-left, .reveal-right, .reveal-scale";
const revealGroups = [
  [".service-grid", ".service-card"],
  [".stats", ".stat"],
  [".testimonial-track", ".testimonial-card"],
  [".gallery-grid", ".gallery-item"]
];

revealGroups.forEach(([groupSelector, itemSelector]) => {
  document.querySelectorAll(groupSelector).forEach((group) => {
    group.querySelectorAll(itemSelector).forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${Math.min(index * 80, 400)}ms`);
    });
  });
});

const revealElements = document.querySelectorAll(revealSelector);
if (prefersReducedMotion.matches) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -4%" });
  revealElements.forEach((element) => revealObserver.observe(element));
}

const hero = document.querySelector(".hero");
requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("hero-ready")));

function parseCounter(element) {
  const original = element.textContent;
  const match = original.match(/^(.*?)(\d[\d.]*)(.*)$/);
  if (!match) return null;
  return {
    element,
    original,
    prefix: match[1],
    value: Number(match[2].replaceAll(".", "")),
    suffix: match[3]
  };
}

function animateCounter(counter) {
  if (!counter || counter.element.dataset.counted === "true") return;
  counter.element.dataset.counted = "true";
  if (prefersReducedMotion.matches) {
    counter.element.textContent = counter.original;
    return;
  }

  const startTime = performance.now();
  const duration = 1300;
  const formatter = new Intl.NumberFormat("pt-BR");

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(counter.value * eased);
    counter.element.textContent = `${counter.prefix}${formatter.format(current)}${counter.suffix}`;
    if (progress < 1) requestAnimationFrame(tick);
    else counter.element.textContent = counter.original;
  }
  requestAnimationFrame(tick);
}

const counters = [...document.querySelectorAll(".stat strong")].map(parseCounter).filter(Boolean);
const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const counter = counters.find((item) => item.element === entry.target);
    animateCounter(counter);
    observer.unobserve(entry.target);
  });
}, { threshold: 0.55 });
counters.forEach((counter) => counterObserver.observe(counter.element));

function enablePointerEffects() {
  if (!supportsFinePointer.matches || prefersReducedMotion.matches || window.innerWidth <= 991) return;

  document.querySelectorAll(".service-card").forEach((card) => {
    let frame = 0;
    card.addEventListener("pointermove", (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = card.getBoundingClientRect();
        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;
        const rotateX = ((0.5 - y / bounds.height) * 8).toFixed(2);
        const rotateY = (((x / bounds.width) - 0.5) * 8).toFixed(2);
        card.style.setProperty("--rotate-x", `${rotateX}deg`);
        card.style.setProperty("--rotate-y", `${rotateY}deg`);
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
        frame = 0;
      });
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      if (frame) cancelAnimationFrame(frame);
      card.style.setProperty("--rotate-x", "0deg");
      card.style.setProperty("--rotate-y", "0deg");
    });
  });

  document.querySelectorAll(".js-booking").forEach((button) => {
    let frame = 0;
    button.addEventListener("pointermove", (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = button.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 6;
        button.style.setProperty("--magnetic-x", `${x.toFixed(2)}px`);
        button.style.setProperty("--magnetic-y", `${y.toFixed(2)}px`);
        frame = 0;
      });
    }, { passive: true });
    button.addEventListener("pointerleave", () => {
      if (frame) cancelAnimationFrame(frame);
      button.style.setProperty("--magnetic-x", "0px");
      button.style.setProperty("--magnetic-y", "0px");
    });
  });

  const heroImage = hero.querySelector(".hero-image-wrap img");
  let heroFrame = 0;
  hero.addEventListener("pointermove", (event) => {
    if (heroFrame) cancelAnimationFrame(heroFrame);
    heroFrame = requestAnimationFrame(() => {
      const bounds = hero.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 10;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
      heroImage.style.setProperty("--parallax-x", `${x.toFixed(2)}px`);
      heroImage.style.setProperty("--parallax-y", `${y.toFixed(2)}px`);
      heroFrame = 0;
    });
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    if (heroFrame) cancelAnimationFrame(heroFrame);
    heroImage.style.setProperty("--parallax-x", "0px");
    heroImage.style.setProperty("--parallax-y", "0px");
  });

  document.querySelectorAll(".gallery-item").forEach((item) => {
    let frame = 0;
    item.addEventListener("pointermove", (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = item.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
        item.style.setProperty("--gallery-x", `${x.toFixed(2)}px`);
        item.style.setProperty("--gallery-y", `${y.toFixed(2)}px`);
        frame = 0;
      });
    }, { passive: true });
    item.addEventListener("pointerleave", () => {
      if (frame) cancelAnimationFrame(frame);
      item.style.setProperty("--gallery-x", "0px");
      item.style.setProperty("--gallery-y", "0px");
    });
  });
}
enablePointerEffects();

const faqButtons = document.querySelectorAll(".faq-item button");
faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.getAttribute("aria-controls"));
    const shouldOpen = button.getAttribute("aria-expanded") !== "true";
    faqButtons.forEach((otherButton) => {
      otherButton.setAttribute("aria-expanded", "false");
      otherButton.querySelector("span").textContent = "+";
      document.getElementById(otherButton.getAttribute("aria-controls")).classList.remove("open");
    });
    if (shouldOpen) {
      button.setAttribute("aria-expanded", "true");
      button.querySelector("span").textContent = "−";
      target.classList.add("open");
    }
  });
});

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxClose = lightbox.querySelector(".lightbox-close");
let lastFocusedElement = null;
let lightboxCleanupTimer = 0;

function openLightbox(item) {
  window.clearTimeout(lightboxCleanupTimer);
  lastFocusedElement = item;
  const thumbnail = item.querySelector("img");
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = thumbnail ? thumbnail.alt : item.dataset.alt;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  lightboxCleanupTimer = window.setTimeout(() => {
    lightboxImage.removeAttribute("src");
  }, prefersReducedMotion.matches ? 0 : 380);
  if (lastFocusedElement) lastFocusedElement.focus();
}

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => openLightbox(item));
});
document.querySelectorAll(".service-preview").forEach((item) => {
  item.addEventListener("click", () => openLightbox(item));
});
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (lightbox.classList.contains("open")) closeLightbox();
  else closeMenu();
});

const testimonialTrack = document.querySelector(".testimonial-track");
const dots = document.querySelectorAll(".scroll-hint span");
testimonialTrack.addEventListener("scroll", () => {
  const cards = testimonialTrack.querySelectorAll(".testimonial-card");
  if (!cards.length) return;
  const index = Math.round(testimonialTrack.scrollLeft / cards[0].offsetWidth);
  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === Math.min(index, dots.length - 1));
  });
}, { passive: true });

window.addEventListener("resize", () => {
  if (window.innerWidth > 991) closeMenu();
}, { passive: true });

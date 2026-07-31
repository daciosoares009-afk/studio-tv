"use strict";

const WHATSAPP_NUMBER = "5500000000000";
const WHATSAPP_MESSAGE = "Olá, gostaria de agendar um horário.";
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

document.querySelectorAll(".js-whatsapp, .js-booking").forEach((link) => {
  link.href = whatsappUrl;
  link.target = "_blank";
  link.rel = "noopener";
});

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

function closeMenu() {
  menuButton.classList.remove("open");
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menu");
}

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.classList.toggle("open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});

navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });

const navLinks = [...navigation.querySelectorAll("a")];
const observedSections = navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });
observedSections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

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

function openLightbox(item) {
  lastFocusedElement = item;
  const thumbnail = item.querySelector("img");
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = thumbnail.alt;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  lightboxImage.removeAttribute("src");
  if (lastFocusedElement) lastFocusedElement.focus();
}
document.querySelectorAll(".gallery-item").forEach((item) => item.addEventListener("click", () => openLightbox(item)));
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox(); });

const testimonialTrack = document.querySelector(".testimonial-track");
const dots = document.querySelectorAll(".scroll-hint span");
testimonialTrack.addEventListener("scroll", () => {
  const cards = testimonialTrack.querySelectorAll(".testimonial-card");
  const index = Math.round(testimonialTrack.scrollLeft / cards[0].offsetWidth);
  dots.forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === Math.min(index, dots.length - 1)));
}, { passive: true });

window.addEventListener("resize", () => { if (window.innerWidth > 991) closeMenu(); });

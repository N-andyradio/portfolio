// ===== 1. Find the elements =====
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const navLinks = document.querySelectorAll('.nav-list a');
const revealItems = document.querySelectorAll('.reveal');

// ===== 2. Hamburger menu =====
// Click the button -> open or close the menu
menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('active');
  menuToggle.setAttribute('aria-expanded', isOpen);
  menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});

// Click a menu link -> close the menu
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', false);
    menuToggle.setAttribute('aria-label', 'Open menu');
  });
});

// ===== 3. Scroll reveal animation =====
// When 20% of a section enters the screen -> add .visible
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

revealItems.forEach((item) => revealObserver.observe(item));

// ===== 4. Dark mode =====
const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const THEME_KEY = 'theme';

// First visit: use the saved choice, or the computer's setting
const getInitialTheme = () => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) {
    return saved;
  }
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  return prefersLight ? 'light' : 'dark';
};

// State
let theme = getInitialTheme();

// Draw the screen from the state
const renderTheme = () => {
  root.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? 'Lights on' : 'Lights off';
  themeToggle.setAttribute('aria-pressed', theme === 'dark');
};

// Event -> change state -> save -> draw again
themeToggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, theme);
  renderTheme();
});

renderTheme();
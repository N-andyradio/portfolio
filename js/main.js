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

// ===== 5. Scroll: header background + top button =====
const header = document.querySelector('.header');
const scrollTopBtn = document.querySelector('.scroll-top');
const HEADER_LIMIT = 60;
const TOP_BTN_LIMIT = 300;

const handleScroll = () => {
  const y = window.scrollY;

  if (y > HEADER_LIMIT) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  if (y > TOP_BTN_LIMIT) {
    scrollTopBtn.classList.add('visible');
  } else {
    scrollTopBtn.classList.remove('visible');
  }
};

window.addEventListener('scroll', handleScroll);
handleScroll();

// Click the top button -> go to the top
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== 6. Chrome light follows the mouse (design extra) =====
const chromeLights = document.querySelectorAll('.chrome-light');

window.addEventListener('mousemove', (event) => {
  const { clientX } = event;
  const angle = Math.round(205 + 130 * (clientX / window.innerWidth));
  chromeLights.forEach((light) => light.setAttribute('azimuth', angle));
});

// ===== 7. Contact form validation =====
const form = document.querySelector('.contact-form');
const successMsg = document.querySelector('.form-success');
const fields = ['name', 'email', 'message'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REQUIRED_MESSAGES = {
  name: 'Enter your name.',
  email: 'Enter your email.',
  message: 'Write a message.',
};

// Check one field and return the error text ('' means OK)
const validateField = (id, value) => {
  const text = value.trim();
  if (text === '') {
    return REQUIRED_MESSAGES[id];
  }
  if (id === 'email' && !EMAIL_PATTERN.test(text)) {
    return 'Enter an email like name@example.com.';
  }
  return '';
};

// State: error text for each field
let errors = {};

// Draw the errors from the state
const renderErrors = () => {
  fields.forEach((id) => {
    const input = document.querySelector(`#${id}`);
    const errorEl = document.querySelector(`#${id}-error`);
    const message = errors[id] || '';

    errorEl.textContent = message;
    input.closest('.form-field').classList.toggle('invalid', message !== '');
    input.setAttribute('aria-invalid', message !== '');
    input.setAttribute('aria-describedby', `${id}-error`);
  });
};

// While typing: clear the error as soon as the field is fixed
fields.forEach((id) => {
  const input = document.querySelector(`#${id}`);
  input.addEventListener('input', () => {
    if (errors[id]) {
      errors[id] = validateField(id, input.value);
      renderErrors();
    }
    successMsg.textContent = '';
  });
});

// Submit: stop the page reload, check everything, then show the result
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  errors = {};
  fields.forEach((id) => {
    errors[id] = validateField(id, formData.get(id));
  });
  renderErrors();

  const firstError = fields.find((id) => errors[id]);
  if (firstError) {
    successMsg.textContent = '';
    document.querySelector(`#${firstError}`).focus();
    return;
  }

  const { name } = Object.fromEntries(formData);
  successMsg.textContent = `Thanks, ${name.trim()}. Your message was submitted.`;
  form.reset();
});

// ===== 8. GitHub projects (API) =====
const GITHUB_USER = 'N-andyradio';
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`;

const statusEl = document.querySelector('.projects-status');
const listEl = document.querySelector('.projects-list');
const filterEl = document.querySelector('.projects-filter');

// State
const projectState = {
  status: 'loading', // 'loading' | 'success' | 'error' | 'empty'
  repos: [],
  filter: 'All',
};

// Make outside text safe before putting it into HTML
const escapeHTML = (text) =>
  String(text).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));

// One repo -> one card (HTML text)
const createCard = ({ name, html_url, language, stargazers_count }) => {
  const lang = language || 'Other';
  const stars = stargazers_count === 1 ? '1 star' : `${stargazers_count} stars`;

  return `
    <li class="project-card">
      <a class="project-link" href="${escapeHTML(html_url)}" target="_blank" rel="noopener">
        <span class="project-name">${escapeHTML(name)}</span>
        <span class="project-meta">${escapeHTML(lang)}, ${stars}</span>
      </a>
    </li>
  `;
};

// Draw the language filter buttons
const renderFilters = () => {
  if (projectState.status !== 'success') {
    filterEl.innerHTML = '';
    return;
  }

  const languages = ['All', ...new Set(projectState.repos.map((repo) => repo.language || 'Other'))];

  filterEl.innerHTML = languages
    .map((lang) => {
      const isActive = lang === projectState.filter;
      return `<button type="button" class="filter-btn${isActive ? ' active' : ''}" data-lang="${escapeHTML(lang)}" aria-pressed="${isActive}">${escapeHTML(lang)}</button>`;
    })
    .join('');
};

// Draw the Works section from the state
const renderProjects = () => {
  const { status, repos, filter } = projectState;
  listEl.innerHTML = '';
  statusEl.innerHTML = '';

  if (status === 'loading') {
    statusEl.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Loading projects...</span>';
  } else if (status === 'error') {
    statusEl.innerHTML = '<span>Could not load projects.</span><button type="button" class="retry-btn">Try again</button>';
  } else if (status === 'empty') {
    statusEl.textContent = 'No projects to show yet.';
  } else {
    const visibleRepos = filter === 'All'
      ? repos
      : repos.filter((repo) => (repo.language || 'Other') === filter);
    listEl.innerHTML = visibleRepos.map(createCard).join('');
  }

  renderFilters();
};

// Ask GitHub for the repos
const loadProjects = async () => {
  projectState.status = 'loading';
  renderProjects();

  try {
    const response = await fetch(API_URL);

    // fetch does not fail on 403 or 404, so check it ourselves
    if (!response.ok) {
      throw new Error(`GitHub responded with ${response.status}`);
    }

    const data = await response.json();
    const repos = data.filter((repo) => !repo.fork);

    projectState.repos = repos;
    projectState.filter = 'All';
    projectState.status = repos.length === 0 ? 'empty' : 'success';
  } catch (error) {
    console.error(error);
    projectState.status = 'error';
  }

  renderProjects();
};

// Click "Try again" -> load again
statusEl.addEventListener('click', (event) => {
  if (event.target.closest('.retry-btn')) {
    loadProjects();
  }
});

// Click a filter button -> change the filter state -> draw again
filterEl.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-btn');
  if (!button) {
    return;
  }
  projectState.filter = button.dataset.lang;
  renderProjects();
});

loadProjects();
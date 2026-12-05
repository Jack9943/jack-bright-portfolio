const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
const contactForm = document.getElementById('contact-form');
const contactStatus = document.getElementById('contact-status');
const projectsGrid = document.getElementById('projects-grid');
const testimonialsList = document.getElementById('testimonials-list');
const sidebarSkills = document.getElementById('sidebar-skills');
const yearTarget = document.getElementById('current-year');

const createText = (text) => {
  const node = document.createElement('span');
  node.textContent = text;
  return node;
};

const setStatus = (message, isError = false) => {
  contactStatus.textContent = message || '';
  contactStatus.classList.remove('error', 'success');
  if (message) {
    contactStatus.classList.add(isError ? 'error' : 'success');
  }
};

const renderProjects = (projects) => {
  const featuredProjects = projects.filter((project) => Number(project.featured) === 1);

  if (!featuredProjects.length) {
    const fallback = document.createElement('p');
    fallback.textContent = 'No featured projects are available yet.';
    projectsGrid.appendChild(fallback);
    return;
  }

  featuredProjects.forEach((project) => {
    const card = document.createElement('article');
    card.className = 'project-card';

    const image = document.createElement('img');
    image.src = project.image || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80';
    image.alt = project.title;

    const imageWrap = document.createElement('div');
    imageWrap.className = 'project-image-wrap';
    imageWrap.appendChild(image);

    const body = document.createElement('div');
    body.className = 'project-body';

    const title = document.createElement('h3');
    title.textContent = project.title;

    const summary = document.createElement('p');
    summary.textContent = project.summary;

    const meta = document.createElement('div');
    meta.className = 'project-meta';

    const stacks = String(project.stack || '').split(',');
    stacks.forEach((item) => {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = item.trim();
      meta.appendChild(badge);
    });

    const actions = document.createElement('div');
    actions.className = 'project-actions';

    const liveLink = document.createElement('a');
    liveLink.href = project.live_url;
    liveLink.target = '_blank';
    liveLink.rel = 'noreferrer';
    liveLink.textContent = 'Live demo';

    const repoLink = document.createElement('a');
    repoLink.href = project.repo_url;
    repoLink.target = '_blank';
    repoLink.rel = 'noreferrer';
    repoLink.textContent = 'Repository';

    actions.appendChild(liveLink);
    actions.appendChild(repoLink);

    body.appendChild(title);
    body.appendChild(summary);
    body.appendChild(meta);
    body.appendChild(actions);

    card.appendChild(imageWrap);
    card.appendChild(body);
    projectsGrid.appendChild(card);
  });
};

const renderSkills = (skills) => {
  sidebarSkills.innerHTML = '';
  skills.slice(0, 8).forEach((skill) => {
    const item = document.createElement('li');
    item.textContent = skill.name;
    sidebarSkills.appendChild(item);
  });
};

const renderTestimonials = (testimonials) => {
  testimonialsList.innerHTML = '';

  testimonials.slice(0, 3).forEach((testimonial) => {
    const article = document.createElement('article');
    article.className = 'testimonial';

    const quote = document.createElement('blockquote');
    quote.textContent = `“${testimonial.quote}”`;

    const footer = document.createElement('footer');
    footer.textContent = `${testimonial.client_name} — ${testimonial.role}`;

    article.appendChild(quote);
    article.appendChild(footer);
    testimonialsList.appendChild(article);
  });
};

const loadHomePageData = async () => {
  try {
    const [projectsResponse, skillsResponse, testimonialsResponse] = await Promise.all([
      fetch('/api/projects'),
      fetch('/api/skills'),
      fetch('/api/testimonials'),
    ]);

    if (!projectsResponse.ok || !skillsResponse.ok || !testimonialsResponse.ok) {
      throw new Error('Failed to load page data');
    }

    const projects = await projectsResponse.json();
    const skills = await skillsResponse.json();
    const testimonials = await testimonialsResponse.json();

    renderProjects(projects);
    renderSkills(skills);
    renderTestimonials(testimonials);
  } catch (error) {
    console.error(error);
    projectsGrid.textContent = 'Unable to load featured work right now.';
    testimonialsList.textContent = 'Unable to load testimonials right now.';
    sidebarSkills.textContent = 'Skills unavailable';
  }
};

const handleContactSubmit = async (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const payload = {
    name: formData.get('name'),
    email: formData.get('email'),
    project_type: formData.get('project_type'),
    budget: formData.get('budget'),
    message: formData.get('message'),
    website: formData.get('website'),
  };

  setStatus('', false);

  try {
    const response = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Something went wrong.');
    }

    setStatus(result.message, false);
    contactForm.reset();
  } catch (error) {
    setStatus(error.message || 'Unable to send inquiry.', true);
  }
};

menuButton?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation menu');
  });
});

if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

if (contactForm) {
  contactForm.addEventListener('submit', handleContactSubmit);
}

loadHomePageData();

const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const loginStatus = document.getElementById('login-status');
const logoutButton = document.getElementById('logout-button');
const tabButtons = [...document.querySelectorAll('.tab-button')];
const panels = [...document.querySelectorAll('.tab-panel')];
const projectForm = document.getElementById('project-form');
const testimonialForm = document.getElementById('testimonial-form');
const projectReset = document.getElementById('project-reset');
const projectList = document.getElementById('projects-list');
const testimonialList = document.getElementById('testimonials-list-admin');
const inquiryList = document.getElementById('inquiries-list');

const setStatus = (node, message, isError = false) => {
  node.textContent = message || '';
  node.classList.remove('error', 'success');
  if (message) {
    node.classList.add(isError ? 'error' : 'success');
  }
};

const showDashboard = () => {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  logoutButton.classList.remove('hidden');
  loadProjects();
  loadTestimonials();
  loadInquiries();
};

const showLogin = () => {
  loginView.classList.remove('hidden');
  dashboardView.classList.add('hidden');
  logoutButton.classList.add('hidden');
};

const apiRequest = async (url, options = {}) => {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const contentType = response.headers.get('content-type') || '';
  const json = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new Error(json?.message || 'Request failed.');
  }

  return json;
};

const handleLogin = async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);

  try {
    await apiRequest('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        email: formData.get('email'),
        password: formData.get('password'),
      }),
    });

    setStatus(loginStatus, 'Login successful.', false);
    showDashboard();
  } catch (error) {
    setStatus(loginStatus, error.message, true);
  }
};

const handleLogout = async () => {
  try {
    await apiRequest('/api/admin/logout', { method: 'POST' });
    showLogin();
    loginForm.reset();
  } catch (error) {
    console.error(error);
  }
};

const populateProjectForm = (project) => {
  document.getElementById('project-id').value = project.id;
  document.getElementById('project-title').value = project.title || '';
  document.getElementById('project-summary').value = project.summary || '';
  document.getElementById('project-stack').value = project.stack || '';
  document.getElementById('project-live-url').value = project.live_url || '';
  document.getElementById('project-repo-url').value = project.repo_url || '';
  document.getElementById('project-image').value = project.image || '';
  document.getElementById('project-featured').checked = Number(project.featured) === 1;
};

const resetProjectForm = () => {
  projectForm.reset();
  document.getElementById('project-id').value = '';
};

const renderProjects = (projects) => {
  projectList.innerHTML = '';

  if (!projects.length) {
    const fallback = document.createElement('div');
    fallback.className = 'list-item';
    fallback.textContent = 'No projects yet.';
    projectList.appendChild(fallback);
    return;
  }

  projects.forEach((project) => {
    const item = document.createElement('div');
    item.className = 'list-item';

    const header = document.createElement('div');
    header.className = 'list-item-head';

    const titleWrap = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = project.title;
    const meta = document.createElement('div');
    meta.className = 'meta-row';
    meta.innerHTML = '';
    if (Number(project.featured) === 1) {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = 'Featured';
      meta.appendChild(chip);
    }

    titleWrap.appendChild(title);
    titleWrap.appendChild(meta);
    header.appendChild(titleWrap);

    const actions = document.createElement('div');
    actions.className = 'inline-actions';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => populateProjectForm(project));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'danger';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', async () => {
      if (!window.confirm('Delete this project?')) {
        return;
      }

      try {
        await apiRequest(`/api/admin/projects/${project.id}`, { method: 'DELETE' });
        loadProjects();
      } catch (error) {
        alert(error.message);
      }
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    header.appendChild(actions);

    const summary = document.createElement('p');
    summary.className = 'muted';
    summary.textContent = project.summary;

    const stack = document.createElement('div');
    stack.className = 'meta-row';
    String(project.stack || '')
      .split(',')
      .filter(Boolean)
      .forEach((part) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = part.trim();
        stack.appendChild(chip);
      });

    const urls = document.createElement('div');
    urls.className = 'inline-actions';

    const live = document.createElement('a');
    live.href = project.live_url;
    live.target = '_blank';
    live.rel = 'noreferrer';
    live.textContent = 'Live';

    const repo = document.createElement('a');
    repo.href = project.repo_url;
    repo.target = '_blank';
    repo.rel = 'noreferrer';
    repo.textContent = 'Repo';

    urls.appendChild(live);
    urls.appendChild(repo);

    item.appendChild(header);
    item.appendChild(summary);
    item.appendChild(stack);
    item.appendChild(urls);
    projectList.appendChild(item);
  });
};

const loadProjects = async () => {
  try {
    const projects = await apiRequest('/api/admin/projects');
    renderProjects(projects);
  } catch (error) {
    projectList.innerHTML = `<div class="list-item">${error.message}</div>`;
  }
};

const renderTestimonials = (items) => {
  testimonialList.innerHTML = '';

  if (!items.length) {
    const fallback = document.createElement('div');
    fallback.className = 'list-item';
    fallback.textContent = 'No testimonials yet.';
    testimonialList.appendChild(fallback);
    return;
  }

  items.forEach((item) => {
    const entry = document.createElement('div');
    entry.className = 'list-item';

    const head = document.createElement('div');
    head.className = 'list-item-head';
    const title = document.createElement('h3');
    title.textContent = item.client_name;
    const actions = document.createElement('div');
    actions.className = 'inline-actions';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'danger';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', async () => {
      if (!window.confirm('Delete this testimonial?')) {
        return;
      }

      try {
        await apiRequest(`/api/admin/testimonials/${item.id}`, { method: 'DELETE' });
        loadTestimonials();
      } catch (error) {
        alert(error.message);
      }
    });

    actions.appendChild(deleteButton);
    head.appendChild(title);
    head.appendChild(actions);

    const role = document.createElement('p');
    role.className = 'muted';
    role.textContent = item.role;

    const quote = document.createElement('p');
    quote.textContent = item.quote;

    entry.appendChild(head);
    entry.appendChild(role);
    entry.appendChild(quote);
    testimonialList.appendChild(entry);
  });
};

const loadTestimonials = async () => {
  try {
    const items = await apiRequest('/api/admin/testimonials');
    renderTestimonials(items);
  } catch (error) {
    testimonialList.innerHTML = `<div class="list-item">${error.message}</div>`;
  }
};

const renderInquiries = (items) => {
  inquiryList.innerHTML = '';

  if (!items.length) {
    const fallback = document.createElement('div');
    fallback.className = 'list-item';
    fallback.textContent = 'No inquiries yet.';
    inquiryList.appendChild(fallback);
    return;
  }

  items.forEach((item) => {
    const entry = document.createElement('div');
    entry.className = 'list-item';

    const head = document.createElement('div');
    head.className = 'list-item-head';
    const title = document.createElement('h3');
    title.textContent = `${item.name} (${item.project_type})`;

    const actions = document.createElement('div');
    actions.className = 'inline-actions';

    const reply = document.createElement('a');
    reply.href = `mailto:${item.email}?subject=Re:%20${encodeURIComponent(item.project_type)}`;
    reply.textContent = 'Reply';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'danger';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', async () => {
      if (!window.confirm('Delete this inquiry?')) {
        return;
      }

      try {
        await apiRequest(`/api/admin/inquiries/${item.id}`, { method: 'DELETE' });
        loadInquiries();
      } catch (error) {
        alert(error.message);
      }
    });

    actions.appendChild(reply);
    actions.appendChild(deleteButton);
    head.appendChild(title);
    head.appendChild(actions);

    const info = document.createElement('div');
    info.className = 'meta-row';
    const emailChip = document.createElement('span');
    emailChip.className = 'chip';
    emailChip.textContent = item.email;
    const budgetChip = document.createElement('span');
    budgetChip.className = 'chip';
    budgetChip.textContent = item.budget;
    info.appendChild(emailChip);
    info.appendChild(budgetChip);

    const message = document.createElement('p');
    message.textContent = item.message;

    entry.appendChild(head);
    entry.appendChild(info);
    entry.appendChild(message);
    inquiryList.appendChild(entry);
  });
};

const loadInquiries = async () => {
  try {
    const items = await apiRequest('/api/admin/inquiries');
    renderInquiries(items);
  } catch (error) {
    inquiryList.innerHTML = `<div class="list-item">${error.message}</div>`;
  }
};

const initializeTabs = () => {
  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const tabName = button.dataset.tab;

      tabButtons.forEach((tabButton) => {
        const isActive = tabButton === button;
        tabButton.classList.toggle('active', isActive);
        tabButton.setAttribute('aria-selected', String(isActive));
      });

      panels.forEach((panel) => {
        const isActive = panel.id === `${tabName}-panel`;
        panel.classList.toggle('active', isActive);
      });
    });
  });
};

projectForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(projectForm);
  const payload = {
    id: formData.get('id'),
    title: formData.get('title'),
    summary: formData.get('summary'),
    stack: formData.get('stack'),
    live_url: formData.get('live_url'),
    repo_url: formData.get('repo_url'),
    image: formData.get('image'),
    featured: formData.get('featured') ? 1 : 0,
  };

  try {
    const projectId = payload.id;
    if (projectId) {
      await apiRequest(`/api/admin/projects/${projectId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await apiRequest('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    resetProjectForm();
    loadProjects();
  } catch (error) {
    alert(error.message);
  }
});

projectReset?.addEventListener('click', resetProjectForm);

testimonialForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(testimonialForm);

  try {
    await apiRequest('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify({
        client_name: formData.get('client_name'),
        role: formData.get('role'),
        quote: formData.get('quote'),
      }),
    });

    testimonialForm.reset();
    loadTestimonials();
  } catch (error) {
    alert(error.message);
  }
});

loginForm?.addEventListener('submit', handleLogin);
logoutButton?.addEventListener('click', handleLogout);
initializeTabs();

(async () => {
  try {
    await apiRequest('/api/admin/me');
    showDashboard();
  } catch (error) {
    showLogin();
  }
})();

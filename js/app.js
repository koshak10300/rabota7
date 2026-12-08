import { state } from './state.js';
import { readStorage, writeStorage } from './storage.js';
import { render } from './render.js';

const retryBtn = document.querySelector('#retry');
const queryInput = document.querySelector('#query');
const filterSelect = document.querySelector('#filter');
const resetBtn = document.querySelector('#reset');

async function loadProjects() {
  const stored = readStorage();

  if (stored && stored.projects) {
    if (stored.corrupted) {
      alert('Сохраненные данные повреждены. Загружаем исходные проекты.');
    } else {
      state.projects = stored.projects;
      state.theme = stored.theme || 'light';
      state.phase = 'success';
      render();
      return;
    }
  }

  state.phase = 'loading';
  render();

  try {
    await new Promise(resolve => setTimeout(resolve, 400));

    const response = await fetch('./data/projects.json');
    if (!response.ok) throw new Error('Network error');

    const data = await response.json();
    state.projects = data;
    state.phase = 'success';

    writeStorage(state.projects, state.theme);
    render();
  } catch (error) {
    console.error('Ошибка загрузки:', error);
    state.phase = 'error';
    render();
  }
}

function bindEvents() {
  retryBtn.addEventListener('click', loadProjects);

  queryInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    render();
  });

  filterSelect.addEventListener('change', (e) => {
    state.filter = e.target.value;
    render();
  });

  resetBtn.addEventListener('click', () => {
    state.query = '';
    state.filter = 'all';
    queryInput.value = '';
    filterSelect.value = 'all';
    render();
  });
}

bindEvents();
loadProjects();
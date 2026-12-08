import { state, addProject, changeStatus, removeProject } from './state.js';
import { readStorage, writeStorage } from './storage.js';
import { render } from './render.js';

const retryBtn = document.querySelector('#retry');
const queryInput = document.querySelector('#query');
const filterSelect = document.querySelector('#filter');
const resetBtn = document.querySelector('#reset');

const dialog = document.querySelector('#dialog');
const form = document.querySelector('#form');
const formError = document.querySelector('#form-error');
const addBtn = document.querySelector('#add');
const cancelBtn = document.querySelector('#cancel');
const listContainer = document.querySelector('#projects');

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

  addBtn.addEventListener('click', () => {
    form.reset();
    formError.textContent = '';
    dialog.showModal();
  });

  cancelBtn.addEventListener('click', () => {
    dialog.close();
  });

  dialog.addEventListener('close', () => {
    addBtn.focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = form.elements.title.value.trim();
    const description = form.elements.description.value.trim();

    if (title.length < 3 || title.length > 80) {
      formError.textContent = 'Название должно содержать от 3 до 80 символов.';
      return;
    }

    if (description.length < 5 || description.length > 240) {
      formError.textContent = 'Описание должно содержать от 5 до 240 символов.';
      return;
    }

    addProject(title, description);
    writeStorage(state.projects, state.theme);

    state.query = '';
    state.filter = 'all';
    queryInput.value = '';
    filterSelect.value = 'all';

    dialog.close();
    render();
  });

  // Делегирование: Смена статуса
  listContainer.addEventListener('change', (e) => {
    if (e.target.matches('[data-action="status"]')) {
      const id = e.target.dataset.id;
      const newStatus = e.target.value;
      changeStatus(id, newStatus);
      writeStorage(state.projects, state.theme);
      render();
    }
  });

  // Делегирование: Удаление
  listContainer.addEventListener('click', (e) => {
    if (e.target.matches('[data-action="delete"]')) {
      const id = e.target.dataset.id;
      const confirmed = window.confirm('Вы уверены, что хотите удалить этот проект?');

      if (confirmed) {
        removeProject(id);
        writeStorage(state.projects, state.theme);
        render();
        addBtn.focus();
      }
    }
  });
}

bindEvents();
loadProjects();
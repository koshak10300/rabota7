import { state, addProject, updateProject, changeStatus, removeProject } from './state.js';
import { readStorage, writeStorage } from './storage.js';
import { render } from './render.js';

const retryBtn = document.querySelector('#retry');
const queryInput = document.querySelector('#query');
const filterSelect = document.querySelector('#filter');
const resetBtn = document.querySelector('#reset');

const dialog = document.querySelector('#dialog');
const dialogTitle = document.querySelector('#dialog-title');
const form = document.querySelector('#form');
const formError = document.querySelector('#form-error');
const addBtn = document.querySelector('#add');
const cancelBtn = document.querySelector('#cancel');
const listContainer = document.querySelector('#projects');
const themeBtn = document.querySelector('#theme');

let editingId = null;

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  themeBtn.setAttribute('aria-pressed', String(isDark));
  themeBtn.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
}

function getPreferredTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

async function loadProjects() {
  const stored = readStorage();

  if (stored && stored.corrupted) {
    alert('Сохраненные данные повреждены. Загружаем исходные проекты.');
    state.theme = getPreferredTheme();
  } else if (stored && stored.projects) {
    state.projects = stored.projects;
    state.theme = stored.theme || getPreferredTheme();
    state.phase = 'success';
    applyTheme(state.theme);
    render();
    return;
  } else {
    state.theme = getPreferredTheme();
  }

  state.phase = 'loading';
  applyTheme(state.theme);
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

  themeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(state.theme);
    writeStorage(state.projects, state.theme);
  });

  addBtn.addEventListener('click', () => {
    editingId = null;
    dialogTitle.textContent = 'Новый проект';
    form.querySelector('button[type="submit"]').textContent = 'Создать';
    form.reset();
    formError.textContent = '';
    dialog.showModal();
  });

  cancelBtn.addEventListener('click', () => dialog.close());

  dialog.addEventListener('close', () => {
    addBtn.focus();
    editingId = null;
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

    if (editingId) {
      updateProject(editingId, title, description);
    } else {
      addProject(title, description);
      state.query = '';
      state.filter = 'all';
      queryInput.value = '';
      filterSelect.value = 'all';
    }

    writeStorage(state.projects, state.theme);
    dialog.close();
    render();
  });

  listContainer.addEventListener('change', (e) => {
    if (e.target.matches('[data-action="status"]')) {
      changeStatus(e.target.dataset.id, e.target.value);
      writeStorage(state.projects, state.theme);
      render();
    }
  });

  listContainer.addEventListener('click', (e) => {
    if (e.target.matches('[data-action="delete"]')) {
      if (window.confirm('Вы уверены, что хотите удалить этот проект?')) {
        removeProject(e.target.dataset.id);
        writeStorage(state.projects, state.theme);
        render();
        addBtn.focus();
      }
    }

    if (e.target.matches('[data-action="edit"]')) {
      const id = e.target.dataset.id;
      const project = state.projects.find(p => p.id === id);
      if (project) {
        editingId = id;
        dialogTitle.textContent = 'Редактировать проект';
        form.querySelector('button[type="submit"]').textContent = 'Сохранить';
        form.elements.title.value = project.title;
        form.elements.description.value = project.description;
        formError.textContent = '';
        dialog.showModal();
      }
    }
  });
}

bindEvents();
loadProjects();
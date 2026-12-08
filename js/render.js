import { state, getVisibleProjects, getStats } from './state.js';

const template = document.querySelector('#project-template');
const container = document.querySelector('#projects');
const msgEl = document.querySelector('#message');
const retryBtn = document.querySelector('#retry');
const resetBtn = document.querySelector('#reset');

export function render() {
  const stats = getStats();
  document.querySelector('#total').textContent = stats.total;
  document.querySelector('#working').textContent = stats.working;
  document.querySelector('#done').textContent = stats.done;

  container.innerHTML = '';

  if (state.phase === 'loading') {
    msgEl.textContent = 'Загрузка проектов (JSON)...';
    msgEl.className = 'info';
    msgEl.hidden = false;
    retryBtn.hidden = true;
    resetBtn.hidden = true;
    return;
  }

  if (state.phase === 'error') {
    msgEl.textContent = 'Ошибка: JSON файл не найден или произошла ошибка сети.';
    msgEl.className = 'error';
    msgEl.hidden = false;
    retryBtn.hidden = false;
    resetBtn.hidden = true;
    return;
  }

  const visibleProjects = getVisibleProjects();

  if (visibleProjects.length === 0) {
    if (state.projects.length === 0) {
      // Если удалили все проекты и обновили страницу
      msgEl.textContent = 'Проекты не найдены. Ошибка загрузки или пустой список.';
      msgEl.className = 'error';
      resetBtn.hidden = true;
    } else {
      // Если просто ничего не найдено по фильтру
      msgEl.textContent = 'Ничего не найдено по вашему запросу.';
      msgEl.className = 'info';
      resetBtn.hidden = false;
    }
    msgEl.hidden = false;
    retryBtn.hidden = true;
    return;
  }

  // Если есть карточки, мы НЕ трогаем msgEl, чтобы там оставалось
  // последнее действие (создан, отредактирован и т.д.)
  retryBtn.hidden = true;
  resetBtn.hidden = true;

  const fragment = document.createDocumentFragment();

  for (const project of visibleProjects) {
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.project');

    card.querySelector('h2').textContent = project.title;
    card.querySelector('p').textContent = project.description;

    const select = card.querySelector('[data-action="status"]');
    select.value = project.status;
    select.dataset.id = project.id;

    const progress = card.querySelector('progress');
    progress.value = project.progress;
    card.querySelector('.percent').textContent = project.progress + '%';

    const deleteBtn = card.querySelector('[data-action="delete"]');
    deleteBtn.dataset.id = project.id;

    const editBtn = card.querySelector('[data-action="edit"]');
    editBtn.dataset.id = project.id;

    fragment.appendChild(clone);
  }

  container.appendChild(fragment);
}
export const state = {
  projects: [],
  query: '',
  filter: 'all',
  theme: 'light',
  phase: 'loading'
};

export function getVisibleProjects() {
  return state.projects.filter(project => {
    const queryLower = state.query.toLowerCase();
    const matchQuery = project.title.toLowerCase().includes(queryLower) ||
                       project.description.toLowerCase().includes(queryLower);
    const matchFilter = state.filter === 'all' || project.status === state.filter;
    return matchQuery && matchFilter;
  });
}

export function getStats() {
  return {
    total: state.projects.length,
    working: state.projects.filter(project => project.status === 'in_progress').length,
    done: state.projects.filter(project => project.status === 'done').length
  };
}

export function addProject(title, description) {
  const newProject = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    status: 'new',
    progress: 0
  };
  state.projects.push(newProject);
  return newProject;
}

export function updateProject(id, newTitle, newDescription) {
  const project = state.projects.find(p => p.id === id);
  if (project) {
    project.title = newTitle.trim();
    project.description = newDescription.trim();
  }
}

export function changeStatus(id, newStatus) {
  const project = state.projects.find(p => p.id === id);
  if (!project) return;
  project.status = newStatus;
  if (newStatus === 'new') project.progress = 0;
  else if (newStatus === 'done') project.progress = 100;
  else if (newStatus === 'in_progress' && (project.progress === 0 || project.progress === 100)) project.progress = 50;
}

export function removeProject(id) {
  state.projects = state.projects.filter(p => p.id !== id);
}
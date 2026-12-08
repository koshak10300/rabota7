const KEY = 'project-hub:v1';

export function readStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);

    if (data && Array.isArray(data.projects)) {
      return data;
    }
    return null;
  } catch (error) {
    console.warn('Ошибка чтения или повреждение данных в storage:', error);
    return { corrupted: true };
  }
}

export function writeStorage(projects, theme) {
  try {
    const dataToSave = {
      projects: projects,
      theme: theme
    };
    localStorage.setItem(KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.warn('Ошибка записи в storage:', error);
  }
}
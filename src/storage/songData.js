const PROJECTS_KEY = "karaokeProjects";
const PLAYLIST_KEY = "karaokePlaylist";

export function loadProjectsFromStorage() {
  try {
    let data = localStorage.getItem(PROJECTS_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}
export function saveProjectsToStorage(projects) {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch (e) {}
}

export function loadPlaylistFromStorage() {
  try {
    let data = localStorage.getItem(PLAYLIST_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}
export function savePlaylistToStorage(playlist) {
  try {
    localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlist));
  } catch (e) {}
}


import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom/client";
import SongPlayer from "./components/SongPlayer.jsx";
import PlaylistPanel from "./components/PlaylistPanel.jsx";
import HistoryPanel from "./components/HistoryPanel.jsx";
import AssetsPanel from "./components/AssetsPanel.jsx";
import {
  loadProjectsFromStorage,
  saveProjectsToStorage,
  loadPlaylistFromStorage,
  savePlaylistToStorage
} from "./storage/songData.js";
import { getContrastTextColor } from "./util/color-theme.js";
function App() {
  const [projects, setProjects] = useState(() => loadProjectsFromStorage());
  const [playlist, setPlaylist] = useState(() => loadPlaylistFromStorage());
  const [currentProjectId, setCurrentProjectId] = useState(
    () => playlist.length ? playlist[0] : projects.length ? projects[0].id : null
  );
  const [sessionAssets, setSessionAssets] = useState({
    audio: {},
    images: {}
  });
  const [modal, setModal] = useState(null);
  useEffect(() => {
    saveProjectsToStorage(projects);
  }, [projects]);
  useEffect(() => {
    savePlaylistToStorage(playlist);
  }, [playlist]);
  const handleAssetUpload = useCallback((type, file, url = null) => {
    const id = `${type}_${file.name}_${Date.now()}`;
    setSessionAssets((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [id]: {
          id,
          name: file.name,
          url: url || URL.createObjectURL(file),
          file
        }
      }
    }));
    return id;
  }, []);
  const handleAssetDelete = useCallback((type, id) => {
    setSessionAssets((prev) => {
      const newTypeAssets = { ...prev[type] };
      if (newTypeAssets[id] && newTypeAssets[id].url && newTypeAssets[id].url.startsWith("blob:")) {
        URL.revokeObjectURL(newTypeAssets[id].url);
      }
      delete newTypeAssets[id];
      return { ...prev, [type]: newTypeAssets };
    });
  }, []);
  const handleProjectSave = useCallback(
    (project) => {
      setProjects((prev) => {
        const now = Date.now();
        const projectWithTimestamps = {
          ...project,
          updatedAt: now,
          createdAt: project.createdAt || now
        };
        let idx = prev.findIndex((p) => p.id === project.id);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = projectWithTimestamps;
          return next;
        }
        return [...prev, projectWithTimestamps];
      });
      if (!playlist.includes(project.id)) {
        setPlaylist((prev) => [...prev, project.id]);
      }
      setCurrentProjectId(project.id);
    },
    [playlist]
  );
  const handleProjectDelete = useCallback(
    (id) => {
      const projectToDelete = projects.find((p) => p.id === id);
      if (projectToDelete) {
        if (projectToDelete.audioAssetId && sessionAssets.audio[projectToDelete.audioAssetId]) {
          handleAssetDelete("audio", projectToDelete.audioAssetId);
        }
        if (projectToDelete.imageAssetId && sessionAssets.images[projectToDelete.imageAssetId]) {
          handleAssetDelete("images", projectToDelete.imageAssetId);
        }
      }
      setProjects((prev) => prev.filter((s) => s.id !== id));
      setPlaylist((prev) => prev.filter((pid) => pid !== id));
      if (currentProjectId === id) {
        const currentIndex = playlist.findIndex((pid) => pid === id);
        const nextPlaylist = playlist.filter((pid) => pid !== id);
        if (nextPlaylist.length > 0) {
          const nextIndex = Math.min(currentIndex, nextPlaylist.length - 1);
          setCurrentProjectId(nextPlaylist[nextIndex]);
        } else {
          setCurrentProjectId(null);
        }
      }
    },
    [currentProjectId, playlist, projects, handleAssetDelete, sessionAssets]
  );
  const currentProject = projects.find((song) => song.id === currentProjectId) || null;
  const getAudioUrlForCurrent = useCallback(() => {
    if (!currentProject) return null;
    let audioId = currentProject.audioAssetId;
    return audioId && sessionAssets.audio[audioId] ? sessionAssets.audio[audioId].url : null;
  }, [currentProject, sessionAssets.audio]);
  const getImageUrlForCurrent = useCallback(() => {
    if (!currentProject) return null;
    let imageId = currentProject.imageAssetId;
    return imageId && sessionAssets.images[imageId] ? sessionAssets.images[imageId].url : null;
  }, [currentProject, sessionAssets.images]);
  const handleImportSongData = useCallback((jsonStr) => {
    try {
      let obj = JSON.parse(jsonStr);
      if (obj && obj.id) {
        let existingIdx = projects.findIndex((p) => p.id === obj.id);
        if (existingIdx !== -1) {
          if (!window.confirm(`Song "${obj.title || obj.id}" already exists. Overwrite?`)) return;
        }
        const now = Date.now();
        const importedProject = {
          ...obj,
          updatedAt: now,
          createdAt: obj.createdAt || (existingIdx !== -1 ? projects[existingIdx].createdAt : now)
        };
        setProjects((prev) => {
          const next = [...prev];
          if (existingIdx !== -1) {
            next[existingIdx] = importedProject;
            return next;
          } else {
            return [...prev, importedProject];
          }
        });
        setPlaylist((prev) => prev.includes(obj.id) ? prev : [...prev, obj.id]);
        setCurrentProjectId(obj.id);
        alert(`Song "${importedProject.title || importedProject.id}" imported successfully.`);
      } else {
        throw new Error("Invalid song data format or missing ID.");
      }
    } catch (e) {
      alert("Failed to import song data: " + e.message);
      console.error("Import error:", e);
    }
  }, [projects]);
  const handleExportPlaylistData = useCallback(() => {
    let playlistProjects = playlist.map((pid) => projects.find((p) => p.id === pid)).filter(Boolean);
    const exportBlob = {
      projects: playlistProjects,
      playlist,
      ts: Date.now()
    };
    return JSON.stringify(exportBlob, null, 2);
  }, [playlist, projects]);
  const handleImportPlaylistData = useCallback((jsonStr) => {
    try {
      let obj = JSON.parse(jsonStr);
      if (!obj || !Array.isArray(obj.projects)) throw new Error("Not a valid playlist export format.");
      let addedCount = 0;
      let skippedCount = 0;
      let updatedCount = 0;
      const now = Date.now();
      setProjects((prev) => {
        let currentProjects = [...prev];
        let importedProjectIds = new Set(currentProjects.map((p) => p.id));
        obj.projects.forEach((proj) => {
          if (proj && proj.id) {
            const projectWithTimestamps = {
              ...proj,
              updatedAt: now,
              createdAt: proj.createdAt || now
            };
            if (importedProjectIds.has(proj.id)) {
              const existingIdx = currentProjects.findIndex((p) => p.id === proj.id);
              if (existingIdx !== -1) {
                currentProjects[existingIdx] = { ...projectWithTimestamps, createdAt: currentProjects[existingIdx].createdAt };
                updatedCount++;
              } else {
                currentProjects.push(projectWithTimestamps);
                importedProjectIds.add(proj.id);
                addedCount++;
              }
            } else {
              currentProjects.push(projectWithTimestamps);
              importedProjectIds.add(proj.id);
              addedCount++;
            }
          } else {
            skippedCount++;
          }
        });
        return currentProjects;
      });
      const finalProjectIds = new Set(projects.map((p) => p.id));
      const validPlaylist = Array.isArray(obj.playlist) ? obj.playlist.filter((pid) => finalProjectIds.has(pid)) : [];
      setPlaylist(validPlaylist);
      alert(`Playlist imported: ${addedCount} songs added, ${updatedCount} updated, ${skippedCount} skipped.`);
    } catch (e) {
      alert("Failed to import playlist: " + e.message);
      console.error("Playlist import error:", e);
    }
  }, [projects]);
  function closeModal() {
    setModal(null);
  }
  return /* @__PURE__ */ jsxDEV("div", { id: "app-root", style: { height: "100vh" }, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "panel left-panel", children: [
      /* @__PURE__ */ jsxDEV(
        PlaylistPanel,
        {
          projects,
          playlist,
          setPlaylist,
          currentProjectId,
          setCurrentProjectId,
          onDeleteSong: handleProjectDelete,
          sessionAssets
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 232,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDEV(
        HistoryPanel,
        {
          projects,
          setCurrentProjectId
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 241,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDEV(
        AssetsPanel,
        {
          assets: sessionAssets,
          handleAssetUpload,
          handleAssetDelete
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 245,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 231,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "central-area", children: /* @__PURE__ */ jsxDEV(
      SongPlayer,
      {
        project: currentProject,
        onProjectSave: handleProjectSave,
        getAudioUrl: getAudioUrlForCurrent,
        getImageUrl: getImageUrlForCurrent,
        getContrastTextColor,
        sessionAssets,
        setSessionAssets,
        handleAssetUpload,
        setModal
      },
      currentProject ? currentProject.id : "none",
      false,
      {
        fileName: "<stdin>",
        lineNumber: 252,
        columnNumber: 9
      },
      this
    ) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 251,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "panel right-panel", children: /* @__PURE__ */ jsxDEV("div", { className: "file-export-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h3", { style: { marginTop: 0 }, children: "Export Song" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 268,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            readOnly: true,
            value: currentProject ? JSON.stringify(currentProject, null, 2) : "",
            style: { minHeight: "60px", fontSize: "0.9em" },
            onClick: (e) => e.target.select(),
            title: "Copy this exported data (Ctrl+C) and paste it to import on another device."
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 269,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 267,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.1em" }, children: [
        /* @__PURE__ */ jsxDEV("h3", { children: "Import Song" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 278,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("textarea", { id: "import-song-json", style: { minHeight: "60px", fontSize: "0.9em" }, placeholder: "Paste song JSON here" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 279,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("button", { onClick: () => {
          let json = document.getElementById("import-song-json").value;
          if (json.trim()) {
            handleImportSongData(json);
            document.getElementById("import-song-json").value = "";
          } else {
            alert("Please paste song data into the text area first.");
          }
        }, children: "Import Song JSON" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 280,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 277,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("hr", { style: { margin: "1.5em 0" } }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 290,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h3", { style: { marginTop: 0 }, children: "Export Playlist" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 292,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            readOnly: true,
            value: handleExportPlaylistData() || "",
            style: { minHeight: "85px", fontSize: "0.9em" },
            onClick: (e) => e.target.select(),
            title: "Copy this exported playlist data (Ctrl+C) and paste it to import on another device."
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 293,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 291,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.1em" }, children: [
        /* @__PURE__ */ jsxDEV("h3", { children: "Import Playlist" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 302,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("textarea", { id: "import-playlist-json", style: { minHeight: "60px", fontSize: "0.9em" }, placeholder: "Paste playlist JSON here" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 303,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("button", { onClick: () => {
          let json = document.getElementById("import-playlist-json").value;
          if (json.trim()) {
            handleImportPlaylistData(json);
            document.getElementById("import-playlist-json").value = "";
          } else {
            alert("Please paste playlist data into the text area first.");
          }
        }, children: "Import Playlist JSON" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 304,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 301,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 266,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 265,
      columnNumber: 7
    }, this),
    modal && /* @__PURE__ */ jsxDEV("div", { className: "modal-bg", onClick: closeModal, children: /* @__PURE__ */ jsxDEV("div", { className: "modal-panel", onClick: (e) => e.stopPropagation(), children: modal.component && React.createElement(modal.component, { ...modal.props, closeModal }) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 318,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 317,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 230,
    columnNumber: 5
  }, this);
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(/* @__PURE__ */ jsxDEV(App, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 328,
  columnNumber: 13
}));
var stdin_default = App;
export {
  stdin_default as default
};

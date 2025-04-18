import { jsxDEV } from "react/jsx-dev-runtime";
import { useState, useEffect, useRef, useCallback } from "react";
import ReactDOM from "window.ReactDOM";
import { v4 as uuidv4 } from "uuid";
import SongPlayer from "/src/components/SongPlayer.jsx";
import PlaylistPanel from "/src/components/PlaylistPanel.jsx";
import HistoryPanel from "/src/components/HistoryPanel.jsx";
import AssetsPanel from "/src/components/AssetsPanel.jsx";
import {
  loadProjectsFromStorage,
  saveProjectsToStorage,
  loadPlaylistFromStorage,
  savePlaylistToStorage
} from "/src/storage/songData.js";
import { getContrastTextColor } from "/src/util/color-theme.js";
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
    const id = uuidv4();
    const assetData = {
      id,
      name: file.name,
      url: url || URL.createObjectURL(file),
      file
    };
    setSessionAssets((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [id]: assetData
      }
    }));
    console.log("Asset Added:", type, id, assetData);
    return id;
  }, []);
  const handleAssetDelete = useCallback((type, id) => {
    setSessionAssets((prev) => {
      const assetToDelete = prev[type]?.[id];
      if (assetToDelete && assetToDelete.url && assetToDelete.url.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(assetToDelete.url);
          console.log("Revoked blob URL for asset:", id);
        } catch (e) {
          console.warn("Error revoking blob URL:", e);
        }
      }
      const newTypeAssets = { ...prev[type] };
      delete newTypeAssets[id];
      return { ...prev, [type]: newTypeAssets };
    });
    console.log("Asset Deleted:", type, id);
  }, []);
  const handleProjectSave = useCallback(
    (project) => {
      console.log("Saving project:", project);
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
    // playlist dependency is only needed for adding new projects to it
  );
  const handleProjectDelete = useCallback(
    (id) => {
      console.log("Deleting project:", id);
      const projectToDelete = projects.find((p) => p.id === id);
      const nextProjects = projects.filter((s) => s.id !== id);
      const nextPlaylist = playlist.filter((pid) => pid !== id);
      setProjects(nextProjects);
      setPlaylist(nextPlaylist);
      if (projectToDelete) {
        if (projectToDelete.audioAssetId && sessionAssets.audio[projectToDelete.audioAssetId]) {
          handleAssetDelete("audio", projectToDelete.audioAssetId);
        }
        if (projectToDelete.imageAssetId && sessionAssets.images[projectToDelete.imageAssetId]) {
          handleAssetDelete("images", projectToDelete.imageAssetId);
        }
      }
      if (currentProjectId === id) {
        if (nextPlaylist.length > 0) {
          const currentIndexInOldPlaylist = playlist.findIndex((pid) => pid === id);
          const nextIndex = Math.min(Math.max(0, currentIndexInOldPlaylist), nextPlaylist.length - 1);
          setCurrentProjectId(nextPlaylist[nextIndex]);
        } else if (nextProjects.length > 0) {
          setCurrentProjectId(nextProjects[nextProjects.length - 1].id);
        } else {
          setCurrentProjectId(null);
        }
      }
    },
    [currentProjectId, playlist, projects, handleAssetDelete, sessionAssets]
  );
  const handleCreateNew = useCallback(() => {
    const newId = uuidv4();
    const newProject = {
      id: newId,
      title: "New Song",
      lyrics: "",
      timings: [],
      theme: {
        // Default theme values
        mainBg: "#151516",
        mainFg: "#ffffff",
        accent: "#f6b73c",
        highlightBg: "#fde29c",
        highlightFg: "#222",
        fontFamily: "Inter"
      },
      audioAssetId: null,
      imageAssetId: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    console.log("Creating new project:", newProject);
    handleProjectSave(newProject);
  }, [handleProjectSave]);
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
        console.log("Importing song:", importedProject);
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
    if (playlistProjects.length === 0 && playlist.length > 0) {
      console.warn("Playlist export: Some project IDs in playlist not found in projects list.");
    }
    const exportBlob = {
      projects: playlistProjects,
      // Only export projects currently in the playlist
      playlist,
      // Export the order
      ts: Date.now()
    };
    return JSON.stringify(exportBlob, null, 2);
  }, [playlist, projects]);
  const handleImportPlaylistData = useCallback((jsonStr) => {
    try {
      let obj = JSON.parse(jsonStr);
      if (!obj || !Array.isArray(obj.projects) || !Array.isArray(obj.playlist)) {
        throw new Error("Not a valid playlist export format.");
      }
      let addedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;
      const now = Date.now();
      let finalPlaylistOrder = [];
      console.log("Importing playlist data:", obj);
      setProjects((prevProjects) => {
        let currentProjectsMap = new Map(prevProjects.map((p) => [p.id, p]));
        let importedProjectIds = /* @__PURE__ */ new Set();
        obj.projects.forEach((proj) => {
          if (proj && proj.id) {
            importedProjectIds.add(proj.id);
            const projectWithTimestamps = {
              ...proj,
              updatedAt: now,
              createdAt: proj.createdAt || now
            };
            if (currentProjectsMap.has(proj.id)) {
              currentProjectsMap.set(proj.id, { ...projectWithTimestamps, createdAt: currentProjectsMap.get(proj.id).createdAt });
              updatedCount++;
            } else {
              currentProjectsMap.set(proj.id, projectWithTimestamps);
              addedCount++;
            }
          } else {
            skippedCount++;
          }
        });
        finalPlaylistOrder = obj.playlist.filter((pid) => currentProjectsMap.has(pid));
        return Array.from(currentProjectsMap.values());
      });
      setPlaylist(finalPlaylistOrder);
      alert(`Playlist imported: ${addedCount} songs added, ${updatedCount} updated, ${skippedCount} skipped. Playlist order restored.`);
      if (finalPlaylistOrder.length > 0) {
        setCurrentProjectId(finalPlaylistOrder[0]);
      }
    } catch (e) {
      alert("Failed to import playlist: " + e.message);
      console.error("Playlist import error:", e);
    }
  }, []);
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
          lineNumber: 307,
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
          lineNumber: 316,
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
          lineNumber: 320,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 306,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "central-area", children: /* @__PURE__ */ jsxDEV(
      SongPlayer,
      {
        project: currentProject,
        onProjectSave: handleProjectSave,
        onCreateNewProject: handleCreateNew,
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
        lineNumber: 327,
        columnNumber: 9
      },
      this
    ) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 326,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "panel right-panel", children: /* @__PURE__ */ jsxDEV("div", { className: "file-export-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h3", { style: { marginTop: 0 }, children: "Export Current Song" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 346,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            readOnly: true,
            value: currentProject ? JSON.stringify(currentProject, null, 2) : "",
            style: { minHeight: "60px", fontSize: "0.9em" },
            onClick: (e) => e.target.select(),
            title: "Copy this exported data (Ctrl+C) and paste it to import on another device.",
            placeholder: "Select a song to export its data..."
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 347,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 345,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.1em" }, children: [
        /* @__PURE__ */ jsxDEV("h3", { children: "Import Song" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 358,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("textarea", { id: "import-song-json", style: { minHeight: "60px", fontSize: "0.9em" }, placeholder: "Paste song JSON here" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 359,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("button", { onClick: () => {
          let jsonInput = document.getElementById("import-song-json");
          let json = jsonInput.value;
          if (json.trim()) {
            handleImportSongData(json);
            jsonInput.value = "";
          } else {
            alert("Please paste song data into the text area first.");
          }
        }, children: "Import Song JSON" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 360,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 357,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("hr", { style: { margin: "1.5em 0" } }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 371,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h3", { style: { marginTop: 0 }, children: "Export Current Playlist" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 374,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            readOnly: true,
            value: handleExportPlaylistData() || "",
            style: { minHeight: "85px", fontSize: "0.9em" },
            onClick: (e) => e.target.select(),
            title: "Copy this exported playlist data (Ctrl+C) and paste it to import on another device.",
            placeholder: "Playlist data will appear here..."
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 375,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 373,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.1em" }, children: [
        /* @__PURE__ */ jsxDEV("h3", { children: "Import Playlist" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 386,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("textarea", { id: "import-playlist-json", style: { minHeight: "60px", fontSize: "0.9em" }, placeholder: "Paste playlist JSON here" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 387,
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
          lineNumber: 388,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 385,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 343,
      columnNumber: 10
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 341,
      columnNumber: 7
    }, this),
    modal && /* @__PURE__ */ jsxDEV("div", { className: "modal-bg", onClick: closeModal, children: /* @__PURE__ */ jsxDEV("div", { className: "modal-panel", onClick: (e) => e.stopPropagation(), children: modal.component && React.createElement(modal.component, { ...modal.props, closeModal }) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 402,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 401,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 305,
    columnNumber: 5
  }, this);
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(/* @__PURE__ */ jsxDEV(App, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 412,
  columnNumber: 13
}));
var stdin_default = App;
export {
  stdin_default as default
};

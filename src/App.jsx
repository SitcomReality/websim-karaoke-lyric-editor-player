import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useEffect, useRef, useCallback } from "react";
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
import { getContrastTextColor, guessTimingFromAudioAndLyrics } from "./util/color-theme.js";
function App() {
  const [projects, setProjects] = useState(loadProjectsFromStorage());
  const [playlist, setPlaylist] = useState(loadPlaylistFromStorage());
  const [currentProjectId, setCurrentProjectId] = useState(
    playlist.length ? playlist[0] : projects.length ? projects[0].id : null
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
      let newTypeAssets = { ...prev[type] };
      if (newTypeAssets[id]) delete newTypeAssets[id];
      return { ...prev, [type]: newTypeAssets };
    });
  }, []);
  const handleProjectSave = useCallback(
    (project) => {
      setProjects((prev) => {
        let idx = prev.findIndex((p) => p.id === project.id);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = project;
          return next;
        }
        return [...prev, project];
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
      setProjects((prev) => prev.filter((s) => s.id !== id));
      setPlaylist((prev) => prev.filter((pid) => pid !== id));
      if (currentProjectId === id) {
        setCurrentProjectId(null);
      }
    },
    [currentProjectId]
  );
  const currentProject = projects.find((song) => song.id === currentProjectId) || null;
  function getAudioUrlForCurrent() {
    if (!currentProject) return null;
    let audioId = currentProject.audioAssetId;
    return audioId && sessionAssets.audio[audioId] ? sessionAssets.audio[audioId].url : null;
  }
  function getImageUrlForCurrent() {
    if (!currentProject) return null;
    let imageId = currentProject.imageAssetId;
    return imageId && sessionAssets.images[imageId] ? sessionAssets.images[imageId].url : null;
  }
  function handleImportSongData(jsonStr) {
    try {
      let obj = JSON.parse(jsonStr);
      if (obj && obj.id) {
        setProjects((prev) => {
          let idx = prev.findIndex((p) => p.id === obj.id);
          if (idx !== -1) {
            if (!window.confirm("This song ID already exists. Overwrite?")) return prev;
            const next = [...prev];
            next[idx] = obj;
            return next;
          }
          return [...prev, obj];
        });
        setPlaylist((prev) => prev.includes(obj.id) ? prev : [...prev, obj.id]);
        setCurrentProjectId(obj.id);
      }
    } catch (e) {
      alert("Failed to import song data: " + e.message);
    }
  }
  function handleExportPlaylistData() {
    let playlistProjects = playlist.map((pid) => projects.find((p) => p.id === pid)).filter(Boolean);
    const exportBlob = {
      projects: playlistProjects,
      playlist,
      ts: Date.now()
    };
    return JSON.stringify(exportBlob, null, 2);
  }
  function handleImportPlaylistData(jsonStr) {
    try {
      let obj = JSON.parse(jsonStr);
      if (!obj || !Array.isArray(obj.projects)) throw new Error("Not a valid export");
      setProjects((prev) => {
        let toAdd = obj.projects.filter((proj) => !prev.find((p) => p.id === proj.id));
        return [...prev, ...toAdd];
      });
      setPlaylist(Array.isArray(obj.playlist) ? obj.playlist : []);
    } catch (e) {
      alert("Failed: " + e.message);
    }
  }
  function closeModal() {
    setModal(null);
  }
  return /* @__PURE__ */ jsxDEV("div", { id: "app-root", style: { height: "100vh" }, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "panel", children: [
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
          lineNumber: 168,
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
          lineNumber: 177,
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
          lineNumber: 181,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 167,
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
        lineNumber: 188,
        columnNumber: 9
      },
      this
    ) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 187,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "panel right", children: /* @__PURE__ */ jsxDEV("div", { className: "file-export-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h3", { style: { marginTop: 0 }, children: "Export Song" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 205,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            readOnly: true,
            value: currentProject ? JSON.stringify(currentProject, null, 2) : "",
            style: { minHeight: "60px", fontSize: "0.98em" },
            title: "Copy this exported data and paste it to import on another device."
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 206,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 204,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.1em" }, children: [
        /* @__PURE__ */ jsxDEV("h3", { children: "Import Song" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 214,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("textarea", { id: "import-song-json", style: { minHeight: "60px" }, placeholder: "Paste song JSON here" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 215,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("button", { onClick: () => {
          let json = document.getElementById("import-song-json").value;
          handleImportSongData(json);
          document.getElementById("import-song-json").value = "";
        }, children: "Import Song JSON" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 216,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 213,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("hr", { style: { margin: "1.5em 0" } }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 222,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h3", { style: { marginTop: 0 }, children: "Export Playlist" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 224,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            readOnly: true,
            value: handleExportPlaylistData() || "",
            style: { minHeight: "85px", fontSize: "0.98em" },
            title: "Copy this exported data and paste it to import on another device."
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 225,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 223,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.1em" }, children: [
        /* @__PURE__ */ jsxDEV("h3", { children: "Import Playlist" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 233,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("textarea", { id: "import-playlist-json", style: { minHeight: "60px" }, placeholder: "Paste playlist JSON here" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 234,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("button", { onClick: () => {
          let json = document.getElementById("import-playlist-json").value;
          handleImportPlaylistData(json);
          document.getElementById("import-playlist-json").value = "";
        }, children: "Import Playlist JSON" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 235,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 232,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 202,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 201,
      columnNumber: 7
    }, this),
    modal && /* @__PURE__ */ jsxDEV("div", { className: "modal-bg", onClick: closeModal, children: /* @__PURE__ */ jsxDEV("div", { className: "modal-panel", onClick: (e) => e.stopPropagation(), children: modal.component ? React.createElement(modal.component, { ...modal.props, closeModal }) : null }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 246,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 245,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 166,
    columnNumber: 5
  }, this);
}
var stdin_default = App;
export {
  stdin_default as default
};

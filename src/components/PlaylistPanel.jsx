import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
import { clamp } from "../util/lyrics-util.js";
function PlaylistPanel({
  projects,
  playlist,
  setPlaylist,
  currentProjectId,
  setCurrentProjectId,
  onDeleteSong,
  sessionAssets
}) {
  function handleMoveSong(idx, dir) {
    let newOrder = [...playlist];
    let [removed] = newOrder.splice(idx, 1);
    newOrder.splice(clamp(idx + dir, 0, playlist.length - 1), 0, removed);
    setPlaylist(newOrder);
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "playlist-panel", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "playlist-title", children: "Playlist" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 16,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("ul", { className: "song-list", children: playlist.map((pid, i) => {
      let song = projects.find((p) => p.id === pid);
      let audioOk = !!(song && song.audioAssetId && sessionAssets.audio[song.audioAssetId]);
      let imageOk = !!(song && song.imageAssetId && sessionAssets.images[song.imageAssetId]);
      let timingsOk = Array.isArray(song?.timings) && song.timings.length === (song.lyrics || "").split("\n").length;
      if (!song) return /* @__PURE__ */ jsxDEV("li", { className: "song-list-li song-missing", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "song-title", children: "(Missing)" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 25,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("span", { className: "song-missing", style: { marginLeft: 12 }, children: "?" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 26,
          columnNumber: 15
        }, this)
      ] }, pid, true, {
        fileName: "<stdin>",
        lineNumber: 24,
        columnNumber: 13
      }, this);
      return /* @__PURE__ */ jsxDEV(
        "li",
        {
          className: "song-list-li" + (pid === currentProjectId ? " selected" : ""),
          onClick: () => setCurrentProjectId(pid),
          title: song.title,
          children: [
            /* @__PURE__ */ jsxDEV("span", { className: "drag-handle", style: { opacity: 0.4, cursor: "move" }, title: "Drag to sort", children: "\u2630" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 35,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("span", { className: "song-title", children: song.title }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 36,
              columnNumber: 15
            }, this),
            !audioOk && /* @__PURE__ */ jsxDEV("span", { className: "song-missing", title: "Audio missing", children: "Audio!" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 37,
              columnNumber: 28
            }, this),
            !timingsOk && /* @__PURE__ */ jsxDEV("span", { className: "song-missing", title: "Timings missing", children: "Timings!" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 38,
              columnNumber: 30
            }, this),
            !imageOk && /* @__PURE__ */ jsxDEV("span", { className: "song-missing", title: "Header img missing" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 39,
              columnNumber: 28
            }, this),
            audioOk && timingsOk && /* @__PURE__ */ jsxDEV("span", { className: "song-complete", title: "Complete", children: "\u2713" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 40,
              columnNumber: 40
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "song-actions", children: [
              i > 0 && /* @__PURE__ */ jsxDEV("button", { onClick: (e) => {
                e.stopPropagation();
                handleMoveSong(i, -1);
              }, children: "\u2191" }, void 0, false, {
                fileName: "<stdin>",
                lineNumber: 42,
                columnNumber: 25
              }, this),
              i < playlist.length - 1 && /* @__PURE__ */ jsxDEV("button", { onClick: (e) => {
                e.stopPropagation();
                handleMoveSong(i, 1);
              }, children: "\u2193" }, void 0, false, {
                fileName: "<stdin>",
                lineNumber: 43,
                columnNumber: 41
              }, this),
              /* @__PURE__ */ jsxDEV("button", { onClick: (e) => {
                e.stopPropagation();
                if (window.confirm("Delete this song?")) onDeleteSong(pid);
              }, children: "\u{1F5D1}" }, void 0, false, {
                fileName: "<stdin>",
                lineNumber: 44,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "<stdin>",
              lineNumber: 41,
              columnNumber: 15
            }, this)
          ]
        },
        pid,
        true,
        {
          fileName: "<stdin>",
          lineNumber: 30,
          columnNumber: 13
        },
        this
      );
    }) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 17,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 15,
    columnNumber: 5
  }, this);
}
export {
  PlaylistPanel as default
};

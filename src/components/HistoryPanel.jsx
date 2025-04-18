import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
function HistoryPanel({ projects, setCurrentProjectId }) {
  return /* @__PURE__ */ jsxDEV("div", { className: "history-panel", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "playlist-title", children: "Song Project History" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 7,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("ul", { className: "song-list", children: [...projects].reverse().map((song) => /* @__PURE__ */ jsxDEV(
      "li",
      {
        className: "song-list-li",
        title: song.title,
        onClick: () => setCurrentProjectId(song.id),
        children: [
          /* @__PURE__ */ jsxDEV("span", { className: "song-title", children: song.title }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 16,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("span", { style: {
            marginLeft: 10,
            fontSize: "0.9em",
            opacity: 0.7
          }, children: new Date(song.updatedAt || song.createdAt || Date.now()).toLocaleDateString() }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 17,
            columnNumber: 13
          }, this)
        ]
      },
      song.id,
      true,
      {
        fileName: "<stdin>",
        lineNumber: 10,
        columnNumber: 11
      },
      this
    )) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 8,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 6,
    columnNumber: 5
  }, this);
}
export {
  HistoryPanel as default
};

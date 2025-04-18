import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
function AudioControls({
  playing,
  onPlayPause,
  time,
  duration,
  volume,
  onSeek,
  onVolume
}) {
  return /* @__PURE__ */ jsxDEV("div", { className: "audio-controls-row", children: [
    /* @__PURE__ */ jsxDEV("button", { onClick: onPlayPause, children: playing ? "Pause" : "Play" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 12,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("span", { className: "time-display", children: formatSec(time) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 15,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "volume-control", children: [
      /* @__PURE__ */ jsxDEV("svg", { width: "18", height: "18", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsxDEV("path", { fill: "#222", d: "M3 10v4h4l5 5V5l-5 5H3z" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 17,
        columnNumber: 57
      }, this) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 17,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "range",
          className: "volume-slider",
          min: 0,
          max: 1,
          step: 0.02,
          value: volume,
          onChange: (e) => onVolume(Number(e.target.value))
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 18,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 16,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("span", { style: { opacity: 0.6, fontSize: "0.98em" }, children: formatSec(duration) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 26,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 11,
    columnNumber: 5
  }, this);
}
function formatSec(sec) {
  if (!isFinite(sec)) return "--:--";
  let mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return `${mm.toString().padStart(2, "0")}:${ss.toString().padStart(2, "0")}`;
}
export {
  AudioControls as default
};

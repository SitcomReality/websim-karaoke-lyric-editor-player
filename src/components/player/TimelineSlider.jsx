import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useRef } from "react";
function TimelineSlider({
  current,
  duration,
  timings,
  onSeek,
  lyrics,
  getCurrentLineIdx
}) {
  const trackRef = useRef(null);
  function handleSeek(e) {
    let rect = trackRef.current.getBoundingClientRect();
    let x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    let pct = x / rect.width;
    onSeek(duration * pct);
  }
  function handleRange(e) {
    onSeek(Number(e.target.value));
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "timeline-container", children: [
    /* @__PURE__ */ jsxDEV("span", { style: { fontVariantNumeric: "tabular-nums" }, children: formatSec(current) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 23,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        className: "timeline-slider",
        ref: trackRef,
        onClick: handleSeek,
        style: { position: "relative" },
        children: [
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "range",
              min: 0,
              max: duration || 0,
              step: "0.01",
              value: current,
              onChange: handleRange,
              style: { width: "100%", position: "absolute", top: 0, left: 0, zIndex: 2 }
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 32,
              columnNumber: 9
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("div", { style: {
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${current / (duration || 1) * 100}%`,
            background: "var(--accent)",
            borderRadius: "5px",
            zIndex: 1
          } }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 41,
            columnNumber: 9
          }, this),
          /* @__PURE__ */ jsxDEV("div", { style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: "7px",
            background: "none",
            zIndex: 3,
            pointerEvents: "none"
          }, children: Array.isArray(timings) && timings.length > 1 && timings.map((t, i) => /* @__PURE__ */ jsxDEV(
            "div",
            {
              style: {
                position: "absolute",
                left: `${100 * (t / (duration || 1))}%`,
                top: 0,
                bottom: 0,
                width: i === getCurrentLineIdx(current) ? 5 : 2,
                background: i === getCurrentLineIdx(current) ? "var(--highlight-bg)" : "#444",
                height: i === getCurrentLineIdx(current) ? 10 : 6,
                transform: "translateX(-50%)",
                borderRadius: 2
              }
            },
            i,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 51,
              columnNumber: 13
            },
            this
          )) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 46,
            columnNumber: 9
          }, this)
        ]
      },
      void 0,
      true,
      {
        fileName: "<stdin>",
        lineNumber: 26,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("span", { style: { fontVariantNumeric: "tabular-nums" }, children: formatSec(duration) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 65,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 22,
    columnNumber: 5
  }, this);
}
function formatSec(sec) {
  if (!isFinite(sec)) return "--:--";
  let mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return `${mm.toString().padStart(2, "0")}:${ss.toString().padStart(2, "0")}`;
}
export {
  TimelineSlider as default
};

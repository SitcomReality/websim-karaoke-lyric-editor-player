import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useEffect, useRef } from "react";
import { sliceLyricsByLine, clamp } from "../../util/lyrics-util.js";
function LyricTimingEditor({
  lyrics,
  timings,
  audioUrl,
  duration,
  onSave,
  closeModal
}) {
  const [editedLyrics, setEditedLyrics] = useState(lyrics || "");
  const [timingsArr, setTimingsArr] = useState(Array.isArray(timings) && timings.length ? sliceTimingArray(timings, lyrics) : null);
  const [syncMode, setSyncMode] = useState(false);
  const audioRef = useRef();
  const lines = sliceLyricsByLine(editedLyrics);
  let timingsForLines = timingsArr || Array(lines.length).fill(-1);
  function handleLyricsChange(e) {
    setEditedLyrics(e.target.value);
    setTimingsArr(null);
  }
  function handleStartSync() {
    setTimingsArr(Array(lines.length).fill(-1));
    setSyncMode(true);
    if (audioRef.current) audioRef.current.currentTime = 0;
  }
  function handleSyncTap(lineIdx) {
    let currT = audioRef.current.currentTime;
    setTimingsArr((prev) => {
      let arr = [...prev];
      arr[lineIdx] = currT;
      return arr;
    });
  }
  function handleSave() {
    let arr = timingsArr ? timingsArr.map((v, i, arr2) => v >= 0 ? v : (arr2[i - 1] || 0) + 2) : null;
    onSave(editedLyrics, arr);
    closeModal();
  }
  function handleAutoGuess() {
    if (!audioRef.current || !audioRef.current.duration) {
      setTimingsArr(lines.map((l, i) => i * (duration / (lines.length || 1) || 0)));
    } else {
      setTimingsArr(lines.map((l, i) => i * (audioRef.current.duration / (lines.length || 1) || 0)));
    }
  }
  return /* @__PURE__ */ jsxDEV("div", { style: { maxWidth: 540, minWidth: 320 }, children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Edit Lyrics & Timings" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 63,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("label", { children: [
      "Lyrics:",
      /* @__PURE__ */ jsxDEV(
        "textarea",
        {
          style: { width: "100%", minHeight: 120, marginTop: 6 },
          value: editedLyrics,
          onChange: handleLyricsChange
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 66,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 64,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { style: { margin: "0.75em 0", display: "flex", gap: "0.9em", alignItems: "center" }, children: [
      /* @__PURE__ */ jsxDEV("audio", { src: audioUrl, ref: audioRef, controls: true }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 73,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("button", { onClick: handleAutoGuess, children: "Guess Timings" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 74,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("button", { onClick: handleStartSync, children: "Manual Line Sync" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 75,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 72,
      columnNumber: 7
    }, this),
    !(syncMode && timingsArr) && /* @__PURE__ */ jsxDEV("table", { style: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: "1em",
      marginBottom: "1.1em",
      background: "#19191e",
      fontSize: "1em",
      borderRadius: 10
    }, children: /* @__PURE__ */ jsxDEV("tbody", { children: lines.map((line, idx) => /* @__PURE__ */ jsxDEV("tr", { style: {
      borderBottom: "1.5px solid #252529",
      background: timingsForLines[idx] >= 0 ? "#1d1d22" : "#22232b"
    }, children: [
      /* @__PURE__ */ jsxDEV("td", { style: { textAlign: "right", width: 38, padding: "0.4em" }, children: /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "number",
          style: {
            width: 56,
            background: "#252529",
            color: "inherit",
            border: "1.2px solid #444",
            borderRadius: 6,
            fontSize: "1em"
          },
          value: timingsForLines[idx] >= 0 ? timingsForLines[idx].toFixed(2) : "",
          min: 0,
          max: duration,
          step: 0.01,
          onChange: (e) => {
            let arr = timingsForLines.slice();
            arr[idx] = +e.target.value;
            setTimingsArr(arr);
          }
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 89,
          columnNumber: 19
        },
        this
      ) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 88,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("td", { style: { padding: "0.4em 0.5em" }, children: line }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 106,
        columnNumber: 17
      }, this)
    ] }, idx, true, {
      fileName: "<stdin>",
      lineNumber: 84,
      columnNumber: 15
    }, this)) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 82,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 78,
      columnNumber: 9
    }, this),
    syncMode && timingsArr && /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("div", { style: { margin: "0.85em 0 0.8em 0", width: "100%" }, children: /* @__PURE__ */ jsxDEV("audio", { src: audioUrl, ref: audioRef, controls: true }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 115,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 114,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { children: lines.map((line, idx) => /* @__PURE__ */ jsxDEV("div", { style: {
        padding: "0.35em",
        margin: "0.14em 0",
        borderRadius: 8,
        background: timingsArr[idx] >= 0 ? "#fde29cbb" : "#1b1d22",
        color: timingsArr[idx] >= 0 ? "#433" : "#fed"
      }, children: [
        /* @__PURE__ */ jsxDEV("span", { style: { marginRight: "0.8em" }, children: /* @__PURE__ */ jsxDEV("button", { onClick: () => handleSyncTap(idx), children: "Set" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 125,
          columnNumber: 19
        }, this) }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 124,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("span", { children: formatSec(timingsArr[idx] >= 0 ? timingsArr[idx] : "") }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 127,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("span", { style: { marginLeft: "0.6em", fontSize: "1.13em" }, children: line || "\u200B" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 128,
          columnNumber: 17
        }, this)
      ] }, idx, true, {
        fileName: "<stdin>",
        lineNumber: 119,
        columnNumber: 15
      }, this)) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 117,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { margin: "1em 0 .75em 0", textAlign: "right" }, children: /* @__PURE__ */ jsxDEV("button", { onClick: () => setSyncMode(false), children: "Done" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 133,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 132,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 113,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "modal-buttons-row", children: [
      /* @__PURE__ */ jsxDEV("button", { onClick: handleSave, children: "Save" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 138,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("button", { onClick: closeModal, children: "Cancel" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 139,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 137,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 62,
    columnNumber: 5
  }, this);
}
function sliceTimingArray(timings, lyrics) {
  let arr = sliceLyricsByLine(lyrics);
  if (Array.isArray(timings) && timings.length === arr.length)
    return timings.slice();
  return arr.map((l, i, a) => i * ((timings[timings.length - 1] || 0) / (a.length || 1) || 0));
}
function formatSec(sec) {
  if (sec === "" || typeof sec === "undefined") return "--:--";
  let mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return `${mm.toString().padStart(2, "0")}:${ss.toString().padStart(2, "0")}`;
}
export {
  LyricTimingEditor as default
};

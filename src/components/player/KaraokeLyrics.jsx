import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useMemo, useRef } from "react";
function KaraokeLyrics({
  lyrics,
  timings,
  currentTime,
  getCurrentLineIdx,
  onLineClick,
  editable,
  onEditLyrics
}) {
  const currentIdx = getCurrentLineIdx(currentTime);
  const elRefs = useRef([]);
  React.useEffect(() => {
    if (elRefs.current && elRefs.current[currentIdx]) {
      elRefs.current[currentIdx].scrollIntoView({
        block: "center",
        behavior: "smooth"
      });
    }
  }, [currentIdx]);
  return /* @__PURE__ */ jsxDEV("div", { className: "karaoke-lyrics", children: [
    lyrics.map((line, i) => /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: (el) => elRefs.current[i] = el,
        className: "lyric-line" + (i === currentIdx ? " highlight" : ""),
        onClick: () => onLineClick && onLineClick(i),
        children: line || "\u200B"
      },
      i,
      false,
      {
        fileName: "<stdin>",
        lineNumber: 31,
        columnNumber: 9
      },
      this
    )),
    editable && /* @__PURE__ */ jsxDEV("div", { style: { margin: "1.3em auto", textAlign: "center" }, children: /* @__PURE__ */ jsxDEV("button", { onClick: onEditLyrics, children: "Edit Lyrics / Timings" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 44,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 43,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 29,
    columnNumber: 5
  }, this);
}
var stdin_default = KaraokeLyrics;
export {
  stdin_default as default
};

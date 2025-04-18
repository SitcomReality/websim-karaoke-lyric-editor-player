import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
function SongHeaderImage({ url, title }) {
  return /* @__PURE__ */ jsxDEV("div", { className: "song-header-image", style: { background: "linear-gradient(#2224, #181716c3)" }, children: /* @__PURE__ */ jsxDEV(
    "img",
    {
      src: url,
      alt: title,
      style: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
        borderRadius: "18px",
        boxShadow: "none"
      }
    },
    void 0,
    false,
    {
      fileName: "<stdin>",
      lineNumber: 6,
      columnNumber: 7
    },
    this
  ) }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 5,
    columnNumber: 5
  }, this);
}
export {
  SongHeaderImage as default
};

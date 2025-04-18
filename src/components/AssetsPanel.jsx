import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
function AssetsPanel({ assets, handleAssetUpload, handleAssetDelete }) {
  return /* @__PURE__ */ jsxDEV("div", { className: "assets-panel", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "playlist-title", children: "Session Assets" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 7,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Audio:" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 9,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("ul", { className: "asset-list", children: Object.values(assets.audio).map(
        (asset) => /* @__PURE__ */ jsxDEV("li", { className: "asset-item", children: [
          /* @__PURE__ */ jsxDEV("audio", { src: asset.url, controls: true, style: { verticalAlign: "middle", width: 115 } }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 13,
            columnNumber: 15
          }, this),
          asset.name,
          /* @__PURE__ */ jsxDEV("button", { className: "delete-asset", onClick: () => handleAssetDelete("audio", asset.id), children: "\u{1F5D1}" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 15,
            columnNumber: 15
          }, this)
        ] }, asset.id, true, {
          fileName: "<stdin>",
          lineNumber: 12,
          columnNumber: 13
        }, this)
      ) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 10,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 8,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Images:" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 21,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("ul", { className: "asset-list", children: Object.values(assets.images).map(
        (asset) => /* @__PURE__ */ jsxDEV("li", { className: "asset-item", children: [
          /* @__PURE__ */ jsxDEV("img", { src: asset.url, className: "asset-thumb", alt: asset.name }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 25,
            columnNumber: 15
          }, this),
          asset.name,
          /* @__PURE__ */ jsxDEV("button", { className: "delete-asset", onClick: () => handleAssetDelete("images", asset.id), children: "\u{1F5D1}" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 27,
            columnNumber: 15
          }, this)
        ] }, asset.id, true, {
          fileName: "<stdin>",
          lineNumber: 24,
          columnNumber: 13
        }, this)
      ) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 22,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 20,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { style: { fontSize: "0.95em", opacity: 0.66, marginTop: 10 }, children: [
      "Assets are available for this session only.",
      /* @__PURE__ */ jsxDEV("br", {}, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 33,
        columnNumber: 52
      }, this),
      "(To load on another device, re-upload and import.)"
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 32,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 6,
    columnNumber: 5
  }, this);
}
export {
  AssetsPanel as default
};

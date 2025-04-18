import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useRef } from "react";
const fontFamilies = [
  "Inter",
  "Open Sans",
  "Roboto",
  "Montserrat",
  "Lato",
  "Merriweather",
  "Poppins",
  "Oswald",
  "Raleway"
];
function ThemeSettingsPanel({ theme, onChange, onHeaderImageUpload, onAudioUpload }) {
  const imageFileRef = useRef();
  const audioFileRef = useRef();
  function handleFontChange(e) {
    onChange({ fontFamily: e.target.value });
  }
  function handleColorChange(e) {
    onChange({ [e.target.name]: e.target.value });
  }
  function handlePalettePick(color, i) {
    if (i === 0) {
      onChange({ mainBg: color, mainFg: getContrastTextColor(color) });
    } else if (i === 1) {
      onChange({ accent: color });
    }
  }
  function handleHeaderImage(e) {
    let file = e.target.files[0];
    if (!file) return;
    onHeaderImageUpload && onHeaderImageUpload(file);
    imageFileRef.current.value = "";
  }
  function handleAudio(e) {
    let file = e.target.files[0];
    if (!file) return;
    onAudioUpload && onAudioUpload(file);
    audioFileRef.current.value = "";
  }
  return /* @__PURE__ */ jsxDEV("div", { style: { marginLeft: "1em", display: "inline-block" }, children: [
    /* @__PURE__ */ jsxDEV("div", { style: { display: "flex", alignItems: "center", gap: "0.6em" }, children: [
      /* @__PURE__ */ jsxDEV("label", { children: [
        "Header Image:",
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            type: "file",
            accept: "image/*",
            ref: imageFileRef,
            style: { display: "inline-block", marginLeft: 8, marginRight: 8 },
            onChange: handleHeaderImage
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 49,
            columnNumber: 11
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 47,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("label", { children: [
        "Audio:",
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            type: "file",
            accept: "audio/mp3,audio/*",
            ref: audioFileRef,
            style: { display: "inline-block", marginLeft: 8, marginRight: 6 },
            onChange: handleAudio
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 57,
            columnNumber: 11
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 55,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 46,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "0.8em" }, children: /* @__PURE__ */ jsxDEV("label", { children: [
      "Font:",
      /* @__PURE__ */ jsxDEV("select", { style: { marginLeft: "7px" }, value: theme.fontFamily || "", onChange: handleFontChange, children: [
        /* @__PURE__ */ jsxDEV("option", { value: "", children: "(Default)" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 68,
          columnNumber: 13
        }, this),
        fontFamilies.map((f) => /* @__PURE__ */ jsxDEV("option", { value: f, children: f }, f, false, {
          fileName: "<stdin>",
          lineNumber: 69,
          columnNumber: 36
        }, this))
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 67,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 65,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 64,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "0.65em", display: "flex", alignItems: "center" }, children: [
      /* @__PURE__ */ jsxDEV("span", { children: "Theme:\xA0" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 74,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("label", { children: [
        "BG ",
        /* @__PURE__ */ jsxDEV("input", { type: "color", name: "mainBg", value: theme.mainBg || "#151516", onChange: handleColorChange }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 75,
          columnNumber: 19
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 75,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("label", { children: [
        "FG ",
        /* @__PURE__ */ jsxDEV("input", { type: "color", name: "mainFg", value: theme.mainFg || "#fff", onChange: handleColorChange }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 76,
          columnNumber: 19
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 76,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("label", { children: [
        "Accent ",
        /* @__PURE__ */ jsxDEV("input", { type: "color", name: "accent", value: theme.accent || "#f6b73c", onChange: handleColorChange }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 77,
          columnNumber: 23
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 77,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 73,
      columnNumber: 7
    }, this),
    Array.isArray(theme.palette) && theme.palette.length > 0 && /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "0.55em" }, children: [
      /* @__PURE__ */ jsxDEV("span", { children: "From image:\xA0" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 81,
        columnNumber: 11
      }, this),
      theme.palette.map((col, i) => /* @__PURE__ */ jsxDEV(
        "span",
        {
          style: {
            display: "inline-block",
            background: col,
            width: 21,
            height: 21,
            border: i === 0 ? "2.5px solid #333" : "1.5px solid #222",
            borderRadius: 6,
            marginRight: 2,
            position: "relative",
            cursor: "pointer"
          },
          title: col + (i === 0 ? " (main bg)" : ""),
          onClick: () => handlePalettePick(col, i),
          children: i === 0 && /* @__PURE__ */ jsxDEV("svg", { style: { position: "absolute", top: 2, right: 2 }, width: 12, height: 12, viewBox: "0 0 24 24", children: /* @__PURE__ */ jsxDEV("circle", { cx: "12", cy: "12", r: "5", fill: "#fff8" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 91,
            columnNumber: 118
          }, this) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 91,
            columnNumber: 26
          }, this)
        },
        col,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 83,
          columnNumber: 13
        },
        this
      ))
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 80,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 45,
    columnNumber: 5
  }, this);
}
function getContrastTextColor(bgColor) {
  if (!bgColor) return "#fff";
  let color = bgColor[0] === "#" ? bgColor.slice(1) : bgColor;
  if (color.length === 3) color = color[0] + color[0] + color[1] + color[1] + color[2] + color[2];
  let r = parseInt(color.slice(0, 2), 16), g = parseInt(color.slice(2, 4), 16), b = parseInt(color.slice(4, 6), 16);
  let luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65 ? "#222" : "#fff";
}
export {
  ThemeSettingsPanel as default
};

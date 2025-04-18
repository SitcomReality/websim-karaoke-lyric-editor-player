import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useRef, useEffect, useCallback } from "react";
import KaraokeLyrics from "./player/KaraokeLyrics.jsx";
import TimelineSlider from "./player/TimelineSlider.jsx";
import AudioControls from "./player/AudioControls.jsx";
import ThemeSettingsPanel from "./player/ThemeSettingsPanel.jsx";
import SongHeaderImage from "./player/SongHeaderImage.jsx";
import LyricTimingEditor from "./player/LyricTimingEditor.jsx";
import { sliceLyricsByLine, clamp } from "../util/lyrics-util.js";
import { guessTimingFromAudioAndLyrics } from "../util/color-theme.js";
import { v4 as uuidv4 } from "uuid";
function SongPlayer({
  project,
  onProjectSave,
  getAudioUrl,
  getImageUrl,
  getContrastTextColor,
  sessionAssets,
  setSessionAssets,
  handleAssetUpload,
  setModal
}) {
  const [audio, setAudio] = useState(null);
  const [audioState, setAudioState] = useState({
    playing: false,
    time: 0,
    duration: 0,
    volume: 1
  });
  const [rewindSeeking, setRewindSeeking] = useState(false);
  useEffect(() => {
    let url = getAudioUrl && getAudioUrl();
    if (!url) return;
    const aud = new window.Audio(url);
    aud.preload = "auto";
    aud.volume = audioState.volume;
    setAudio(aud);
    return () => aud.pause();
  }, [project?.id, getAudioUrl]);
  useEffect(() => {
    audio && (audio.volume = audioState.volume);
  }, [audioState.volume, audio]);
  useEffect(() => {
    if (!audio) return;
    const handleTime = () => setAudioState((s) => ({ ...s, time: audio.currentTime, duration: audio.duration || 0 }));
    const play = () => setAudioState((s) => ({ ...s, playing: true }));
    const pause = () => setAudioState((s) => ({ ...s, playing: false }));
    audio.addEventListener("timeupdate", handleTime);
    audio.addEventListener("loadedmetadata", handleTime);
    audio.addEventListener("pause", pause);
    audio.addEventListener("play", play);
    audio.addEventListener("ended", pause);
    return () => {
      audio.removeEventListener("timeupdate", handleTime);
      audio.removeEventListener("loadedmetadata", handleTime);
      audio.removeEventListener("pause", pause);
      audio.removeEventListener("play", play);
      audio.removeEventListener("ended", pause);
    };
  }, [audio]);
  const handlePlayPause = () => {
    if (!audio) return;
    if (audio.paused) audio.play();
    else audio.pause();
  };
  const handleSeek = (t) => {
    if (!audio) return;
    const newTime = clamp(t, 0, audio.duration || 0);
    audio.currentTime = newTime;
    setAudioState((s) => ({ ...s, time: newTime }));
  };
  const handleVolume = (v) => {
    setAudioState((s) => ({ ...s, volume: v }));
    if (audio) audio.volume = v;
  };
  const theme = project && project.theme || {};
  const [editMode, setEditMode] = useState(false);
  const lyricsLines = sliceLyricsByLine(project ? project.lyrics : "");
  const timings = project && Array.isArray(project.timings) && project.timings.length === lyricsLines.length ? project.timings : lyricsLines.map((l, i) => i * (audioState.duration / (lyricsLines.length || 1) || 0));
  function getCurrentLineIdx(currTime) {
    if (!timings.length) return 0;
    for (let i = timings.length - 1; i >= 0; --i) {
      if (currTime >= timings[i] - 0.01) return i;
    }
    return 0;
  }
  const handleEditLyrics = () => {
    if (!project) return;
    setModal({
      component: LyricTimingEditor,
      props: {
        lyrics: project.lyrics,
        timings: project.timings,
        audioUrl: getAudioUrl && getAudioUrl(),
        duration: audioState.duration,
        onSave: (newLyrics, newTimings) => {
          onProjectSave({ ...project, lyrics: newLyrics, timings: newTimings });
          setModal(null);
        }
      }
    });
  };
  const handleThemeChange = (themePartial) => {
    if (!project) return;
    onProjectSave({ ...project, theme: { ...project.theme, ...themePartial } });
  };
  const handleHeaderImageUpload = (file) => {
    const assetId = handleAssetUpload("images", file);
    let url = sessionAssets.images[assetId]?.url || URL.createObjectURL(file);
    let img = new window.Image();
    img.crossOrigin = "Anonymous";
    img.src = url;
    img.onload = () => {
      let colorThief = new window.ColorThief();
      let palette = colorThief.getPalette(img, 5) || [];
      let paletteHex = palette.map(
        ([r, g, b]) => "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)
      );
      let headerBg = paletteHex[0];
      let fg = getContrastTextColor(headerBg);
      handleThemeChange({
        mainBg: headerBg,
        mainFg: fg,
        palette: paletteHex
      });
      onProjectSave({
        ...project,
        imageAssetId: assetId,
        theme: {
          ...project.theme,
          mainBg: headerBg,
          mainFg: fg,
          palette: paletteHex
        }
      });
    };
  };
  const handleAudioUpload = (file) => {
    const assetId = handleAssetUpload("audio", file);
    onProjectSave({ ...project, audioAssetId: assetId });
  };
  const handleMetaEdit = (metaPartial) => {
    onProjectSave({ ...project, ...metaPartial });
  };
  if (!project) {
    return /* @__PURE__ */ jsxDEV("div", { className: "central-area", style: { justifyContent: "center", alignItems: "center", textAlign: "center" }, children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "No song loaded" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 186,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("p", { children: "Load or create a song project from the playlist/history panels at left..." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 187,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 185,
      columnNumber: 7
    }, this);
  }
  useEffect(() => {
    if (!theme) return;
    for (let [k, v] of Object.entries(theme)) {
      document.documentElement.style.setProperty(`--${k}`, v);
    }
    if (theme.fontFamily) {
      window.WebFont && window.WebFont.load({
        google: { families: [theme.fontFamily] }
      });
      document.documentElement.style.setProperty("--font-stack", theme.fontFamily + ", sans-serif");
    }
  }, [theme]);
  return /* @__PURE__ */ jsxDEV("div", { className: "karaoke-container", children: [
    getImageUrl && getImageUrl() && /* @__PURE__ */ jsxDEV(
      SongHeaderImage,
      {
        url: getImageUrl(),
        title: project.title
      },
      void 0,
      false,
      {
        fileName: "<stdin>",
        lineNumber: 210,
        columnNumber: 9
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "song-title-large", children: project.title }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 215,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(
      AudioControls,
      {
        playing: audioState.playing,
        onPlayPause: handlePlayPause,
        time: audioState.time,
        duration: audioState.duration,
        volume: audioState.volume,
        onSeek: handleSeek,
        onVolume: handleVolume
      },
      void 0,
      false,
      {
        fileName: "<stdin>",
        lineNumber: 216,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(
      TimelineSlider,
      {
        current: audioState.time,
        duration: audioState.duration,
        timings,
        onSeek: handleSeek,
        lyrics: lyricsLines,
        getCurrentLineIdx
      },
      void 0,
      false,
      {
        fileName: "<stdin>",
        lineNumber: 225,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(
      KaraokeLyrics,
      {
        lyrics: lyricsLines,
        timings,
        currentTime: audioState.time,
        getCurrentLineIdx,
        onLineClick: (i) => handleSeek(timings[i] || 0),
        editable: true,
        onEditLyrics: handleEditLyrics
      },
      void 0,
      false,
      {
        fileName: "<stdin>",
        lineNumber: 233,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.35em", display: "flex", flexDirection: "row", gap: "0.3em" }, children: [
      /* @__PURE__ */ jsxDEV("button", { onClick: handleEditLyrics, children: "Edit Lyrics / Timings" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 243,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(
        ThemeSettingsPanel,
        {
          theme,
          onChange: handleThemeChange,
          onHeaderImageUpload: handleHeaderImageUpload,
          onAudioUpload: handleAudioUpload
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 244,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 242,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 208,
    columnNumber: 5
  }, this);
}
var stdin_default = SongPlayer;
export {
  stdin_default as default
};

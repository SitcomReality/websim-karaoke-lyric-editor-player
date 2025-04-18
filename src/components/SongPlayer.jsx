import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import KaraokeLyrics from "./player/KaraokeLyrics.jsx";
import TimelineSlider from "./player/TimelineSlider.jsx";
import AudioControls from "./player/AudioControls.jsx";
import ThemeSettingsPanel from "./player/ThemeSettingsPanel.jsx";
import SongHeaderImage from "./player/SongHeaderImage.jsx";
import LyricTimingEditor from "./player/LyricTimingEditor.jsx";
import { sliceLyricsByLine, clamp } from "../util/lyrics-util.js";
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
  const audioRef = useRef(null);
  const [audioState, setAudioState] = useState({
    playing: false,
    time: 0,
    duration: 0,
    volume: 1,
    error: null
  });
  const audioUrl = getAudioUrl ? getAudioUrl() : null;
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
      setAudioState((s) => ({ ...s, time: 0, duration: 0, playing: false, error: null }));
    }
    if (audioUrl && audioRef.current) {
      audioRef.current.src = audioUrl;
      audioRef.current.load();
      audioRef.current.volume = audioState.volume;
    } else {
      setAudioState((s) => ({ ...s, time: 0, duration: 0, playing: false, error: !project ? null : "No audio file loaded" }));
    }
  }, [project?.id, audioUrl]);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleTimeUpdate = () => setAudioState((s) => ({ ...s, time: audio.currentTime }));
    const handleDurationChange = () => setAudioState((s) => ({ ...s, duration: audio.duration || 0, error: null }));
    const handleCanPlay = () => setAudioState((s) => ({ ...s, duration: audio.duration || 0, error: null }));
    const handlePlay = () => setAudioState((s) => ({ ...s, playing: true }));
    const handlePause = () => setAudioState((s) => ({ ...s, playing: false }));
    const handleEnded = () => setAudioState((s) => ({ ...s, playing: false, time: audio.duration }));
    const handleError = (e) => {
      console.error("Audio Error:", audio.error, e);
      let errorMsg = "Audio playback error";
      if (audio.error) {
        switch (audio.error.code) {
          case MediaError.MEDIA_ERR_ABORTED:
            errorMsg = "Playback aborted.";
            break;
          case MediaError.MEDIA_ERR_NETWORK:
            errorMsg = "Network error loading audio.";
            break;
          case MediaError.MEDIA_ERR_DECODE:
            errorMsg = "Error decoding audio file.";
            break;
          case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMsg = "Audio format not supported.";
            break;
          default:
            errorMsg = "An unknown audio error occurred.";
        }
      }
      setAudioState((s) => ({ ...s, error: errorMsg, playing: false }));
    };
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("durationchange", handleDurationChange);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("loadedmetadata", handleDurationChange);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);
    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("durationchange", handleDurationChange);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("loadedmetadata", handleDurationChange);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, [audioRef]);
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioState.volume;
    }
  }, [audioState.volume]);
  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (!audio || audioState.error) return;
    if (audio.paused) {
      audio.play().catch((e) => {
        console.error("Error playing audio:", e);
        setAudioState((s) => ({ ...s, error: "Playback failed." }));
      });
    } else {
      audio.pause();
    }
  };
  const handleSeek = (t) => {
    const audio = audioRef.current;
    if (!audio || !isFinite(audio.duration)) return;
    const newTime = clamp(t, 0, audio.duration || 0);
    audio.currentTime = newTime;
    setAudioState((s) => ({ ...s, time: newTime }));
  };
  const handleVolume = (v) => {
    setAudioState((s) => ({ ...s, volume: v }));
  };
  const theme = project && project.theme || {};
  const lyricsLines = useMemo(() => sliceLyricsByLine(project ? project.lyrics : ""), [project?.lyrics]);
  const timings = useMemo(() => {
    if (project && Array.isArray(project.timings) && project.timings.length === lyricsLines.length) {
      return project.timings;
    }
    const duration = audioState.duration > 0 ? audioState.duration : 60;
    const numLines = lyricsLines.length || 1;
    return lyricsLines.map((l, i) => i * (duration / numLines));
  }, [project?.timings, lyricsLines, audioState.duration]);
  const getCurrentLineIdx = useCallback((currTime) => {
    if (!timings || timings.length === 0) return -1;
    for (let i = timings.length - 1; i >= 0; --i) {
      if (currTime >= timings[i] - 0.01) return i;
    }
    return 0;
  }, [timings]);
  const handleEditLyrics = () => {
    if (!project) return;
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
    setModal({
      component: LyricTimingEditor,
      props: {
        project,
        lyrics: project.lyrics,
        timings: project.timings,
        audioUrl,
        duration: audioState.duration > 0 ? audioState.duration : 0,
        onSave: (newLyrics, newTimings) => {
          onProjectSave({ ...project, lyrics: newLyrics, timings: newTimings });
        }
      }
    });
  };
  const handleThemeChange = useCallback((themePartial) => {
    if (!project) return;
    onProjectSave({ ...project, theme: { ...project.theme || {}, ...themePartial } });
  }, [project, onProjectSave]);
  const handleHeaderImageUpload = useCallback((file) => {
    if (!project) return;
    const assetId = handleAssetUpload("images", file);
    const imageUrl = URL.createObjectURL(file);
    let img = new window.Image();
    img.crossOrigin = "Anonymous";
    img.src = imageUrl;
    img.onload = () => {
      try {
        let colorThief = new window.ColorThief();
        let palette = colorThief.getPalette(img, 5) || [];
        let paletteHex = palette.map(
          ([r, g, b]) => `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
        );
        let headerBg = paletteHex[0] || project.theme?.mainBg || "#222222";
        let fg = getContrastTextColor(headerBg);
        const newTheme = {
          ...project.theme || {},
          mainBg: headerBg,
          mainFg: fg,
          palette: paletteHex
        };
        onProjectSave({
          ...project,
          imageAssetId: assetId,
          theme: newTheme
        });
      } catch (error) {
        console.error("Error using ColorThief:", error);
        onProjectSave({ ...project, imageAssetId: assetId });
      } finally {
        URL.revokeObjectURL(imageUrl);
      }
    };
    img.onerror = () => {
      console.error("Failed to load image for color extraction.");
      URL.revokeObjectURL(imageUrl);
      onProjectSave({ ...project, imageAssetId: assetId });
    };
  }, [project, handleAssetUpload, onProjectSave, getContrastTextColor]);
  const handleAudioUpload = useCallback((file) => {
    if (!project) return;
    const assetId = handleAssetUpload("audio", file);
    onProjectSave({ ...project, audioAssetId: assetId });
  }, [project, handleAssetUpload, onProjectSave]);
  useEffect(() => {
    const rootStyle = document.documentElement.style;
    if (theme) {
      rootStyle.setProperty("--mainBg", theme.mainBg || "#151516");
      rootStyle.setProperty("--mainFg", theme.mainFg || "#ffffff");
      rootStyle.setProperty("--accent", theme.accent || "#f6b73c");
      rootStyle.setProperty("--highlight-bg", theme.highlightBg || "#fde29c");
      rootStyle.setProperty("--highlight-fg", theme.highlightFg || getContrastTextColor(theme.highlightBg || "#fde29c"));
      if (theme.fontFamily) {
        const fontStack = `${theme.fontFamily}, Inter, sans-serif`;
        if (window.WebFont && !document.fonts?.check(`16px ${theme.fontFamily}`)) {
          window.WebFont.load({
            google: { families: [theme.fontFamily] }
          });
        }
        rootStyle.setProperty("--font-stack", fontStack);
      } else {
        rootStyle.setProperty("--font-stack", "Inter, sans-serif");
      }
    } else {
      rootStyle.setProperty("--mainBg", "#151516");
      rootStyle.setProperty("--mainFg", "#ffffff");
      rootStyle.setProperty("--accent", "#f6b73c");
      rootStyle.setProperty("--highlight-bg", "#fde29c");
      rootStyle.setProperty("--highlight-fg", "#222");
      rootStyle.setProperty("--font-stack", "Inter, sans-serif");
    }
  }, [theme]);
  if (!project) {
    const handleCreateNew = () => {
      const newId = uuidv4();
      const newProject = {
        id: newId,
        title: "New Song",
        lyrics: "",
        timings: [],
        theme: {},
        audioAssetId: null,
        imageAssetId: null,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      onProjectSave(newProject);
    };
    return /* @__PURE__ */ jsxDEV("div", { className: "central-area", style: { display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "2em" }, children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "No song loaded" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 274,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("p", { style: { marginBottom: "1.5em" }, children: "Select a song from the Playlist or History panels, or create a new one." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 275,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("button", { onClick: handleCreateNew, style: { padding: "0.8em 1.5em", fontSize: "1.1em" }, children: "Create New Song Project" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 276,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 273,
      columnNumber: 7
    }, this);
  }
  const currentLineIdx = getCurrentLineIdx(audioState.time);
  return /* @__PURE__ */ jsxDEV("div", { className: "karaoke-container", children: [
    /* @__PURE__ */ jsxDEV("audio", { ref: audioRef, preload: "metadata", style: { display: "none" } }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 287,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(
      SongHeaderImage,
      {
        url: getImageUrl ? getImageUrl() : null,
        title: project.title,
        bgColor: theme?.mainBg
      },
      void 0,
      false,
      {
        fileName: "<stdin>",
        lineNumber: 289,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("h1", { className: "song-title-large", children: project.title || "Untitled Song" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 295,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        type: "text",
        value: project.title || "",
        onChange: (e) => {
          onProjectSave({ ...project, title: e.target.value });
        }
      },
      void 0,
      false,
      {
        fileName: "<stdin>",
        lineNumber: 296,
        columnNumber: 7
      },
      this
    ),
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
        lineNumber: 304,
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
        lineNumber: 313,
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
        lineNumber: 321,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("div", { style: { marginTop: "1.35em", display: "flex", flexDirection: "row", gap: "0.3em" }, children: [
      /* @__PURE__ */ jsxDEV("button", { onClick: handleEditLyrics, children: "Edit Lyrics / Timings" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 331,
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
          lineNumber: 332,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 330,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 286,
    columnNumber: 5
  }, this);
}
var stdin_default = SongPlayer;
export {
  stdin_default as default
};

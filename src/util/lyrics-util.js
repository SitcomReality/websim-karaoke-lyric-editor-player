// Split a block of lyrics text into lines, cleanly
export function sliceLyricsByLine(lyricsText) {
  // Split lines, ignore blank lines between paragraphs
  return String(lyricsText||"").replace(/\r/g,"").split("\n");
}

// Clamp utility
export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(v, hi));
}


// Utilities for color theme and simple automated timing (placeholder)
// For this version, just get contrast for a bg

export function getContrastTextColor(bgColor) {
  if (!bgColor) return "#fff";
  let color = bgColor[0] === "#" ? bgColor.slice(1) : bgColor;
  if (color.length===3) color = color[0]+color[0]+color[1]+color[1]+color[2]+color[2];
  let r = parseInt(color.slice(0,2),16), g = parseInt(color.slice(2,4),16), b = parseInt(color.slice(4,6),16);
  let luminance = (0.299*r + 0.587*g + 0.114*b)/255;
  return luminance > 0.65 ? "#222" : "#fff";
}

// Placeholder: Guess lyric timings by dividing duration equally
export function guessTimingFromAudioAndLyrics(audioBuffer, lyricsLines) {
  // If we had a model, would return array of seconds for start of each line.
  // For now, just uniform spread (duration is in audioBuffer.duration).
  if (!audioBuffer) return lyricsLines.map((l,i,a) => i*((audioBuffer.duration||0)/(a.length||1)||0));
  return lyricsLines.map((l,i,a) => i*((audioBuffer.duration||0)/(a.length||1)||0));
}


function sanitizeFilename(title, ext = 'mp4') {
  if (!title || typeof title !== 'string' || !title.trim()) {
    return `download-${Date.now()}.${ext}`;
  }

  // Remove OS invalid characters: / \ : * ? " < > | and control characters
  let clean = title
    .replace(/[/\\?%*:|"<>]/g, '')
    .replace(/[\x00-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Remove trailing dots and spaces
  clean = clean.replace(/[. ]+$/, '');

  // Truncate to safe 150 characters max
  if (clean.length > 150) {
    clean = clean.substring(0, 150).trim();
  }

  if (!clean) {
    return `download-${Date.now()}.${ext}`;
  }

  const cleanExt = ext.replace(/^\./, '');
  return `${clean}.${cleanExt}`;
}

module.exports = {
  sanitizeFilename,
};

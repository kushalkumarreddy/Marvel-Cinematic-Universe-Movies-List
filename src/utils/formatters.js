export function formatCategoryLabel(category) {
  return category === 'series' ? 'Live-Action Series' : 'Movie';
}

export function formatShortCategoryLabel(category) {
  return category === 'series' ? 'Series' : 'Movie';
}

export function formatCharRoleLabel(roleGroup) {
  switch (roleGroup) {
    case 'hero':
      return 'Hero';
    case 'villain':
      return 'Villain';
    case 'supporting':
      return 'Supporting';
    case 'cosmic':
      return 'Cosmic';
    default:
      return 'MCU';
  }
}

export function formatCharCategoryLabel(category) {
  switch (category) {
    case 'hero':
      return 'Hero';
    case 'villain':
      return 'Villain';
    case 'anti-hero':
      return 'Anti-Hero';
    case 'cosmic':
      return 'Cosmic';
    case 'god':
      return 'God';
    case 'mutant':
      return 'Mutant';
    case 'alien':
      return 'Alien';
    case 'human':
      return 'Human';
    case 'synthetic':
      return 'Synthetic';
    default:
      return category || 'MCU';
  }
}

export function getCharInitials(name = '') {
  const words = name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getCharTextureClass(category) {
  if (category === 'villain') return 'tex-shard';
  if (category === 'cosmic' || category === 'god') return 'tex-burst';
  if (category === 'hero' || category === 'anti-hero') return 'tex-charge';
  return 'tex-hex';
}

export function isValidImageUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  if (url.startsWith('/') || url.startsWith('./') || url.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

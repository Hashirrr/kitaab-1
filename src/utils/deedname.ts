// Names are encrypted, so only the browser can tell that two deeds have the same name. Capitals and extra spaces do not matter.
export const normalizeDeedName = (name: string): string => name.trim().replace(/\s+/g, ' ').toLowerCase();

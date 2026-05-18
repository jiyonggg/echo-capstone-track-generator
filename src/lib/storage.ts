import type { TracksDoc } from '../types';

export const STORAGE_KEY = 'echo-tracks-v1';

export function loadTracks(): TracksDoc | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.tracks)) {
      return parsed as TracksDoc;
    }
    return null;
  } catch (err) {
    console.warn('localStorage load failed:', err);
    return null;
  }
}

export function saveTracks(doc: TracksDoc): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    return true;
  } catch (err) {
    console.warn('localStorage save failed:', err);
    return false;
  }
}

export function clearTracks(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}

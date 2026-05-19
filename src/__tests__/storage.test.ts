import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY, clearTracks, loadTracks, saveTracks } from '../lib/storage';
import type { TracksDoc } from '../types';

const DOC: TracksDoc = {
  tracks: [
    {
      title: 't',
      description: '',
      displayOrder: 0,
      chapters: [
        {
          chapterOrder: 0,
          title: 'c',
          content: '',
          difficulty: 'EASY',
          practiceWord: '',
          masteryBadgeName: null,
          steps: [
            { orderIndex: 0, kind: 'RECORD', prompt: 'p', targetText: 'tt' },
          ],
        },
      ],
    },
  ],
};

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    localStorage.clear();
  });

  it('saveTracks then loadTracks round-trips the doc', () => {
    expect(saveTracks(DOC)).toBe(true);
    const back = loadTracks();
    expect(back).toEqual(DOC);
  });

  it('loadTracks returns null when key is empty', () => {
    expect(loadTracks()).toBeNull();
  });

  it('loadTracks returns null when stored value is not a TracksDoc', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ wrong: true }));
    expect(loadTracks()).toBeNull();
  });

  it('clearTracks removes the entry', () => {
    saveTracks(DOC);
    clearTracks();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

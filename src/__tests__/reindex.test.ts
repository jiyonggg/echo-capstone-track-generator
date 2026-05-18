import { describe, expect, it } from 'vitest';
import { reindex } from '../lib/reindex';

describe('reindex', () => {
  it('returns empty doc when input is malformed', () => {
    expect(reindex(null)).toEqual({ tracks: [] });
    expect(reindex({})).toEqual({ tracks: [] });
    expect(reindex({ tracks: 'nope' })).toEqual({ tracks: [] });
  });

  it('rewrites displayOrder / chapterOrder / orderIndex from array positions', () => {
    const input = {
      tracks: [
        {
          title: 'A',
          description: 'a',
          displayOrder: 99,
          chapters: [
            {
              chapterOrder: 42,
              title: 'c1',
              content: '',
              difficulty: 'EASY',
              practiceWord: '',
              masteryBadgeName: null,
              steps: [
                { orderIndex: 7, kind: 'INTRO', prompt: 'p', targetText: null },
                { orderIndex: 8, kind: 'RECORD', prompt: 'q', targetText: 'hi' },
              ],
            },
          ],
        },
      ],
    };
    const out = reindex(input);
    expect(out.tracks[0].displayOrder).toBe(0);
    expect(out.tracks[0].chapters[0].chapterOrder).toBe(0);
    expect(out.tracks[0].chapters[0].steps[0].orderIndex).toBe(0);
    expect(out.tracks[0].chapters[0].steps[1].orderIndex).toBe(1);
  });

  it('forces INTRO targetText to null and preserves RECORD targetText', () => {
    const out = reindex({
      tracks: [
        {
          chapters: [
            {
              steps: [
                { kind: 'INTRO', prompt: 'x', targetText: 'should-be-stripped' },
                { kind: 'RECORD', prompt: 'y', targetText: 'kept' },
                { kind: 'RECORD', prompt: 'z' },
              ],
            },
          ],
        },
      ],
    });
    expect(out.tracks[0].chapters[0].steps[0].targetText).toBeNull();
    expect(out.tracks[0].chapters[0].steps[1].targetText).toBe('kept');
    expect(out.tracks[0].chapters[0].steps[2].targetText).toBe('');
  });

  it('coerces unknown difficulty to MEDIUM and unknown kind to INTRO', () => {
    const out = reindex({
      tracks: [
        {
          chapters: [
            {
              difficulty: 'IMPOSSIBLE',
              steps: [{ kind: 'WAT', prompt: '', targetText: null }],
            },
          ],
        },
      ],
    });
    expect(out.tracks[0].chapters[0].difficulty).toBe('MEDIUM');
    expect(out.tracks[0].chapters[0].steps[0].kind).toBe('INTRO');
  });

  it('converts empty masteryBadgeName to null', () => {
    const out = reindex({
      tracks: [
        {
          chapters: [
            { masteryBadgeName: '' },
            { masteryBadgeName: 'badge' },
            { masteryBadgeName: null },
          ],
        },
      ],
    });
    const c = out.tracks[0].chapters;
    expect(c[0].masteryBadgeName).toBeNull();
    expect(c[1].masteryBadgeName).toBe('badge');
    expect(c[2].masteryBadgeName).toBeNull();
  });

  it('fills missing string fields with empty strings', () => {
    const out = reindex({ tracks: [{ chapters: [{ steps: [{ kind: 'RECORD' }] }] }] });
    expect(out.tracks[0].title).toBe('');
    expect(out.tracks[0].description).toBe('');
    expect(out.tracks[0].chapters[0].title).toBe('');
    expect(out.tracks[0].chapters[0].content).toBe('');
    expect(out.tracks[0].chapters[0].practiceWord).toBe('');
    expect(out.tracks[0].chapters[0].steps[0].targetText).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import { emptyChapter, emptyTrack, newStep } from '../lib/factories';

describe('factories', () => {
  it('emptyTrack uses given displayOrder', () => {
    expect(emptyTrack(3).displayOrder).toBe(3);
    expect(emptyTrack().chapters).toEqual([]);
  });

  it('emptyChapter defaults to MEDIUM with null badge and empty steps', () => {
    const c = emptyChapter(2);
    expect(c.chapterOrder).toBe(2);
    expect(c.difficulty).toBe('MEDIUM');
    expect(c.masteryBadgeName).toBeNull();
    expect(c.steps).toEqual([]);
  });

  it('newStep sets targetText null for INTRO and empty string for RECORD', () => {
    expect(newStep('INTRO', 0).targetText).toBeNull();
    expect(newStep('RECORD', 0).targetText).toBe('');
  });
});

import { VIDEO } from './youtube';
import { Exercise } from './types';

// A demo link for every exercise: a verified YouTube video when we have one,
// otherwise a YouTube search for the exercise (always resolves — never a dead
// link). `verified` lets the UI show a play icon vs a search icon.
export function demoUrl(ex: Exercise): { url: string; verified: boolean } {
  const id = VIDEO[ex.id];
  if (id) {
    return { url: `https://www.youtube.com/watch?v=${id}`, verified: true };
  }
  const q = encodeURIComponent(`${ex.nameEn} exercise how to`);
  return {
    url: `https://www.youtube.com/results?search_query=${q}`,
    verified: false,
  };
}

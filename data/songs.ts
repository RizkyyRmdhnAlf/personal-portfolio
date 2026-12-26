export type Song = {
  title: string;
  artist: string;
  // The song on YouTube.
  url: string;
  // Why it is on the list, if there is something to say.
  note?: string;
};

// Songs the owner listens to, the most played one first. Add only real ones. While this is empty, their
// widget on the desk shows what is in learning.ts.
export const songs: readonly Song[] = [];

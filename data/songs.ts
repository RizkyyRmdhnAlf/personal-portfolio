export type Song = {
  title: string;
  artist: string;
  // The part after "v=" in the address of the video.
  youtubeId: string;
};

// The owner's playlist, in this order. It needs at least one song.
export const songs: readonly Song[] = [
  { title: "You Belong With Me", artist: "Taylor Swift", youtubeId: "VuNIsY6JdUw" },
  { title: "cardigan", artist: "Taylor Swift", youtubeId: "K-a8s8OLBSE" },
  { title: "Style", artist: "Taylor Swift", youtubeId: "-CmadmM5cOk" },
  { title: "Hannah Montana", artist: "Rex Orange County", youtubeId: "xzMAqu2-k6A" },
];

export const youtubeUrl = ({ youtubeId }: Song) => `https://www.youtube.com/watch?v=${youtubeId}`;
// `mq` is 320 by 180 pixels. `sd` is larger, with black bars above and below that object-cover cuts off.
export const thumbnail = ({ youtubeId }: Song, size: "mq" | "sd" = "mq") => `https://i.ytimg.com/vi/${youtubeId}/${size}default.jpg`;

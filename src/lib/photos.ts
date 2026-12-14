/**
 * Real photos from Unsplash (free to use under the Unsplash License,
 * https://unsplash.com/license). Served from images.unsplash.com.
 */
const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80`;

export const photos = {
  hero: u("photo-1758270705317-3ef6142d306f"),
  studying: u("photo-1600195077077-7c815f540a3d"),
  laptop: u("photo-1604933762021-54a5858c9832"),
  defense: u("photo-1637073849563-5b0ac780ec34"),
  graduation: u("photo-1541339907198-e08756dedf3f"),
  student: u("photo-1456406644174-8ddd4cd52a06"),
  cap: u("photo-1523580846011-d3a5bc25702b"),
  teamwork: u("photo-1758270705518-b61b40527e76"),
} as const;

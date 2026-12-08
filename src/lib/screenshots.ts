import type { ImageMetadata } from 'astro';

/*
 * Screenshots are picked up by folder: put images in
 *   src/assets/screenshots/<project-slug>/
 * and they appear on that project's page, sorted by file name
 * (01-home.png, 02-game.png, ...). No other file needs editing.
 * The file name becomes the alt text, so name them descriptively:
 * "02-round-result.png" -> "Round result".
 */
const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/screenshots/*/*.{png,jpg,jpeg,webp,avif,gif}',
  { eager: true },
);

export interface Screenshot {
  src: ImageMetadata;
  alt: string;
}

/** Turns "02-round-result.png" into "Round result". */
function altFromFile(file: string): string {
  const words = file
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/^\d+[-_ ]*/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Screenshot';
}

export function getScreenshots(slug: string, projectName: string): Screenshot[] {
  const prefix = `/src/assets/screenshots/${slug}/`;
  return Object.keys(files)
    .filter((path) => path.startsWith(prefix))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((path) => {
      const file = path.slice(prefix.length);
      return { src: files[path].default, alt: `${projectName}: ${altFromFile(file)}` };
    });
}

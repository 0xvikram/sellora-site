import { PALETTE } from "./tokens";

/**
 * Path of a file in public/media for the active palette. Clay (the
 * default) uses /media/<name>; noir and ivory use their tinted copies in
 * /media/<palette>/<name> (same filenames, grounds sampled per palette).
 */
export function mediaSrc(name: string): string {
  return PALETTE === "clay" ? `/media/${name}` : `/media/${PALETTE}/${name}`;
}

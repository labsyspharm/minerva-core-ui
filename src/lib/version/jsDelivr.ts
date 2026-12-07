/** A file from a package in `vite.jsDelivr.js`, at its installed version. */
export function jsDelivr(
  name: keyof typeof __JSDELIVR_VERSIONS__,
  file: string,
): string {
  return `https://cdn.jsdelivr.net/npm/${name}@${__JSDELIVR_VERSIONS__[name]}/${file}`;
}

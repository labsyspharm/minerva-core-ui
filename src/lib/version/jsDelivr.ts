import { dependencies } from "../../../package.json";

/** A dependency's file on jsDelivr, at the exact version package.json pins. */
export function jsDelivr(
  name: keyof typeof dependencies,
  file: string,
): string {
  const version = dependencies[name];
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`Pin ${name} to an exact version to load it from jsDelivr`);
  }
  return `https://cdn.jsdelivr.net/npm/${name}@${version}/${file}`;
}

const REPO_URL = "https://github.com/labsyspharm/minerva-core-ui";

function utcShort(iso: string): string | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return new Date(t).toISOString().replace("T", " ").slice(0, 16);
}

/**
 * Colophon from `__BUILD_TIME_ISO__` and `__BUILD_GIT_SHA__`: `updated` the
 * time ("Updated … UTC"), `commit` the short sha and its GitHub URL, `title`
 * the full time and sha. Null with neither.
 */
export function buildStamp(): {
  title: string;
  updated: string;
  commit: { short: string; url: string } | null;
} | null {
  const iso = typeof __BUILD_TIME_ISO__ === "string" ? __BUILD_TIME_ISO__ : "";
  const sha = typeof __BUILD_GIT_SHA__ === "string" ? __BUILD_GIT_SHA__ : "";
  const label = utcShort(iso);
  const updated = label ? `Updated ${label} UTC` : "";
  if (!updated && !sha) return null;
  return {
    title: [iso, sha].filter(Boolean).join("\n"),
    updated,
    commit: sha
      ? { short: sha.slice(0, 7), url: `${REPO_URL}/commit/${sha}` }
      : null,
  };
}

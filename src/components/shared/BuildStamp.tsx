import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { buildStamp } from "@/lib/version/buildStamp";
import styles from "./BuildStamp.module.css";

// Fixed for the life of the page.
const BUILD_STAMP = buildStamp();

/**
 * The build colophon, "Updated … UTC · abc1234", its hash linking to the
 * commit. `title` adds lines to the tooltip (the full time and sha). Nothing
 * without a stamp.
 */
export function BuildStamp(props: { className?: string; title?: string }) {
  if (!BUILD_STAMP) return null;
  const { updated, commit } = BUILD_STAMP;
  return (
    <div
      className={cx(styles.stamp, props.className)}
      title={[BUILD_STAMP.title, props.title].filter(Boolean).join("\n")}
    >
      {updated}
      {updated && commit ? " · " : null}
      {commit ? (
        <a
          className={minervaTheme.focusRing}
          href={commit.url}
          target="_blank"
          rel="noreferrer"
        >
          {commit.short}
        </a>
      ) : null}
    </div>
  );
}

export const hasBuildStamp = BUILD_STAMP !== null;

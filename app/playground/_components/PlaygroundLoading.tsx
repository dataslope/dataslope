import { DiamondAssembleTurnLoader } from "@/app/_components/mdx/loadingAnimations";
import { PLAYGROUNDS } from "@/app/_components/playgrounds";
import styles from "./PlaygroundLoading.module.css";

/**
 * What a playground route shows until its client chunk arrives, as that
 * import's `loading` option. Every language page is `ssr: false`, so this is
 * all the server renders: the page's `<h1>` under the same loader the boot
 * overlay shows, in the same place, so the overlay takes over without a jump.
 * The theme script in the root layout has set the palette by first paint.
 */
export function playgroundLoading(id: string) {
  const label = PLAYGROUNDS.find((p) => p.id === id)?.label ?? id;
  return function PlaygroundLoading() {
    return (
      <div className={styles.screen}>
        <span className={styles.loader} aria-hidden="true">
          <DiamondAssembleTurnLoader size={104} label="" />
        </span>
        <h1 className={styles.title}>{`${label} Playground`}</h1>
      </div>
    );
  };
}

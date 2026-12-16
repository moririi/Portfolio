import { MOSAIC } from "../lib/transitions";

/**
 * The layers that cover an in-page jump (driven by scrollToId in lib/smooth and the transitions
 * in lib/transitions): the mosaic, and a plain fade for reduced motion. Only the one in use is
 * shown. It sits under the top bar, so the bar and its marker stay in view the whole time,
 * and above the phone menu, which fades out beneath it.
 */
const hidden = { visibility: "hidden", opacity: 0 } as const;

export default function Wipe() {
  return (
    <div id="wipe" aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[45] overflow-hidden opacity-0">
      <div data-layer="mosaic" className="absolute inset-0 grid grid-cols-12 grid-rows-8" style={hidden}>
        {Array.from({ length: MOSAIC.cols * MOSAIC.rows }, (_, i) => (
          <span key={i} data-tile className="bg-coal opacity-0 shadow-[0_0_0_1px_var(--color-coal)]" />
        ))}
      </div>

      <div data-layer="fade" className="absolute inset-0 bg-coal" style={hidden} />
    </div>
  );
}

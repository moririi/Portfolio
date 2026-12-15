/**
 * The sheet that covers an in-page jump (driven by scrollToId in lib/smooth).
 * It sits under the top bar, so the bar and its marker stay in view the whole time,
 * and above the phone menu, which fades out beneath it.
 * No CSS translate on anything GSAP moves here: GSAP owns those transforms.
 */
export default function Wipe() {
  return (
    <div id="wipe" aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[45] overflow-hidden opacity-0">
      <div data-wipe-sheet className="absolute inset-0 bg-coal">
        {/* the leading edge: a lime line on the side the sheet travels from */}
        <span data-wipe-edge className="absolute inset-x-0 top-0 h-1 bg-lime" />
        <div className="absolute inset-0 grid place-items-center px-6">
          <p data-wipe-label className="text-center font-display text-display font-medium text-ink" />
        </div>
      </div>
    </div>
  );
}

/** The official ANH mark, drawn as vectors from the supplied logo so it stays sharp at every size. */
export const MARK_OUTER = "M636 97 339 570H497L518 536H636L656 570H711L810 402 781 355 685 519 565 304 632 195 711 327 741 282Z M536 350 617 497H541L573 447 546 399 468 522H427Z";
export const MARK_GOLD = "M748 296 719 343 750 393 778 348Z M627 264 597 313 695 487 723 437Z M760 504 728 558 735 570H797Z M816 411 785 460 850 570H907Z";

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} width="58" height="48" viewBox="333 91 580 485" aria-hidden="true">
      <path className="mark-a" fillRule="evenodd" d={MARK_OUTER} />
      <path className="mark-b" d={MARK_GOLD} />
    </svg>
  );
}
export function Lockup({ name, slogan }: { name: string; slogan?: string }) {
  return (
    <span className="lockup">
      <Mark />
      <span><b>{name}</b>{slogan && <i>{slogan}</i>}</span>
    </span>
  );
}

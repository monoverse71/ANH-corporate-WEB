/** One span per word, so a headline can be inked in as the visitor scrolls. It reads as ordinary text to everyone else. */
export const Words = ({ text }: { text: string }) => <>{text.split(/\s+/).map((w, i) => <span key={i}><span data-word>{w}</span> </span>)}</>;

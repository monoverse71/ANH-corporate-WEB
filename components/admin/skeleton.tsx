export function SkeletonRows() {
  return (
    <div className="skel" data-skeleton role="status"><span className="sr">Loading</span>
      <div className="skel-rows" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i}><i /><i /></div>)}</div>
    </div>
  );
}
/** The loading state of every dashboard section. It also lets the address change at the moment of the click. */
export function SkeletonPage() {
  return <><div className="skel skel-top" aria-hidden="true"><div><i /><i /></div></div><SkeletonRows /></>;
}

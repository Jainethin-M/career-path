export default function Loading() {
  return (
    <div className="grid gap-5 py-10 md:grid-cols-3">
      {[0, 1, 2].map((item) => <div key={item} className="glass-card h-44 animate-pulse rounded-[2rem]" />)}
    </div>
  );
}

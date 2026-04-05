export default function ServicesLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <div className="h-12 w-64 rounded bg-card" />
      <div className="mt-6 h-4 max-w-xl rounded bg-card" />
      <div className="mt-14 grid gap-8 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-72 rounded-2xl bg-card" />
        ))}
      </div>
    </div>
  );
}

export default function RootLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="h-2 w-48 overflow-hidden rounded-full bg-card">
        <div className="h-full w-1/3 animate-pulse rounded-full bg-accent/60" />
      </div>
    </div>
  );
}

import SkeletonGrid from "@/components/SkeletonGrid";

export default function GalleryLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <div className="h-10 w-48 animate-pulse rounded bg-card" />
      <SkeletonGrid type="photo" />
    </div>
  );
}

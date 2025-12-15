import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface SkeletonCardProps {
  variant?: "default" | "featured" | "compact";
}

export function SkeletonCard({ variant = "default" }: SkeletonCardProps) {
  if (variant === "featured") {
    return (
      <Card className="overflow-hidden border-0">
        <div className="aspect-[16/9] relative">
          <Skeleton className="w-full h-full" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
            <Skeleton className="h-6 w-24 mb-3" />
            <Skeleton className="h-10 w-3/4 mb-3" />
            <Skeleton className="h-6 w-1/2 mb-4 hidden sm:block" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (variant === "compact") {
    return (
      <div className="flex gap-4 py-4">
        <Skeleton className="w-24 h-24 flex-shrink-0 rounded-md" />
        <div className="flex-1">
          <Skeleton className="h-5 w-16 mb-2" />
          <Skeleton className="h-5 w-full mb-1" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-20 mt-2" />
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="p-4">
        <Skeleton className="h-6 w-full mb-2" />
        <Skeleton className="h-6 w-3/4 mb-3" />
        <Skeleton className="h-4 w-full mb-1 hidden sm:block" />
        <Skeleton className="h-4 w-2/3 hidden sm:block mb-3" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
    </Card>
  );
}

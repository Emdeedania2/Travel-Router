'use client';

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-64"></div>
        </div>
        <div>
          <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-48"></div>
        </div>
      </div>
    </div>
  );
}
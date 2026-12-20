'use client';

export default function SearchFormSkeleton() {
  return (
    <div className="max-w-4xl mx-auto bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="h-4 w-16 bg-white/10 rounded mb-2"></div>
          <div className="h-11 bg-white/10 rounded"></div>
        </div>
        <div>
          <div className="h-4 w-16 bg-white/10 rounded mb-2"></div>
          <div className="h-11 bg-white/10 rounded"></div>
        </div>
        <div>
          <div className="h-4 w-24 bg-white/10 rounded mb-2"></div>
          <div className="h-11 bg-white/10 rounded"></div>
        </div>
        <div>
          <div className="h-4 w-16 bg-white/10 rounded mb-2"></div>
          <div className="h-11 bg-white/10 rounded"></div>
        </div>
        <div className="md:col-span-2">
          <div className="h-4 w-24 bg-white/10 rounded mb-2"></div>
          <div className="flex gap-2">
            <div className="h-10 w-24 bg-white/10 rounded"></div>
            <div className="h-10 w-24 bg-white/10 rounded"></div>
          </div>
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <div className="h-12 w-32 bg-white/10 rounded"></div>
      </div>
    </div>
  );
}
'use client';

export default function ResultCardSkeleton() {
  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-4 md:p-6 animate-pulse">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/10 rounded"></div>
          <div>
            <div className="h-5 w-32 bg-white/10 rounded mb-2"></div>
            <div className="h-4 w-20 bg-white/10 rounded"></div>
          </div>
        </div>
        <div className="text-right">
          <div className="h-8 w-28 bg-white/10 rounded mb-2"></div>
          <div className="h-4 w-16 bg-white/10 rounded ml-auto"></div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center border-y border-white/10 py-3">
        <div>
          <div className="h-3 w-12 bg-white/10 rounded mx-auto mb-1"></div>
          <div className="h-5 w-16 bg-white/10 rounded mx-auto"></div>
        </div>
        <div>
          <div className="h-3 w-12 bg-white/10 rounded mx-auto mb-1"></div>
          <div className="h-5 w-16 bg-white/10 rounded mx-auto"></div>
        </div>
        <div>
          <div className="h-3 w-12 bg-white/10 rounded mx-auto mb-1"></div>
          <div className="h-5 w-16 bg-white/10 rounded mx-auto"></div>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <div className="flex-1 h-11 bg-white/10 rounded"></div>
        <div className="w-20 h-11 bg-white/10 rounded"></div>
      </div>
    </div>
  );
}
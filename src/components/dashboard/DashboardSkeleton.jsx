import React from 'react';

const SkeletonBox = ({ className }) => (
  <div className={`bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl animate-pulse ${className}`} />
);

const DashboardSkeleton = () => {
  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 min-h-screen bg-[var(--bg-primary)]">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-[var(--bg-card)] rounded-lg animate-pulse" />
          <div className="h-4 w-96 bg-[var(--bg-card)] rounded-lg animate-pulse" />
        </div>
        <div className="h-10 w-48 bg-[var(--bg-card)] rounded-xl animate-pulse" />
      </div>

      {/* Top Strip (Today Summary) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <SkeletonBox key={i} className="h-20" />
        ))}
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <SkeletonBox key={i} className="h-32" />
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          {/* Revenue Chart */}
          <SkeletonBox className="h-[400px]" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
            {/* Car Status Cards */}
            <SkeletonBox className="h-64" />
            {/* Quick Actions */}
            <SkeletonBox className="h-64" />
          </div>
        </div>

        {/* Right Column (Recent Activity) */}
        <div className="lg:col-span-1 flex flex-col">
          <SkeletonBox className="h-[688px]" />
        </div>
      </div>

      {/* Bottom Grids */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
           <SkeletonBox className="h-96" />
        </div>
        <div className="xl:col-span-1">
           <SkeletonBox className="h-96" />
        </div>
      </div>

    </div>
  );
};

export default DashboardSkeleton;

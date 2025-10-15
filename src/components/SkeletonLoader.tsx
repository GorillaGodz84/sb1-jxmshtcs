import { motion } from 'framer-motion';

interface SkeletonLoaderProps {
  variant?: 'card' | 'text' | 'dashboard' | 'scan' | 'table';
  count?: number;
}

export function SkeletonLoader({ variant = 'card', count = 1 }: SkeletonLoaderProps) {
  const shimmer = {
    animate: {
      backgroundPosition: ['200% 0', '-200% 0'],
    },
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'linear',
    },
  };

  const baseClasses = 'bg-gradient-to-r from-white/5 via-white/10 to-white/5 bg-[length:200%_100%] rounded';

  if (variant === 'text') {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            className={`${baseClasses} h-4 w-full`}
            animate={shimmer.animate}
            transition={shimmer.transition}
            style={{ width: `${Math.random() * 30 + 70}%` }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"
          >
            <motion.div
              className={`${baseClasses} h-12 w-12 rounded-full`}
              animate={shimmer.animate}
              transition={shimmer.transition}
            />
            <motion.div
              className={`${baseClasses} h-6 w-3/4`}
              animate={shimmer.animate}
              transition={shimmer.transition}
            />
            <motion.div
              className={`${baseClasses} h-4 w-full`}
              animate={shimmer.animate}
              transition={shimmer.transition}
            />
            <motion.div
              className={`${baseClasses} h-4 w-5/6`}
              animate={shimmer.animate}
              transition={shimmer.transition}
            />
          </motion.div>
        ))}
      </div>
    );
  }

  if (variant === 'dashboard') {
    return (
      <div className="space-y-8">
        {/* Header skeleton */}
        <div className="space-y-3">
          <motion.div
            className={`${baseClasses} h-10 w-64`}
            animate={shimmer.animate}
            transition={shimmer.transition}
          />
          <motion.div
            className={`${baseClasses} h-4 w-96`}
            animate={shimmer.animate}
            transition={shimmer.transition}
          />
        </div>

        {/* Stats grid skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.div
              key={i}
              className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-3"
            >
              <motion.div
                className={`${baseClasses} h-8 w-8 rounded`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
              <motion.div
                className={`${baseClasses} h-8 w-24`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
              <motion.div
                className={`${baseClasses} h-4 w-32`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
            </motion.div>
          ))}
        </div>

        {/* Content area skeleton */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-6">
          <motion.div
            className={`${baseClasses} h-6 w-48`}
            animate={shimmer.animate}
            transition={shimmer.transition}
          />
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                className={`${baseClasses} h-20 w-full rounded-lg`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'scan') {
    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.div
            className={`${baseClasses} h-10 w-64`}
            animate={shimmer.animate}
            transition={shimmer.transition}
          />
          <motion.div
            className={`${baseClasses} h-10 w-32 rounded-full`}
            animate={shimmer.animate}
            transition={shimmer.transition}
          />
        </div>

        {/* Score dial */}
        <div className="flex justify-center">
          <motion.div
            className={`${baseClasses} h-64 w-64 rounded-full`}
            animate={shimmer.animate}
            transition={shimmer.transition}
          />
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
              <motion.div
                className={`${baseClasses} h-6 w-48`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
              <motion.div
                className={`${baseClasses} h-4 w-full`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
              <motion.div
                className={`${baseClasses} h-4 w-5/6`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
              <motion.div
                className={`${baseClasses} h-4 w-4/5`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {/* Table header */}
        <div className="flex gap-4 p-4 border-b border-white/10">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.div
              key={i}
              className={`${baseClasses} h-4 flex-1`}
              animate={shimmer.animate}
              transition={shimmer.transition}
            />
          ))}
        </div>

        {/* Table rows */}
        {Array.from({ length: count || 5 }).map((_, i) => (
          <div key={i} className="flex gap-4 p-4 border-b border-white/10">
            {Array.from({ length: 4 }).map((_, j) => (
              <motion.div
                key={j}
                className={`${baseClasses} h-4 flex-1`}
                animate={shimmer.animate}
                transition={shimmer.transition}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return null;
}

// Specialized loaders for specific use cases

export function DashboardSkeleton() {
  return <SkeletonLoader variant="dashboard" />;
}

export function ScanResultsSkeleton() {
  return <SkeletonLoader variant="scan" />;
}

export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return <SkeletonLoader variant="card" count={count} />;
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return <SkeletonLoader variant="table" count={rows} />;
}

export function TextSkeleton({ lines = 3 }: { lines?: number }) {
  return <SkeletonLoader variant="text" count={lines} />;
}

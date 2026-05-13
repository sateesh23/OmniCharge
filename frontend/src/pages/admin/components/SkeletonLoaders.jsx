import { motion } from 'framer-motion';

export const StatSkeleton = () => (
  <div className="stat-card-premium skeleton">
    <div className="stat-card-inner">
      <div className="stat-header">
        <div className="skeleton-circle" />
        <div className="skeleton-line sm" />
      </div>
      <div className="stat-body">
        <div className="skeleton-line md" />
        <div className="skeleton-line lg" />
        <div className="skeleton-line sm" />
      </div>
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="chart-container-premium skeleton">
    <div className="chart-header">
      <div className="skeleton-line md" />
    </div>
    <div className="chart-wrapper skeleton-box" />
  </div>
);

export const TableSkeleton = () => (
  <div className="card-premium skeleton">
    <div className="section-header-compact">
      <div className="skeleton-line md" />
    </div>
    <div className="skeleton-table">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="skeleton-row">
          <div className="skeleton-line lg" />
        </div>
      ))}
    </div>
  </div>
);

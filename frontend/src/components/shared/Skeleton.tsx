"use client";

export function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton-heading" />
      <div className="skeleton skeleton-line w-80" />
      <div className="skeleton skeleton-line w-60" />
      <div className="skeleton skeleton-line w-100" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <tr>
      <td><div className="skeleton skeleton-line w-40" /></td>
      <td><div className="skeleton skeleton-line w-40" /></td>
      <td><div className="skeleton skeleton-line w-40" /></td>
    </tr>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <table className="position-table">
      <thead>
        <tr>
          <th><div className="skeleton skeleton-line w-20" /></th>
          <th><div className="skeleton skeleton-line w-20" /></th>
          <th><div className="skeleton skeleton-line w-20" /></th>
          <th><div className="skeleton skeleton-line w-20" /></th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </tbody>
    </table>
  );
}

export function SkeletonKpi({ count = 4 }: { count?: number }) {
  return (
    <div className="grid3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card">
          <div className="skeleton skeleton-line w-60" />
          <div className="skeleton skeleton-heading" style={{ width: "60%", marginTop: 8 }} />
        </div>
      ))}
    </div>
  );
}

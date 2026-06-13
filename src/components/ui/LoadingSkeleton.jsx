export default function LoadingSkeleton({ rows = 5 }) {
  return (
    <div aria-label="Cargando..." role="status" className="mx-auto max-w-7xl animate-pulse px-4 py-6 md:px-8">
      <div className="mb-6 h-10 rounded-lg bg-surface-container-high" />
      <div className="grid gap-6 md:grid-cols-12">
        <div className="space-y-3 md:col-span-8">
          {Array.from({ length: rows }).map((_, idx) => (
            <div key={idx} className="h-24 rounded-xl bg-surface-container" />
          ))}
        </div>
        <div className="hidden space-y-3 md:col-span-4 md:block">
          <div className="h-36 rounded-xl bg-surface-container" />
          <div className="h-36 rounded-xl bg-surface-container" />
        </div>
      </div>
    </div>
  )
}

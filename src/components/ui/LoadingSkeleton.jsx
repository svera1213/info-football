export default function LoadingSkeleton({ rows = 5 }) {
  // TODO: render skeleton rows for stable mobile layout
  return <div aria-label="Cargando..." role="status" data-rows={rows} />
}

export default function ErrorMessage({ error }) {
  return (
    <div className="mx-auto mt-8 max-w-xl rounded-xl border border-error/40 bg-error-container/20 p-5" role="alert">
      <h2 className="mb-2 font-headline-lg-mobile text-headline-lg-mobile text-error">Something went wrong</h2>
      <p className="text-body-sm text-on-surface">{error?.message ?? 'Unknown error'}</p>
    </div>
  )
}

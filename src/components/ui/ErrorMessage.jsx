export default function ErrorMessage({ error }) {
  // TODO: render styled error UI
  return <p role="alert">{error.message}</p>
}

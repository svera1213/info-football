import FixtureCard from './FixtureCard'

export default function FixtureList({ fixtures, onSelect }) {
  // TODO: render grouped / styled list
  return (
    <ul>
      {fixtures.map((fixture) => (
        <li key={fixture.id}>
          <FixtureCard fixture={fixture} onClick={() => onSelect(fixture)} />
        </li>
      ))}
    </ul>
  )
}

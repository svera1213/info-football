import FormBadge from './FormBadge'
import PercentBar from './PercentBar'

export default function PredictionCard({ prediction }) {
  // TODO: render full prediction card layout
  return (
    <div>
      <p>{prediction.advice}</p>
      <PercentBar
        home={prediction.percent.home}
        draw={prediction.percent.draw}
        away={prediction.percent.away}
      />
      <FormBadge form={prediction.form.home} />
      <FormBadge form={prediction.form.away} />
    </div>
  )
}

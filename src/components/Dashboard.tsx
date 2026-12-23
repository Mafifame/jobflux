import { computeStats } from '../applications/stats'
import type { Application } from '../applications/model'

interface DashboardProps {
  applications: Application[]
}

function Dashboard({ applications }: DashboardProps) {
  const stats = computeStats(applications)
  const indicators = [
    { key: 'total', label: 'Total', value: stats.total },
    { key: 'interview', label: 'Entretiens', value: stats.interviews },
    { key: 'rejected', label: 'Refus', value: stats.rejections },
    { key: 'offer', label: 'Acceptées', value: stats.accepted },
  ]

  return (
    <section aria-label="Indicateurs">
      <dl className="kpis">
        {indicators.map((indicator) => (
          <div key={indicator.key} className={`kpi kpi--${indicator.key}`}>
            <dt>{indicator.label}</dt>
            <dd>{indicator.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default Dashboard

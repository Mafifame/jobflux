import { useApplications } from './applications/useApplications'
import ApplicationForm from './components/ApplicationForm'
import ApplicationList from './components/ApplicationList'

function App() {
  const { applications, addApplication, updateStatus } = useApplications()

  return (
    <main>
      <h1>JobFlux</h1>
      <p>Suivez vos candidatures.</p>
      <ApplicationForm onAdd={addApplication} />
      <ApplicationList
        applications={applications}
        onStatusChange={updateStatus}
      />
    </main>
  )
}

export default App

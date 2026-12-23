import { useApplications } from './applications/useApplications'
import ApplicationForm from './components/ApplicationForm'

function App() {
  const { addApplication } = useApplications()

  return (
    <main>
      <h1>JobFlux</h1>
      <p>Suivez vos candidatures.</p>
      <ApplicationForm onAdd={addApplication} />
    </main>
  )
}

export default App

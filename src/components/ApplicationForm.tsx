import { useState, type FormEvent } from 'react'
import { todayIsoDate } from '../applications/date'
import { isIsoDate, type NewApplication } from '../applications/model'

interface ApplicationFormProps {
  onAdd: (application: NewApplication) => void
}

function ApplicationForm({ onAdd }: ApplicationFormProps) {
  const [company, setCompany] = useState('')
  const [position, setPosition] = useState('')
  const [appliedAt, setAppliedAt] = useState(todayIsoDate)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedCompany = company.trim()
    const trimmedPosition = position.trim()

    if (!trimmedCompany || !trimmedPosition || !isIsoDate(appliedAt)) {
      setError('Renseignez l’entreprise, le poste et une date valide.')
      setConfirmation('')
      return
    }

    onAdd({
      company: trimmedCompany,
      position: trimmedPosition,
      appliedAt,
    })
    setCompany('')
    setPosition('')
    setAppliedAt(todayIsoDate())
    setError('')
    setConfirmation(`Candidature chez ${trimmedCompany} ajoutée.`)
  }

  return (
    <section aria-labelledby="new-application-title">
      <h2 id="new-application-title">Nouvelle candidature</h2>
      <form className="application-form" onSubmit={handleSubmit} noValidate>
        <label>
          Entreprise
          <input
            name="company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            required
            aria-invalid={error !== '' && !company.trim()}
            autoComplete="organization"
          />
        </label>
        <label>
          Poste
          <input
            name="position"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            required
            aria-invalid={error !== '' && !position.trim()}
          />
        </label>
        <label>
          Date de candidature
          <input
            type="date"
            name="appliedAt"
            value={appliedAt}
            onChange={(event) => setAppliedAt(event.target.value)}
            required
            aria-invalid={error !== '' && !isIsoDate(appliedAt)}
          />
        </label>
        <button type="submit">Ajouter</button>
      </form>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <p role="status" className="form-confirmation">
        {confirmation}
      </p>
    </section>
  )
}

export default ApplicationForm

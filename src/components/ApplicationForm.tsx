import { useRef, useState, type FormEvent } from 'react'
import { todayIsoDate } from '../applications/date'
import { isIsoDate, type NewApplication } from '../applications/model'

const ERROR_ID = 'application-form-error'

interface ApplicationFormProps {
  onAdd: (application: NewApplication) => void
  /** Place le focus sur le premier champ à l'affichage. */
  autoFocus?: boolean
}

function ApplicationForm({ onAdd, autoFocus = false }: ApplicationFormProps) {
  const [company, setCompany] = useState('')
  const [position, setPosition] = useState('')
  const [appliedAt, setAppliedAt] = useState(todayIsoDate)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const companyInput = useRef<HTMLInputElement>(null)
  const describedBy = error ? ERROR_ID : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedCompany = company.trim()
    const trimmedPosition = position.trim()

    if (!trimmedCompany || !trimmedPosition || !isIsoDate(appliedAt)) {
      setError('Champs obligatoires : entreprise, poste et date valide.')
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
    setConfirmation(
      `Candidature « ${trimmedPosition} » chez ${trimmedCompany} ajoutée.`,
    )
    companyInput.current?.focus()
  }

  return (
    <section className="card" aria-labelledby="new-application-title">
      <div className="card__header">
        <h2 id="new-application-title">Nouvelle candidature</h2>
      </div>
      <form className="application-form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          Entreprise
          <input
            ref={companyInput}
            autoFocus={autoFocus}
            name="company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            required
            aria-invalid={error !== '' && !company.trim()}
            aria-describedby={describedBy}
            autoComplete="organization"
          />
        </label>
        <label className="field">
          Poste
          <input
            name="position"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            required
            aria-invalid={error !== '' && !position.trim()}
            aria-describedby={describedBy}
          />
        </label>
        <label className="field">
          Date de candidature
          <input
            type="date"
            name="appliedAt"
            value={appliedAt}
            onChange={(event) => setAppliedAt(event.target.value)}
            required
            aria-invalid={error !== '' && !isIsoDate(appliedAt)}
            aria-describedby={describedBy}
          />
        </label>
        <button type="submit" className="button button--primary">
          Ajouter
        </button>
      </form>
      {error && (
        <p id={ERROR_ID} role="alert" className="form-error">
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

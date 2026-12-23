interface DataSectionProps {
  onDownloadTemplate: () => void
  onResetDemo: () => void
  templateError: string
}

function DataSection({
  onDownloadTemplate,
  onResetDemo,
  templateError,
}: DataSectionProps) {
  return (
    <section className="card data-section" aria-labelledby="data-title">
      <div>
        <h2 id="data-title">Vos données</h2>
        <p>
          Vos candidatures sont enregistrées uniquement dans ce navigateur :
          elles ne sont jamais envoyées sur un serveur. Pour importer votre
          suivi, utilisez une feuille « Candidatures » avec les colonnes
          Entreprise, Poste, Date, Statut et Lien.
        </p>
      </div>
      <div className="import-actions">
        <button
          type="button"
          className="button button--secondary"
          onClick={onDownloadTemplate}
        >
          Télécharger le modèle Excel
        </button>
        <button
          type="button"
          className="button button--secondary"
          onClick={onResetDemo}
        >
          Réinitialiser la démo
        </button>
      </div>
      {templateError && (
        <p role="alert" className="form-error">
          {templateError}
        </p>
      )}
    </section>
  )
}

export default DataSection

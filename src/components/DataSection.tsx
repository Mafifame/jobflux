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
        <h2 id="data-title">Données</h2>
        <p>
          Les candidatures sont enregistrées uniquement dans ce navigateur :
          elles ne sont jamais envoyées sur un serveur. Format d’import : une
          feuille «&nbsp;Candidatures&nbsp;» avec les colonnes Entreprise,
          Poste, Date, Statut et Lien.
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

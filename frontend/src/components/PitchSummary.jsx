import SectionCard from './SectionCard'

function Field({ label, value }) {
  if (!value) return null
  return (
    <div className="mb-2">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
      <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-line">{value}</p>
    </div>
  )
}

export default function PitchSummary({ data, onEditStep }) {
  return (
    <div className="space-y-4">
      {/* Personal Info */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-primary-dark font-bold text-sm sm:text-base">Informations personnelles</h3>
          {onEditStep && (
            <button onClick={() => onEditStep(0)} className="text-primary-light text-xs sm:text-sm font-medium hover:underline">
              Modifier
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Field label="Nom complet" value={data.full_name} />
          <Field label="Email" value={data.email} />
          <Field label="Telephone" value={data.phone} />
          <Field label="Projet" value={data.project_name} />
          <Field label="Secteur" value={data.sector} />
          <Field label="Ville" value={data.city} />
        </div>
      </div>

      {/* Section 1 */}
      <SectionCard sectionNum={1} title="Le Probleme / Le Client" onEdit={onEditStep ? () => onEditStep(1) : null}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-bold text-red-600 mb-2">Le Probleme</p>
            <Field label="Quel probleme ?" value={data.problem_what} />
            <Field label="Pour qui ?" value={data.problem_for_whom} />
            <Field label="Quelle ampleur ?" value={data.problem_scale} />
            <Field label="Pourquoi maintenant ?" value={data.problem_why_now} />
          </div>
          <div>
            <p className="text-xs font-bold text-red-600 mb-2">La Cible</p>
            <Field label="Beneficiaires / clients" value={data.target_beneficiaries} />
            <Field label="Taille du marche" value={data.target_market_size} />
            <Field label="Profil type" value={data.target_profile} />
          </div>
        </div>
      </SectionCard>

      {/* Section 2 */}
      <SectionCard sectionNum={2} title="La Solution" onEdit={onEditStep ? () => onEditStep(2) : null}>
        <Field label="Que proposez-vous ?" value={data.solution_what} />
        <Field label="Comment ca fonctionne ?" value={data.solution_how} />
        <Field label="Pourquoi c'est different ?" value={data.solution_why_different} />
      </SectionCard>

      {/* Section 3 */}
      <SectionCard sectionNum={3} title="Votre Differenciation" onEdit={onEditStep ? () => onEditStep(3) : null}>
        <Field label="Pourquoi vous ?" value={data.diff_why_you} />
        <Field label="Avantage competitif" value={data.diff_competitive} />
        <Field label="Innovation" value={data.diff_innovation} />
        <Field label="Ancrage territorial" value={data.diff_territorial} />
      </SectionCard>

      {/* Section 4 */}
      <SectionCard sectionNum={4} title="Le Modele Economique" onEdit={onEditStep ? () => onEditStep(4) : null}>
        <Field label="Comment ca genere des revenus ?" value={data.model_revenue} />
        <Field label="Qui paie ?" value={data.model_who_pays} />
        <Field label="Logique de viabilite" value={data.model_viability} />
      </SectionCard>

      {/* Section 5 */}
      <SectionCard sectionNum={5} title="Impact et Resultats Attendus" onEdit={onEditStep ? () => onEditStep(5) : null}>
        <Field label="Emplois crees" value={data.impact_jobs} />
        <Field label="Impact social" value={data.impact_social} />
        <Field label="Impact environnemental" value={data.impact_environmental} />
        <Field label="Indicateurs mesurables" value={data.impact_indicators} />
      </SectionCard>

      {/* Section 6 */}
      <SectionCard sectionNum={6} title="Les Ressources" onEdit={onEditStep ? () => onEditStep(6) : null}>
        <Field label="Ressources logistiques et techniques" value={data.resources_logistics} />
        <Field label="Competences" value={data.resources_skills} />
      </SectionCard>

      {/* Section 7 */}
      <SectionCard sectionNum={7} title="Le Plan de Financement" onEdit={onEditStep ? () => onEditStep(7) : null}>
        <Field label="Cout global" value={data.finance_total_cost} />
        <Field label="Sources de revenus" value={data.finance_revenue_sources} />
        <Field label="Besoin de financement" value={data.finance_funding_need} />
        <Field label="Projection synthetique" value={data.finance_projection} />
      </SectionCard>

      {/* Section 8 */}
      <SectionCard sectionNum={8} title="Ce que Vous Demandez" onEdit={onEditStep ? () => onEditStep(8) : null}>
        <Field label="Ce que vous demandez" value={data.ask_what} />
        <Field label="Ce que cela permet de declencher" value={data.ask_trigger} />
        {data.ask_closing && (
          <div className="mt-3 p-3 bg-amber-100/60 rounded-lg border border-amber-200">
            <p className="text-xs font-semibold text-amber-600 mb-1">Phrase finale</p>
            <p className="text-base font-semibold text-amber-800 italic">"{data.ask_closing}"</p>
          </div>
        )}
      </SectionCard>
    </div>
  )
}

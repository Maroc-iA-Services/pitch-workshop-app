import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import StepIndicator from '../components/StepIndicator'
import PitchSummary from '../components/PitchSummary'
import TextArea from '../components/TextArea'
import { submitStudent } from '../api'

const STORAGE_KEY = 'workshop-pitch-form'
const TOTAL_STEPS = 10

const SECTORS = [
  'Tech', 'Commerce', 'Services', 'Industrie', 'Agriculture',
  'Education', 'Sante', 'Tourisme', 'Artisanat', 'Autre',
]

const initialData = {
  full_name: '', email: '', phone: '', project_name: '', sector: '', city: '',
  problem_what: '', problem_for_whom: '', problem_scale: '', problem_why_now: '',
  target_beneficiaries: '', target_market_size: '', target_profile: '',
  solution_what: '', solution_how: '', solution_why_different: '',
  diff_why_you: '', diff_competitive: '', diff_innovation: '', diff_territorial: '',
  model_revenue: '', model_who_pays: '', model_viability: '',
  impact_jobs: '', impact_social: '', impact_environmental: '', impact_indicators: '',
  resources_logistics: '', resources_skills: '',
  finance_total_cost: '', finance_revenue_sources: '', finance_funding_need: '', finance_projection: '',
  ask_what: '', ask_trigger: '', ask_closing: '',
}

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction < 0 ? 300 : -300, opacity: 0 }),
}

export default function StudentForm() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(0)
  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? { ...initialData, ...JSON.parse(saved) } : { ...initialData }
    } catch {
      return { ...initialData }
    }
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData))
  }, [formData])

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }, [errors])

  const validateStep = () => {
    const newErrors = {}
    if (step === 0) {
      if (!formData.full_name.trim()) newErrors.full_name = 'Le nom est obligatoire'
      if (!formData.email.trim()) newErrors.email = "L'email est obligatoire"
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email invalide'
      if (!formData.project_name.trim()) newErrors.project_name = 'Le nom du projet est obligatoire'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const goNext = () => {
    if (!validateStep()) return
    setDirection(1)
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1))
    scrollToTop()
  }

  const goPrev = () => {
    setDirection(-1)
    setStep((s) => Math.max(s - 1, 0))
    scrollToTop()
  }

  const goToStep = (s) => {
    setDirection(s > step ? 1 : -1)
    setStep(s)
    scrollToTop()
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await submitStudent(formData)
      localStorage.removeItem(STORAGE_KEY)
      navigate('/merci', { state: { studentId: res.data.id, studentName: res.data.full_name, projectName: res.data.project_name } })
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail)) {
        setSubmitError(detail.map(d => d.msg).join(', '))
      } else {
        setSubmitError(detail || 'Erreur lors de la soumission. Veuillez reessayer.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Completion percentage
  const filledFields = Object.values(formData).filter((v) => v && v.trim()).length
  const totalFields = Object.keys(formData).length
  const completionPct = Math.round((filledFields / totalFields) * 100)

  const inputClass = (name) =>
    `w-full px-3 py-2.5 border rounded-lg text-sm text-gray-800 bg-white/80
     focus:ring-2 focus:ring-primary-light/30 focus:border-primary-light transition-all duration-200
     placeholder:text-gray-400 ${errors[name] ? 'border-red-400 ring-1 ring-red-200' : 'border-gray-200'}`

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-800 mb-1">Informations personnelles</h2>
            <p className="text-sm text-gray-500 mb-4">Commencez par renseigner vos coordonnees et votre projet.</p>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nom complet *</label>
              <input type="text" name="full_name" value={formData.full_name} onChange={handleChange}
                placeholder="Ex: Ahmed Bennani" className={inputClass('full_name')} />
              {errors.full_name && <p className="text-xs text-red-500 mt-1">{errors.full_name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Email *</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange}
                placeholder="votre@email.com" className={inputClass('email')} />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Telephone</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                placeholder="06 XX XX XX XX" className={inputClass('phone')} />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nom du projet / Startup *</label>
              <input type="text" name="project_name" value={formData.project_name} onChange={handleChange}
                placeholder="Ex: EcoMarket" className={inputClass('project_name')} />
              {errors.project_name && <p className="text-xs text-red-500 mt-1">{errors.project_name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Secteur d'activite</label>
              <select name="sector" value={formData.sector} onChange={handleChange}
                className={inputClass('sector')}>
                <option value="">-- Choisir un secteur --</option>
                {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Ville</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange}
                placeholder="Ex: Casablanca" className={inputClass('city')} />
            </div>
          </div>
        )

      case 1:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Le Probleme / Le Client</h2>
            <p className="text-sm text-gray-500 mb-4">Decrivez le probleme que vous resolvez et pour qui.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-bold text-red-600 mb-3 flex items-center gap-1">
                  <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center text-xs">!</span>
                  Le Probleme
                </p>
                <TextArea label="Quel probleme resolvez-vous ?" name="problem_what"
                  value={formData.problem_what} onChange={handleChange}
                  placeholder="Decrivez le probleme principal que votre solution adresse..." />
                <TextArea label="Pour qui ?" name="problem_for_whom"
                  value={formData.problem_for_whom} onChange={handleChange}
                  placeholder="Qui souffre de ce probleme ?" />
                <TextArea label="Quelle ampleur a ce probleme ?" name="problem_scale"
                  value={formData.problem_scale} onChange={handleChange}
                  placeholder="Combien de personnes sont touchees ? Quel est l'impact ?" />
                <TextArea label="Pourquoi maintenant ?" name="problem_why_now"
                  value={formData.problem_why_now} onChange={handleChange}
                  placeholder="Qu'est-ce qui rend ce probleme urgent aujourd'hui ?" />
              </div>
              <div>
                <p className="text-sm font-bold text-red-600 mb-3 flex items-center gap-1">
                  <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center text-xs">@</span>
                  La Cible
                </p>
                <TextArea label="Qui sont les beneficiaires / clients ?" name="target_beneficiaries"
                  value={formData.target_beneficiaries} onChange={handleChange}
                  placeholder="Decrivez vos clients ou beneficiaires principaux..." />
                <TextArea label="Taille du marche ?" name="target_market_size"
                  value={formData.target_market_size} onChange={handleChange}
                  placeholder="Estimez la taille de votre marche cible..." />
                <TextArea label="Profil type de votre client ?" name="target_profile"
                  value={formData.target_profile} onChange={handleChange}
                  placeholder="Age, profession, habitudes, besoins specifiques..." />
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">La Solution</h2>
            <p className="text-sm text-gray-500 mb-4">Presentez votre solution et ce qui la rend unique.</p>
            <TextArea label="Que proposez-vous ?" name="solution_what"
              value={formData.solution_what} onChange={handleChange}
              placeholder="Decrivez votre produit ou service en quelques phrases claires..." />
            <TextArea label="Comment ca fonctionne ?" name="solution_how"
              value={formData.solution_how} onChange={handleChange}
              placeholder="Expliquez le fonctionnement concret de votre solution..." />
            <TextArea label="Pourquoi c'est different ?" name="solution_why_different"
              value={formData.solution_why_different} onChange={handleChange}
              placeholder="Qu'est-ce qui distingue votre solution des alternatives existantes ?" />
          </div>
        )

      case 3:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Votre Differenciation</h2>
            <p className="text-sm text-gray-500 mb-4">Montrez pourquoi vous etes les mieux places pour reussir.</p>
            <TextArea label="Pourquoi vous ?" name="diff_why_you"
              value={formData.diff_why_you} onChange={handleChange}
              placeholder="Quelle est votre legitimite ? Votre experience dans ce domaine ?" />
            <TextArea label="Avantage competitif ?" name="diff_competitive"
              value={formData.diff_competitive} onChange={handleChange}
              placeholder="Qu'est-ce qui vous donne un avantage sur la concurrence ?" />
            <TextArea label="Innovation ?" name="diff_innovation"
              value={formData.diff_innovation} onChange={handleChange}
              placeholder="Quel est l'element innovant de votre approche ?" />
            <TextArea label="Ancrage territorial ?" name="diff_territorial"
              value={formData.diff_territorial} onChange={handleChange}
              placeholder="Comment votre projet s'ancre dans son territoire (Maroc, region) ?" />
          </div>
        )

      case 4:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Le Modele Economique</h2>
            <p className="text-sm text-gray-500 mb-4">Expliquez comment votre projet genere des revenus.</p>
            <TextArea label="Comment ca genere des revenus ?" name="model_revenue"
              value={formData.model_revenue} onChange={handleChange}
              placeholder="Abonnement, vente directe, commission, freemium..." />
            <TextArea label="Qui paie ?" name="model_who_pays"
              value={formData.model_who_pays} onChange={handleChange}
              placeholder="Identifiez qui sont vos payeurs (clients, partenaires, annonceurs...)" />
            <TextArea label="Logique de viabilite" name="model_viability"
              value={formData.model_viability} onChange={handleChange}
              placeholder="Expliquez pourquoi ce modele est viable a moyen/long terme..." />
          </div>
        )

      case 5:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Impact et Resultats Attendus</h2>
            <p className="text-sm text-gray-500 mb-4">Decrivez l'impact de votre projet et les resultats mesurables.</p>
            <TextArea label="Emplois crees" name="impact_jobs"
              value={formData.impact_jobs} onChange={handleChange}
              placeholder="Combien d'emplois directs/indirects votre projet peut creer ?" />
            <TextArea label="Impact social" name="impact_social"
              value={formData.impact_social} onChange={handleChange}
              placeholder="Quel impact positif sur la societe ?" />
            <TextArea label="Impact environnemental" name="impact_environmental"
              value={formData.impact_environmental} onChange={handleChange}
              placeholder="Quel impact sur l'environnement ? (positif ou neutre)" />
            <TextArea label="Indicateurs mesurables" name="impact_indicators"
              value={formData.impact_indicators} onChange={handleChange}
              placeholder="KPIs : nombre d'utilisateurs, CA, taux de satisfaction..." />
          </div>
        )

      case 6:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Les Ressources</h2>
            <p className="text-sm text-gray-500 mb-4">De quelles ressources disposez-vous ou avez-vous besoin ?</p>
            <TextArea label="Les ressources logistiques et techniques" name="resources_logistics"
              value={formData.resources_logistics} onChange={handleChange}
              placeholder="Local, equipements, outils, technologies utilisees..." />
            <TextArea label="Les competences" name="resources_skills"
              value={formData.resources_skills} onChange={handleChange}
              placeholder="Competences de l'equipe, expertises, formations..." />
          </div>
        )

      case 7:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Le Plan de Financement</h2>
            <p className="text-sm text-gray-500 mb-4">Presentez vos besoins financiers et vos projections.</p>
            <TextArea label="Cout global" name="finance_total_cost"
              value={formData.finance_total_cost} onChange={handleChange}
              placeholder="Quel est le budget total necessaire pour lancer/developper le projet ?" />
            <TextArea label="Sources de revenus" name="finance_revenue_sources"
              value={formData.finance_revenue_sources} onChange={handleChange}
              placeholder="D'ou viennent vos revenus actuels ou prevus ?" />
            <TextArea label="Besoin de financement" name="finance_funding_need"
              value={formData.finance_funding_need} onChange={handleChange}
              placeholder="Combien demandez-vous et a qui ?" />
            <TextArea label="Projection synthetique" name="finance_projection"
              value={formData.finance_projection} onChange={handleChange}
              placeholder="Previsions a 1 an, 3 ans (CA, rentabilite...)" />
          </div>
        )

      case 8:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Ce que Vous Demandez</h2>
            <p className="text-sm text-gray-500 mb-4">Concluez votre pitch avec un appel a l'action fort.</p>
            <TextArea label="Ce que vous demandez" name="ask_what"
              value={formData.ask_what} onChange={handleChange}
              placeholder="Financement, partenariat, mentorat, acces a un reseau..." />
            <TextArea label="Ce que cela permet de declencher" name="ask_trigger"
              value={formData.ask_trigger} onChange={handleChange}
              placeholder="Si vous obtenez ce que vous demandez, qu'est-ce que ca declenche ?" />
            <TextArea label="Phrase finale forte" name="ask_closing"
              value={formData.ask_closing} onChange={handleChange}
              placeholder="Une phrase percutante pour conclure votre pitch" />
          </div>
        )

      case 9:
        return (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">Apercu de votre Pitch</h2>
            <p className="text-sm text-gray-500 mb-4">
              Verifiez toutes vos reponses avant de valider. Vous pouvez modifier chaque section en cliquant sur "Modifier".
            </p>
            <PitchSummary data={formData} onEditStep={goToStep} />
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-main">
      {/* Header */}
      <header className="pt-6 pb-4 px-4 text-center">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Maroc iA Services
        </h1>
        <p className="text-white/70 text-xs sm:text-sm mt-1">Workshop Pitch Entrepreneurial</p>

        {/* Completion badge */}
        <div className="inline-flex items-center gap-2 mt-3 px-3 py-1 rounded-full bg-white/10 border border-white/20">
          <div className="w-16 h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-accent-gold rounded-full transition-all duration-500"
              style={{ width: `${completionPct}%` }} />
          </div>
          <span className="text-white/80 text-xs font-medium">{completionPct}%</span>
        </div>
      </header>

      {/* Step Indicator */}
      <div className="max-w-3xl mx-auto px-4">
        <StepIndicator currentStep={step} totalSteps={TOTAL_STEPS} onStepClick={step === 9 ? goToStep : null} />
      </div>

      {/* Form Content */}
      <div className="max-w-3xl mx-auto px-4 pb-8 safe-bottom">
        <div className="glass-card rounded-2xl p-5 sm:p-8">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>

          {/* Error message */}
          {submitError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {submitError}
            </div>
          )}

          {/* Navigation - large touch targets for mobile */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100 gap-3">
            {step > 0 ? (
              <button onClick={goPrev}
                className="flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm font-medium text-gray-600
                  bg-gray-100 hover:bg-gray-200 active:bg-gray-300 rounded-xl transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Precedent
              </button>
            ) : <div />}

            {step < TOTAL_STEPS - 1 ? (
              <button onClick={goNext}
                className="flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm font-semibold text-white
                  bg-gradient-to-r from-primary-dark to-primary-light hover:opacity-90 active:opacity-80
                  rounded-xl transition-all shadow-md hover:shadow-lg">
                Suivant
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting}
                className="flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm font-semibold text-primary-dark
                  bg-gradient-to-r from-accent-gold to-yellow-400 hover:opacity-90 active:opacity-80
                  rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50">
                {submitting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Envoi...
                  </>
                ) : (
                  <>
                    Valider & PDF
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

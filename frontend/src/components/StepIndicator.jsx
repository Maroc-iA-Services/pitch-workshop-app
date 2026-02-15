import { motion } from 'framer-motion'

const STEP_LABELS = [
  'Infos',
  'Probleme',
  'Solution',
  'Atouts',
  'Modele',
  'Impact',
  'Ressources',
  'Finance',
  'Demande',
  'Apercu',
]

export default function StepIndicator({ currentStep, totalSteps, onStepClick }) {
  const progress = ((currentStep) / (totalSteps - 1)) * 100

  return (
    <div className="w-full mb-6">
      {/* Progress bar */}
      <div className="relative h-2 bg-white/20 rounded-full overflow-hidden mb-4">
        <motion.div
          className="absolute top-0 left-0 h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #d4af37, #f0e6c0, #d4af37)' }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </div>

      {/* Step indicators - scrollable on mobile */}
      <div className="flex overflow-x-auto pb-2 gap-1 sm:gap-0 sm:justify-between scrollbar-hide">
        {STEP_LABELS.map((label, index) => {
          const isActive = index === currentStep
          const isCompleted = index < currentStep
          return (
            <button
              key={index}
              onClick={() => onStepClick && onStepClick(index)}
              className={`flex flex-col items-center min-w-[60px] sm:min-w-0 transition-all duration-300 ${
                onStepClick ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  isActive
                    ? 'bg-accent-gold text-primary-dark scale-110 shadow-lg'
                    : isCompleted
                    ? 'bg-white/90 text-primary-dark'
                    : 'bg-white/20 text-white/60'
                }`}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`text-[10px] mt-1 whitespace-nowrap transition-all duration-300 ${
                  isActive ? 'text-accent-gold font-semibold' : isCompleted ? 'text-white/80' : 'text-white/40'
                }`}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

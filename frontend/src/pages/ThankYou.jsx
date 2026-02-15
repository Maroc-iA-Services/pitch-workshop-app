import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { getStudentPdfUrl } from '../api'

function Confetti() {
  const colors = ['#d4af37', '#6c63ff', '#1e3a5f', '#fc8181', '#68d391', '#f6ad55', '#b794f4']
  const pieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 2}s`,
    color: colors[Math.floor(Math.random() * colors.length)],
    size: 6 + Math.random() * 8,
    rotation: Math.random() * 360,
  }))

  return (
    <div className="confetti-container">
      {pieces.map((p) => (
        <div key={p.id} className="confetti-piece"
          style={{
            left: p.left,
            animationDelay: p.delay,
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  )
}

export default function ThankYou() {
  const location = useLocation()
  const navigate = useNavigate()
  const [showConfetti, setShowConfetti] = useState(true)

  const { studentId, studentName, projectName } = location.state || {}

  useEffect(() => {
    if (!studentId) {
      navigate('/')
      return
    }
    const timer = setTimeout(() => setShowConfetti(false), 4000)
    return () => clearTimeout(timer)
  }, [studentId, navigate])

  if (!studentId) return null

  return (
    <div className="min-h-screen bg-gradient-main flex items-center justify-center px-4">
      {showConfetti && <Confetti />}

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="glass-card rounded-2xl p-8 sm:p-12 max-w-lg w-full text-center"
      >
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center"
        >
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
          Merci {studentName} !
        </h1>

        <p className="text-gray-600 mb-2">
          Votre pitch pour <span className="font-semibold text-primary-dark">"{projectName}"</span> a ete enregistre avec succes.
        </p>

        <p className="text-sm text-gray-500 mb-8">
          Votre formateur va maintenant preparer votre presentation personnalisee a partir de vos reponses.
        </p>

        {/* Download button */}
        <a
          href={getStudentPdfUrl(studentId)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-dark to-primary-light
            text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:opacity-90 transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Telecharger mon PDF
        </a>

        <button
          onClick={() => navigate('/')}
          className="block mx-auto mt-4 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Soumettre un autre pitch
        </button>
      </motion.div>
    </div>
  )
}

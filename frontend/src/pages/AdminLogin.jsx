import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { adminLogin } from '../api'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await adminLogin(password)
      sessionStorage.setItem('admin_token', res.data.access_token)
      navigate('/admin/dashboard')
    } catch {
      setError('Mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-main flex items-center justify-center px-4">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card rounded-2xl p-8 sm:p-10 max-w-sm w-full"
      >
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-gray-800">Administration</h1>
          <p className="text-sm text-gray-500 mt-1">Maroc iA Services - Workshop</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Entrez le mot de passe admin"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm
                focus:ring-2 focus:ring-primary-light/30 focus:border-primary-light transition-all"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-primary-dark to-primary-light text-white
              font-semibold rounded-lg shadow-md hover:shadow-lg hover:opacity-90
              transition-all disabled:opacity-50"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <button
          onClick={() => navigate('/')}
          className="block mx-auto mt-4 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          Retour au formulaire
        </button>
      </motion.div>
    </div>
  )
}

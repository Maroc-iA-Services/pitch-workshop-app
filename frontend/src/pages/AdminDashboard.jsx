import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  getStudents, getStudent, deleteStudent, getStats,
  getStudentPdfUrl, exportCsvUrl, exportJsonUrl, exportAllPdfsUrl,
} from '../api'
import PitchSummary from '../components/PitchSummary'

const SECTORS = [
  '', 'Tech', 'Commerce', 'Services', 'Industrie', 'Agriculture',
  'Education', 'Sante', 'Tourisme', 'Artisanat', 'Autre',
]

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [token] = useState(() => sessionStorage.getItem('admin_token'))
  const [students, setStudents] = useState([])
  const [stats, setStats] = useState(null)
  const [search, setSearch] = useState('')
  const [sectorFilter, setSectorFilter] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) { navigate('/admin'); return }
    loadData()
  }, [token])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [studentsRes, statsRes] = await Promise.all([
        getStudents(token, { sector: sectorFilter || undefined, search: search || undefined }),
        getStats(token),
      ])
      setStudents(studentsRes.data)
      setStats(statsRes.data)
    } catch (err) {
      if (err.response?.status === 401) {
        sessionStorage.removeItem('admin_token')
        navigate('/admin')
      }
    } finally {
      setLoading(false)
    }
  }, [token, sectorFilter, search, navigate])

  useEffect(() => {
    if (!token) return
    const timer = setTimeout(loadData, 300)
    return () => clearTimeout(timer)
  }, [search, sectorFilter, loadData])

  const handleViewStudent = async (id) => {
    try {
      const res = await getStudent(token, id)
      setSelectedStudent(res.data)
    } catch { /* ignore */ }
  }

  const handleDeleteStudent = async (id) => {
    if (!confirm('Etes-vous sur de vouloir supprimer cette soumission ?')) return
    try {
      await deleteStudent(token, id)
      setSelectedStudent(null)
      loadData()
    } catch { /* ignore */ }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('admin_token')
    navigate('/admin')
  }

  if (!token) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-main text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold">Maroc iA Services</h1>
            <p className="text-white/70 text-xs">Dashboard Administrateur</p>
          </div>
          <button onClick={handleLogout}
            className="text-sm text-white/70 hover:text-white transition-colors flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Deconnexion
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Total soumissions</p>
              <p className="text-3xl font-bold text-primary-dark mt-1">{stats.total}</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Aujourd'hui</p>
              <p className="text-3xl font-bold text-primary-light mt-1">{stats.today}</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Secteurs</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {stats.sectors.slice(0, 5).map((s) => (
                  <span key={s.name} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600">
                    {s.name} <span className="font-bold">{s.count}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none"
              stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou projet..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm
                focus:ring-2 focus:ring-primary-light/30 focus:border-primary-light transition-all"
            />
          </div>

          <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white
              focus:ring-2 focus:ring-primary-light/30 focus:border-primary-light">
            <option value="">Tous les secteurs</option>
            {SECTORS.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          <div className="flex gap-2">
            <a href={exportCsvUrl(token)} target="_blank" rel="noopener noreferrer"
              className="px-3 py-2 bg-green-600 text-white text-xs font-medium rounded-lg hover:bg-green-700 transition-colors">
              CSV
            </a>
            <a href={exportJsonUrl(token)} target="_blank" rel="noopener noreferrer"
              className="px-3 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors">
              JSON
            </a>
            <a href={exportAllPdfsUrl(token)} target="_blank" rel="noopener noreferrer"
              className="px-3 py-2 bg-purple-600 text-white text-xs font-medium rounded-lg hover:bg-purple-700 transition-colors">
              PDFs ZIP
            </a>
          </div>
        </div>

        {/* Students table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400">Chargement...</div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Aucune soumission trouvee</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600">Nom</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Projet</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Secteur</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Ville</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Date</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">{s.full_name}</p>
                        <p className="text-xs text-gray-400 sm:hidden">{s.project_name}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{s.project_name}</td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600">
                          {s.sector || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">{s.city || '-'}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">
                        {new Date(s.created_at).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleViewStudent(s.id)}
                            className="p-1.5 text-gray-400 hover:text-primary-light transition-colors"
                            title="Voir les details">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <a href={getStudentPdfUrl(s.id)} target="_blank" rel="noopener noreferrer"
                            className="p-1.5 text-gray-400 hover:text-green-600 transition-colors"
                            title="Telecharger PDF">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </a>
                          <button onClick={() => handleDeleteStudent(s.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                            title="Supprimer">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Student Detail Modal */}
      <AnimatePresence>
        {selectedStudent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto p-4 pt-8"
            onClick={() => setSelectedStudent(null)}
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 sm:p-8 mb-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-800">
                  {selectedStudent.project_name}
                </h2>
                <button onClick={() => setSelectedStudent(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <PitchSummary data={selectedStudent} />

              <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                <a href={getStudentPdfUrl(selectedStudent.id)} target="_blank" rel="noopener noreferrer"
                  className="flex-1 text-center py-2.5 bg-primary-dark text-white text-sm font-medium
                    rounded-lg hover:opacity-90 transition-all">
                  Telecharger PDF
                </a>
                <button onClick={() => { handleDeleteStudent(selectedStudent.id) }}
                  className="px-4 py-2.5 bg-red-50 text-red-600 text-sm font-medium
                    rounded-lg hover:bg-red-100 transition-colors">
                  Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

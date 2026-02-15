import { Routes, Route } from 'react-router-dom'
import StudentForm from './pages/StudentForm'
import ThankYou from './pages/ThankYou'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<StudentForm />} />
        <Route path="/merci" element={<ThankYou />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </div>
  )
}

export default App

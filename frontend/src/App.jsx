import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import LoginPage from './pages/LoginPage'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import StoreWizard from './pages/StoreWizard'
import StoreDashboard from './pages/StoreDashboard'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('storey_token')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/stores/new"
          element={
            <ProtectedRoute>
              <StoreWizard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/stores/:storeId"
          element={
            <ProtectedRoute>
              <StoreDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/stores/:storeId/:module"
          element={
            <ProtectedRoute>
              <StoreDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/stores/:storeId/:module/:submodule"
          element={
            <ProtectedRoute>
              <StoreDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

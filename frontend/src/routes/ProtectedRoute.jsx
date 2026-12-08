import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from '../features/auth/authSlice'

function ProtectedRoute() {
  const location = useLocation()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectCurrentUser)
  const isInitializing = useSelector(
    (state) => state.auth.isInitializing,
  )

  if (isInitializing) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-nexora-green/20 border-t-nexora-green"
          role="status"
          aria-label="Loading"
        />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  if (!user?.is_staff) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute

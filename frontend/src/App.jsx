import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import AppRouter from './routes/AppRouter'
import { initializeAuth } from './features/auth/authSlice'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(initializeAuth())
  }, [dispatch])

  return <AppRouter />
}

export default App

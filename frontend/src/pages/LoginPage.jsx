import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  clearAuthError,
  login,
  selectAuthError,
  selectAuthLoading,
} from '../features/auth/authSlice'

function LoginPage() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const isLoading = useSelector(selectAuthLoading)
  const authError = useSelector(selectAuthError)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [validationError, setValidationError] = useState('')

  const getErrorMessage = (error) => {
    if (!error) return ''
    if (typeof error === 'string') return error
    if (typeof error.detail === 'string') return error.detail

    const firstError = Object.values(error).flat().find(
      (value) => typeof value === 'string',
    )

    return firstError || t('auth.loginFailed')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setValidationError('')
    dispatch(clearAuthError())

    if (!email.trim() || !password) {
      setValidationError(t('auth.required'))
      return
    }

  try {
      const result = await dispatch(login({
        email: email.trim(),
        password,
      })).unwrap()

      const destination =
        location.state?.from ||
        (result.user?.is_staff ? '/admin' : '/')

        navigate(destination, { replace: true })
    } catch {
      // The Redux auth state contains the API error.
    }
  }

  return (
    <section className="flex min-h-[65vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-lg sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-nexora-green">
            {t('auth.title')}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {t('auth.loginSubtitle')}
          </p>
        </div>

        {location.state?.registered && (
          <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {t('auth.registrationSuccess')}
          </p>
        )}

        {(validationError || authError) && (
          <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {validationError || getErrorMessage(authError)}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-nexora-charcoal">
              {t('auth.email')}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/15"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-2 block text-sm font-semibold text-nexora-charcoal">
              {t('auth.password')}
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/15"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-nexora-green px-5 py-3 font-bold text-white transition hover:bg-nexora-green/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? t('auth.loggingIn') : t('auth.loginButton')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="font-bold text-nexora-green hover:underline">
            {t('auth.createAccount')}
          </Link>
        </p>
      </div>
    </section>
  )
}

export default LoginPage

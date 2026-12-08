import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  clearAuthError,
  register,
  selectAuthError,
  selectAuthLoading,
} from '../features/auth/authSlice'

function RegisterPage() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isLoading = useSelector(selectAuthLoading)
  const authError = useSelector(selectAuthError)

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password2: '',
  })
  const [validationError, setValidationError] = useState('')

  const getErrorMessage = (error) => {
    if (!error) return ''
    if (typeof error === 'string') return error
    if (typeof error.detail === 'string') return error.detail

    const firstError = Object.values(error).flat().find(
      (value) => typeof value === 'string',
    )

    return firstError || t('auth.registrationFailed')
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setValidationError('')
    dispatch(clearAuthError())

    if (!formData.email.trim() || !formData.password || !formData.password2) {
      setValidationError(t('auth.required'))
      return
    }

    if (formData.password.length < 8) {
      setValidationError(t('auth.passwordTooShort'))
      return
    }

    if (formData.password !== formData.password2) {
      setValidationError(t('auth.passwordMismatch'))
      return
    }

    try {
      await dispatch(register({
        ...formData,
        email: formData.email.trim(),
      })).unwrap()

      navigate('/login', {
        replace: true,
        state: { registered: true },
      })
    } catch {
      // The Redux auth state contains the API error.
    }
  }

  return (
    <section className="flex min-h-[65vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 shadow-lg sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-nexora-green">
            {t('auth.registerTitle')}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {t('auth.registerSubtitle')}
          </p>
        </div>

        {(validationError || authError) && (
          <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {validationError || getErrorMessage(authError)}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="register-first-name" className="mb-2 block text-sm font-semibold text-nexora-charcoal">
                {t('auth.firstName')}
              </label>
              <input
                id="register-first-name"
                name="first_name"
                autoComplete="given-name"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/15"
              />
            </div>

            <div>
              <label htmlFor="register-last-name" className="mb-2 block text-sm font-semibold text-nexora-charcoal">
                {t('auth.lastName')}
              </label>
              <input
                id="register-last-name"
                name="last_name"
                autoComplete="family-name"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/15"
              />
            </div>
          </div>

          <div>
            <label htmlFor="register-email" className="mb-2 block text-sm font-semibold text-nexora-charcoal">
              {t('auth.email')}
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/15"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="mb-2 block text-sm font-semibold text-nexora-charcoal">
              {t('auth.password')}
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/15"
            />
          </div>

          <div>
            <label htmlFor="register-password2" className="mb-2 block text-sm font-semibold text-nexora-charcoal">
              {t('auth.confirmPassword')}
            </label>
            <input
              id="register-password2"
              name="password2"
              type="password"
              autoComplete="new-password"
              required
              value={formData.password2}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/15"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-nexora-green px-5 py-3 font-bold text-white transition hover:bg-nexora-green/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? t('auth.registering') : t('auth.registerButton')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="font-bold text-nexora-green hover:underline">
            {t('auth.signIn')}
          </Link>
        </p>
      </div>
    </section>
  )
}

export default RegisterPage

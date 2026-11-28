import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { apiRequest } from '../api.js'
import { useAuth } from './auth-context.js'

function submissionMessage(error, isRegistering) {
  if (error.status === 409 && isRegistering) return 'Este e-mail já está cadastrado.'
  if (error.status === 401 && !isRegistering) return 'E-mail ou senha incorretos.'
  if (error.status === 400) return 'Confira os dados informados e tente novamente.'
  return isRegistering
    ? 'Não foi possível criar a conta. Tente novamente.'
    : 'Não foi possível entrar. Tente novamente.'
}

function getReturnTo(state) {
  const path = state?.returnTo
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
    ? path
    : '/conta'
}

export default function AuthPage({ isRegistering = false }) {
  const { session, expired, signIn } = useAuth()
  const { state } = useLocation()
  const navigate = useNavigate()
  const inFlight = useRef(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const returnTo = getReturnTo(state)
  const title = isRegistering ? 'Criar conta' : 'Entrar no Rolemap'
  const submitLabel = isRegistering ? 'Criar conta' : 'Entrar'

  useEffect(() => () => inFlight.current?.abort(), [])

  async function submit(event) {
    event.preventDefault()
    if (inFlight.current) return

    const formData = new FormData(event.currentTarget)
    const email = formData.get('email').trim()
    const password = formData.get('password')
    const name = isRegistering ? formData.get('name').trim() : undefined

    if (isRegistering && !name) {
      setFormError('Informe seu nome.')
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    inFlight.current = controller
    setSubmitting(true)
    setFormError('')

    try {
      if (isRegistering) {
        await apiRequest('/users/register', {
          method: 'POST',
          json: { name, email, password },
          signal,
        })
        if (!signal.aborted) navigate('/entrar', { replace: true, state: { returnTo, email, registered: true } })
      } else {
        await signIn({ email, password }, signal)
      }
    } catch (error) {
      if (!signal.aborted) setFormError(submissionMessage(error, isRegistering))
    } finally {
      inFlight.current = null
      if (!signal.aborted) setSubmitting(false)
    }
  }

  if (session) return <Navigate to={returnTo} replace />

  return (
    <section className="auth-layout" aria-labelledby="auth-heading">
      <div className="auth-intro" aria-hidden="true">
        <p className="auth-brand">rolemap</p>
        <p>Encontre seu próximo rolê.</p>
      </div>

      <div className="auth-card">
        <h1 id="auth-heading">{title}</h1>
        {!isRegistering && state?.registered && <p className="auth-success" role="status">Conta criada. Entre para continuar.</p>}
        {!isRegistering && expired && !state?.registered && <p className="notice" role="status">Sua sessão expirou. Entre novamente para continuar.</p>}

        <form className="auth-form" onSubmit={submit} aria-label={title}>
          {isRegistering && (
            <label className="auth-field">
              Nome
              <input name="name" autoComplete="name" required />
            </label>
          )}
          <label className="auth-field">
            E-mail
            <input name="email" type="email" autoComplete="email" defaultValue={state?.email ?? ''} required />
          </label>
          <label className="auth-field">
            Senha
            <input name="password" type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} required />
          </label>
          {formError && <p className="notice form-error" role="alert">{formError}</p>}
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? (isRegistering ? 'Criando conta…' : 'Entrando…') : submitLabel}
          </button>
        </form>

        <p className="auth-switch">
          {isRegistering ? 'Já tem conta? ' : 'Ainda não tem conta? '}
          <Link to={isRegistering ? '/entrar' : '/cadastro'} state={{ returnTo }}>
            {isRegistering ? 'Entrar' : 'Criar conta'}
          </Link>
        </p>
      </div>
    </section>
  )
}

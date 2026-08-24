import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Wrench } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FormField } from '@/components/forms/FormField'
import { useAuth } from '@/features/auth/hooks/useAuth'
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/auth.schema'

function getRequestedPath(state: unknown) {
  if (!state || typeof state !== 'object' || !('from' in state)) {
    return '/dashboard'
  }

  const from = state.from

  if (!from || typeof from !== 'object' || !('pathname' in from)) {
    return '/dashboard'
  }

  return typeof from.pathname === 'string' ? from.pathname : '/dashboard'
}

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, isLoggingIn, login, loginError, resetLoginError } =
    useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      correo: '',
      password: '',
    },
  })

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const submitLogin = async (values: LoginFormValues) => {
    resetLoginError()

    try {
      await login(values)
      navigate(getRequestedPath(location.state), { replace: true })
    } catch {
      return
    }
  }

  return (
    <main className="bg-app flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <div className="border-default bg-surface grid w-full max-w-5xl overflow-hidden rounded-xl border lg:grid-cols-[0.9fr_1.1fr]">
        <section className="bg-brand-dark hidden px-6 py-8 text-white sm:px-10 lg:flex lg:flex-col lg:justify-center lg:px-12 lg:py-12">
          <div>
            <div className="mb-8 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-lg bg-white/10">
                <Wrench aria-hidden="true" className="size-6" />
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide">
                  J&amp;P HUASCARÁN
                </p>
                <p className="text-xs text-blue-100">Sistema de inventario</p>
              </div>
            </div>

            <h1 className="max-w-sm text-2xl font-bold tracking-tight sm:text-3xl">
              Control claro para cada movimiento de tu ferretería.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-blue-100">
              Accede a información actualizada de productos, existencias y
              operaciones según los permisos de tu cuenta.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="login-title"
          className="px-6 py-8 sm:px-12 sm:py-12 lg:px-16"
        >
          <div className="mx-auto max-w-md">
            <div className="mb-8">
              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <div className="bg-brand-light text-brand flex size-11 items-center justify-center rounded-lg">
                  <Wrench aria-hidden="true" className="size-6" />
                </div>
                <div>
                  <p className="text-brand-dark text-sm font-bold tracking-wide">
                    J&amp;P HUASCARÁN
                  </p>
                  <p className="text-secondary text-xs">
                    Sistema de inventario
                  </p>
                </div>
              </div>
              <p className="text-brand mb-1 text-sm font-semibold">
                Acceso seguro
              </p>
              <h2
                id="login-title"
                className="text-2xl font-bold tracking-tight"
              >
                Iniciar sesión
              </h2>
              <p className="text-secondary mt-2 text-sm leading-6">
                Ingresa las credenciales asignadas por el administrador.
              </p>
            </div>

            <form
              noValidate
              onSubmit={(event) => void handleSubmit(submitLogin)(event)}
              className="space-y-5"
            >
              {loginError ? (
                <div
                  role="alert"
                  className="border-error/30 bg-error-bg text-error rounded-md border px-4 py-3 text-sm"
                >
                  {loginError.message}
                </div>
              ) : null}

              <FormField
                htmlFor="correo"
                label="Correo electrónico"
                error={errors.correo?.message}
              >
                <Input
                  id="correo"
                  type="email"
                  autoComplete="email"
                  placeholder="usuario@ferreteria.com"
                  aria-invalid={Boolean(errors.correo)}
                  aria-describedby={errors.correo ? 'correo-error' : undefined}
                  disabled={isLoggingIn}
                  {...register('correo')}
                />
              </FormField>

              <FormField
                htmlFor="password"
                label="Contraseña"
                error={errors.password?.message}
              >
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Ingresa tu contraseña"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'password-error' : undefined
                    }
                    disabled={isLoggingIn}
                    className="pr-11"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="text-secondary hover:text-primary focus-visible:outline-interactive absolute inset-y-0 right-0 flex w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-3px]"
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                    disabled={isLoggingIn}
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="size-5" />
                    ) : (
                      <Eye aria-hidden="true" className="size-5" />
                    )}
                  </button>
                </div>
              </FormField>

              <Button type="submit" isLoading={isLoggingIn} className="w-full">
                {isLoggingIn
                  ? 'Validando credenciales…'
                  : 'Ingresar al sistema'}
              </Button>
            </form>

            <p className="border-default text-secondary mt-8 border-t pt-6 text-center text-xs leading-5">
              Si no puedes acceder, solicita al administrador que verifique el
              estado de tu cuenta.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

<template>
  <main
    class="relative min-h-screen overflow-hidden bg-[#070611] text-white antialiased selection:bg-fuchsia-500/30"
  >
    <!-- Fondo ambiental -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        class="absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-violet-700/20 blur-[120px]"
      ></div>
      <div
        class="absolute -bottom-48 -right-32 h-[34rem] w-[34rem] rounded-full bg-fuchsia-600/15 blur-[130px]"
      ></div>
      <div
        class="absolute inset-0 opacity-[0.10]"
        style="
          background-image:
            linear-gradient(rgba(167, 139, 250, 0.25) 1px, transparent 1px),
            linear-gradient(90deg, rgba(167, 139, 250, 0.25) 1px, transparent 1px);
          background-size: 54px 54px;
          mask-image: radial-gradient(ellipse at center, black 15%, transparent 78%);
        "
      ></div>
    </div>

    <div
      class="relative mx-auto flex min-h-screen w-full max-w-[1440px] items-center justify-center p-4 sm:p-8 lg:p-10"
    >
      <div
        class="grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/10 bg-[#100D1D]/80 shadow-[0_30px_120px_-35px_rgba(124,58,237,.45)] backdrop-blur-2xl lg:min-h-[700px] lg:grid-cols-[1.08fr_.92fr]"
      >
        <!-- Panel de bienvenida -->
        <section
          class="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#21113B] via-[#171027] to-[#0D0B17] p-10 lg:flex xl:p-14"
        >
          <div
            class="pointer-events-none absolute -right-28 top-24 h-80 w-80 rounded-full border border-violet-300/10"
          ></div>
          <div
            class="pointer-events-none absolute -right-12 top-40 h-64 w-64 rounded-full border border-fuchsia-300/10"
          ></div>
          <div
            class="pointer-events-none absolute -bottom-36 -left-28 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl"
          ></div>

          <div class="relative z-10 flex items-center gap-3">
            <div
              class="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 shadow-lg shadow-violet-950/30"
            >
              <img
                src="../assets/logo.png"
                alt="LigaPro"
                class="h-full w-full object-cover"
                @error="handleImageError"
              />
            </div>
            <div>
              <p class="text-lg font-black tracking-tight">
                Liga<span class="text-fuchsia-400">Pro</span>
              </p>
              <p class="text-[10px] font-semibold uppercase tracking-[.24em] text-violet-200/55">
                Football analytics
              </p>
            </div>
          </div>

          <div class="relative z-10 max-w-lg py-12">
            <div
              class="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[0.08] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-violet-200"
            >
              <span
                class="h-1.5 w-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_12px_#e879f9]"
              ></span>
              Todo el fútbol, en números
            </div>

            <h2 class="text-4xl font-black leading-[1.08] tracking-[-.04em] xl:text-5xl">
              La pasión se juega.<br />
              <span
                class="bg-gradient-to-r from-violet-300 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent"
                >Los datos la cuentan.</span
              >
            </h2>

            <p class="mt-6 max-w-md text-sm leading-7 text-slate-300/65">
              Consulta el rendimiento de los equipos, sigue las competiciones y descubre cada
              detalle de tu liga desde un solo lugar.
            </p>

            <!-- Tarjeta de estadísticas -->
            <div
              class="mt-12 max-w-md rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl"
            >
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
                    Centro de análisis
                  </p>
                  <p class="mt-1 text-sm font-bold text-white">Rendimiento en juego</p>
                </div>
                <span
                  class="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-300"
                  >Stats</span
                >
              </div>

              <div class="mt-6 flex h-24 items-end gap-2">
                <div class="h-[32%] flex-1 rounded-t-md bg-violet-500/40"></div>
                <div class="h-[48%] flex-1 rounded-t-md bg-violet-500/55"></div>
                <div class="h-[40%] flex-1 rounded-t-md bg-fuchsia-500/55"></div>
                <div class="h-[68%] flex-1 rounded-t-md bg-violet-400/70"></div>
                <div class="h-[56%] flex-1 rounded-t-md bg-fuchsia-400/70"></div>
                <div
                  class="h-[84%] flex-1 rounded-t-md bg-gradient-to-t from-violet-600 to-fuchsia-400"
                ></div>
                <div class="h-[72%] flex-1 rounded-t-md bg-violet-400/80"></div>
                <div
                  class="h-full flex-1 rounded-t-md bg-gradient-to-t from-violet-600 to-fuchsia-400"
                ></div>
              </div>

              <div
                class="mt-3 flex justify-between text-[9px] font-medium uppercase tracking-wider text-slate-500"
              >
                <span>Jornada 01</span>
                <span>Temporada</span>
                <span>Jornada actual</span>
              </div>
            </div>
          </div>

          <div
            class="relative z-10 flex items-center justify-between text-[10px] font-medium tracking-wide text-slate-400/55"
          >
            <span>ANÁLISIS · COMPETICIÓN · ESTADÍSTICAS</span>
            <span>© LigaPro</span>
          </div>
        </section>

        <!-- Panel del formulario -->
        <section
          class="relative flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16"
        >
          <div
            class="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-violet-600/10 blur-[90px]"
          ></div>

          <div class="relative z-10 w-full max-w-[390px]">
            <!-- Logo móvil -->
            <div class="mb-9 flex items-center gap-3 lg:hidden">
              <div class="h-12 w-12 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                <img
                  src="../assets/logo.png"
                  alt="LigaPro"
                  class="h-full w-full object-cover"
                  @error="handleImageError"
                />
              </div>
              <div>
                <p class="text-lg font-black tracking-tight">
                  Liga<span class="text-fuchsia-400">Pro</span>
                </p>
                <p class="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-500">
                  Football analytics
                </p>
              </div>
            </div>

            <div class="mb-8">
              <p class="mb-3 text-[10px] font-bold uppercase tracking-[.24em] text-fuchsia-300/80">
                {{ viewMode === 'login' ? 'Bienvenido de nuevo' : 'Recuperación de cuenta' }}
              </p>

              <h1 class="text-3xl font-black tracking-[-.04em] text-white sm:text-[2.15rem]">
                {{ viewMode === 'login' ? 'Inicia sesión' : 'Recupera tu acceso' }}
              </h1>

              <p class="mt-3 text-sm leading-6 text-slate-400">
                {{
                  viewMode === 'login'
                    ? 'Ingresa a tu cuenta y mantente al día con cada competición.'
                    : 'Te enviaremos un enlace para restablecer tu contraseña.'
                }}
              </p>
            </div>

            <!-- Inicio de sesión -->
            <form v-if="viewMode === 'login'" @submit.prevent="handleLogin" class="space-y-5">
              <div class="space-y-2">
                <label
                  for="login-email"
                  class="block text-[10px] font-bold uppercase tracking-[.16em] text-slate-300"
                >
                  Correo electrónico
                </label>

                <div class="group relative">
                  <svg
                    class="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-fuchsia-300"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="3" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>

                  <input
                    id="login-email"
                    type="email"
                    v-model="email"
                    required
                    autocomplete="email"
                    placeholder="correo@ejemplo.com"
                    class="w-full rounded-xl border border-white/10 bg-white/[0.045] py-3.5 pl-12 pr-4 text-sm font-medium text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-fuchsia-400/70 focus:bg-white/[0.07] focus:ring-4 focus:ring-fuchsia-500/10"
                  />
                </div>
              </div>

              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <label
                    for="login-password"
                    class="block text-[10px] font-bold uppercase tracking-[.16em] text-slate-300"
                  >
                    Contraseña
                  </label>

                  <button
                    type="button"
                    @click="changeView('forgot-password')"
                    class="text-xs font-semibold text-violet-300 transition-colors hover:text-fuchsia-300"
                  >
                    ¿La olvidaste?
                  </button>
                </div>

                <div class="group relative">
                  <svg
                    class="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-fuchsia-300"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <rect x="4" y="10" width="16" height="11" rx="2.5" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>

                  <input
                    id="login-password"
                    :type="showPassword ? 'text' : 'password'"
                    v-model="password"
                    required
                    autocomplete="current-password"
                    placeholder="Ingresa tu contraseña"
                    class="w-full rounded-xl border border-white/10 bg-white/[0.045] py-3.5 pl-12 pr-12 text-sm font-medium text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-fuchsia-400/70 focus:bg-white/[0.07] focus:ring-4 focus:ring-fuchsia-500/10"
                  />

                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                    class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <svg
                      v-if="!showPassword"
                      class="h-[18px] w-[18px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.7"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>

                    <svg
                      v-else
                      class="h-[18px] w-[18px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.7"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path
                        d="M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a13 13 0 0 1-3 3.8M6.2 6.2A13 13 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 3.8-.7"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                :disabled="loading"
                class="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-violet-950/40 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-950/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span
                  class="absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0 opacity-0 transition-opacity group-hover:opacity-100"
                ></span>
                <span class="relative">{{ loading ? 'Entrando...' : 'Entrar a LigaPro' }}</span>

                <svg
                  v-if="!loading"
                  class="relative h-4 w-4 transition-transform group-hover:translate-x-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </form>

            <!-- Recuperar contraseña -->
            <form v-else @submit.prevent="handleForgotPassword" class="space-y-5">
              <div class="space-y-2">
                <label
                  for="forgot-email"
                  class="block text-[10px] font-bold uppercase tracking-[.16em] text-slate-300"
                >
                  Correo electrónico registrado
                </label>

                <div class="group relative">
                  <svg
                    class="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 group-focus-within:text-fuchsia-300"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="3" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>

                  <input
                    id="forgot-email"
                    type="email"
                    v-model="forgotEmail"
                    required
                    autocomplete="email"
                    placeholder="correo@ejemplo.com"
                    class="w-full rounded-xl border border-white/10 bg-white/[0.045] py-3.5 pl-12 pr-4 text-sm font-medium text-white outline-none transition-all placeholder:text-slate-600 focus:border-fuchsia-400/70 focus:ring-4 focus:ring-fuchsia-500/10"
                  />
                </div>
              </div>

              <button
                type="submit"
                :disabled="loading"
                class="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-violet-950/30 transition-all hover:-translate-y-0.5 disabled:opacity-50"
              >
                {{ loading ? 'Enviando...' : 'Enviar enlace de recuperación' }}
              </button>

              <button
                type="button"
                @click="changeView('login')"
                class="w-full rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-xs font-bold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
              >
                Volver a iniciar sesión
              </button>
            </form>

            <!-- Verificación de correo -->
            <div
              v-if="needsVerification"
              class="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-4"
            >
              <p class="text-xs font-semibold leading-5 text-amber-100">
                Tu correo electrónico aún no ha sido verificado.
              </p>

              <button
                type="button"
                @click="resendVerification"
                :disabled="resending"
                class="mt-3 w-full rounded-lg border border-amber-300/20 bg-amber-300/10 px-3 py-2.5 text-xs font-bold text-amber-100 transition-colors hover:bg-amber-300/15 disabled:opacity-50"
              >
                {{ resending ? 'Enviando...' : 'Reenviar verificación' }}
              </button>

              <p v-if="resendMessage" class="mt-2 text-xs font-semibold text-emerald-300">
                {{ resendMessage }}
              </p>
            </div>

            <!-- Mensajes -->
            <p
              v-if="successMessage"
              role="status"
              class="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-center text-xs font-semibold leading-5 text-emerald-300"
            >
              {{ successMessage }}
            </p>

            <p
              v-if="errorMessage"
              role="alert"
              class="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-center text-xs font-semibold leading-5 text-rose-300"
            >
              {{ errorMessage }}
            </p>

            <!-- Registro -->
            <div
              v-if="viewMode === 'login'"
              class="mt-8 border-t border-white/[0.09] pt-6 text-center"
            >
              <p class="text-xs text-slate-500">
                ¿Todavía no tienes una cuenta?
                <router-link
                  to="/register"
                  class="ml-1 font-bold text-fuchsia-300 transition-colors hover:text-fuchsia-200"
                >
                  Crear cuenta
                </router-link>
              </p>
            </div>

            <p
              class="mt-8 text-center text-[9px] font-medium uppercase tracking-[.2em] text-slate-600 lg:hidden"
            >
              © LigaPro · Football analytics
            </p>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()
const viewMode = ref<'login' | 'forgot-password'>('login')

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const forgotEmail = ref('')

const errorMessage = ref('')
const successMessage = ref('')
const resendMessage = ref('')
const loading = ref(false)
const resending = ref(false)
const needsVerification = ref(false)

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement | null
  if (target) target.style.display = 'none'
}

const changeView = (mode: 'login' | 'forgot-password') => {
  viewMode.value = mode
  errorMessage.value = ''
  successMessage.value = ''
}

const handleLogin = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  needsVerification.value = false

  try {
    const response = await api.post('/login', {
      email: email.value,
      password: password.value,
    })

    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')

    localStorage.setItem('auth_token', response.data.access_token)
    localStorage.setItem('user', JSON.stringify(response.data.user))

    const user = response.data.user

    if (user.role === 'admin') {
      router.push('/leagues')
    } else {
      router.push('/explorer')
    }
  } catch (error: any) {
    const status = error.response?.status
    const data = error.response?.data

    if (status === 403 && data?.email_verified === false) {
      needsVerification.value = true
      errorMessage.value = data.message
    } else {
      errorMessage.value = data?.message || 'Credenciales incorrectas o error de conexión'
    }
  } finally {
    loading.value = false
  }
}

const handleForgotPassword = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const response = await api.post('/forgot-password', {
      email: forgotEmail.value,
    })

    successMessage.value = response.data?.message || 'Enlace enviado. Revisa tu bandeja de entrada.'
  } catch (error: any) {
    const data = error.response?.data

    if (data?.errors?.email) {
      errorMessage.value = data.errors.email[0]
    } else {
      errorMessage.value = data?.message || 'No se pudo procesar la solicitud. Verifica el correo.'
    }
  } finally {
    loading.value = false
  }
}

const resendVerification = async () => {
  resending.value = true
  resendMessage.value = ''

  try {
    await api.post('/email/resend', {
      email: email.value,
    })

    resendMessage.value = 'Correo de verificación reenviado. Revisa tu bandeja.'
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'No se pudo reenviar el correo.'
  } finally {
    resending.value = false
  }
}
</script>

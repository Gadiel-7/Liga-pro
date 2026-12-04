<template>
  <main class="register-page">
    <div class="ambient ambient-one"></div>
    <div class="ambient ambient-two"></div>
    <div class="grid-overlay"></div>

    <div class="register-shell">
      <!-- Panel de identidad -->
      <aside class="brand-panel">
        <div class="brand-lockup">
          <div class="brand-logo">
            <img src="../assets/logo.png" alt="LigaPro" @error="handleImageError" />
          </div>
          <div>
            <p class="brand-name">Liga<span>Pro</span></p>
            <p class="brand-caption">FOOTBALL ANALYTICS</p>
          </div>
        </div>

        <div class="brand-content">
          <div class="eyebrow">
            <span class="status-dot"></span>
            TU LIGA, TUS ESTADÍSTICAS
          </div>

          <h1>
            Forma parte<br />
            del juego.<br />
            <span>Haz historia.</span>
          </h1>

          <p class="brand-description">
            Crea tu cuenta y vive cada competición desde otra perspectiva. Sigue equipos, consulta
            resultados y descubre lo que cuentan los números.
          </p>

          <div class="feature-list">
            <div class="feature-item">
              <span class="feature-icon">↗</span>
              <div>
                <strong>Rendimiento en detalle</strong>
                <small>Estadísticas y evolución de los equipos</small>
              </div>
            </div>
            <div class="feature-item">
              <span class="feature-icon">◎</span>
              <div>
                <strong>Todo en un solo lugar</strong>
                <small>Competiciones, jornadas y resultados</small>
              </div>
            </div>
          </div>
        </div>

        <div class="brand-footer">
          <span>ANÁLISIS · COMPETICIÓN · ESTADÍSTICAS</span>
          <span>© LigaPro</span>
        </div>
      </aside>

      <!-- Formulario -->
      <section class="form-panel">
        <div class="mobile-brand">
          <div class="brand-logo">
            <img src="../assets/logo.png" alt="LigaPro" @error="handleImageError" />
          </div>
          <div>
            <p class="brand-name">Liga<span>Pro</span></p>
            <p class="brand-caption">FOOTBALL ANALYTICS</p>
          </div>
        </div>

        <div class="form-content">
          <template v-if="!registered">
            <div class="form-heading">
              <p class="section-kicker">ÚNETE A LIGAPRO</p>
              <h2>Crea tu cuenta</h2>
              <p class="form-subtitle">
                Completa tus datos para comenzar tu experiencia deportiva.
              </p>
            </div>

            <form @submit.prevent="handleRegister" class="register-form">
              <div class="field">
                <label for="register-name">Nombre completo</label>
                <div class="input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4"></circle>
                    <path d="M5 21v-2a7 7 0 0 1 14 0v2"></path>
                  </svg>
                  <input
                    id="register-name"
                    v-model="name"
                    type="text"
                    required
                    autocomplete="name"
                    placeholder="Tu nombre completo"
                  />
                </div>
              </div>

              <div class="field">
                <label for="register-email">Correo electrónico</label>
                <div class="input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="3"></rect>
                    <path d="m4 7 8 6 8-6"></path>
                  </svg>
                  <input
                    id="register-email"
                    v-model="email"
                    type="email"
                    required
                    autocomplete="email"
                    placeholder="correo@ejemplo.com"
                  />
                </div>
              </div>

              <div class="field">
                <label for="register-password">Contraseña</label>
                <div class="input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="4" y="10" width="16" height="11" rx="2.5"></rect>
                    <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
                  </svg>
                  <input
                    id="register-password"
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    minlength="6"
                    autocomplete="new-password"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <button
                    class="password-toggle"
                    type="button"
                    @click="showPassword = !showPassword"
                    :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  >
                    <svg v-if="!showPassword" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"></path>
                      <path
                        d="M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a13 13 0 0 1-3 3.8M6.2 6.2A13 13 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 3.8-.7"
                      ></path>
                    </svg>
                  </button>
                </div>
                <small class="field-hint">Utiliza al menos 6 caracteres.</small>
              </div>

              <div class="field">
                <label for="register-role">Tipo de cuenta</label>
                <div class="input-wrap select-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="10" cy="7" r="4"></circle>
                    <path d="M20 8v6m3-3h-6"></path>
                  </svg>
                  <select id="register-role" v-model="role" required>
                    <option value="aficionado">Aficionado</option>
                    <option value="admin">Administrador</option>
                  </select>
                  <span class="select-chevron">⌄</span>
                </div>
                <small class="field-hint">
                  Selecciona el perfil que corresponda a tu cuenta.
                </small>
              </div>

              <p v-if="errorMessage" class="feedback error-feedback" role="alert">
                {{ errorMessage }}
              </p>

              <button type="submit" class="submit-button" :disabled="loading">
                <span>{{ loading ? 'Creando tu cuenta...' : 'Crear cuenta' }}</span>
                <svg v-if="!loading" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7"></path>
                </svg>
                <span v-else class="spinner"></span>
              </button>
            </form>

            <p class="login-prompt">
              ¿Ya tienes una cuenta?
              <router-link to="/login">Inicia sesión</router-link>
            </p>
          </template>

          <!-- Confirmación después del registro -->
          <div v-else class="success-state">
            <div class="success-symbol">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="3"></rect>
                <path d="m4 7 8 6 8-6"></path>
                <path d="m8.5 15 2 2 5-5"></path>
              </svg>
            </div>
            <p class="section-kicker">UN PASO MÁS</p>
            <h2>¡Cuenta creada!</h2>
            <p class="success-copy">
              Hemos enviado un enlace de confirmación a
              <strong>{{ email }}</strong
              >.
            </p>
            <div class="success-note">
              Revisa tu bandeja de entrada o la carpeta de spam para verificar tu cuenta antes de
              iniciar sesión.
            </div>
            <router-link to="/login" class="submit-button success-link">
              <span>Ir a iniciar sesión</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7"></path>
              </svg>
            </router-link>
          </div>

          <div class="form-footer">
            <span class="footer-lock">◇</span>
            Tu experiencia deportiva comienza aquí
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import api from '../services/api'

const name = ref('')
const email = ref('')
const password = ref('')
const role = ref('aficionado')
const errorMessage = ref('')
const registered = ref(false)
const loading = ref(false)
const showPassword = ref(false)

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
}

const handleRegister = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    await api.post('/register', {
      name: name.value,
      email: email.value,
      password: password.value,
      role: role.value,
    })

    registered.value = true
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    if (error.response?.data?.errors) {
      const errors = error.response.data.errors
      const firstKey = Object.keys(errors)[0]
      errorMessage.value = firstKey ? errors[firstKey][0] : 'Error de validación.'
    } else {
      errorMessage.value = error.response?.data?.message || 'Error al registrarse.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-page {
  --bg: #070611;
  --panel: #100d1d;
  --purple: #8b5cf6;
  --purple-light: #c4b5fd;
  --pink: #e879f9;
  position: relative;
  isolation: isolate;
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 32px;
  background: var(--bg);
  color: #f8fafc;
  font-family:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    sans-serif;
}

.ambient,
.grid-overlay {
  position: absolute;
  pointer-events: none;
  z-index: -1;
}

.ambient {
  width: 480px;
  height: 480px;
  border-radius: 50%;
  filter: blur(110px);
}

.ambient-one {
  top: -230px;
  left: -150px;
  background: rgba(124, 58, 237, 0.24);
}

.ambient-two {
  right: -180px;
  bottom: -260px;
  background: rgba(192, 38, 211, 0.17);
}

.grid-overlay {
  inset: 0;
  opacity: 0.12;
  background-image:
    linear-gradient(rgba(167, 139, 250, 0.22) 1px, transparent 1px),
    linear-gradient(90deg, rgba(167, 139, 250, 0.22) 1px, transparent 1px);
  background-size: 54px 54px;
  mask-image: radial-gradient(ellipse at center, #000 10%, transparent 78%);
}

.register-shell {
  display: grid;
  width: 100%;
  max-width: 1160px;
  min-height: 730px;
  grid-template-columns: 1fr 0.92fr;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 30px;
  background: rgba(16, 13, 29, 0.88);
  box-shadow: 0 35px 120px -45px rgba(124, 58, 237, 0.55);
  backdrop-filter: blur(24px);
}

.brand-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  padding: 46px 48px 32px;
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  background:
    radial-gradient(circle at 90% 20%, rgba(168, 85, 247, 0.17), transparent 34%),
    linear-gradient(145deg, #21113b 0%, #171027 48%, #0d0b17 100%);
}

.brand-panel::before,
.brand-panel::after {
  position: absolute;
  right: -115px;
  top: 120px;
  width: 360px;
  height: 360px;
  border: 1px solid rgba(196, 181, 253, 0.11);
  border-radius: 50%;
  content: '';
}

.brand-panel::after {
  right: -65px;
  top: 170px;
  width: 260px;
  height: 260px;
  border-color: rgba(232, 121, 249, 0.12);
}

.brand-lockup,
.mobile-brand {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 13px;
}

.brand-logo {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  place-items: center;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.brand-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.brand-name {
  margin: 0;
  color: #fff;
  font-size: 19px;
  font-weight: 900;
  letter-spacing: -0.7px;
}

.brand-name span {
  color: var(--pink);
}

.brand-caption {
  margin: 3px 0 0;
  color: rgba(221, 214, 254, 0.58);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 2px;
}

.brand-content {
  position: relative;
  z-index: 1;
  max-width: 460px;
  padding: 55px 0;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 9px 13px;
  border: 1px solid rgba(196, 181, 253, 0.2);
  border-radius: 999px;
  background: rgba(196, 181, 253, 0.07);
  color: #ddd6fe;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.8px;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #e879f9;
  box-shadow: 0 0 12px #e879f9;
}

.brand-content h1 {
  margin: 27px 0 0;
  color: #fff;
  font-size: clamp(42px, 5vw, 57px);
  font-weight: 950;
  line-height: 1.04;
  letter-spacing: -2.7px;
}

.brand-content h1 span {
  background: linear-gradient(90deg, #c4b5fd, #e879f9, #a78bfa);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

.brand-description {
  max-width: 400px;
  margin: 22px 0 0;
  color: rgba(226, 232, 240, 0.65);
  font-size: 13px;
  line-height: 1.9;
}

.feature-list {
  display: grid;
  gap: 17px;
  margin-top: 37px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 13px;
}

.feature-icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border: 1px solid rgba(196, 181, 253, 0.17);
  border-radius: 12px;
  background: rgba(167, 139, 250, 0.1);
  color: #d8b4fe;
  font-size: 21px;
}

.feature-item strong,
.feature-item small {
  display: block;
}

.feature-item strong {
  color: rgba(255, 255, 255, 0.92);
  font-size: 12px;
  font-weight: 800;
}

.feature-item small {
  margin-top: 4px;
  color: rgba(203, 213, 225, 0.5);
  font-size: 10px;
}

.brand-footer {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  gap: 15px;
  color: rgba(203, 213, 225, 0.42);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 1.2px;
}

.form-panel {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 52px clamp(28px, 5vw, 65px);
  background: rgba(13, 11, 23, 0.54);
}

.form-panel::before {
  position: absolute;
  top: -100px;
  right: -100px;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: rgba(124, 58, 237, 0.1);
  content: '';
  filter: blur(75px);
  pointer-events: none;
}

.form-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 390px;
}

.mobile-brand {
  display: none;
  margin-bottom: 38px;
}

.section-kicker {
  margin: 0 0 12px;
  color: #d8b4fe;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 2.2px;
}

.form-heading h2,
.success-state h2 {
  margin: 0;
  color: #fff;
  font-size: 34px;
  font-weight: 900;
  letter-spacing: -1.5px;
}

.form-subtitle {
  margin: 12px 0 0;
  color: #9290a3;
  font-size: 12px;
  line-height: 1.8;
}

.register-form {
  display: grid;
  gap: 18px;
  margin-top: 30px;
}

.field label {
  display: block;
  margin-bottom: 8px;
  color: #d1cfdd;
  font-size: 9px;
  font-weight: 850;
  letter-spacing: 1.35px;
  text-transform: uppercase;
}

.input-wrap {
  position: relative;
}

.input-wrap > svg {
  position: absolute;
  top: 50%;
  left: 15px;
  width: 17px;
  height: 17px;
  transform: translateY(-50%);
  fill: none;
  stroke: #777386;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
  transition: stroke 0.2s ease;
}

.input-wrap:focus-within > svg {
  stroke: #d8b4fe;
}

.input-wrap input,
.input-wrap select {
  box-sizing: border-box;
  width: 100%;
  min-height: 48px;
  padding: 0 43px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  outline: none;
  background: rgba(255, 255, 255, 0.045);
  color: #f8fafc;
  font-family: inherit;
  font-size: 12px;
  font-weight: 550;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.input-wrap input::placeholder {
  color: #696679;
  font-weight: 450;
}

.input-wrap input:hover,
.input-wrap select:hover {
  border-color: rgba(255, 255, 255, 0.2);
}

.input-wrap input:focus,
.input-wrap select:focus {
  border-color: rgba(192, 132, 252, 0.8);
  background: rgba(255, 255, 255, 0.065);
  box-shadow: 0 0 0 4px rgba(168, 85, 247, 0.12);
}

.input-wrap input:-webkit-autofill,
.input-wrap input:-webkit-autofill:hover,
.input-wrap input:-webkit-autofill:focus {
  -webkit-text-fill-color: #f8fafc;
  -webkit-box-shadow: 0 0 0 1000px #171326 inset;
  transition: background-color 9999s ease-in-out 0s;
}

.password-toggle {
  position: absolute;
  top: 50%;
  right: 9px;
  display: grid;
  width: 32px;
  height: 32px;
  transform: translateY(-50%);
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #777386;
  cursor: pointer;
}

.password-toggle:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #e9d5ff;
}

.password-toggle svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.select-wrap select {
  appearance: none;
  cursor: pointer;
}

.select-wrap select option {
  background: #171326;
  color: #f8fafc;
}

.select-chevron {
  position: absolute;
  top: 8px;
  right: 16px;
  color: #918ba5;
  font-size: 20px;
  pointer-events: none;
}

.field-hint {
  display: block;
  margin: 7px 0 0 2px;
  color: #777386;
  font-size: 9px;
}

.submit-button {
  position: relative;
  display: flex;
  width: 100%;
  min-height: 49px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 4px;
  padding: 0 18px;
  overflow: hidden;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(105deg, #6d28d9, #9333ea 55%, #c026d3);
  box-shadow: 0 9px 25px rgba(124, 58, 237, 0.25);
  color: white;
  font-family: inherit;
  font-size: 12px;
  font-weight: 850;
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    opacity 0.2s ease;
}

.submit-button::before {
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.18), transparent 75%);
  content: '';
  opacity: 0;
  transition: opacity 0.2s ease;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 13px 30px rgba(168, 85, 247, 0.32);
}

.submit-button:hover::before {
  opacity: 1;
}

.submit-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.submit-button svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.spinner {
  width: 15px;
  height: 15px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.feedback {
  margin: -2px 0 0;
  padding: 11px 13px;
  border-radius: 10px;
  font-size: 11px;
  line-height: 1.6;
}

.error-feedback {
  border: 1px solid rgba(251, 113, 133, 0.2);
  background: rgba(244, 63, 94, 0.08);
  color: #fda4af;
}

.login-prompt {
  margin: 24px 0 0;
  padding-top: 21px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  color: #858194;
  font-size: 11px;
  text-align: center;
}

.login-prompt a {
  margin-left: 4px;
  color: #d8b4fe;
  font-weight: 800;
  text-decoration: none;
}

.login-prompt a:hover {
  color: #f0abfc;
  text-decoration: underline;
}

.form-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 32px;
  color: #656174;
  font-size: 9px;
  letter-spacing: 0.25px;
}

.footer-lock {
  color: #b794f6;
  font-size: 15px;
}

.success-state {
  text-align: center;
}

.success-symbol {
  display: grid;
  width: 76px;
  height: 76px;
  margin: 0 auto 25px;
  place-items: center;
  border: 1px solid rgba(192, 132, 252, 0.25);
  border-radius: 24px;
  background: linear-gradient(145deg, rgba(139, 92, 246, 0.2), rgba(217, 70, 239, 0.1));
  box-shadow: 0 15px 45px rgba(124, 58, 237, 0.15);
}

.success-symbol svg {
  width: 34px;
  height: 34px;
  fill: none;
  stroke: #e9d5ff;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.success-state h2 {
  font-size: 32px;
}

.success-copy {
  margin: 14px 0 0;
  color: #aaa6b8;
  font-size: 12px;
  line-height: 1.8;
}

.success-copy strong {
  display: block;
  margin-top: 5px;
  color: #e9d5ff;
  overflow-wrap: anywhere;
}

.success-note {
  margin-top: 22px;
  padding: 15px;
  border: 1px solid rgba(196, 181, 253, 0.14);
  border-radius: 12px;
  background: rgba(167, 139, 250, 0.07);
  color: #aaa6b8;
  font-size: 11px;
  line-height: 1.8;
}

.success-link {
  margin-top: 25px;
}

@media (max-width: 900px) {
  .register-page {
    padding: 22px;
  }

  .register-shell {
    max-width: 560px;
    min-height: auto;
    grid-template-columns: 1fr;
  }

  .brand-panel {
    display: none;
  }

  .form-panel {
    min-height: 700px;
    padding: 45px 38px;
  }

  .mobile-brand {
    display: flex;
  }
}

@media (max-width: 520px) {
  .register-page {
    align-items: flex-start;
    padding: 12px;
  }

  .register-shell {
    border-radius: 22px;
  }

  .form-panel {
    min-height: 0;
    padding: 28px 22px 25px;
  }

  .mobile-brand {
    margin-bottom: 32px;
  }

  .form-heading h2 {
    font-size: 30px;
  }

  .register-form {
    gap: 16px;
    margin-top: 25px;
  }

  .form-footer {
    margin-top: 26px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>

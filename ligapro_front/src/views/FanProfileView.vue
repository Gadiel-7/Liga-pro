<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { useFanFollows, type FollowedLeague } from '../composables/useFanFollows'

const router = useRouter()
const {
  followsState,
  syncError,
  fetchFollows,
  toggleFollowLeague,
  toggleFollowTeam,
  toggleFollowPlayer,
} = useFanFollows()

const loading = ref(true)
const saving = ref(false)
const editing = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const profile = ref<Record<string, any>>({
  id: null,
  name: '',
  email: '',
  role: '',
  created_at: '',
})

const form = ref({
  name: '',
  email: '',
})

const initials = computed(() => {
  const n = (profile.value.name || 'AF').trim()
  return n
    .split(/\s+/)
    .slice(0, 2)
    .map((part: string) => part.charAt(0).toUpperCase())
    .join('')
})

const formattedMemberSince = computed(() => {
  if (!profile.value.created_at) return 'No disponible'
  const date = new Date(profile.value.created_at)
  if (Number.isNaN(date.getTime())) return String(profile.value.created_at)
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

const getLeagueLogoUrl = (league: FollowedLeague): string => {
  const rawPath = league.logo || league.shield_url || ''
  if (!rawPath) return ''
  if (rawPath.startsWith('http://') || rawPath.startsWith('https://')) {
    if (rawPath.startsWith('http://localhost/storage')) {
      return rawPath.replace('http://localhost', 'http://localhost:8000')
    }
    return rawPath
  }
  return `http://localhost:8000/storage/${rawPath}`
}

const openLeagueFromProfile = (leagueId: number | string) => {
  router.push({
    path: `/aficionado/leagues/${leagueId}`,
    query: { from: 'profile' },
  })
}

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement | null
  if (target) target.style.display = 'none'
}

const toggleEdit = () => {
  editing.value = !editing.value
  errorMsg.value = ''
  successMsg.value = ''
  form.value.name = profile.value.name
  form.value.email = profile.value.email
}

const syncUserData = (userData: Record<string, any>) => {
  profile.value = {
    ...profile.value,
    ...userData,
    name: userData.name ?? userData.nombre ?? '',
    email: userData.email ?? userData.correo ?? '',
    role: userData.role ?? userData.rol ?? 'aficionado',
  }
  form.value.name = profile.value.name
  form.value.email = profile.value.email

  try {
    const existingRaw = localStorage.getItem('user')
    const existing = existingRaw ? JSON.parse(existingRaw) : {}
    localStorage.setItem('user', JSON.stringify({ ...existing, ...profile.value }))
  } catch {
    // Ignorar errores de almacenamiento local
  }
}

const fetchProfile = async () => {
  try {
    loading.value = true
    errorMsg.value = ''

    const res = await api.get('/user/profile')
    const data = res.data?.user || res.data?.data || res.data

    if (data && typeof data === 'object') {
      syncUserData(data)
    }
  } catch (error: any) {
    errorMsg.value =
      error?.response?.data?.message || 'No se pudo cargar la información real del perfil.'
    console.error('Error al obtener perfil:', error)
  } finally {
    loading.value = false
  }
}

const saveProfile = async () => {
  try {
    saving.value = true
    errorMsg.value = ''
    successMsg.value = ''

    const res = await api.put('/user/profile', {
      name: form.value.name,
      email: form.value.email,
    })

    const updated = res.data?.user || res.data?.data || res.data || {}
    syncUserData({
      ...profile.value,
      ...updated,
      name: updated.name ?? form.value.name,
      email: updated.email ?? form.value.email,
    })
    editing.value = false
    successMsg.value = res.data?.message || 'Perfil actualizado correctamente.'
  } catch (error: any) {
    errorMsg.value = error?.response?.data?.message || 'Error al guardar los cambios del perfil.'
    console.error('Error al actualizar perfil:', error)
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchProfile()
  fetchFollows()
})
</script>

<template>
  <div
    class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-6 lg:p-10 pb-24"
  >
    <div class="max-w-3xl mx-auto space-y-6">
      <div class="flex items-center justify-between gap-4">
        <button
          type="button"
          @click="router.push('/explorer')"
          class="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-2 cursor-pointer"
        >
          &larr; Volver al explorador
        </button>

        <button
          v-if="!loading"
          type="button"
          @click="toggleEdit"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
        >
          {{ editing ? 'Cancelar' : 'Editar datos' }}
        </button>
      </div>

      <div
        v-if="errorMsg || syncError"
        class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold"
      >
        {{ errorMsg || syncError }}
      </div>

      <div
        v-if="successMsg"
        class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold"
      >
        {{ successMsg }}
      </div>

      <div
        v-if="loading"
        class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-sm"
      >
        Cargando datos del perfil...
      </div>

      <template v-else>
        <!-- Cabecera -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left"
        >
          <div
            class="w-20 h-20 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-2xl font-black text-indigo-500 dark:text-indigo-400 shrink-0"
          >
            {{ initials }}
          </div>
          <div class="space-y-1">
            <h1 class="text-2xl sm:text-3xl font-black tracking-tight">
              {{ profile.name || 'Sin nombre' }}
            </h1>
            <p class="text-sm text-slate-500 dark:text-slate-400">
              {{ profile.email || 'Sin correo registrado' }}
            </p>
          </div>
        </div>

        <!-- Información de la cuenta -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm"
        >
          <h2
            class="text-xs font-black uppercase tracking-wider text-indigo-500 dark:text-indigo-400 mb-5"
          >
            Información de la Cuenta
          </h2>

          <form v-if="editing" @submit.prevent="saveProfile" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Nombre completo</label>
              <input
                v-model="form.name"
                type="text"
                required
                class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">
                Correo electrónico
              </label>
              <input
                v-model="form.email"
                type="email"
                required
                class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div class="pt-2 flex items-center gap-3">
              <button
                type="submit"
                :disabled="saving"
                class="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {{ saving ? 'Guardando...' : 'Guardar cambios' }}
              </button>
            </div>
          </form>

          <dl v-else class="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            <div class="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt class="text-slate-500 dark:text-slate-400 font-medium">Nombre</dt>
              <dd class="font-bold">{{ profile.name || 'No disponible' }}</dd>
            </div>
            <div class="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt class="text-slate-500 dark:text-slate-400 font-medium">Correo electrónico</dt>
              <dd class="font-bold">{{ profile.email || 'No disponible' }}</dd>
            </div>
            <div class="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt class="text-slate-500 dark:text-slate-400 font-medium">Registro</dt>
              <dd class="font-bold">{{ formattedMemberSince }}</dd>
            </div>
          </dl>
        </div>

        <!-- Elementos Seguidos -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
        >
          <h2
            class="text-xs font-black uppercase tracking-wider text-indigo-500 dark:text-indigo-400"
          >
            Siguiendo
          </h2>

          <!-- Ligas (solo logotipo discreto con acceso directo) -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold">Ligas</h3>
              <span class="text-xs font-bold text-slate-400">
                {{ followsState.leagues.length }}
              </span>
            </div>
            <p
              v-if="followsState.leagues.length === 0"
              class="text-xs text-slate-400 bg-slate-50 dark:bg-slate-950/50 rounded-2xl p-4"
            >
              Aún no sigues ninguna liga. Toca la estrella en una liga para seguirla.
            </p>
            <div v-else class="flex flex-wrap gap-3">
              <div
                v-for="league in followsState.leagues"
                :key="league.id"
                class="relative inline-flex items-center justify-center p-2 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800"
              >
                <button
                  type="button"
                  @click="openLeagueFromProfile(league.id)"
                  class="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden hover:border-indigo-500 transition-colors cursor-pointer"
                  title="Ir a la liga"
                >
                  <img
                    v-if="getLeagueLogoUrl(league)"
                    :src="getLeagueLogoUrl(league)"
                    alt=""
                    class="w-full h-full object-cover"
                    @error="handleImageError"
                  />
                  <span v-else class="text-sm">🏆</span>
                </button>
                <button
                  type="button"
                  @click.stop="toggleFollowLeague(league)"
                  class="ml-1.5 text-amber-400 text-sm leading-none cursor-pointer"
                  title="Dejar de seguir"
                >
                  ★
                </button>
              </div>
            </div>
          </div>

          <!-- Equipos -->
          <div class="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold">Equipos</h3>
              <span class="text-xs font-bold text-slate-400">
                {{ followsState.teams.length }}
              </span>
            </div>
            <p
              v-if="followsState.teams.length === 0"
              class="text-xs text-slate-400 bg-slate-50 dark:bg-slate-950/50 rounded-2xl p-4"
            >
              Aún no sigues ningún equipo. Toca la estrella en un equipo para seguirlo.
            </p>
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                v-for="team in followsState.teams"
                :key="team.id"
                class="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800"
              >
                <button
                  type="button"
                  @click="router.push(`/aficionado/teams/${team.id}`)"
                  class="text-left min-w-0 hover:text-indigo-500 transition-colors cursor-pointer"
                >
                  <p class="font-bold text-xs sm:text-sm truncate">{{ team.name }}</p>
                  <p v-if="team.leagueName" class="text-[11px] text-slate-400 truncate">
                    {{ team.leagueName }}
                  </p>
                </button>
                <button
                  type="button"
                  @click="toggleFollowTeam(team)"
                  class="text-amber-400 text-base pl-2 cursor-pointer"
                  title="Dejar de seguir"
                >
                  ★
                </button>
              </div>
            </div>
          </div>

          <!-- Jugadores -->
          <div class="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold">Jugadores</h3>
              <span class="text-xs font-bold text-slate-400">
                {{ followsState.players.length }}
              </span>
            </div>
            <p
              v-if="followsState.players.length === 0"
              class="text-xs text-slate-400 bg-slate-50 dark:bg-slate-950/50 rounded-2xl p-4"
            >
              Aún no sigues ningún jugador. Toca la estrella en un jugador para seguirlo.
            </p>
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                v-for="player in followsState.players"
                :key="player.id"
                class="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800"
              >
                <div class="min-w-0">
                  <p class="font-bold text-xs sm:text-sm truncate">{{ player.name }}</p>
                  <p class="text-[11px] text-slate-400 truncate">
                    {{
                      [player.teamName, player.position].filter(Boolean).join(' · ') || 'Jugador'
                    }}
                  </p>
                </div>
                <button
                  type="button"
                  @click="toggleFollowPlayer(player)"
                  class="text-amber-400 text-base pl-2 cursor-pointer"
                  title="Dejar de seguir"
                >
                  ★
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

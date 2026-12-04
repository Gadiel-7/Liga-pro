<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full text-[#0F172A]">
    <!-- ENCABEZADO DE LA SECCIÓN -->
    <div
      class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200"
    >
      <div>
        <h2 class="text-2xl font-bold text-[#0F172A] tracking-tight">Calendario de Partidos</h2>
        <p class="text-[#64748B] text-sm mt-1">
          Registra encuentros individuales o genera el rol completo desde la Jornada 1. Haz clic en
          un equipo para ver su perfil.
        </p>
      </div>

      <!-- BOTONES DE ACCIÓN PRINCIPAL -->
      <div class="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          @click="openManualMatchModal"
          class="inline-flex items-center justify-center gap-2 bg-white text-[#A855F7] font-semibold px-4 py-2.5 rounded-xl border border-purple-200 hover:bg-purple-50 hover:border-[#A855F7] transition-colors text-sm shrink-0 cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="12" x2="12" y1="5" y2="19" />
            <line x1="5" x2="19" y1="12" y2="12" />
          </svg>
          <span>Registrar Partido Manual</span>
        </button>

        <button
          type="button"
          @click="generateMatches"
          :disabled="generating"
          class="inline-flex items-center justify-center gap-2 bg-[#A855F7] text-white font-semibold px-5 py-2.5 rounded-xl shadow-xs hover:bg-[#9333EA] transition-colors text-sm shrink-0 cursor-pointer disabled:opacity-50"
        >
          <span
            v-if="generating"
            class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          ></span>
          <span>{{ generating ? 'Generando...' : 'Generar Rol Completo (Desde J1)' }}</span>
        </button>
      </div>
    </div>

    <!-- ESTADO DE CARGA -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20">
      <div
        class="w-9 h-9 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
      ></div>
      <p class="mt-3 text-[#64748B] font-medium text-sm">Cargando calendario del torneo...</p>
    </div>

    <!-- ESTADO VACÍO -->
    <div
      v-else-if="matchesByRound.length === 0"
      class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-14 text-center shadow-xs"
    >
      <h3 class="text-lg font-bold text-[#0F172A] mb-1.5">Aún no hay partidos programados</h3>
      <p class="text-[#64748B] text-sm max-w-md mx-auto">
        Comienza registrando encuentros manualmente o genera todo el rol automático desde la Jornada
        1.
      </p>
    </div>

    <!-- LISTADO DE JORNADAS Y PARTIDOS -->
    <div v-else class="space-y-6">
      <div
        v-for="(round, index) in matchesByRound"
        :key="index"
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 shadow-xs"
      >
        <!-- Encabezado de la Jornada -->
        <div
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3.5 border-b border-slate-200"
        >
          <div class="flex items-center gap-3">
            <span
              class="w-8 h-8 rounded-lg bg-white border border-purple-200 flex items-center justify-center text-[#A855F7] font-bold text-xs"
            >
              #{{ round.jornada || index + 1 }}
            </span>
            <h3 class="font-bold text-[#0F172A] text-base tracking-tight">
              Jornada {{ round.jornada || index + 1 }}
            </h3>
          </div>

          <div class="flex items-center gap-2.5 flex-wrap">
            <span
              v-if="round.restingTeam"
              class="px-3 py-1 rounded-full bg-amber-50 text-[#CA8A04] text-xs font-semibold border border-amber-200"
            >
              Descansa: {{ round.restingTeam.name }}
            </span>

            <span
              class="px-3 py-1 rounded-full bg-white border border-slate-200 text-[#64748B] text-xs font-semibold"
            >
              {{ round.matches?.length ?? 0 }} partidos
            </span>
          </div>
        </div>

        <!-- Grid de Partidos -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="match in round.matches || []"
            :key="match.id"
            class="bg-[#FFFFFF] border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3.5 hover:border-purple-300 transition-colors shadow-2xs"
          >
            <div class="flex items-center justify-between gap-2.5">
              <!-- Equipo Local (clic para ir a su perfil) -->
              <button
                type="button"
                @click="goToTeamProfile(getTeamId(match, 'a'))"
                :disabled="!getTeamId(match, 'a')"
                class="flex items-center gap-2.5 flex-1 justify-end overflow-hidden text-right group cursor-pointer disabled:cursor-default"
                :title="getTeamId(match, 'a') ? 'Ver perfil del equipo local' : ''"
              >
                <span
                  class="font-semibold text-[#0F172A] truncate text-sm group-hover:text-[#A855F7] transition-colors"
                >
                  {{ match.team_a?.name || match.team_a?.nombre || match.teamA?.name || 'Local' }}
                </span>
                <div
                  class="w-9 h-9 rounded-xl bg-[#F8FAFC] border border-slate-200 group-hover:border-[#A855F7] flex items-center justify-center font-bold text-xs text-[#A855F7] shrink-0 overflow-hidden transition-colors"
                >
                  <img
                    v-if="match.team_a?.logo || match.teamA?.logo"
                    :src="getImageUrl(match.team_a?.logo || match.teamA?.logo)"
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else>{{
                    (match.team_a?.name || match.team_a?.nombre || match.teamA?.name || 'L')
                      .charAt(0)
                      .toUpperCase()
                  }}</span>
                </div>
              </button>

              <!-- Marcador o VS -->
              <div
                class="px-3 py-1 bg-[#F8FAFC] border border-slate-200 rounded-lg text-xs font-bold text-[#0F172A] shrink-0"
              >
                <span
                  v-if="match.status === 'completed' || match.status === 'live'"
                  class="tracking-wider text-[#A855F7]"
                >
                  {{ match.score_a }} - {{ match.score_b }}
                </span>
                <span v-else-if="match.status === 'postponed'" class="text-[#CA8A04] tracking-wide">
                  POSPUESTO
                </span>
                <span v-else class="text-[#A855F7] tracking-wider">VS</span>
              </div>

              <!-- Equipo Visitante (clic para ir a su perfil) -->
              <button
                type="button"
                @click="goToTeamProfile(getTeamId(match, 'b'))"
                :disabled="!getTeamId(match, 'b')"
                class="flex items-center gap-2.5 flex-1 justify-start overflow-hidden text-left group cursor-pointer disabled:cursor-default"
                :title="getTeamId(match, 'b') ? 'Ver perfil del equipo visitante' : ''"
              >
                <div
                  class="w-9 h-9 rounded-xl bg-[#F8FAFC] border border-slate-200 group-hover:border-[#A855F7] flex items-center justify-center font-bold text-xs text-[#A855F7] shrink-0 overflow-hidden transition-colors"
                >
                  <img
                    v-if="match.team_b?.logo || match.teamB?.logo"
                    :src="getImageUrl(match.team_b?.logo || match.teamB?.logo)"
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else>{{
                    (match.team_b?.name || match.team_b?.nombre || match.teamB?.name || 'V')
                      .charAt(0)
                      .toUpperCase()
                  }}</span>
                </div>
                <span
                  class="font-semibold text-[#0F172A] truncate text-sm group-hover:text-[#A855F7] transition-colors"
                >
                  {{
                    match.team_b?.name || match.team_b?.nombre || match.teamB?.name || 'Visitante'
                  }}
                </span>
              </button>
            </div>

            <!-- Fila inferior: Sede, Fecha y Botón Editar -->
            <div
              class="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-[#64748B] gap-3"
            >
              <div class="space-y-1 min-w-0">
                <p class="flex items-center gap-1.5 truncate">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-3.5 h-3.5 text-[#64748B] shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span class="truncate">{{ match.location || 'Sede por definir' }}</span>
                </p>
                <p class="flex items-center gap-1.5 truncate">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-3.5 h-3.5 text-[#64748B] shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                    <line x1="16" x2="16" y1="2" y2="6" />
                    <line x1="8" x2="8" y1="2" y2="6" />
                    <line x1="3" x2="21" y1="10" y2="10" />
                  </svg>
                  <span class="truncate">
                    {{ match.date ? new Date(match.date).toLocaleString() : 'Por programar' }}
                  </span>
                </p>
              </div>

              <button
                type="button"
                @click.stop="openEditMatch(match.id)"
                class="bg-[#F8FAFC] hover:bg-[#A855F7] border border-slate-200 hover:border-[#A855F7] text-[#0F172A] hover:text-white font-semibold px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                Editar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: REGISTRAR PARTIDO MANUAL -->
    <div
      v-if="showCreateManualMatchModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
    >
      <div
        class="bg-[#FFFFFF] border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-[#0F172A]"
      >
        <button
          type="button"
          @click="showCreateManualMatchModal = false"
          class="absolute top-5 right-5 text-[#64748B] hover:text-[#0F172A] font-bold text-xl leading-none cursor-pointer"
        >
          &times;
        </button>
        <h3 class="text-xl font-bold mb-1 text-[#0F172A]">Registrar Partido</h3>
        <p class="text-[#64748B] text-xs mb-5">
          Configura un duelo de forma manual; si dejas la jornada vacía se asignará automáticamente.
        </p>

        <form @submit.prevent="storeManualMatch" class="space-y-4">
          <div>
            <label
              class="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
            >
              Equipo Local *
            </label>
            <select
              v-model="manualForm.team_a_id"
              required
              class="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-[#0F172A]"
            >
              <option value="" disabled>Selecciona equipo...</option>
              <option v-for="t in leagueTeams" :key="t.id" :value="t.id">
                {{ t.name || t.nombre }}
              </option>
            </select>
          </div>

          <div>
            <label
              class="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
            >
              Equipo Visitante *
            </label>
            <select
              v-model="manualForm.team_b_id"
              required
              class="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-[#0F172A]"
            >
              <option value="" disabled>Selecciona equipo...</option>
              <option
                v-for="t in leagueTeams.filter((x) => x.id !== manualForm.team_a_id)"
                :key="t.id"
                :value="t.id"
              >
                {{ t.name || t.nombre }}
              </option>
            </select>
          </div>

          <div>
            <label
              class="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
            >
              Número de Jornada (automática si se deja vacía)
            </label>
            <input
              v-model="manualForm.round"
              type="number"
              min="1"
              class="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-[#0F172A]"
              :placeholder="`Sugerida: ${suggestedNextRound}`"
            />
          </div>

          <div>
            <label
              class="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
            >
              Fecha y Hora *
            </label>
            <input
              v-model="manualForm.date"
              type="datetime-local"
              required
              class="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              class="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
            >
              Sede
            </label>
            <input
              v-model="manualForm.location"
              type="text"
              placeholder="Campo Principal"
              class="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-[#0F172A]"
            />
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              @click="showCreateManualMatchModal = false"
              class="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="savingManual"
              class="px-5 py-2 rounded-xl text-xs font-semibold bg-[#A855F7] hover:bg-[#9333EA] text-white cursor-pointer disabled:opacity-50"
            >
              {{ savingManual ? 'Guardando...' : 'Crear Partido' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL DE EDICIÓN DE PARTIDO -->
    <EditMatchModal
      v-if="showEditMatchModal && selectedMatchId"
      :match-id="selectedMatchId"
      @close="showEditMatchModal = false"
      @updated="handleMatchUpdated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'
import EditMatchModal from './components/modals/EditMatchModal.vue'

const STANDINGS_RETURN_KEY = 'ligapro_standings_return'

const route = useRoute()
const router = useRouter()
const props = defineProps<{
  leagueId?: string | number
}>()

const activeLeagueId = computed(() => props.leagueId || route.params.id || route.params.leagueId)

const matches = ref<any[]>([])
const leagueTeams = ref<any[]>([])
const roundsData = ref<any[]>([])
const loading = ref(true)
const generating = ref(false)

const showEditMatchModal = ref(false)
const selectedMatchId = ref<number | null>(null)

const showCreateManualMatchModal = ref(false)
const savingManual = ref(false)
const manualForm = ref<{
  team_a_id: string | number
  team_b_id: string | number
  date: string
  location: string
  round: string | number
}>({
  team_a_id: '',
  team_b_id: '',
  date: '',
  location: 'Campo Principal',
  round: '',
})

const getTeamId = (match: any, side: 'a' | 'b'): number | string | null => {
  if (side === 'a') {
    return match.team_a_id ?? match.teamA?.id ?? match.team_a?.id ?? null
  }
  return match.team_b_id ?? match.teamB?.id ?? match.team_b?.id ?? null
}

const goToTeamProfile = (teamId: number | string | null) => {
  if (!teamId) return
  sessionStorage.setItem(
    STANDINGS_RETURN_KEY,
    JSON.stringify({
      teamId: String(teamId),
      returnTo: route.fullPath,
    }),
  )
  router.push(`/teams/${teamId}`)
}

const suggestedNextRound = computed(() => {
  if (!matches.value.length) return 1

  const rounds = matches.value
    .map((m) => Number(m.round ?? m.jornada ?? 0))
    .filter((n) => !Number.isNaN(n) && n > 0)

  if (!rounds.length) return 1

  const lastRound = Math.max(...rounds)
  const matchesInLastRound = matches.value.filter(
    (m) => Number(m.round ?? m.jornada ?? 0) === lastRound,
  ).length
  const matchesPerRound =
    leagueTeams.value.length >= 2 ? Math.floor(leagueTeams.value.length / 2) : 1

  return matchesInLastRound >= matchesPerRound ? lastRound + 1 : lastRound
})

const openManualMatchModal = () => {
  manualForm.value = {
    team_a_id: '',
    team_b_id: '',
    date: '',
    location: 'Campo Principal',
    round: suggestedNextRound.value,
  }
  showCreateManualMatchModal.value = true
}

const getImageUrl = (logoPath: string | null): string => {
  if (!logoPath) return ''
  if (logoPath.startsWith('http://') || logoPath.startsWith('https://')) {
    if (logoPath.startsWith('http://localhost/storage'))
      return logoPath.replace('http://localhost', 'http://localhost:8000')
    return logoPath
  }
  return `http://localhost:8000/storage/${logoPath}`
}

const fetchLeagueTeams = async () => {
  try {
    if (!activeLeagueId.value) return
    const res = await api.get(`/leagues/${activeLeagueId.value}`)
    const data = res.data
    leagueTeams.value = data.equipos || data.teams || data.liga?.equipos || data.league?.teams || []
  } catch (error) {
    console.error('Error al cargar equipos de la liga:', error)
  }
}

const fetchMatches = async () => {
  try {
    if (!activeLeagueId.value) return
    loading.value = true
    const response = await api.get('/matches', {
      params: { league_id: activeLeagueId.value },
    })

    let allMatches = []
    if (Array.isArray(response.data)) {
      allMatches = response.data
    } else if (response.data.data && Array.isArray(response.data.data)) {
      allMatches = response.data.data
    } else if (response.data.matches && Array.isArray(response.data.matches)) {
      allMatches = response.data.matches
    }

    matches.value = allMatches
    roundsData.value = []
  } catch (error) {
    console.error('Error al cargar partidos:', error)
  } finally {
    loading.value = false
  }
}

const storeManualMatch = async () => {
  try {
    if (!activeLeagueId.value) {
      alert('No se ha detectado el ID de la liga actual.')
      return
    }

    savingManual.value = true
    const parsedRound =
      manualForm.value.round !== '' && manualForm.value.round !== null
        ? Number(manualForm.value.round)
        : null

    await api.post('/matches', {
      league_id: activeLeagueId.value,
      team_a_id: manualForm.value.team_a_id,
      team_b_id: manualForm.value.team_b_id,
      round: parsedRound && parsedRound > 0 ? parsedRound : null,
      date: manualForm.value.date.replace('T', ' ') + ':00',
      location: manualForm.value.location,
      status: 'scheduled',
    })
    showCreateManualMatchModal.value = false
    manualForm.value = {
      team_a_id: '',
      team_b_id: '',
      date: '',
      round: '',
      location: 'Campo Principal',
    }
    await fetchMatches()
  } catch (error: any) {
    alert(error.response?.data?.message || 'Error al registrar partido manual')
  } finally {
    savingManual.value = false
  }
}

const generateMatches = async () => {
  try {
    if (!activeLeagueId.value) {
      alert('No se ha detectado el ID de la liga actual.')
      return
    }

    generating.value = true
    const response = await api.post('/matches/generate', {
      league_id: activeLeagueId.value,
    })

    if (response.data.rounds && Array.isArray(response.data.rounds)) {
      roundsData.value = response.data.rounds
    }

    alert(response.data.message || 'Calendario generado con éxito desde la Jornada 1.')
    await fetchMatches()
  } catch (error: any) {
    const errorMsg =
      error.response?.data?.message ||
      error.response?.data?.errors?.league_id?.[0] ||
      'Error al generar el rol automático.'
    alert(errorMsg)
  } finally {
    generating.value = false
  }
}

const openEditMatch = (matchId: number) => {
  selectedMatchId.value = matchId
  showEditMatchModal.value = true
}

const handleMatchUpdated = async () => {
  showEditMatchModal.value = false
  selectedMatchId.value = null
  await fetchMatches()
}

const matchesByRound = computed(() => {
  if (roundsData.value.length > 0) {
    return roundsData.value.map((r) => ({
      jornada: r.round,
      restingTeam: r.resting_team,
      matches: r.matches,
    }))
  }

  const groups: { [key: string]: any[] } = {}

  matches.value.forEach((m) => {
    const roundKey = String(m.round ?? m.jornada ?? 1)
    if (!groups[roundKey]) {
      groups[roundKey] = []
    }
    groups[roundKey].push(m)
  })

  return Object.keys(groups)
    .sort((a, b) => Number(a) - Number(b))
    .map((key) => ({
      jornada: Number(key),
      restingTeam: null,
      matches: groups[key],
    }))
})

watch(activeLeagueId, (newId) => {
  if (newId) {
    fetchLeagueTeams()
    fetchMatches()
  }
})

onMounted(() => {
  fetchLeagueTeams()
  fetchMatches()
})
</script>

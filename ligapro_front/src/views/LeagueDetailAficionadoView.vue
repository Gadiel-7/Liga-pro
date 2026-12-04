<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="min-h-screen bg-[#FFFFFF] text-[#0F172A] antialiased p-4 sm:p-8">
    <div class="max-w-6xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          @click="goBack"
          class="inline-flex items-center gap-2 text-xs font-bold text-[#64748B] bg-[#F8FAFC] border border-slate-200 px-3.5 py-2 rounded-xl hover:text-[#A855F7] hover:border-purple-300 transition-colors cursor-pointer"
        >
          &larr;
        </button>
      </div>

      <div v-if="loading" class="flex flex-col items-center justify-center py-20">
        <div
          class="w-9 h-9 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
        ></div>
        <p class="mt-3 text-[#64748B] font-semibold text-xs">Cargando torneo...</p>
      </div>

      <div
        v-else-if="error"
        class="bg-[#F8FAFC] border border-red-200 text-red-700 p-6 rounded-2xl text-center"
      >
        <p class="font-bold text-sm mb-2">{{ error }}</p>
        <button
          type="button"
          @click="goBack"
          class="text-xs bg-[#FFFFFF] border border-slate-200 hover:border-red-300 text-red-700 px-4 py-1.5 rounded-xl transition-colors inline-block mt-1 font-bold cursor-pointer"
        >
          Regresar
        </button>
      </div>

      <div v-else-if="liga" class="space-y-6">
        <header
          class="flex items-center justify-between gap-4 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
        >
          <div class="flex items-center gap-4 min-w-0">
            <div
              class="w-14 h-14 sm:w-16 sm:h-16 bg-[#FFFFFF] border border-slate-200 rounded-2xl flex items-center justify-center text-[#A855F7] font-bold text-xl shrink-0 overflow-hidden"
            >
              <img
                v-if="liga.logo"
                :src="getImageUrl(liga.logo)"
                :alt="liga.nombre || liga.name"
                class="w-full h-full object-cover"
                @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
              />
              <span v-else>{{ (liga.nombre || liga.name || 'L').charAt(0).toUpperCase() }}</span>
            </div>

            <div class="min-w-0">
              <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] truncate">
                {{ liga.nombre || liga.name }}
              </h1>
              <p
                v-if="liga.description"
                class="text-[#64748B] text-xs sm:text-sm mt-1 line-clamp-2"
              >
                {{ liga.description }}
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="
              toggleFollowLeague({
                id: liga.id ?? leagueId ?? '',
                name: liga.nombre || liga.name || 'Liga',
                logo: liga.logo || null,
                shield_url: liga.shield_url || null,
              })
            "
            :aria-label="
              isLeagueFollowed(liga.id ?? leagueId ?? '') ? 'Dejar de seguir liga' : 'Seguir liga'
            "
            class="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFFFFF] border border-slate-200 hover:border-[#A855F7] transition-colors cursor-pointer shrink-0"
          >
            <span
              class="text-base leading-none"
              :class="
                isLeagueFollowed(liga.id ?? leagueId ?? '') ? 'text-[#CA8A04]' : 'text-[#64748B]'
              "
            >
              {{ isLeagueFollowed(liga.id ?? leagueId ?? '') ? '★' : '☆' }}
            </span>
          </button>
        </header>

        <nav class="flex gap-6 border-b border-slate-200 px-1 overflow-x-auto">
          <button
            type="button"
            @click="activeTab = 'equipos'"
            :class="
              activeTab === 'equipos'
                ? 'border-[#A855F7] text-[#A855F7] font-bold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] font-semibold'
            "
            class="pb-3 border-b-2 text-xs uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer"
          >
            Equipos
          </button>

          <button
            type="button"
            @click="activeTab = 'partidos'"
            :class="
              activeTab === 'partidos'
                ? 'border-[#A855F7] text-[#A855F7] font-bold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] font-semibold'
            "
            class="pb-3 border-b-2 text-xs uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer"
          >
            Partidos
          </button>

          <button
            type="button"
            @click="activeTab = 'clasificacion'"
            :class="
              activeTab === 'clasificacion'
                ? 'border-[#A855F7] text-[#A855F7] font-bold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] font-semibold'
            "
            class="pb-3 border-b-2 text-xs uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer"
          >
            Clasificación
          </button>

          <button
            type="button"
            @click="activeTab = 'estadisticas'"
            :class="
              activeTab === 'estadisticas'
                ? 'border-[#A855F7] text-[#A855F7] font-bold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] font-semibold'
            "
            class="pb-3 border-b-2 text-xs uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer"
          >
            Estadísticas
          </button>
        </nav>

        <div v-if="activeTab === 'equipos'" class="space-y-4 max-w-3xl mx-auto">
          <div
            v-if="equipos.length === 0"
            class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-10 text-center text-xs font-medium text-[#64748B]"
          >
            Sin equipos registrados.
          </div>

          <div
            v-else
            class="bg-[#F8FAFC] border border-slate-200 rounded-2xl overflow-hidden shadow-xs divide-y divide-slate-200"
          >
            <div
              v-for="equipo in equipos"
              :key="equipo.id"
              @click="openTeamDetail(equipo.id)"
              class="px-5 py-3.5 bg-[#FFFFFF] flex items-center justify-between hover:bg-purple-50/20 transition-colors cursor-pointer group"
            >
              <div class="flex items-center gap-3.5 min-w-0">
                <div
                  class="w-10 h-10 bg-[#F8FAFC] border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden shrink-0"
                >
                  <img
                    v-if="equipo.logo"
                    :src="getImageUrl(equipo.logo)"
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else class="text-xs font-bold text-[#A855F7]">
                    {{ (equipo.nombre || equipo.name || 'E').charAt(0).toUpperCase() }}
                  </span>
                </div>

                <span
                  class="font-bold text-[#0F172A] text-sm sm:text-base tracking-tight group-hover:text-[#A855F7] transition-colors truncate"
                >
                  {{ equipo.nombre || equipo.name }}
                </span>
              </div>

              <button
                type="button"
                @click.stop="
                  toggleFollowTeam({
                    id: equipo.id,
                    name: equipo.nombre || equipo.name || 'Equipo',
                    logo: equipo.logo || null,
                    shield_url: equipo.shield_url || null,
                    leagueName: liga.nombre || liga.name || null,
                  })
                "
                :aria-label="isTeamFollowed(equipo.id) ? 'Dejar de seguir equipo' : 'Seguir equipo'"
                class="w-8 h-8 rounded-full flex items-center justify-center bg-[#F8FAFC] border border-slate-200 hover:border-[#A855F7] transition-colors cursor-pointer shrink-0 ml-3"
              >
                <span
                  class="text-xs leading-none"
                  :class="isTeamFollowed(equipo.id) ? 'text-[#CA8A04]' : 'text-[#64748B]'"
                >
                  {{ isTeamFollowed(equipo.id) ? '★' : '☆' }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'partidos'">
          <LeagueMatchesAficionadoView :league-id="leagueId ?? ''" />
        </div>

        <div v-if="activeTab === 'clasificacion'">
          <AficionadoStandingsAndStatsView :league-id="leagueId ?? ''" initial-tab="standings" />
        </div>

        <div v-if="activeTab === 'estadisticas'">
          <AficionadoStandingsAndStatsView :league-id="leagueId ?? ''" initial-tab="statistics" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'
import { useFanFollows } from '../composables/useFanFollows'

import LeagueMatchesAficionadoView from './LeagueMatchesAficionadoView.vue'
import AficionadoStandingsAndStatsView from './AficionadoStandingsAndStatsView.vue'

const route = useRoute()
const router = useRouter()
const { fetchFollows, isLeagueFollowed, toggleFollowLeague, isTeamFollowed, toggleFollowTeam } =
  useFanFollows()

const leagueId = computed(() => {
  const id = route.params.id
  return Array.isArray(id) ? id[0] : id
})

const activeTab = ref('equipos')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const liga = ref<any>(null)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const equipos = ref<any[]>([])
const loading = ref<boolean>(true)
const error = ref<string | null>(null)

const goBack = () => {
  if (route.query.from === 'profile') {
    router.push('/aficionado/profile')
    return
  }
  router.push('/explorer')
}

const openTeamDetail = (equipoId: number | string) => {
  if (route.query.from === 'profile') {
    router.push({
      path: `/aficionado/teams/${equipoId}`,
      query: { from: 'profile' },
    })
    return
  }
  router.push(`/aficionado/teams/${equipoId}`)
}

const getImageUrl = (path: string | null): string => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    if (path.startsWith('http://localhost/storage'))
      return path.replace('http://localhost', 'http://localhost:8000')
    return path
  }
  return `http://localhost:8000/storage/${path}`
}

const fetchLeagueDetails = async () => {
  if (!leagueId.value) return
  try {
    loading.value = true
    const response = await api.get(`/leagues/${leagueId.value}`)
    const res = response.data
    liga.value = res.liga || res.league || res.data || res
    equipos.value =
      res.equipos || res.teams || res.liga?.equipos || res.league?.teams || res.data?.equipos || []
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    console.error('Error al consultar la liga:', err)
    error.value = 'No se pudo cargar la información del torneo.'
  } finally {
    loading.value = false
  }
}

watch(leagueId, (newId) => {
  if (newId) fetchLeagueDetails()
})

onMounted(() => {
  fetchLeagueDetails()
  fetchFollows()
})
</script>

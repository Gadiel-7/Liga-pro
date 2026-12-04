<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '../services/api'

const router = useRouter()
const route = useRoute()

const matches = ref<any[]>([])
const loading = ref(true)

const fanUser = computed(() => {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
})

const fanName = computed(() => {
  return fanUser.value?.name || fanUser.value?.nombre || 'Inicio'
})

const fanInitial = computed(() => {
  return (fanName.value || 'I').trim().charAt(0).toUpperCase()
})

const fanAvatar = computed(() => {
  const path =
    fanUser.value?.avatar || fanUser.value?.photo || fanUser.value?.profile_photo_url || null
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `http://localhost:8000/storage/${path}`
})

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement | null
  if (target) target.style.display = 'none'
}

const fetchMatches = async () => {
  try {
    loading.value = true
    const response = await api.get('/aficionado/matches')
    matches.value = response.data.matches || response.data.data || response.data || []
  } catch (error) {
    console.error('Error al cargar los partidos:', error)
  } finally {
    loading.value = false
  }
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

const formatStage = (match: any): string => {
  const rawStage = String(
    match?.stage ??
      match?.phase ??
      match?.ronda ??
      match?.instancia ??
      match?.round_name ??
      match?.tipo ??
      '',
  )
    .trim()
    .toLowerCase()

  const roundNum =
    match?.round ?? match?.jornada ?? match?.matchday ?? match?.jornada_numero ?? null

  if (
    match?.is_final ||
    rawStage === 'final' ||
    rawStage.includes('gran final') ||
    rawStage.includes('final')
  ) {
    return 'Final'
  }

  if (match?.is_semifinal || rawStage.includes('semi') || rawStage === 'sf') {
    return 'Semifinales'
  }

  if (
    match?.is_quarterfinal ||
    rawStage.includes('cuarto') ||
    rawStage.includes('quarter') ||
    rawStage === 'qf'
  ) {
    return 'Cuartos de final'
  }

  if (
    rawStage.includes('liguilla') ||
    rawStage.includes('playoff') ||
    rawStage.includes('eliminatoria')
  ) {
    return roundNum ? `Liguilla · Jornada ${roundNum}` : 'Liguilla'
  }

  if (
    rawStage.startsWith('jornada') ||
    rawStage.startsWith('round') ||
    rawStage.startsWith('fecha')
  ) {
    return rawStage.charAt(0).toUpperCase() + rawStage.slice(1)
  }

  if (roundNum !== null && roundNum !== undefined && String(roundNum).trim() !== '') {
    const cleanRound = String(roundNum).trim()
    if (/^\d+$/.test(cleanRound)) {
      return `Jornada ${cleanRound}`
    }
    return cleanRound.charAt(0).toUpperCase() + cleanRound.slice(1)
  }

  if (rawStage) {
    return rawStage.charAt(0).toUpperCase() + rawStage.slice(1)
  }

  return 'Jornada'
}

const groupedMatches = computed(() => {
  const leagueGroups: {
    [key: string]: {
      leagueId: string | number | null
      leagueName: string
      leagueLogo?: string
      stages: {
        [stageKey: string]: {
          stageName: string
          matches: any[]
        }
      }
    }
  } = {}

  matches.value.forEach((match) => {
    const rawLeagueId = match.league?.id ?? match.league_id ?? null
    const leagueKey = String(rawLeagueId ?? 'general')
    const leagueName = match.league?.name || match.league_name || 'Torneo General'
    const leagueLogo = match.league?.logo || match.league?.shield_url

    if (!leagueGroups[leagueKey]) {
      leagueGroups[leagueKey] = {
        leagueId: rawLeagueId,
        leagueName,
        leagueLogo,
        stages: {},
      }
    }

    const stageName = formatStage(match)
    const stageKey = stageName.toLowerCase()

    if (!leagueGroups[leagueKey].stages[stageKey]) {
      leagueGroups[leagueKey].stages[stageKey] = {
        stageName,
        matches: [],
      }
    }

    leagueGroups[leagueKey].stages[stageKey].matches.push(match)
  })

  return Object.values(leagueGroups).map((group) => ({
    leagueId: group.leagueId,
    leagueName: group.leagueName,
    leagueLogo: group.leagueLogo,
    stageGroups: Object.values(group.stages),
  }))
})

const goToLeague = (leagueId: string | number | null) => {
  if (!leagueId) return
  router.push(`/aficionado/leagues/${leagueId}`)
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'Fecha por definir'
  const cleanDate = dateString.includes('T') ? dateString.split('T')[0]! : dateString.split(' ')[0]!
  const parts = cleanDate.split('-')
  if (parts.length === 3) {
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }
  const date = new Date(dateString)
  return isNaN(date.getTime())
    ? cleanDate
    : date.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
}

const formatTime = (dateString: string) => {
  if (!dateString) return 'Hora por definir'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' hrs'
}

onMounted(() => {
  fetchMatches()
})
</script>

<template>
  <div class="min-h-screen bg-[#FFFFFF] text-[#0F172A] antialiased pb-20">
    <header class="border-b border-slate-200 bg-[#F8FAFC] sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <router-link
          to="/aficionado/profile"
          class="inline-flex items-center gap-3 group cursor-pointer"
        >
          <div
            class="w-9 h-9 rounded-full overflow-hidden bg-[#FFFFFF] border-2 border-purple-200 flex items-center justify-center shrink-0 group-hover:border-[#A855F7] transition-colors"
          >
            <img
              v-if="fanAvatar"
              :src="fanAvatar"
              :alt="fanName"
              class="w-full h-full object-cover"
              @error="handleImageError"
            />
            <span v-else class="text-[#A855F7] font-bold text-xs">
              {{ fanInitial }}
            </span>
          </div>
          <span
            class="text-sm font-bold tracking-tight text-[#0F172A] group-hover:text-[#A855F7] transition-colors"
          >
            {{ fanName }}
          </span>
        </router-link>

        <button
          type="button"
          @click="router.push('/explorer')"
          class="text-xs font-bold text-[#64748B] hover:text-[#A855F7] transition-colors cursor-pointer"
        >
          &larr; Explorador
        </button>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-bold tracking-tight text-[#0F172A]">Partidos</h1>
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          {{ matches.length }}
        </span>
      </div>

      <div
        v-if="loading"
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-12 text-center text-xs font-medium text-[#64748B]"
      >
        Cargando partidos...
      </div>

      <div
        v-else-if="groupedMatches.length === 0"
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-12 text-center text-xs font-medium text-[#64748B]"
      >
        Sin partidos registrados.
      </div>

      <div v-else class="space-y-6">
        <div
          v-for="(group, index) in groupedMatches"
          :key="index"
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
        >
          <div
            @click="goToLeague(group.leagueId)"
            :class="group.leagueId ? 'cursor-pointer hover:bg-purple-50/40' : ''"
            class="px-5 py-3.5 bg-[#FFFFFF] border-b border-slate-200 flex items-center justify-between gap-3 transition-colors group"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-center text-xs font-bold text-[#A855F7] overflow-hidden shrink-0"
              >
                <img
                  v-if="group.leagueLogo"
                  :src="getImageUrl(group.leagueLogo)"
                  class="w-full h-full object-cover"
                  @error="handleImageError"
                />
                <span v-else>{{ (group.leagueName || 'T').charAt(0).toUpperCase() }}</span>
              </div>
              <h2
                class="font-bold text-sm tracking-tight text-[#0F172A] truncate transition-colors"
                :class="group.leagueId ? 'group-hover:text-[#A855F7]' : ''"
              >
                {{ group.leagueName }}
              </h2>
            </div>
            <span class="text-[11px] font-semibold text-[#64748B] shrink-0">
              {{ group.stageGroups.reduce((acc, s) => acc + s.matches.length, 0) }}
            </span>
          </div>

          <div class="divide-y divide-slate-200">
            <div v-for="(stageGroup, sIndex) in group.stageGroups" :key="sIndex">
              <div
                class="px-5 py-2 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between"
              >
                <span class="text-[11px] font-bold uppercase tracking-wider text-[#A855F7]">
                  {{ stageGroup.stageName }}
                </span>
                <span class="text-[11px] font-semibold text-[#64748B]">
                  {{ stageGroup.matches.length }}
                </span>
              </div>

              <div class="divide-y divide-slate-200">
                <div
                  v-for="match in stageGroup.matches"
                  :key="match.id"
                  class="p-4 bg-[#FFFFFF] flex items-center justify-between gap-4 hover:bg-purple-50/20 transition-colors"
                >
                  <div class="flex flex-col gap-2.5 flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div
                          class="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden"
                        >
                          <img
                            v-if="
                              match.homeTeam?.shield_url ||
                              match.team_a?.logo ||
                              match.teamA?.logo ||
                              match.teamA?.shield_url
                            "
                            :src="
                              getImageUrl(
                                match.homeTeam?.shield_url ||
                                  match.team_a?.logo ||
                                  match.teamA?.logo ||
                                  match.teamA?.shield_url ||
                                  null,
                              )
                            "
                            class="w-full h-full object-cover"
                            @error="handleImageError"
                          />
                          <span v-else class="text-[10px] font-bold text-[#A855F7]">L</span>
                        </div>
                        <span class="font-bold text-xs sm:text-sm text-[#0F172A] truncate">
                          {{
                            match.homeTeam?.name ||
                            match.team_a?.name ||
                            match.teamA?.name ||
                            match.local_team_name ||
                            'Local'
                          }}
                        </span>
                      </div>
                      <span
                        v-if="match.status === 'completed' || match.status === 'live'"
                        class="font-bold text-sm text-[#0F172A] px-2 shrink-0"
                      >
                        {{ match.score_a ?? 0 }}
                      </span>
                    </div>

                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div
                          class="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden"
                        >
                          <img
                            v-if="
                              match.awayTeam?.shield_url ||
                              match.team_b?.logo ||
                              match.teamB?.logo ||
                              match.teamB?.shield_url
                            "
                            :src="
                              getImageUrl(
                                match.awayTeam?.shield_url ||
                                  match.team_b?.logo ||
                                  match.teamB?.logo ||
                                  match.teamB?.shield_url ||
                                  null,
                              )
                            "
                            class="w-full h-full object-cover"
                            @error="handleImageError"
                          />
                          <span v-else class="text-[10px] font-bold text-[#A855F7]">V</span>
                        </div>
                        <span class="font-bold text-xs sm:text-sm text-[#0F172A] truncate">
                          {{
                            match.awayTeam?.name ||
                            match.team_b?.name ||
                            match.teamB?.name ||
                            match.visitor_team_name ||
                            'Visitante'
                          }}
                        </span>
                      </div>
                      <span
                        v-if="match.status === 'completed' || match.status === 'live'"
                        class="font-bold text-sm text-[#0F172A] px-2 shrink-0"
                      >
                        {{ match.score_b ?? 0 }}
                      </span>
                    </div>
                  </div>

                  <div
                    class="pl-4 border-l border-slate-200 text-right shrink-0 min-w-[105px] space-y-0.5"
                  >
                    <p class="text-xs font-bold text-[#0F172A]">
                      {{ formatDate(match.date || match.match_date) }}
                    </p>
                    <p
                      v-if="match.status === 'completed'"
                      class="text-[11px] font-semibold text-[#64748B]"
                    >
                      Finalizado
                    </p>
                    <p
                      v-else-if="match.status === 'live'"
                      class="text-[11px] font-bold text-[#16A34A]"
                    >
                      En Vivo
                    </p>
                    <p v-else class="text-[11px] font-semibold text-[#A855F7]">
                      {{ formatTime(match.date || match.match_date) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <nav
      class="fixed bottom-0 left-0 right-0 bg-[#F8FAFC] border-t border-slate-200 px-6 py-2.5 z-40 shadow-xs flex justify-around items-center max-w-md mx-auto sm:rounded-t-2xl"
    >
      <router-link
        to="/explorer"
        class="flex flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        :class="
          route.path === '/explorer'
            ? 'text-[#A855F7] font-bold'
            : 'text-[#64748B] hover:text-[#0F172A]'
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z"
          />
          <path
            d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z"
          />
        </svg>
        <span>Inicio</span>
      </router-link>

      <router-link
        to="/aficionado/matches"
        class="flex flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        :class="
          route.path === '/aficionado/matches'
            ? 'text-[#A855F7] font-bold'
            : 'text-[#64748B] hover:text-[#0F172A]'
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm0 2.25a7.466 7.466 0 0 1 4.492 1.503l-1.57 2.266H9.078l-1.57-2.266A7.466 7.466 0 0 1 12 4.5Zm-5.88 2.86 1.515 2.187-1.158 3.564-2.617.01A7.47 7.47 0 0 1 6.12 7.36Zm-1.39 8.15 2.556-.01 1.65 2.382-.825 2.54a7.508 7.508 0 0 1-3.381-4.912Zm5.137 5.798.786-2.42h2.894l.786 2.42a7.523 7.523 0 0 1-4.466 0Zm6.224-.886-.825-2.54 1.65-2.382 2.556.01a7.508 7.508 0 0 1-3.381 4.912Zm3.769-6.642-2.617-.01-1.158-3.564L17.88 7.36a7.47 7.47 0 0 1 2.26 6.42ZM10.17 10.25h3.66l1.13 3.477-2.96 2.15-2.96-2.15 1.13-3.477Z"
          />
        </svg>
        <span>Partidos</span>
      </router-link>
    </nav>
  </div>
</template>

<template>
  <div class="space-y-6">
    <div v-if="loading" class="flex flex-col items-center justify-center py-16">
      <div
        class="w-9 h-9 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
      ></div>
      <p class="mt-3 text-[#64748B] text-xs font-semibold">Cargando partidos...</p>
    </div>

    <div
      v-else-if="matches.length === 0"
      class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-10 text-center shadow-xs"
    >
      <h3 class="text-sm font-bold text-[#0F172A]">Sin partidos programados</h3>
      <p class="text-[#64748B] text-xs mt-1">Aún no hay encuentros registrados para esta liga.</p>
    </div>

    <div v-else class="space-y-6">
      <div
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="selectedStage"
            class="bg-[#FFFFFF] border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-[#0F172A] focus:outline-none focus:border-[#A855F7] cursor-pointer"
          >
            <option value="all">Todas las jornadas</option>
            <option v-for="stage in availableStages" :key="stage" :value="stage">
              {{ stage }}
            </option>
          </select>

          <select
            v-model="selectedDate"
            class="bg-[#FFFFFF] border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-[#0F172A] focus:outline-none focus:border-[#A855F7] cursor-pointer"
          >
            <option value="all">Todas las fechas</option>
            <option
              v-for="dateItem in availableDates"
              :key="dateItem.value"
              :value="dateItem.value"
            >
              {{ dateItem.label }}
            </option>
          </select>
        </div>

        <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          {{ totalFilteredMatches }}
        </span>
      </div>

      <div
        v-if="filteredStageGroups.length === 0"
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-10 text-center shadow-xs"
      >
        <h3 class="text-sm font-bold text-[#0F172A]">Sin resultados</h3>
        <p class="text-[#64748B] text-xs mt-1">
          No hay partidos para la jornada o fecha seleccionada.
        </p>
      </div>

      <div v-else class="space-y-6">
        <div
          v-for="(round, index) in filteredStageGroups"
          :key="index"
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
        >
          <div
            class="px-5 py-3.5 bg-[#FFFFFF] border-b border-slate-200 flex items-center justify-between gap-3"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <div
                class="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-purple-200 text-[#A855F7] font-bold text-xs flex items-center justify-center shrink-0"
              >
                {{ round.badge }}
              </div>
              <h4 class="font-bold text-[#0F172A] text-sm sm:text-base tracking-tight truncate">
                {{ round.stageName }}
              </h4>
            </div>
            <span
              class="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#64748B] text-[11px] font-semibold uppercase tracking-wider shrink-0"
            >
              {{ round.matches.length }}
            </span>
          </div>

          <div class="divide-y divide-slate-200">
            <div
              v-for="match in round.matches"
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
                        match.team_a?.nombre ||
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
                        match.team_b?.nombre ||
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
                <p v-else-if="match.status === 'live'" class="text-[11px] font-bold text-[#16A34A]">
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
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import api from '../services/api'

const props = defineProps<{
  leagueId: string | number
}>()

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const matches = ref<any[]>([])
const loading = ref(true)
const selectedStage = ref<string>('all')
const selectedDate = ref<string>('all')

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement | null
  if (target) target.style.display = 'none'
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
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

  return 'Jornada 1'
}

const getStageBadge = (stageName: string, index: number): string => {
  const matchNum = stageName.match(/\d+/)
  if (matchNum) return `#${matchNum[0]}`
  return `#${index + 1}`
}

const extractDateKey = (dateString?: string | null): string => {
  if (!dateString) return ''
  return dateString.includes('T') ? dateString.split('T')[0]! : dateString.split(' ')[0]!
}

const formatDate = (dateString?: string | null) => {
  if (!dateString) return 'Fecha por definir'
  const cleanDate = extractDateKey(dateString)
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

const formatTime = (dateString?: string | null) => {
  if (!dateString) return 'Hora por definir'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' hrs'
}

const availableStages = computed(() => {
  const set = new Set<string>()
  matches.value.forEach((m) => {
    set.add(formatStage(m))
  })
  return Array.from(set)
})

const availableDates = computed(() => {
  const map = new Map<string, string>()
  matches.value.forEach((m) => {
    const raw = m.date || m.match_date
    const key = extractDateKey(raw)
    if (key && !map.has(key)) {
      map.set(key, formatDate(raw))
    }
  })
  return Array.from(map.entries()).map(([value, label]) => ({ value, label }))
})

const filteredStageGroups = computed(() => {
  const groups: {
    [key: string]: {
      stageName: string
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      matches: any[]
    }
  } = {}

  matches.value.forEach((match) => {
    const stageName = formatStage(match)
    const matchDateKey = extractDateKey(match.date || match.match_date)

    if (selectedStage.value !== 'all' && stageName !== selectedStage.value) return
    if (selectedDate.value !== 'all' && matchDateKey !== selectedDate.value) return

    if (!groups[stageName]) {
      groups[stageName] = {
        stageName,
        matches: [],
      }
    }
    groups[stageName].matches.push(match)
  })

  return Object.values(groups).map((g, idx) => ({
    ...g,
    badge: getStageBadge(g.stageName, idx),
  }))
})

const totalFilteredMatches = computed(() => {
  return filteredStageGroups.value.reduce((acc, g) => acc + g.matches.length, 0)
})

const fetchLeagueMatches = async () => {
  if (!props.leagueId) return
  try {
    loading.value = true
    const response = await api.get('/matches', {
      params: { league_id: props.leagueId },
    })
    const data = response.data
    matches.value = Array.isArray(data) ? data : data.data || data.matches || []
  } catch (error) {
    console.error('Error al cargar partidos de la liga:', error)
  } finally {
    loading.value = false
  }
}

watch(
  () => props.leagueId,
  (newId) => {
    selectedStage.value = 'all'
    selectedDate.value = 'all'
    if (newId) fetchLeagueMatches()
  },
)

onMounted(() => {
  fetchLeagueMatches()
})
</script>

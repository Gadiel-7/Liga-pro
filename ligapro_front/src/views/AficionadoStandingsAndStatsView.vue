<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '../services/api'

const props = defineProps<{
  leagueId?: string | number
  initialTab?: 'standings' | 'statistics'
}>()

const router = useRouter()
const route = useRoute()
const activeTab = ref<'standings' | 'statistics'>(props.initialTab || 'standings')

const standings = ref<any[]>([])
const topScorers = ref<any[]>([])
const loading = ref(true)

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement | null
  if (target) target.style.display = 'none'
}

const getTeamId = (row: any): string | number | null => {
  return row?.team?.id ?? row?.team_id ?? row?.id ?? null
}

const getTeamLogo = (row: any): string => {
  return row?.team?.shield_url || row?.team?.logo || row?.logo || ''
}

const getTeamName = (row: any): string => {
  return row?.team?.name || row?.team?.nombre || row?.team_name || row?.name || 'Equipo'
}

const openTeamProfile = (row: any) => {
  const teamId = getTeamId(row)
  if (!teamId) return
  if (route.query.from === 'profile') {
    router.push({
      path: `/aficionado/teams/${teamId}`,
      query: { from: 'profile' },
    })
    return
  }
  router.push(`/aficionado/teams/${teamId}`)
}

const getGoalsCount = (item: any): number => {
  return Number(item?.goals ?? item?.goles ?? item?.total_goals ?? item?.goal_count ?? 0)
}

const getScorerName = (item: any): string => {
  return (
    item?.name ||
    item?.nombre ||
    item?.player_name ||
    item?.player?.name ||
    item?.jugador?.name ||
    item?.jugador?.nombre ||
    ''
  )
}

const getScorerTeam = (item: any): string => {
  return (
    item?.team_name ||
    item?.team?.name ||
    item?.team?.nombre ||
    item?.equipo?.name ||
    item?.equipo?.nombre ||
    'Equipo'
  )
}

const getScorerPhoto = (item: any): string => {
  return (
    item?.photo ||
    item?.foto ||
    item?.player?.photo ||
    item?.player?.foto ||
    item?.jugador?.photo ||
    item?.jugador?.foto ||
    ''
  )
}

const extractScorers = (raw: any): any[] => {
  const payload =
    raw?.data &&
    !Array.isArray(raw.data) &&
    (raw.data.top_scorers ||
      raw.data.scorers ||
      raw.data.goleadores ||
      raw.data.players ||
      raw.data.jugadores)
      ? raw.data
      : raw

  const list =
    payload?.top_scorers ||
    payload?.scorers ||
    payload?.goleadores ||
    payload?.topScorers ||
    payload?.players ||
    payload?.jugadores ||
    (Array.isArray(payload) ? payload : [])

  if (!Array.isArray(list)) return []

  return list
    .map((item: any, idx: number) => ({
      id: item?.id ?? item?.player_id ?? item?.jugador_id ?? idx,
      name: getScorerName(item),
      team_name: getScorerTeam(item),
      photo: getScorerPhoto(item),
      goals: getGoalsCount(item),
    }))
    .filter((item: any) => Boolean(item.name))
    .sort((a: any, b: any) => b.goals - a.goals)
}

const collectPlayersFromLeagueAndMatches = async (leagueId?: string | number): Promise<any[]> => {
  const playersMap = new Map<
    string,
    { id: string | number; name: string; team_name: string; photo: string; goals: number }
  >()

  const upsertPlayer = (
    id: string | number,
    name: string,
    teamName: string,
    photo: string,
    goalsVal: number,
    accumulate = false,
  ) => {
    const cleanName = String(name || '').trim()
    if (!cleanName) return
    const key = cleanName.toLowerCase()
    const current = playersMap.get(key)
    if (current) {
      current.goals = accumulate ? current.goals + goalsVal : Math.max(current.goals, goalsVal)
      if ((!current.team_name || current.team_name === 'Equipo') && teamName) {
        current.team_name = teamName
      }
      if (!current.photo && photo) {
        current.photo = photo
      }
    } else {
      playersMap.set(key, {
        id: id ?? cleanName,
        name: cleanName,
        team_name: teamName || 'Equipo',
        photo: photo || '',
        goals: goalsVal,
      })
    }
  }

  try {
    const matchesRes = await api.get('/matches', {
      params: leagueId ? { league_id: leagueId } : undefined,
    })
    const rawMatches = matchesRes.data
    const matchesList = Array.isArray(rawMatches)
      ? rawMatches
      : rawMatches?.data || rawMatches?.matches || []

    if (Array.isArray(matchesList)) {
      matchesList.forEach((match: any) => {
        const events = match?.events || match?.goals || match?.goles || match?.match_events || []
        if (Array.isArray(events)) {
          events.forEach((ev: any) => {
            const type = String(ev?.type || ev?.tipo || ev?.event_type || '').toLowerCase()
            const isGoal =
              type.includes('goal') ||
              type.includes('gol') ||
              ev?.goals !== undefined ||
              ev?.goles !== undefined
            if (isGoal) {
              const pName =
                ev?.player?.name ||
                ev?.player_name ||
                ev?.jugador?.name ||
                ev?.jugador?.nombre ||
                ev?.name ||
                ''
              const tName =
                ev?.team?.name ||
                ev?.team_name ||
                ev?.equipo?.name ||
                ev?.equipo?.nombre ||
                'Equipo'
              const pPhoto = getScorerPhoto(ev)
              const gCount = Number(ev?.goals ?? ev?.goles ?? 1) || 1
              upsertPlayer(ev?.player_id ?? ev?.id ?? pName, pName, tName, pPhoto, gCount, true)
            }
          })
        }
      })
    }
  } catch {
    // Ignora si falla la consulta de partidos
  }

  if (leagueId) {
    try {
      const leagueRes = await api.get(`/leagues/${leagueId}`)
      const data = leagueRes.data
      const teams =
        data?.equipos ||
        data?.teams ||
        data?.liga?.equipos ||
        data?.league?.teams ||
        data?.data?.equipos ||
        []

      if (Array.isArray(teams)) {
        teams.forEach((team: any) => {
          const teamName = team?.nombre || team?.name || 'Equipo'
          const players = team?.players || team?.jugadores || team?.roster || []
          if (Array.isArray(players)) {
            players.forEach((player: any) => {
              const pName = player?.name || player?.nombre || ''
              upsertPlayer(
                player?.id ?? pName,
                pName,
                teamName,
                getScorerPhoto(player),
                getGoalsCount(player),
                false,
              )
            })
          }
        })
      }
    } catch {
      // Ignora si no hay equipos con jugadores
    }
  }

  return Array.from(playersMap.values()).sort((a, b) => b.goals - a.goals)
}

const buildTopTenScorers = async (
  initialScorers: any[],
  leagueId?: string | number,
): Promise<any[]> => {
  const mergedMap = new Map<
    string,
    { id: string | number; name: string; team_name: string; photo: string; goals: number }
  >()

  initialScorers.forEach((s: any, idx: number) => {
    const cleanName = String(s?.name || '').trim()
    if (!cleanName) return
    mergedMap.set(cleanName.toLowerCase(), {
      id: s?.id ?? idx,
      name: cleanName,
      team_name: s?.team_name || 'Equipo',
      photo: s?.photo || '',
      goals: Number(s?.goals ?? 0),
    })
  })

  if (mergedMap.size < 10) {
    const extraPlayers = await collectPlayersFromLeagueAndMatches(leagueId)
    extraPlayers.forEach((p: any, idx: number) => {
      const cleanName = String(p?.name || '').trim()
      if (!cleanName) return
      const key = cleanName.toLowerCase()
      if (!mergedMap.has(key)) {
        mergedMap.set(key, {
          id: p?.id ?? `extra-${idx}`,
          name: cleanName,
          team_name: p?.team_name || 'Equipo',
          photo: p?.photo || '',
          goals: Number(p?.goals ?? 0),
        })
      }
    })
  }

  return Array.from(mergedMap.values())
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 10)
}

const fetchData = async () => {
  try {
    loading.value = true
    const params = props.leagueId
      ? { league_id: props.leagueId, league: props.leagueId, limit: 10 }
      : { limit: 10 }

    const [standingsRes, statsRes] = await Promise.all([
      api.get('/standings', { params }),
      api.get('/statistics', { params }),
    ])

    const stData = standingsRes.data
    standings.value = stData?.standings || stData?.data || (Array.isArray(stData) ? stData : [])

    let scorers = extractScorers(statsRes.data)

    if (scorers.length < 10 && props.leagueId) {
      try {
        const leagueStatsRes = await api.get(`/leagues/${props.leagueId}/statistics`, {
          params: { limit: 10 },
        })
        const leagueScorers = extractScorers(leagueStatsRes.data)
        if (leagueScorers.length > scorers.length) scorers = leagueScorers
      } catch {
        // Ignora si el endpoint no existe
      }
    }

    topScorers.value = await buildTopTenScorers(scorers, props.leagueId)
  } catch (error) {
    console.error('Error al cargar la tabla de posiciones y estadísticas:', error)
  } finally {
    loading.value = false
  }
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

watch(
  () => props.initialTab,
  (newTab) => {
    if (newTab) activeTab.value = newTab
  },
)

watch(
  () => props.leagueId,
  () => {
    fetchData()
  },
)

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div
    :class="
      props.leagueId
        ? 'bg-transparent text-[#0F172A] antialiased space-y-5 mt-4'
        : 'min-h-screen bg-[#FFFFFF] text-[#0F172A] antialiased p-4 sm:p-8'
    "
  >
    <div :class="props.leagueId ? 'space-y-5' : 'max-w-5xl mx-auto space-y-5'">
      <div v-if="!props.leagueId" class="flex items-center justify-between gap-4">
        <button
          type="button"
          @click="router.push('/explorer')"
          class="inline-flex items-center gap-2 text-xs font-bold text-[#64748B] bg-[#F8FAFC] border border-slate-200 px-3.5 py-2 rounded-xl hover:text-[#A855F7] hover:border-purple-300 transition-colors cursor-pointer"
        >
          &larr; Explorador
        </button>

        <h1 class="text-lg font-bold tracking-tight text-[#0F172A]">
          Clasificación y Estadísticas
        </h1>
      </div>

      <div
        v-if="!props.initialTab"
        class="flex gap-1.5 bg-[#F8FAFC] border border-slate-200 p-1 rounded-xl w-fit"
      >
        <button
          type="button"
          @click="activeTab = 'standings'"
          :class="
            activeTab === 'standings'
              ? 'bg-[#A855F7] text-white'
              : 'text-[#64748B] hover:text-[#0F172A]'
          "
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Clasificación
        </button>
        <button
          type="button"
          @click="activeTab = 'statistics'"
          :class="
            activeTab === 'statistics'
              ? 'bg-[#A855F7] text-white'
              : 'text-[#64748B] hover:text-[#0F172A]'
          "
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Tabla de Goleo
        </button>
      </div>

      <div
        v-if="loading"
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl py-16 text-center text-[#64748B] text-sm font-medium flex flex-col items-center justify-center gap-3"
      >
        <div
          class="w-8 h-8 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
        ></div>
        Cargando información...
      </div>

      <div
        v-else-if="activeTab === 'standings'"
        class="bg-[#F8FAFC] text-[#0F172A] rounded-2xl p-6 shadow-xs border border-slate-200 overflow-hidden relative"
      >
        <div
          class="flex items-center justify-end gap-4 mb-4 pb-3 border-b border-slate-200 text-[11px] font-semibold text-[#64748B]"
        >
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-[#16A34A]"></span> Liguilla
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-[#A855F7]"></span> Zona Media
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm border-collapse">
            <thead>
              <tr
                class="text-[#64748B] text-xs font-semibold uppercase tracking-wider border-b border-slate-200"
              >
                <th class="py-3 px-3 text-center w-12">#</th>
                <th class="py-3 px-4">Equipo</th>
                <th class="py-3 px-3 text-center w-12" title="Partidos Jugados">JJ</th>
                <th class="py-3 px-3 text-center w-12" title="Partidos Ganados">G</th>
                <th class="py-3 px-3 text-center w-12" title="Partidos Empatados">E</th>
                <th class="py-3 px-3 text-center w-12" title="Partidos Perdidos">P</th>
                <th class="py-3 px-3 text-center w-16" title="Goles a Favor">GF</th>
                <th class="py-3 px-3 text-center w-16" title="Goles en Contra">GC</th>
                <th class="py-3 px-3 text-center w-16" title="Diferencia de Goles">DG</th>
                <th class="py-3 px-4 text-center font-bold text-[#0F172A] w-20">Pts</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-200">
              <tr v-if="standings.length === 0">
                <td colspan="10" class="py-12 text-center text-[#64748B] italic">
                  No hay equipos registrados o partidos jugados en esta liga.
                </td>
              </tr>

              <tr
                v-for="(row, index) in standings"
                :key="row.id || index"
                @click="openTeamProfile(row)"
                :class="getTeamId(row) ? 'cursor-pointer' : ''"
                class="bg-[#FFFFFF] hover:bg-purple-50/40 transition-colors duration-150 group"
              >
                <td class="py-4 px-3 text-center relative">
                  <div
                    class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
                    :class="
                      index < 4 ? 'bg-[#16A34A]' : index < 8 ? 'bg-[#A855F7]' : 'bg-transparent'
                    "
                  ></div>
                  <span
                    :class="[
                      index === 0
                        ? 'bg-[#A855F7] text-white font-bold shadow-xs'
                        : index < 4
                          ? 'bg-green-50 text-[#16A34A] border border-green-200'
                          : 'bg-[#F8FAFC] text-[#64748B] border border-slate-200',
                    ]"
                    class="w-7 h-7 rounded-lg font-semibold text-xs inline-flex items-center justify-center transition-transform group-hover:scale-105"
                  >
                    {{ index + 1 }}
                  </span>
                </td>

                <td class="py-4 px-4">
                  <div class="flex items-center gap-3.5 min-w-0">
                    <div
                      v-if="getTeamLogo(row)"
                      class="w-9 h-9 rounded-xl bg-[#F8FAFC] border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 group-hover:border-[#A855F7] transition-colors"
                    >
                      <img
                        :src="getImageUrl(getTeamLogo(row))"
                        class="w-full h-full object-cover"
                        @error="handleImageError"
                      />
                    </div>
                    <span
                      class="font-semibold text-[#0F172A] text-sm tracking-tight truncate group-hover:text-[#A855F7] transition-colors"
                    >
                      {{ getTeamName(row) }}
                    </span>
                  </div>
                </td>

                <td class="py-4 px-3 text-center text-[#0F172A] font-semibold text-xs">
                  {{ row.played ?? row.matches_played ?? row.j ?? 0 }}
                </td>
                <td class="py-4 px-3 text-center text-[#16A34A] font-semibold text-xs">
                  {{ row.won ?? row.wins ?? row.v ?? 0 }}
                </td>
                <td class="py-4 px-3 text-center text-[#CA8A04] font-semibold text-xs">
                  {{ row.drawn ?? row.draws ?? row.e ?? 0 }}
                </td>
                <td class="py-4 px-3 text-center text-[#DC2626] font-semibold text-xs">
                  {{ row.lost ?? row.losses ?? row.p ?? 0 }}
                </td>
                <td class="py-4 px-3 text-center text-[#64748B] text-xs">
                  {{ row.goals_for ?? row.gf ?? 0 }}
                </td>
                <td class="py-4 px-3 text-center text-[#64748B] text-xs">
                  {{ row.goals_against ?? row.ga ?? row.gc ?? 0 }}
                </td>
                <td
                  class="py-4 px-3 text-center text-xs font-semibold"
                  :class="
                    (row.goal_difference ??
                      row.dg ??
                      (row.goals_for || 0) - (row.goals_against || 0)) > 0
                      ? 'text-[#16A34A]'
                      : (row.goal_difference ??
                            row.dg ??
                            (row.goals_for || 0) - (row.goals_against || 0)) < 0
                        ? 'text-[#DC2626]'
                        : 'text-[#64748B]'
                  "
                >
                  {{
                    (row.goal_difference ??
                      row.dg ??
                      (row.goals_for || 0) - (row.goals_against || 0)) > 0
                      ? `+${row.goal_difference ?? row.dg ?? (row.goals_for || 0) - (row.goals_against || 0)}`
                      : (row.goal_difference ??
                        row.dg ??
                        (row.goals_for || 0) - (row.goals_against || 0))
                  }}
                </td>

                <td class="py-4 px-4 text-center">
                  <span
                    class="inline-block px-3 py-1 rounded-lg bg-purple-50 border border-purple-200 text-[#A855F7] font-bold text-sm"
                  >
                    {{ row.points ?? row.pts ?? 0 }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else-if="activeTab === 'statistics'" class="space-y-5">
        <div
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl px-5 py-4 flex items-center justify-between gap-3"
        >
          <div>
            <h3 class="text-base font-bold tracking-tight text-[#0F172A]">Tabla de Goleo</h3>
            <p class="text-xs text-[#64748B]">Top 10 goleadores del torneo.</p>
          </div>
          <span
            class="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-slate-200 text-[#64748B] text-[11px] font-semibold uppercase tracking-wider"
          >
            {{ topScorers.length }}
          </span>
        </div>

        <div class="bg-[#FFFFFF] border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
          <table class="w-full text-left text-sm border-collapse">
            <thead
              class="bg-[#F8FAFC] border-b border-slate-200 text-[#64748B] text-[11px] font-semibold uppercase tracking-wider"
            >
              <tr>
                <th class="py-3 px-5 w-14">#</th>
                <th class="py-3 px-5">Jugador</th>
                <th class="py-3 px-5">Equipo</th>
                <th class="py-3 px-5 text-center w-24">Goles</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-if="topScorers.length === 0">
                <td colspan="4" class="py-10 text-center text-[#64748B] text-xs italic">
                  No hay goles registrados todavía.
                </td>
              </tr>
              <tr
                v-for="(scorer, index) in topScorers"
                :key="scorer.id || index"
                class="bg-[#FFFFFF] hover:bg-purple-50/30 transition-colors"
              >
                <td class="py-3.5 px-5 font-semibold text-[#64748B] text-xs">{{ index + 1 }}</td>
                <td class="py-3.5 px-5 font-semibold text-[#0F172A]">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-8 h-8 rounded-full bg-[#F8FAFC] border border-slate-200 flex items-center justify-center font-bold text-[#A855F7] text-xs shrink-0 overflow-hidden"
                    >
                      <img
                        v-if="scorer.photo"
                        :src="getImageUrl(scorer.photo)"
                        class="w-full h-full object-cover"
                        @error="handleImageError"
                      />
                      <span v-else>{{ (scorer.name || 'J').charAt(0).toUpperCase() }}</span>
                    </div>
                    <span class="truncate">{{ scorer.name }}</span>
                  </div>
                </td>
                <td class="py-3.5 px-5 text-[#64748B] text-xs font-medium">
                  {{ scorer.team_name }}
                </td>
                <td class="py-3.5 px-5 text-center">
                  <span
                    class="inline-block px-2.5 py-1 bg-purple-50 border border-purple-200 text-[#A855F7] font-bold rounded-lg text-xs"
                  >
                    {{ scorer.goals || 0 }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

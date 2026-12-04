<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div
    class="bg-[#F8FAFC] text-[#0F172A] rounded-2xl p-6 shadow-xs border border-slate-200 mt-4 overflow-hidden relative"
  >
    <!-- Leyenda de clasificación -->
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

    <!-- Indicador de Carga -->
    <div
      v-if="loading"
      class="py-20 text-center text-[#64748B] text-sm font-medium flex flex-col items-center justify-center gap-3"
    >
      <div
        class="w-8 h-8 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
      ></div>
      Calculando tabla de posiciones...
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full text-left text-sm border-collapse">
        <!-- Encabezados de la Tabla -->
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

        <!-- Cuerpo de la Tabla -->
        <tbody class="divide-y divide-slate-200">
          <tr v-if="standings.length === 0">
            <td colspan="10" class="py-12 text-center text-[#64748B] italic">
              No hay equipos registrados o partidos jugados en esta liga.
            </td>
          </tr>

          <tr
            v-for="(team, index) in standings"
            :key="team.id"
            @click="goToTeamProfile(team.id)"
            class="bg-[#FFFFFF] hover:bg-purple-50/40 transition-colors duration-150 group cursor-pointer"
          >
            <!-- Posición con barra lateral indicadora -->
            <td class="py-4 px-3 text-center relative">
              <div
                class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
                :class="index < 4 ? 'bg-[#16A34A]' : index < 8 ? 'bg-[#A855F7]' : 'bg-transparent'"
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

            <!-- Escudo y Nombre del Equipo -->
            <td class="py-4 px-4">
              <div class="flex items-center gap-3.5">
                <div
                  class="w-9 h-9 rounded-xl bg-[#F8FAFC] border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 group-hover:border-[#A855F7] transition-colors"
                >
                  <img
                    v-if="team.logo"
                    :src="getImageUrl(team.logo)"
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else class="text-xs font-bold text-[#A855F7]">
                    {{ (team.name || 'E').charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div>
                  <span
                    class="font-semibold text-[#0F172A] text-sm tracking-tight block group-hover:text-[#A855F7] transition-colors"
                  >
                    {{ team.name }}
                  </span>
                </div>
              </div>
            </td>

            <!-- Estadísticas (JJ, G, E, P, GF, GC, DG, Pts) -->
            <td class="py-4 px-3 text-center text-[#0F172A] font-semibold text-xs">{{ team.j }}</td>
            <td class="py-4 px-3 text-center text-[#16A34A] font-semibold text-xs">
              {{ team.v }}
            </td>
            <td class="py-4 px-3 text-center text-[#CA8A04] font-semibold text-xs">{{ team.e }}</td>
            <td class="py-4 px-3 text-center text-[#DC2626] font-semibold text-xs">{{ team.p }}</td>
            <td class="py-4 px-3 text-center text-[#64748B] text-xs">{{ team.gf }}</td>
            <td class="py-4 px-3 text-center text-[#64748B] text-xs">{{ team.gc }}</td>
            <td
              class="py-4 px-3 text-center text-xs font-semibold"
              :class="
                team.dg > 0 ? 'text-[#16A34A]' : team.dg < 0 ? 'text-[#DC2626]' : 'text-[#64748B]'
              "
            >
              {{ team.dg > 0 ? `+${team.dg}` : team.dg }}
            </td>

            <!-- Puntos Totales Destacados -->
            <td class="py-4 px-4 text-center">
              <span
                class="inline-block px-3 py-1 rounded-lg bg-purple-50 border border-purple-200 text-[#A855F7] font-bold text-sm"
              >
                {{ team.pts }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'

const STANDINGS_RETURN_KEY = 'ligapro_standings_return'

const props = defineProps<{ leagueId: string | number }>()
const route = useRoute()
const router = useRouter()

const rawTeams = ref<any[]>([])
const matches = ref<any[]>([])
const loading = ref<boolean>(true)

const goToTeamProfile = (teamId: number | string) => {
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

const getImageUrl = (path: string | null): string => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    if (path.startsWith('http://localhost/storage'))
      return path.replace('http://localhost', 'http://localhost:8000')
    return path
  }
  return `http://localhost:8000/storage/${path}`
}

const fetchData = async () => {
  if (!props.leagueId) return
  try {
    loading.value = true
    const leagueRes = await api.get(`/leagues/${props.leagueId}`)
    const resData = leagueRes.data
    rawTeams.value =
      resData.equipos || resData.teams || resData.liga?.equipos || resData.league?.teams || []

    const matchesRes = await api.get('/matches', {
      params: { league_id: props.leagueId },
    })
    matches.value = matchesRes.data.data || matchesRes.data.matches || matchesRes.data || []
  } catch (error) {
    console.error('Error al cargar tabla de clasificación:', error)
  } finally {
    loading.value = false
  }
}

// Cálculo dinámico de la tabla de posiciones (Clasificación)
const standings = computed(() => {
  const tableMap: { [key: number]: any } = {}

  rawTeams.value.forEach((t: any) => {
    tableMap[t.id] = {
      id: t.id,
      name: t.nombre || t.name || 'Equipo',
      logo: t.logo,
      j: 0,
      v: 0,
      e: 0,
      p: 0,
      gf: 0,
      gc: 0,
      dg: 0,
      pts: 0,
    }
  })

  matches.value.forEach((m: any) => {
    if (m.status === 'completed' || m.status === 'live') {
      const teamAId = m.team_a_id || m.teamA?.id
      const teamBId = m.team_b_id || m.teamB?.id
      const scoreA = Number(m.score_a ?? 0)
      const scoreB = Number(m.score_b ?? 0)

      if (tableMap[teamAId]) {
        tableMap[teamAId].j++
        tableMap[teamAId].gf += scoreA
        tableMap[teamAId].gc += scoreB

        if (scoreA > scoreB) {
          tableMap[teamAId].v++
          tableMap[teamAId].pts += 3
        } else if (scoreA === scoreB) {
          tableMap[teamAId].e++
          tableMap[teamAId].pts += 1
        } else {
          tableMap[teamAId].p++
        }
      }

      if (tableMap[teamBId]) {
        tableMap[teamBId].j++
        tableMap[teamBId].gf += scoreB
        tableMap[teamBId].gc += scoreA

        if (scoreB > scoreA) {
          tableMap[teamBId].v++
          tableMap[teamBId].pts += 3
        } else if (scoreA === scoreB) {
          tableMap[teamBId].e++
          tableMap[teamBId].pts += 1
        } else {
          tableMap[teamBId].p++
        }
      }

      // Punto extra (+1) al ganador de shootouts en empate
      if (scoreA === scoreB && m.has_shootouts) {
        let winnerId = m.shootout_winner_id ? Number(m.shootout_winner_id) : null
        if (!winnerId && m.shootout_score_a !== null && m.shootout_score_b !== null) {
          const soA = Number(m.shootout_score_a)
          const soB = Number(m.shootout_score_b)
          if (soA !== soB) {
            winnerId = soA > soB ? Number(teamAId) : Number(teamBId)
          }
        }
        if (winnerId && tableMap[winnerId]) {
          tableMap[winnerId].pts += 1
        }
      }
    }
  })

  return Object.values(tableMap)
    .map((t: any) => {
      t.dg = t.gf - t.gc
      return t
    })
    .sort((a: any, b: any) => {
      if (b.pts !== a.pts) return b.pts - a.pts
      if (b.dg !== a.dg) return b.dg - a.dg
      return b.gf - a.gf
    })
})

onMounted(() => {
  fetchData()
})
</script>

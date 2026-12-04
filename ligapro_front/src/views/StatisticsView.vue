<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="space-y-5 mt-4 text-[#0F172A]">
    <!-- Barra superior con sub-pestañas -->
    <div
      class="bg-[#F8FAFC] border border-slate-200 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div>
        <h3 class="text-base font-bold tracking-tight text-[#0F172A]">Estadísticas de Jugadores</h3>
        <p class="text-xs text-[#64748B]">Goleadores y acumulación de tarjetas del torneo.</p>
      </div>

      <div
        class="flex gap-1.5 bg-white border border-slate-200 p-1 rounded-xl self-start sm:self-auto"
      >
        <button
          type="button"
          @click="subTab = 'goles'"
          :class="
            subTab === 'goles' ? 'bg-[#A855F7] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
          "
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Tabla de Goleo
        </button>
        <button
          type="button"
          @click="subTab = 'tarjetas'"
          :class="
            subTab === 'tarjetas'
              ? 'bg-[#A855F7] text-white'
              : 'text-[#64748B] hover:text-[#0F172A]'
          "
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Fair Play (Tarjetas)
        </button>
      </div>
    </div>

    <!-- Cargando -->
    <div
      v-if="loading"
      class="py-12 text-center text-[#64748B] text-sm font-medium flex flex-col items-center justify-center gap-3"
    >
      <div
        class="w-8 h-8 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
      ></div>
      Cargando estadísticas...
    </div>

    <!-- Tablas -->
    <div v-else class="bg-[#FFFFFF] border border-slate-200 rounded-2xl overflow-x-auto">
      <!-- 1. TABLA DE GOLES -->
      <table v-if="subTab === 'goles'" class="w-full text-left text-sm border-collapse">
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
            v-for="(player, index) in topScorers"
            :key="player.id"
            class="bg-[#FFFFFF] hover:bg-purple-50/30 transition-colors"
          >
            <td class="py-3.5 px-5 font-semibold text-[#64748B] text-xs">{{ index + 1 }}</td>
            <td class="py-3.5 px-5 font-semibold text-[#0F172A]">
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 rounded-full bg-[#F8FAFC] border border-slate-200 flex items-center justify-center font-bold text-[#A855F7] text-xs shrink-0 overflow-hidden"
                >
                  <img
                    v-if="player.photo || player.foto"
                    :src="getImageUrl(player.photo || player.foto)"
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else>{{
                    (player.name || player.nombre || 'J').charAt(0).toUpperCase()
                  }}</span>
                </div>
                <span class="truncate">{{ player.name || player.nombre }}</span>
              </div>
            </td>
            <td class="py-3.5 px-5 text-[#64748B] text-xs font-medium">{{ player.team_name }}</td>
            <td class="py-3.5 px-5 text-center">
              <span
                class="inline-block px-2.5 py-1 bg-purple-50 border border-purple-200 text-[#A855F7] font-bold rounded-lg text-xs"
              >
                {{ player.goals || 0 }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 2. TABLA DE TARJETAS -->
      <table v-else class="w-full text-left text-sm border-collapse">
        <thead
          class="bg-[#F8FAFC] border-b border-slate-200 text-[#64748B] text-[11px] font-semibold uppercase tracking-wider"
        >
          <tr>
            <th class="py-3 px-5 w-14">#</th>
            <th class="py-3 px-5">Jugador</th>
            <th class="py-3 px-5">Equipo</th>
            <th class="py-3 px-5 text-center w-28">
              <span class="inline-flex items-center justify-center gap-1.5">
                <span class="w-2.5 h-3.5 rounded-[2px] bg-[#EAB308] inline-block"></span>
                Amarillas
              </span>
            </th>
            <th class="py-3 px-5 text-center w-24">
              <span class="inline-flex items-center justify-center gap-1.5">
                <span class="w-2.5 h-3.5 rounded-[2px] bg-[#DC2626] inline-block"></span>
                Rojas
              </span>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-if="cardLeaders.length === 0">
            <td colspan="5" class="py-10 text-center text-[#64748B] text-xs italic">
              No hay tarjetas registradas todavía.
            </td>
          </tr>
          <tr
            v-for="(player, index) in cardLeaders"
            :key="player.id"
            class="bg-[#FFFFFF] hover:bg-purple-50/30 transition-colors"
          >
            <td class="py-3.5 px-5 font-semibold text-[#64748B] text-xs">{{ index + 1 }}</td>
            <td class="py-3.5 px-5 font-semibold text-[#0F172A]">
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 rounded-full bg-[#F8FAFC] border border-slate-200 flex items-center justify-center font-bold text-[#A855F7] text-xs shrink-0 overflow-hidden"
                >
                  <img
                    v-if="player.photo || player.foto"
                    :src="getImageUrl(player.photo || player.foto)"
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else>{{
                    (player.name || player.nombre || 'J').charAt(0).toUpperCase()
                  }}</span>
                </div>
                <span class="truncate">{{ player.name || player.nombre }}</span>
              </div>
            </td>
            <td class="py-3.5 px-5 text-[#64748B] text-xs font-medium">{{ player.team_name }}</td>
            <td class="py-3.5 px-5 text-center font-bold text-[#CA8A04] text-xs">
              {{ player.yellow_cards || 0 }}
            </td>
            <td class="py-3.5 px-5 text-center font-bold text-[#DC2626] text-xs">
              {{ player.red_cards || 0 }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import api from '../services/api'

const props = defineProps<{ leagueId: string | number }>()

const subTab = ref<'goles' | 'tarjetas'>('goles')
const players = ref<any[]>([])
const loading = ref(true)

const getImageUrl = (path: string | null) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    if (path.startsWith('http://localhost/storage'))
      return path.replace('http://localhost', 'http://localhost:8000')
    return path
  }
  return `http://localhost:8000/storage/${path}`
}

const fetchStatistics = async () => {
  try {
    loading.value = true
    const res = await api.get(`/leagues/${props.leagueId}`)
    const data = res.data
    const equipos = data.equipos || data.teams || data.liga?.equipos || data.league?.teams || []

    const allPlayers: any[] = []
    equipos.forEach((eq: any) => {
      const teamName = eq.nombre || eq.name || 'Equipo'
      const roster = eq.jugadores || eq.players || []
      roster.forEach((p: any) => {
        allPlayers.push({
          ...p,
          team_name: teamName,
        })
      })
    })

    players.value = allPlayers
  } catch (error) {
    console.error('Error al cargar estadísticas de jugadores:', error)
  } finally {
    loading.value = false
  }
}

const topScorers = computed(() => {
  return [...players.value]
    .filter((p) => (p.goals || 0) > 0)
    .sort((a, b) => (b.goals || 0) - (a.goals || 0))
})

const cardLeaders = computed(() => {
  return [...players.value]
    .filter((p) => (p.yellow_cards || 0) > 0 || (p.red_cards || 0) > 0)
    .sort((a, b) => {
      const totalB = (b.yellow_cards || 0) + (b.red_cards || 0)
      const totalA = (a.yellow_cards || 0) + (a.red_cards || 0)
      return totalB - totalA
    })
})

onMounted(() => {
  if (props.leagueId) fetchStatistics()
})
</script>

<template>
  <div
    class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full antialiased text-[#0F172A] selection:bg-[#A855F7] selection:text-white"
  >
    <!-- ENCABEZADO DE LA SECCIÓN -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
      <div>
        <div
          class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-[#A855F7] text-xs font-bold uppercase tracking-wider mb-3"
        >
          <span class="relative flex h-2 w-2">
            <span
              class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A855F7] opacity-75"
            ></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-[#A855F7]"></span>
          </span>
          <span>Panel de Administración Global</span>
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-[#0F172A] tracking-tight">
          Mis Ligas Activas
        </h1>
        <p class="text-[#64748B] text-base mt-2 max-w-2xl font-normal leading-relaxed">
          Supervisa torneos, administra plantillas y mantén el control absoluto del rendimiento y
          disciplina de tus clubes.
        </p>
      </div>

      <!-- BOTÓN DE ACCIÓN PRINCIPAL -->
      <button
        @click="showCreateLeagueModal = true"
        class="inline-flex items-center justify-center gap-2.5 bg-[#A855F7] text-white font-bold px-7 py-4 rounded-2xl shadow-xl shadow-purple-500/20 hover:bg-[#9333EA] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 text-sm shrink-0 cursor-pointer"
      >
        <span class="text-lg font-black">＋</span> Crear Nueva Liga
      </button>
    </div>

    <!-- BANNER DE MÉTRICAS -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
      <div
        class="bg-[#F8FAFC] border border-slate-200 rounded-3xl p-6 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:border-purple-300 transition-all"
      >
        <div
          class="w-14 h-14 rounded-2xl bg-white border border-purple-200 flex items-center justify-center text-2xl text-[#A855F7] font-bold shrink-0"
        >
          🏆
        </div>
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-[#64748B]">Ligas Totales</p>
          <p class="text-3xl font-black text-[#0F172A] mt-1">
            {{ leagues.length }}
          </p>
        </div>
      </div>

      <div
        class="bg-[#F8FAFC] border border-slate-200 rounded-3xl p-6 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:border-green-300 transition-all"
      >
        <div
          class="w-14 h-14 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center text-2xl text-[#16A34A] font-bold shrink-0"
        >
          🛡️
        </div>
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-[#64748B]">
            Estado del Sistema
          </p>
          <p class="text-base font-black text-[#16A34A] mt-1 flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse"></span> Operativo
            99.9%
          </p>
        </div>
      </div>

      <div
        class="bg-[#F8FAFC] border border-slate-200 rounded-3xl p-6 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:border-purple-300 transition-all"
      >
        <div
          class="w-14 h-14 rounded-2xl bg-white border border-purple-200 flex items-center justify-center text-2xl text-[#A855F7] font-bold shrink-0"
        >
          ⚡
        </div>
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-[#64748B]">Arquitectura</p>
          <p class="text-3xl font-black text-[#A855F7] mt-1">v2.0 Pro</p>
        </div>
      </div>
    </div>

    <!-- ESTADO DE CARGA -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-24">
      <div
        class="w-12 h-12 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin shadow-lg shadow-purple-500/15"
      ></div>
      <p class="mt-4 text-[#64748B] font-semibold text-sm tracking-wide">
        Cargando ecosistema de ligas...
      </p>
    </div>

    <!-- ESTADO VACÍO -->
    <div
      v-else-if="leagues.length === 0"
      class="bg-[#F8FAFC] border border-slate-200 rounded-3xl p-20 text-center shadow-sm"
    >
      <div
        class="w-24 h-24 bg-white text-[#A855F7] rounded-3xl flex items-center justify-center mx-auto mb-6 text-5xl font-bold border border-purple-200"
      >
        ⚽
      </div>
      <h3 class="text-2xl font-extrabold text-[#0F172A] mb-3">No hay torneos registrados</h3>
      <p class="text-[#64748B] text-base max-w-md mx-auto mb-8 font-normal leading-relaxed">
        Empieza creando tu primera liga profesional para configurar calendarios, equipos y tablas de
        posiciones.
      </p>
      <button
        @click="showCreateLeagueModal = true"
        class="bg-[#A855F7] hover:bg-[#9333EA] text-white font-bold px-8 py-4 rounded-2xl text-sm transition-all shadow-lg shadow-purple-500/25 cursor-pointer"
      >
        + Crear mi primera liga
      </button>
    </div>

    <!-- GRID DE LIGAS -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="item in leagues"
        :key="item.id"
        @click="handleSelectLeague(item)"
        class="group bg-[#F8FAFC] border border-slate-200 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-[#A855F7] transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between"
      >
        <!-- Brillo superior dinámico en hover -->
        <div
          class="absolute top-0 left-0 right-0 h-1.5 bg-[#A855F7] opacity-0 group-hover:opacity-100 transition-opacity"
        ></div>

        <div>
          <div class="flex items-start justify-between gap-4 mb-6">
            <!-- LOGO O ICONO -->
            <div
              class="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-[#A855F7] font-black text-2xl shrink-0 overflow-hidden shadow-2xs group-hover:scale-105 transition-transform"
            >
              <img
                v-if="item.logo"
                :src="item.logo"
                :alt="item.name"
                class="w-full h-full object-cover"
              />
              <span v-else>⚽</span>
            </div>

            <!-- BADGE DE ESTADO -->
            <span
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 text-[#16A34A] text-xs font-bold border border-green-200"
            >
              <span class="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span> Activa
            </span>
          </div>

          <!-- TÍTULO Y DESCRIPCIÓN -->
          <h3
            class="text-xl font-extrabold text-[#0F172A] tracking-tight group-hover:text-[#A855F7] transition-colors mb-2"
          >
            {{ item.name }}
          </h3>
          <p class="text-[#64748B] text-sm line-clamp-2 leading-relaxed mb-6 font-normal">
            {{
              item.description ||
              'Torneo oficial gestionado mediante LigaPro con control avanzado de equipos y estadísticas.'
            }}
          </p>
        </div>

        <!-- PIE DE TARJETA -->
        <div class="pt-5 border-t border-slate-200 flex items-center justify-between">
          <span class="text-xs font-bold text-[#64748B] uppercase tracking-wider">
            Gestión Completa
          </span>
          <span
            class="inline-flex items-center gap-1.5 text-sm font-bold text-[#A855F7] group-hover:translate-x-1.5 transition-transform"
          >
            Entrar a la liga &rarr;
          </span>
        </div>
      </div>
    </div>

    <CreateLeagueModal
      v-if="showCreateLeagueModal"
      :league-id="leagues[0]?.id ?? 0"
      @close="showCreateLeagueModal = false"
      @created="onLeagueCreated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import CreateLeagueModal from './components/modals/CreateLeagueModal.vue'

interface Category {
  id: number
  name: string
}
interface League {
  id: number
  name: string
  description?: string
  logo?: string
  categories?: Category[]
}

const router = useRouter()

const emit = defineEmits(['select-league'])

const leagues = ref<League[]>([])
const loading = ref<boolean>(true)
const showCreateLeagueModal = ref<boolean>(false)

const handleSelectLeague = (item: League) => {
  emit('select-league', item)
  router.push(`/leagues/${item.id}`)
}

const fetchLeagues = async () => {
  try {
    loading.value = true
    const response = await api.get('/leagues')

    if (Array.isArray(response.data)) {
      leagues.value = response.data
    } else if (Array.isArray(response.data.data)) {
      leagues.value = response.data.data
    } else if (response.data.data) {
      leagues.value = [response.data.data]
    }
  } catch (error) {
    console.error('Error al obtener las ligas:', error)
  } finally {
    loading.value = false
  }
}

const onLeagueCreated = (newLeague: League) => {
  leagues.value.push(newLeague)
  showCreateLeagueModal.value = false
}

onMounted(() => {
  fetchLeagues()
})
</script>

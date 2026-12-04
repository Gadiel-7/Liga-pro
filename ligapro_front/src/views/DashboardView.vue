<template>
  <DashboardLayout>
    <!-- Encabezado del Dashboard -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <div
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-[#A855F7] text-xs font-bold uppercase tracking-wider mb-2"
        >
          <span class="w-2 h-2 rounded-full bg-[#A855F7]"></span>
          Panel de control técnico
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
          Gestión de torneos
        </h1>
        <p class="text-[#64748B] text-sm mt-1">
          Supervisa el rendimiento de tus ligas, controla calendarios y administra plantillas de
          equipos.
        </p>
      </div>
    </div>

    <!-- Métricas del Administrador -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
      <div
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center gap-4"
      >
        <div
          class="w-12 h-12 rounded-xl bg-[#FFFFFF] border border-purple-200 text-[#A855F7] flex items-center justify-center text-sm font-black shrink-0"
        >
          LG
        </div>
        <div class="min-w-0">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Torneos activos
          </p>
          <p class="text-2xl font-black text-[#0F172A] mt-0.5">{{ ligas.length }}</p>
        </div>
      </div>

      <div
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center gap-4"
      >
        <div
          class="w-12 h-12 rounded-xl bg-[#FFFFFF] border border-green-200 text-[#16A34A] flex items-center justify-center text-sm font-black shrink-0"
        >
          OK
        </div>
        <div class="min-w-0">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Estado de sede
          </p>
          <p class="text-sm font-bold text-[#16A34A] mt-1 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-[#16A34A]"></span>
            Operativo 100%
          </p>
        </div>
      </div>

      <div
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center gap-4"
      >
        <div
          class="w-12 h-12 rounded-xl bg-[#FFFFFF] border border-purple-200 text-[#A855F7] flex items-center justify-center text-sm font-black shrink-0"
        >
          LP
        </div>
        <div class="min-w-0">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Sistema</p>
          <p class="text-2xl font-black text-[#A855F7] mt-0.5">LigaPro v2</p>
        </div>
      </div>
    </div>

    <!-- Estado: Cargando -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20">
      <div
        class="w-10 h-10 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
      ></div>
      <p class="mt-4 text-[#64748B] font-medium text-sm">Sincronizando torneos y estadísticas...</p>
    </div>

    <!-- Estado: Error -->
    <div
      v-else-if="error"
      class="bg-[#F8FAFC] border border-red-200 text-[#0F172A] p-6 rounded-2xl text-center shadow-xs"
    >
      <p class="font-semibold mb-2 text-[#DC2626]">{{ error }}</p>
      <button
        type="button"
        @click="fetchLeagues"
        class="text-xs bg-[#FFFFFF] hover:bg-purple-50/40 border border-slate-200 hover:border-[#A855F7] text-[#0F172A] hover:text-[#A855F7] font-bold px-4 py-2 rounded-xl transition-colors inline-block mt-2 cursor-pointer"
      >
        Reintentar conexión
      </button>
    </div>

    <!-- Estado: Vacío -->
    <div
      v-else-if="ligas.length === 0"
      class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-12 text-center shadow-xs"
    >
      <div
        class="w-14 h-14 bg-[#FFFFFF] border border-purple-200 text-[#A855F7] rounded-2xl flex items-center justify-center mx-auto mb-4 text-sm font-black"
      >
        LP
      </div>
      <h3 class="text-lg font-bold text-[#0F172A] mb-1">No hay torneos registrados</h3>
      <p class="text-[#64748B] text-sm max-w-md mx-auto">
        Empieza creando tu primera liga de fútbol para configurar jornadas, tablas de posiciones y
        clubes participantes.
      </p>
    </div>

    <!-- Grid de Ligas -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="liga in ligas"
        :key="liga.id"
        class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 shadow-xs hover:border-[#A855F7] transition-all flex flex-col justify-between group"
      >
        <div>
          <div class="flex items-start justify-between gap-4 mb-4">
            <div
              class="w-14 h-14 bg-[#FFFFFF] border border-slate-200 rounded-2xl flex items-center justify-center text-[#A855F7] text-base font-black shrink-0 overflow-hidden group-hover:border-purple-300 transition-colors"
            >
              <img
                v-if="liga.logo"
                :src="getImageUrl(liga.logo)"
                :alt="liga.name"
                class="w-full h-full object-cover"
                @error="handleImageError"
              />
              <span v-else>{{ (liga.name || 'L').charAt(0).toUpperCase() }}</span>
            </div>

            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-[#16A34A] text-xs font-bold border border-green-200"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-[#16A34A]"></span>
              Torneo activo
            </span>
          </div>

          <h3
            class="font-bold text-[#0F172A] text-lg truncate group-hover:text-[#A855F7] transition-colors"
          >
            {{ liga.name }}
          </h3>
          <p class="text-[#64748B] text-xs mt-2 line-clamp-2 leading-relaxed">
            {{
              liga.description ||
              'Torneo oficial de fútbol administrado mediante LigaPro con control de estadísticas y jornadas.'
            }}
          </p>
        </div>

        <div class="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Panel directivo
          </span>
          <router-link
            :to="`/leagues/${liga.id}`"
            class="text-sm font-bold text-[#A855F7] hover:text-purple-700 flex items-center gap-1 transition-colors"
          >
            Administrar liga &rarr;
          </router-link>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DashboardLayout from './components/modals/DashboardLayout.vue'
import api from '../services/api'

interface League {
  id: number
  name: string
  logo?: string | null
  description?: string | null
}

const ligas = ref<League[]>([])
const loading = ref<boolean>(true)
const error = ref<string | null>(null)

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement | null
  if (target) target.style.display = 'none'
}

const getImageUrl = (path: string | null | undefined): string => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    if (path.startsWith('http://localhost/storage')) {
      return path.replace('http://localhost', 'http://localhost:8000')
    }
    return path
  }
  return `http://localhost:8000/storage/${path}`
}

const fetchLeagues = async () => {
  try {
    loading.value = true
    error.value = null
    const response = await api.get('/leagues')

    const data = response.data
    ligas.value = Array.isArray(data) ? data : data.data || []
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    console.error('Error al cargar las ligas:', err)
    error.value = err.response?.data?.message || 'No se pudieron obtener las ligas.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchLeagues()
})
</script>

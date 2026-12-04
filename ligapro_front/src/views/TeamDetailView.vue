<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <DashboardLayout>
    <!-- Loading -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20">
      <div
        class="w-10 h-10 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
      ></div>
      <p class="mt-4 text-[#64748B] font-medium text-sm">Cargando información del equipo...</p>
    </div>

    <!-- Error -->
    <div
      v-else-if="error"
      class="bg-red-50 border border-red-200 text-[#0F172A] p-6 rounded-2xl text-center"
    >
      <p class="font-semibold mb-2 text-[#DC2626]">{{ error }}</p>
      <router-link
        to="/dashboard"
        class="text-xs bg-white hover:bg-slate-50 border border-red-200 text-[#0F172A] font-bold px-4 py-2 rounded-xl transition-colors inline-block mt-2"
      >
        Volver al Dashboard
      </router-link>
    </div>

    <!-- Contenido Principal -->
    <div v-else-if="team" class="text-[#0F172A]">
      <!-- ENCABEZADO DEL EQUIPO -->
      <div
        class="bg-[#F8FAFC] text-[#0F172A] border border-slate-200 rounded-2xl p-8 mb-8 shadow-xs relative overflow-hidden"
      >
        <div class="flex items-center justify-between mb-6">
          <button
            type="button"
            @click="handleBackNavigation"
            class="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#A855F7] transition-colors cursor-pointer"
          >
            &larr; Volver a la Liga
          </button>
        </div>

        <div class="flex flex-col items-center text-center">
          <div
            class="w-24 h-24 bg-white border-2 border-purple-200 rounded-full flex items-center justify-center text-[#A855F7] font-bold text-3xl overflow-hidden shadow-2xs mb-4"
          >
            <img
              v-if="team.logo"
              :src="getImageUrl(team.logo)"
              class="w-full h-full object-cover"
              @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
            />
            <span v-else>{{ (team.name || 'E').charAt(0).toUpperCase() }}</span>
          </div>
          <h1 class="text-3xl font-bold tracking-tight mb-1 text-[#0F172A]">
            {{ team.name }}
          </h1>
          <p v-if="team.location" class="text-[#64748B] text-sm inline-flex items-center gap-1.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-4 h-4 text-[#A855F7] shrink-0"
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
            <span>{{ team.location }}</span>
          </p>
        </div>

        <!-- MENÚ DE PESTAÑAS (TABS) -->
        <nav class="flex justify-center gap-8 border-t border-slate-200 mt-8 pt-4 overflow-x-auto">
          <button
            type="button"
            @click="activeTab = 'plantilla'"
            :class="
              activeTab === 'plantilla'
                ? 'text-[#A855F7] border-b-2 border-[#A855F7] pb-1'
                : 'text-[#64748B] hover:text-[#0F172A]'
            "
            class="font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            Plantilla
          </button>
          <button
            type="button"
            @click="activeTab = 'partidos'"
            :class="
              activeTab === 'partidos'
                ? 'text-[#A855F7] border-b-2 border-[#A855F7] pb-1'
                : 'text-[#64748B] hover:text-[#0F172A]'
            "
            class="font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            Partidos
          </button>
          <button
            type="button"
            @click="activeTab = 'temporada'"
            :class="
              activeTab === 'temporada'
                ? 'text-[#A855F7] border-b-2 border-[#A855F7] pb-1'
                : 'text-[#64748B] hover:text-[#0F172A]'
            "
            class="font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            Temporada
          </button>
        </nav>
      </div>

      <!-- ==========================================
           ZONA DE CONTENIDO DE LAS PESTAÑAS
           ========================================== -->

      <!-- 1. PESTAÑA: PLANTILLA -->
      <div v-if="activeTab === 'plantilla'">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 class="text-xl font-bold text-[#0F172A]">Plantilla de Jugadores</h3>
            <p class="text-[#64748B] text-sm">
              Haz clic en un jugador para ver su perfil y estadísticas o editarlos.
            </p>
          </div>
          <button
            type="button"
            @click="openAddPlayerModal"
            class="bg-[#A855F7] hover:bg-[#9333EA] text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors shadow-lg shadow-purple-500/20 cursor-pointer shrink-0"
          >
            + Agregar Jugador
          </button>
        </div>

        <div
          v-if="players.length === 0"
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-12 text-center shadow-xs"
        >
          <p class="text-[#64748B] text-sm italic">
            Este equipo aún no tiene jugadores registrados.
          </p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="jugador in players"
            :key="jugador.id"
            @click="openPlayerProfile(jugador)"
            class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-[#A855F7] transition-all cursor-pointer flex items-center justify-between group"
          >
            <div class="flex items-center gap-3">
              <!-- Foto del Jugador -->
              <div
                class="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-[#A855F7] overflow-hidden shrink-0"
              >
                <img
                  v-if="jugador.photo || jugador.foto"
                  :src="getImageUrl(jugador.photo || jugador.foto)"
                  class="w-full h-full object-cover"
                  @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                />
                <span v-else class="text-xs">
                  {{ (jugador.name || 'J').charAt(0).toUpperCase() }}
                </span>
              </div>
              <div>
                <h4
                  class="font-bold text-[#0F172A] group-hover:text-[#A855F7] transition-colors text-sm"
                >
                  {{ jugador.name }}
                </h4>

                <!-- ALERTA SI ESTÁ SUSPENDIDO -->
                <p
                  v-if="Number(jugador.suspended_matches || jugador.partidos_suspendidos || 0) > 0"
                  class="text-xs font-semibold text-[#DC2626] mt-0.5 flex items-center gap-1"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-3.5 h-3.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m4.9 4.9 14.2 14.2" />
                  </svg>
                  <span>
                    Suspendido: {{ jugador.suspended_matches || jugador.partidos_suspendidos }}
                    {{
                      Number(jugador.suspended_matches || jugador.partidos_suspendidos) === 1
                        ? 'partido'
                        : 'partidos'
                    }}
                  </span>
                </p>
              </div>
            </div>

            <!-- Dorsal -->
            <span
              class="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-[#A855F7]"
            >
              #{{ jugador.number || '0' }}
            </span>
          </div>
        </div>
      </div>

      <!-- 2. PESTAÑA: PARTIDOS -->
      <div v-if="activeTab === 'partidos'" class="space-y-4">
        <div class="mb-4">
          <h3 class="text-xl font-bold text-[#0F172A]">Calendario y Resultados</h3>
          <p class="text-[#64748B] text-sm">Encuentros disputados y pendientes de este club.</p>
        </div>

        <div
          v-if="matches.length === 0"
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-12 text-center shadow-xs"
        >
          <p class="text-[#64748B] text-sm italic">No hay partidos registrados para este equipo.</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="match in matches"
            :key="match.id"
            class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-purple-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div class="flex items-center gap-3 flex-1">
              <!-- Equipo Local (Nombre + Escudo) -->
              <div class="flex items-center gap-2 flex-1 justify-end overflow-hidden">
                <span class="font-bold text-[#0F172A] text-sm text-right truncate">
                  {{ match.teamA?.name || match.team_a?.name || 'Local' }}
                </span>
                <div
                  class="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-[10px] text-[#A855F7] shrink-0 overflow-hidden"
                >
                  <img
                    v-if="
                      match.teamA?.logo ||
                      match.team_a?.logo ||
                      match.teamA?.shield_url ||
                      match.team_a?.shield_url
                    "
                    :src="
                      getImageUrl(
                        match.teamA?.logo ||
                          match.team_a?.logo ||
                          match.teamA?.shield_url ||
                          match.team_a?.shield_url,
                      )
                    "
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else>{{
                    (match.teamA?.name || match.team_a?.name || 'L').charAt(0).toUpperCase()
                  }}</span>
                </div>
              </div>

              <!-- Marcador o VS -->
              <div
                class="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-[#0F172A] shrink-0"
              >
                <span
                  v-if="match.status === 'completed' || match.status === 'live'"
                  class="text-[#A855F7]"
                >
                  {{ match.score_a }} - {{ match.score_b }}
                </span>
                <span v-else class="text-[#A855F7]">VS</span>
              </div>

              <!-- Equipo Visitante (Escudo + Nombre) -->
              <div class="flex items-center gap-2 flex-1 justify-start overflow-hidden">
                <div
                  class="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-[10px] text-[#A855F7] shrink-0 overflow-hidden"
                >
                  <img
                    v-if="
                      match.teamB?.logo ||
                      match.team_b?.logo ||
                      match.teamB?.shield_url ||
                      match.team_b?.shield_url
                    "
                    :src="
                      getImageUrl(
                        match.teamB?.logo ||
                          match.team_b?.logo ||
                          match.teamB?.shield_url ||
                          match.team_b?.shield_url,
                      )
                    "
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else>{{
                    (match.teamB?.name || match.team_b?.name || 'V').charAt(0).toUpperCase()
                  }}</span>
                </div>
                <span class="font-bold text-[#0F172A] text-sm text-left truncate">
                  {{ match.teamB?.name || match.team_b?.name || 'Visitante' }}
                </span>
              </div>
            </div>

            <div class="text-xs text-[#64748B] sm:text-right shrink-0 space-y-0.5">
              <p class="inline-flex sm:justify-end items-center gap-1 w-full">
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
                <span>{{ match.location || 'Sede por definir' }}</span>
              </p>
              <p class="inline-flex sm:justify-end items-center gap-1 w-full">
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
                <span>{{
                  match.date ? new Date(match.date).toLocaleString() : 'Por programar'
                }}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. PESTAÑA: TEMPORADA -->
      <div v-if="activeTab === 'temporada'" class="space-y-6">
        <!-- Selector de Liga con su logo -->
        <div
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div class="flex items-center gap-3.5 min-w-0">
            <div
              class="w-12 h-12 rounded-xl bg-white border border-purple-200 flex items-center justify-center font-bold text-[#A855F7] overflow-hidden shrink-0 shadow-2xs"
            >
              <img
                v-if="activeLeague?.logo"
                :src="getImageUrl(activeLeague.logo)"
                class="w-full h-full object-cover"
                @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
              />
              <span v-else class="text-sm">{{
                (activeLeague?.name || 'L').charAt(0).toUpperCase()
              }}</span>
            </div>
            <div class="min-w-0">
              <h3 class="text-lg font-bold text-[#0F172A] truncate">
                {{ activeLeague?.name || 'Temporada' }}
              </h3>
              <p class="text-[#64748B] text-xs mt-0.5">
                Posición actual en la tabla de clasificación y estadísticas de la liga.
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <label for="season-league-select" class="sr-only">Seleccionar liga</label>
            <select
              id="season-league-select"
              v-if="enrolledLeagues.length > 0"
              v-model="selectedLeagueId"
              @change="handleLeagueChange"
              class="bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#0F172A] focus:ring-2 focus:ring-[#A855F7] focus:border-[#A855F7] focus:outline-none min-w-52 cursor-pointer"
            >
              <option v-for="lg in enrolledLeagues" :key="lg.id" :value="String(lg.id)">
                {{ lg.name }}
              </option>
            </select>
          </div>
        </div>

        <!-- Cargando temporada -->
        <div
          v-if="loadingSeason"
          class="py-10 text-center text-[#64748B] text-sm font-medium flex flex-col items-center justify-center gap-2.5"
        >
          <div
            class="w-7 h-7 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin"
          ></div>
          Cargando tabla de clasificación y estadísticas...
        </div>

        <template v-else>
          <!-- Resumen de partidos y goles -->
          <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
              <p class="text-[11px] text-[#64748B] font-semibold uppercase mb-1">Partidos</p>
              <p class="text-2xl font-bold text-[#0F172A]">{{ seasonStats.matchesPlayed }}</p>
            </div>
            <div class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
              <p class="text-[11px] text-[#64748B] font-semibold uppercase mb-1">Victorias</p>
              <p class="text-2xl font-bold text-[#16A34A]">{{ seasonStats.wins }}</p>
            </div>
            <div class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
              <p class="text-[11px] text-[#64748B] font-semibold uppercase mb-1">Derrotas</p>
              <p class="text-2xl font-bold text-[#DC2626]">{{ seasonStats.losses }}</p>
            </div>
            <div class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
              <p class="text-[11px] text-[#64748B] font-semibold uppercase mb-1">Goles a favor</p>
              <p class="text-2xl font-bold text-[#A855F7]">{{ seasonStats.goalsFor }}</p>
            </div>
            <div class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
              <p class="text-[11px] text-[#64748B] font-semibold uppercase mb-1">Goles en contra</p>
              <p class="text-2xl font-bold text-[#CA8A04]">{{ seasonStats.goalsAgainst }}</p>
            </div>
          </div>

          <!-- Estadísticas destacadas del equipo en la liga -->
          <div class="bg-[#FFFFFF] border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div class="border-b border-slate-200 pb-3 flex items-center justify-between gap-2">
              <div>
                <h4 class="text-sm font-bold text-[#0F172A] uppercase tracking-wider">
                  Estadísticas en {{ activeLeague?.name || 'la liga' }}
                </h4>
                <p class="text-xs text-[#64748B] mt-0.5">
                  Rendimiento acumulado del equipo dentro de esta competencia.
                </p>
              </div>
              <span
                v-if="currentTeamStandingRow"
                class="px-3 py-1 rounded-xl bg-purple-50 border border-purple-200 text-[#A855F7] text-xs font-bold shrink-0"
              >
                Puesto #{{ currentTeamStandingRow.position }}
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Puntos
                </span>
                <p class="text-2xl font-bold text-[#A855F7] mt-1">
                  {{ currentTeamStandingRow ? currentTeamStandingRow.points : seasonStats.points }}
                  pts
                </p>
                <span class="text-xs text-[#64748B]">
                  {{ seasonStats.draws }} {{ seasonStats.draws === 1 ? 'empate' : 'empates' }}
                </span>
              </div>

              <div class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Diferencia de Goles
                </span>
                <p
                  class="text-2xl font-bold mt-1"
                  :class="
                    seasonStats.goalDifference > 0
                      ? 'text-[#16A34A]'
                      : seasonStats.goalDifference < 0
                        ? 'text-[#DC2626]'
                        : 'text-[#0F172A]'
                  "
                >
                  {{
                    seasonStats.goalDifference > 0
                      ? `+${seasonStats.goalDifference}`
                      : seasonStats.goalDifference
                  }}
                </p>
                <span class="text-xs text-[#64748B]">
                  Promedio {{ seasonStats.goalsPerMatch }} GF/partido
                </span>
              </div>

              <div class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Efectividad
                </span>
                <p class="text-2xl font-bold text-[#0F172A] mt-1">{{ seasonStats.winRate }}%</p>
                <span class="text-xs text-[#64748B]">
                  {{ seasonStats.wins }} de {{ seasonStats.matchesPlayed }} jugados
                </span>
              </div>

              <div class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Racha Invicta
                </span>
                <p class="text-2xl font-bold text-[#16A34A] mt-1">
                  {{ seasonStats.bestUnbeatenStreak }}
                </p>
                <span class="text-xs text-[#64748B]">
                  {{
                    seasonStats.bestUnbeatenStreak === 1 ? 'partido seguido' : 'partidos seguidos'
                  }}
                </span>
              </div>
            </div>
          </div>

          <!-- Tabla de clasificación (del 1.er lugar hasta el equipo, o top 3 si va 1.º) -->
          <div class="bg-[#FFFFFF] border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div
              class="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-3"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div
                  class="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-xs text-[#A855F7] overflow-hidden shrink-0"
                >
                  <img
                    v-if="activeLeague?.logo"
                    :src="getImageUrl(activeLeague.logo)"
                    class="w-full h-full object-cover"
                    @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
                  />
                  <span v-else>{{ (activeLeague?.name || 'L').charAt(0).toUpperCase() }}</span>
                </div>
                <div class="min-w-0">
                  <h4 class="text-sm font-bold text-[#0F172A] truncate">
                    Tabla de Clasificación — {{ activeLeague?.name || 'Liga' }}
                  </h4>
                  <p class="text-[11px] text-[#64748B]">
                    <template v-if="currentTeamStandingRow?.position === 1">
                      Mostrando los primeros 3 lugares por ir en 1.er puesto.
                    </template>
                    <template v-else-if="currentTeamStandingRow">
                      Mostrando del 1.er lugar hasta el puesto #{{
                        currentTeamStandingRow.position
                      }}.
                    </template>
                    <template v-else> Posiciones de la competencia. </template>
                  </p>
                </div>
              </div>
            </div>

            <div
              v-if="visibleStandingsTable.length === 0"
              class="py-10 text-center text-[#64748B] text-xs italic"
            >
              No hay datos de clasificación disponibles para esta liga todavía.
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead
                  class="bg-[#F8FAFC] border-b border-slate-200 text-[#64748B] text-[11px] font-semibold uppercase tracking-wider"
                >
                  <tr>
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4">Equipo</th>
                    <th class="py-3 px-3 text-center">PJ</th>
                    <th class="py-3 px-3 text-center">G</th>
                    <th class="py-3 px-3 text-center">E</th>
                    <th class="py-3 px-3 text-center">P</th>
                    <th class="py-3 px-3 text-center">GF</th>
                    <th class="py-3 px-3 text-center">GC</th>
                    <th class="py-3 px-3 text-center">DG</th>
                    <th class="py-3 px-4 text-center">PTS</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                  <tr
                    v-for="row in visibleStandingsTable"
                    :key="row.key"
                    :class="
                      row.isCurrentTeam
                        ? 'bg-purple-50/70 font-bold text-[#0F172A]'
                        : 'bg-[#FFFFFF] hover:bg-purple-50/20 text-[#0F172A]'
                    "
                    class="transition-colors"
                  >
                    <td class="py-3 px-4 font-bold text-[#64748B]">{{ row.position }}</td>
                    <td class="py-3 px-4">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div
                          class="w-7 h-7 rounded-full bg-[#F8FAFC] border border-slate-200 flex items-center justify-center font-bold text-[10px] text-[#A855F7] overflow-hidden shrink-0"
                        >
                          <img
                            v-if="row.logo"
                            :src="getImageUrl(row.logo)"
                            class="w-full h-full object-cover"
                            @error="
                              (e: Event) => ((e.target as HTMLImageElement).style.display = 'none')
                            "
                          />
                          <span v-else>{{ (row.name || 'E').charAt(0).toUpperCase() }}</span>
                        </div>
                        <span class="truncate font-semibold text-[#0F172A]">{{ row.name }}</span>
                        <span
                          v-if="row.isCurrentTeam"
                          class="px-2 py-0.5 rounded-md bg-[#A855F7] text-white text-[10px] font-bold shrink-0"
                        >
                          Este equipo
                        </span>
                      </div>
                    </td>
                    <td class="py-3 px-3 text-center">{{ row.played }}</td>
                    <td class="py-3 px-3 text-center text-[#16A34A] font-semibold">
                      {{ row.wins }}
                    </td>
                    <td class="py-3 px-3 text-center text-[#64748B]">{{ row.draws }}</td>
                    <td class="py-3 px-3 text-center text-[#DC2626] font-semibold">
                      {{ row.losses }}
                    </td>
                    <td class="py-3 px-3 text-center">{{ row.gf }}</td>
                    <td class="py-3 px-3 text-center">{{ row.gc }}</td>
                    <td
                      class="py-3 px-3 text-center font-semibold"
                      :class="
                        row.gd > 0
                          ? 'text-[#16A34A]'
                          : row.gd < 0
                            ? 'text-[#DC2626]'
                            : 'text-[#64748B]'
                      "
                    >
                      {{ row.gd > 0 ? `+${row.gd}` : row.gd }}
                    </td>
                    <td class="py-3 px-4 text-center">
                      <span
                        class="inline-block px-2.5 py-1 rounded-lg bg-purple-50 border border-purple-200 text-[#A855F7] font-bold"
                      >
                        {{ row.points }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- MODAL: CREAR / EDITAR JUGADOR -->
    <AddPlayerModal
      v-if="showPlayerModal"
      :team-id="Number(teamId)"
      :team-name="team?.name || ''"
      :player-to-edit="playerToEdit"
      @close="closePlayerModal"
      @created="handlePlayerActionDone"
      @updated="handlePlayerActionDone"
    />

    <!-- MODAL: PERFIL Y ESTADÍSTICAS DEL JUGADOR -->
    <div
      v-if="showPlayerProfileModal && selectedPlayer"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs text-[#0F172A]"
    >
      <div
        class="bg-[#FFFFFF] border border-slate-200 rounded-3xl p-6 w-full max-w-md shadow-2xl overflow-hidden flex flex-col"
      >
        <div class="flex justify-between items-start mb-4">
          <span
            class="px-3 py-1 bg-purple-50 border border-purple-200 text-[#A855F7] text-xs font-bold rounded-lg"
          >
            Ficha de Jugador
          </span>
          <button
            type="button"
            @click="showPlayerProfileModal = false"
            class="text-[#64748B] hover:text-[#0F172A] text-2xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div class="flex flex-col items-center text-center pb-6 border-b border-slate-200">
          <div
            class="w-20 h-20 rounded-full bg-[#F8FAFC] border-2 border-purple-200 text-[#A855F7] font-bold flex items-center justify-center overflow-hidden shadow-2xs mb-3"
          >
            <img
              v-if="selectedPlayer.photo || selectedPlayer.foto"
              :src="getImageUrl(selectedPlayer.photo || selectedPlayer.foto)"
              class="w-full h-full object-cover"
              @error="(e: Event) => ((e.target as HTMLImageElement).style.display = 'none')"
            />
            <span v-else class="text-xl">
              {{ (selectedPlayer.name || 'J').charAt(0).toUpperCase() }}
            </span>
          </div>
          <h3 class="text-xl font-bold text-[#0F172A]">{{ selectedPlayer.name }}</h3>
          <p class="text-xs text-[#64748B] capitalize mt-0.5">
            {{ selectedPlayer.position || 'Posición no definida' }}
            <span v-if="selectedPlayer.age">&bull; {{ selectedPlayer.age }} años</span>
          </p>
          <div
            class="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#A855F7] rounded-xl text-xs font-bold"
          >
            Dorsal #{{ selectedPlayer.number || '0' }}
          </div>
        </div>

        <div class="py-5">
          <h4 class="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-4">
            Estadísticas en la Liga
          </h4>

          <div class="grid grid-cols-2 gap-3">
            <div class="bg-[#F8FAFC] p-3.5 rounded-2xl border border-slate-200 text-center">
              <span class="block text-2xl font-bold text-[#A855F7]">{{
                selectedPlayer.goals || 0
              }}</span>
              <span class="text-xs font-medium text-[#64748B]">Goles</span>
            </div>
            <div class="bg-[#F8FAFC] p-3.5 rounded-2xl border border-slate-200 text-center">
              <span class="block text-2xl font-bold text-[#16A34A]">{{
                selectedPlayer.assists || 0
              }}</span>
              <span class="text-xs font-medium text-[#64748B]">Asistencias</span>
            </div>
            <div class="bg-[#F8FAFC] p-3.5 rounded-2xl border border-slate-200 text-center">
              <span class="block text-2xl font-bold text-[#0F172A]">{{
                selectedPlayer.matches_played || 0
              }}</span>
              <span class="text-xs font-medium text-[#64748B]">Partidos Jugados</span>
            </div>
            <div
              class="bg-[#F8FAFC] p-3.5 rounded-2xl border border-slate-200 text-center flex items-center justify-around"
            >
              <div>
                <span class="block text-lg font-bold text-[#CA8A04]">{{
                  selectedPlayer.yellow_cards || 0
                }}</span>
                <span class="text-[11px] text-[#64748B]">Amarillas</span>
              </div>
              <div class="border-r border-slate-200 h-8"></div>
              <div>
                <span class="block text-lg font-bold text-[#DC2626]">{{
                  selectedPlayer.red_cards || 0
                }}</span>
                <span class="text-[11px] text-[#64748B]">Rojas</span>
              </div>
            </div>
          </div>
        </div>

        <div class="flex gap-2 mt-2">
          <button
            type="button"
            @click="openEditPlayer(selectedPlayer)"
            class="flex-1 bg-[#A855F7] hover:bg-[#9333EA] text-white font-semibold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
          >
            Editar Jugador
          </button>
          <button
            type="button"
            @click="showPlayerProfileModal = false"
            class="bg-[#F8FAFC] hover:bg-slate-200/70 border border-slate-200 text-[#0F172A] font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import api from '../services/api'

import DashboardLayout from './components/modals/DashboardLayout.vue'
import AddPlayerModal from './components/modals/AddPlayerModal.vue'

interface LeagueOption {
  id: string | number
  name: string
  logo?: string | null
}

interface StandingRow {
  key: string
  teamId?: number | string
  name: string
  logo?: string | null
  played: number
  wins: number
  draws: number
  losses: number
  gf: number
  gc: number
  gd: number
  points: number
  position: number
  isCurrentTeam: boolean
}

const STANDINGS_RETURN_KEY = 'ligapro_standings_return'

const route = useRoute()
const router = useRouter()
const teamId = computed(() => route.params.id)

const activeTab = ref<'plantilla' | 'partidos' | 'temporada'>('plantilla')
const showPlayerModal = ref(false)

const showPlayerProfileModal = ref(false)
const selectedPlayer = ref<any>(null)
const playerToEdit = ref<any>(null)

const team = ref<any>(null)
const players = ref<any[]>([])
const matches = ref<any[]>([])
const seasonMatches = ref<any[]>([])
const leagueTeams = ref<any[]>([])
const leagueStandingsRaw = ref<any[]>([])
const fetchedLeague = ref<any>(null)
const selectedLeagueId = ref<string>('')
const loading = ref<boolean>(true)
const loadingSeason = ref<boolean>(false)
const error = ref<string | null>(null)

const enrolledLeagues = computed<LeagueOption[]>(() => {
  const map = new Map<string, LeagueOption>()

  const pushLeague = (raw: any, fallbackId?: string | number) => {
    if (!raw && !fallbackId) return
    const id = raw?.id ?? fallbackId
    if (!id) return
    const key = String(id)
    const existing = map.get(key)
    const name =
      raw?.nombre ||
      raw?.name ||
      existing?.name ||
      (String(id) === String(team.value?.league_id) && fetchedLeague.value
        ? fetchedLeague.value.nombre || fetchedLeague.value.name
        : null) ||
      `Liga #${id}`
    const logo =
      raw?.logo ||
      raw?.shield_url ||
      existing?.logo ||
      (String(id) === String(team.value?.league_id) && fetchedLeague.value
        ? fetchedLeague.value.logo || fetchedLeague.value.shield_url
        : null) ||
      null

    map.set(key, { id, name, logo })
  }

  const enrolledList = team.value?.enrolled_leagues || []
  if (Array.isArray(enrolledList)) {
    enrolledList.forEach((item: any) => pushLeague(item))
  }

  const list = team.value?.leagues || team.value?.ligas || []
  if (Array.isArray(list)) {
    list.forEach((item: any) => pushLeague(item))
  }

  if (team.value?.league) pushLeague(team.value.league)
  if (team.value?.liga) pushLeague(team.value.liga)
  if (fetchedLeague.value) pushLeague(fetchedLeague.value, team.value?.league_id)
  if (team.value?.league_id) pushLeague(null, team.value.league_id)

  matches.value.forEach((m: any) => {
    if (m.league) pushLeague(m.league, m.league_id)
    else if (m.liga) pushLeague(m.liga, m.league_id)
    else if (m.league_id) pushLeague(null, m.league_id)
  })

  return Array.from(map.values())
})

const activeLeague = computed<LeagueOption | null>(() => {
  if (!selectedLeagueId.value && enrolledLeagues.value.length === 0) return null
  return (
    enrolledLeagues.value.find((lg) => String(lg.id) === String(selectedLeagueId.value)) ||
    enrolledLeagues.value[0] ||
    null
  )
})

const currentTeamIdsSet = computed(() => {
  const ids = new Set<number>([Number(teamId.value)])
  leagueTeams.value.forEach((t: any) => {
    const sameName =
      t?.name &&
      team.value?.name &&
      String(t.name).trim().toLowerCase() === String(team.value.name).trim().toLowerCase()
    const sameUser =
      t?.user_id && team.value?.user_id && Number(t.user_id) === Number(team.value.user_id)
    if (sameName || sameUser) {
      ids.add(Number(t.id))
    }
  })
  return ids
})

const isSameCurrentTeam = (candidateId?: number | string | null, candidateName?: string | null) => {
  if (
    candidateId !== undefined &&
    candidateId !== null &&
    currentTeamIdsSet.value.has(Number(candidateId))
  ) {
    return true
  }
  if (
    candidateName &&
    team.value?.name &&
    String(candidateName).trim().toLowerCase() === String(team.value.name).trim().toLowerCase()
  ) {
    return true
  }
  return false
}

const standingsTable = computed<StandingRow[]>(() => {
  const rowsMap = new Map<string, Omit<StandingRow, 'position'>>()

  const ensureRow = (
    idVal: number | string | undefined,
    nameVal: string,
    logoVal?: string | null,
  ) => {
    const normalizedName = String(nameVal || 'Equipo').trim()
    const key =
      idVal !== undefined && idVal !== null && String(idVal) !== ''
        ? `id-${String(idVal)}`
        : `name-${normalizedName.toLowerCase()}`

    if (!rowsMap.has(key)) {
      rowsMap.set(key, {
        key,
        teamId: idVal,
        name: normalizedName,
        logo: logoVal ?? null,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        gf: 0,
        gc: 0,
        gd: 0,
        points: 0,
        isCurrentTeam: isSameCurrentTeam(idVal, normalizedName),
      })
    } else if (logoVal && !rowsMap.get(key)!.logo) {
      rowsMap.get(key)!.logo = logoVal
    }

    return rowsMap.get(key)!
  }

  leagueTeams.value.forEach((t: any) => {
    ensureRow(t.id, t.nombre || t.name || 'Equipo', t.logo || t.shield_url || null)
  })

  if (Array.isArray(leagueStandingsRaw.value) && leagueStandingsRaw.value.length > 0) {
    leagueStandingsRaw.value.forEach((item: any) => {
      const tObj = item.team || item.equipo || {}
      const rId = item.team_id ?? tObj.id
      const rName = item.team_name || item.nombre || tObj.nombre || tObj.name || 'Equipo'
      const rLogo = item.logo || tObj.logo || tObj.shield_url || null
      const row = ensureRow(rId, rName, rLogo)

      row.played = Number(item.played ?? item.pj ?? item.matches_played ?? 0)
      row.wins = Number(item.wins ?? item.w ?? item.ganados ?? 0)
      row.draws = Number(item.draws ?? item.d ?? item.empatados ?? 0)
      row.losses = Number(item.losses ?? item.l ?? item.perdidos ?? 0)
      row.gf = Number(item.goals_for ?? item.gf ?? item.goles_favor ?? 0)
      row.gc = Number(item.goals_against ?? item.gc ?? item.goles_contra ?? 0)
      row.gd =
        item.goal_difference !== undefined || item.dg !== undefined
          ? Number(item.goal_difference ?? item.dg)
          : row.gf - row.gc
      row.points = Number(item.points ?? item.pts ?? item.puntos ?? 0)
    })
  } else {
    seasonMatches.value.forEach((m: any) => {
      if (m.status !== 'completed' && m.status !== 'live') return

      const homeObj = m.teamA || m.team_a || {}
      const awayObj = m.teamB || m.team_b || {}
      const homeId = m.team_a_id ?? homeObj.id
      const awayId = m.team_b_id ?? awayObj.id
      const homeName = homeObj.nombre || homeObj.name || 'Local'
      const awayName = awayObj.nombre || awayObj.name || 'Visitante'
      const homeLogo = homeObj.logo || homeObj.shield_url || null
      const awayLogo = awayObj.logo || awayObj.shield_url || null

      const homeRow = ensureRow(homeId, homeName, homeLogo)
      const awayRow = ensureRow(awayId, awayName, awayLogo)

      const sa = Number(m.score_a ?? 0)
      const sb = Number(m.score_b ?? 0)

      homeRow.played++
      awayRow.played++
      homeRow.gf += sa
      homeRow.gc += sb
      awayRow.gf += sb
      awayRow.gc += sa

      if (sa > sb) {
        homeRow.wins++
        awayRow.losses++
        homeRow.points += 3
      } else if (sb > sa) {
        awayRow.wins++
        homeRow.losses++
        awayRow.points += 3
      } else {
        homeRow.draws++
        awayRow.draws++
        homeRow.points += 1
        awayRow.points += 1

        if (m.has_shootouts && m.shootout_winner_id) {
          const winnerId = Number(m.shootout_winner_id)
          if (homeId && Number(homeId) === winnerId) homeRow.points += 1
          if (awayId && Number(awayId) === winnerId) awayRow.points += 1
        }
      }

      homeRow.gd = homeRow.gf - homeRow.gc
      awayRow.gd = awayRow.gf - awayRow.gc
    })
  }

  const sorted = Array.from(rowsMap.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.gd !== a.gd) return b.gd - a.gd
    if (b.gf !== a.gf) return b.gf - a.gf
    return a.name.localeCompare(b.name)
  })

  return sorted.map((row, idx) => ({
    ...row,
    position: idx + 1,
  }))
})

const currentTeamStandingRow = computed<StandingRow | null>(() => {
  return standingsTable.value.find((r) => r.isCurrentTeam) || null
})

const visibleStandingsTable = computed<StandingRow[]>(() => {
  const table = standingsTable.value
  if (table.length === 0) return []

  const pos = currentTeamStandingRow.value?.position
  if (!pos) return table.slice(0, 3)

  const limit = pos === 1 ? 3 : pos
  return table.slice(0, limit)
})

const consumeStandingsReturn = (): string | null => {
  const raw = sessionStorage.getItem(STANDINGS_RETURN_KEY)
  if (!raw) return null

  sessionStorage.removeItem(STANDINGS_RETURN_KEY)

  try {
    const saved = JSON.parse(raw) as { teamId?: string; returnTo?: string }
    const currentTeamId = String(teamId.value ?? '')
    if (saved.teamId === currentTeamId && saved.returnTo) {
      return saved.returnTo
    }
  } catch {
    return null
  }

  return null
}

const handleBackNavigation = () => {
  const customReturnTo = consumeStandingsReturn()
  if (customReturnTo) {
    router.push(customReturnTo)
    return
  }

  const primaryLeagueId =
    selectedLeagueId.value || team.value?.league_id || enrolledLeagues.value[0]?.id
  if (primaryLeagueId) {
    router.push(`/leagues/${primaryLeagueId}`)
    return
  }

  router.back()
}

onBeforeRouteLeave((_to, _from, next) => {
  const customReturnTo = consumeStandingsReturn()
  if (customReturnTo) {
    next(customReturnTo)
    return
  }
  next()
})

const getImageUrl = (path: string | null): string => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    if (path.startsWith('http://localhost/storage'))
      return path.replace('http://localhost', 'http://localhost:8000')
    return path
  }
  return `http://localhost:8000/storage/${path}`
}

const computeStatsForMatches = (matchList: any[], targetTeamIds: Set<number>) => {
  let matchesPlayed = 0
  let wins = 0
  let draws = 0
  let losses = 0
  let goalsFor = 0
  let goalsAgainst = 0
  let points = 0
  let currentUnbeaten = 0
  let bestUnbeatenStreak = 0

  const playedMatches = matchList.filter((m) => m.status === 'completed' || m.status === 'live')

  playedMatches.forEach((m) => {
    const homeId = Number(m.team_a_id ?? m.teamA?.id ?? 0)
    const awayId = Number(m.team_b_id ?? m.teamB?.id ?? 0)
    const isHome = targetTeamIds.has(homeId)
    const isAway = targetTeamIds.has(awayId)

    if (!isHome && !isAway) return

    matchesPlayed++
    const gf = isHome ? Number(m.score_a ?? 0) : Number(m.score_b ?? 0)
    const ga = isHome ? Number(m.score_b ?? 0) : Number(m.score_a ?? 0)
    goalsFor += gf
    goalsAgainst += ga

    let matchPoints = 0
    if (gf > ga) {
      wins++
      matchPoints = 3
      currentUnbeaten++
    } else if (gf < ga) {
      losses++
      currentUnbeaten = 0
    } else {
      draws++
      matchPoints = 1
      currentUnbeaten++

      if (m.has_shootouts) {
        const winnerId = m.shootout_winner_id ? Number(m.shootout_winner_id) : null
        if (winnerId && targetTeamIds.has(winnerId)) {
          matchPoints += 1
        }
      }
    }

    points += matchPoints
    if (currentUnbeaten > bestUnbeatenStreak) {
      bestUnbeatenStreak = currentUnbeaten
    }
  })

  const goalDifference = goalsFor - goalsAgainst
  const winRate = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0
  const goalsPerMatch = matchesPlayed > 0 ? (goalsFor / matchesPlayed).toFixed(1) : '0.0'

  return {
    matchesPlayed,
    wins,
    draws,
    losses,
    goalsFor,
    goalsAgainst,
    points,
    goalDifference,
    winRate,
    goalsPerMatch,
    bestUnbeatenStreak,
  }
}

const seasonStats = computed(() => {
  const standing = currentTeamStandingRow.value
  const base = computeStatsForMatches(seasonMatches.value, currentTeamIdsSet.value)

  if (!standing) return base

  const matchesPlayed = standing.played || base.matchesPlayed
  const wins = standing.wins || base.wins
  const draws = standing.draws || base.draws
  const losses = standing.losses || base.losses
  const goalsFor = standing.gf || base.goalsFor
  const goalsAgainst = standing.gc || base.goalsAgainst
  const points = standing.points || base.points
  const goalDifference = goalsFor - goalsAgainst
  const winRate = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0
  const goalsPerMatch = matchesPlayed > 0 ? (goalsFor / matchesPlayed).toFixed(1) : '0.0'

  return {
    matchesPlayed,
    wins,
    draws,
    losses,
    goalsFor,
    goalsAgainst,
    points,
    goalDifference,
    winRate,
    goalsPerMatch,
    bestUnbeatenStreak: base.bestUnbeatenStreak,
  }
})

const loadSeasonForLeague = async (leagueId: string) => {
  if (!leagueId) {
    seasonMatches.value = []
    leagueTeams.value = []
    leagueStandingsRaw.value = []
    return
  }

  try {
    loadingSeason.value = true
    const [leagueRes, matchesRes] = await Promise.all([
      api.get(`/leagues/${leagueId}`),
      api.get('/matches', { params: { league_id: leagueId } }),
    ])

    const lData = leagueRes.data
    const leagueObj = lData.liga || lData.league || lData.data || lData
    if (leagueObj && !fetchedLeague.value) {
      fetchedLeague.value = leagueObj
    }

    leagueTeams.value = lData.equipos || lData.teams || leagueObj?.equipos || leagueObj?.teams || []
    leagueStandingsRaw.value =
      lData.standings ||
      lData.tabla ||
      lData.clasificacion ||
      leagueObj?.standings ||
      leagueObj?.tabla ||
      []

    const allMatches = matchesRes.data.data || matchesRes.data.matches || matchesRes.data || []
    seasonMatches.value = allMatches
  } catch (err) {
    console.error('Error al cargar datos de la temporada:', err)
    seasonMatches.value = []
    leagueTeams.value = []
    leagueStandingsRaw.value = []
  } finally {
    loadingSeason.value = false
  }
}

const handleLeagueChange = async () => {
  await loadSeasonForLeague(selectedLeagueId.value)
}

const fetchTeamDetails = async () => {
  if (!teamId.value) return
  try {
    loading.value = true
    const response = await api.get(`/teams/${teamId.value}`)
    const res = response.data
    team.value = res.team || res.data || res
    players.value = team.value.players || team.value.jugadores || []

    if (team.value.league_id && !team.value.league && !team.value.liga) {
      try {
        const leagueRes = await api.get(`/leagues/${team.value.league_id}`)
        const lData = leagueRes.data
        fetchedLeague.value = lData.liga || lData.league || lData.data || lData
      } catch {
        fetchedLeague.value = null
      }
    }

    const initialLeagueId = team.value.league_id || enrolledLeagues.value[0]?.id
    if (initialLeagueId) {
      selectedLeagueId.value = String(initialLeagueId)
      const matchesRes = await api.get('/matches', {
        params: { league_id: initialLeagueId },
      })
      const allMatches = matchesRes.data.data || matchesRes.data.matches || matchesRes.data || []
      matches.value = allMatches.filter(
        (m: any) =>
          m.team_a_id === Number(teamId.value) ||
          m.team_b_id === Number(teamId.value) ||
          m.teamA?.id === Number(teamId.value) ||
          m.teamB?.id === Number(teamId.value),
      )
      await loadSeasonForLeague(String(initialLeagueId))
    }
  } catch (err: any) {
    console.error('Error al consultar el equipo:', err)
    error.value = 'No se pudo cargar la información del equipo.'
  } finally {
    loading.value = false
  }
}

const openPlayerProfile = (jugador: any) => {
  selectedPlayer.value = jugador
  showPlayerProfileModal.value = true
}

const openAddPlayerModal = () => {
  playerToEdit.value = null
  showPlayerModal.value = true
}

const openEditPlayer = (jugador: any) => {
  showPlayerProfileModal.value = false
  playerToEdit.value = { ...jugador }
  showPlayerModal.value = true
}

const closePlayerModal = () => {
  showPlayerModal.value = false
  playerToEdit.value = null
}

const handlePlayerActionDone = async () => {
  closePlayerModal()
  await fetchTeamDetails()

  if (selectedPlayer.value) {
    const updated = players.value.find((p) => p.id === selectedPlayer.value.id)
    if (updated) {
      selectedPlayer.value = updated
    }
  }
}

onMounted(() => {
  fetchTeamDetails()
})
</script>

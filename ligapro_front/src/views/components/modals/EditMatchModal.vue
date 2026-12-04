<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
  >
    <div
      class="bg-[#FFFFFF] border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden text-[#0F172A]"
    >
      <!-- HEADER -->
      <div
        class="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-[#F8FAFC]"
      >
        <div>
          <h3 class="text-base font-bold text-[#0F172A] tracking-tight">
            Administración de Partido
          </h3>
          <p class="text-xs text-[#64748B]">
            Marcador oficial, alineaciones e incidencias del encuentro.
          </p>
        </div>
        <button
          type="button"
          @click="$emit('close')"
          class="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:border-[#A855F7] font-semibold transition-colors cursor-pointer"
          aria-label="Cerrar modal"
        >
          &times;
        </button>
      </div>

      <!-- BODY -->
      <div class="p-6 overflow-y-auto space-y-6 flex-1 bg-[#FFFFFF] text-[#0F172A]">
        <div v-if="loading" class="flex flex-col items-center justify-center py-14">
          <div
            class="w-8 h-8 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin mb-3"
          ></div>
          <p class="text-[#64748B] text-sm font-medium">Cargando datos del encuentro...</p>
        </div>

        <template v-else-if="match">
          <!-- 1. GENERALES Y ESTADO -->
          <div
            class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F8FAFC] p-4 rounded-xl border border-slate-200"
          >
            <div>
              <label
                class="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
              >
                Fecha y Hora
              </label>
              <input
                type="datetime-local"
                v-model="formData.date"
                class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A] focus:ring-2 focus:ring-[#A855F7] focus:border-[#A855F7] focus:outline-none"
              />
            </div>
            <div>
              <label
                class="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
              >
                Sede
              </label>
              <input
                type="text"
                v-model="formData.location"
                placeholder="Campo Principal"
                class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A] focus:ring-2 focus:ring-[#A855F7] focus:border-[#A855F7] focus:outline-none"
              />
            </div>
            <div>
              <label
                class="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
              >
                Estado
              </label>
              <select
                v-model="formData.status"
                class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A] focus:ring-2 focus:ring-[#A855F7] focus:border-[#A855F7] focus:outline-none"
              >
                <option value="scheduled">Programado</option>
                <option value="live">En Vivo</option>
                <option value="completed">Finalizado</option>
                <option value="postponed">Pospuesto</option>
              </select>
            </div>
          </div>

          <!-- 2. MARCADOR OFICIAL -->
          <div class="bg-[#F8FAFC] border border-slate-200 p-5 rounded-xl text-center space-y-4">
            <div>
              <span
                class="text-[11px] font-semibold uppercase tracking-wider text-[#A855F7] block mb-3"
              >
                Marcador Oficial
              </span>
              <div class="flex items-center justify-center gap-3 sm:gap-4">
                <span
                  class="font-bold text-sm sm:text-base truncate max-w-36 text-right text-[#0F172A]"
                >
                  {{ match.teamA?.name || match.team_a?.name }}
                </span>
                <input
                  type="number"
                  v-model.number="formData.score_a"
                  min="0"
                  class="w-16 text-center bg-white border border-slate-300 rounded-lg py-1.5 text-lg font-bold text-[#0F172A] focus:ring-2 focus:ring-[#A855F7] focus:outline-none"
                />
                <span class="text-[#64748B] font-semibold text-xs">VS</span>
                <input
                  type="number"
                  v-model.number="formData.score_b"
                  min="0"
                  class="w-16 text-center bg-white border border-slate-300 rounded-lg py-1.5 text-lg font-bold text-[#0F172A] focus:ring-2 focus:ring-[#A855F7] focus:outline-none"
                />
                <span
                  class="font-bold text-sm sm:text-base truncate max-w-36 text-left text-[#0F172A]"
                >
                  {{ match.teamB?.name || match.team_b?.name }}
                </span>
              </div>
            </div>

            <!-- SHOOTOUTS (PUNTO EXTRA EN EMPATE) -->
            <div v-if="isDrawScore" class="pt-3 border-t border-slate-200 text-left space-y-3">
              <label
                class="flex items-center justify-center gap-2 text-xs font-semibold text-[#A855F7] cursor-pointer"
              >
                <input
                  type="checkbox"
                  v-model="formData.has_shootouts"
                  class="rounded border-slate-300 text-[#A855F7] focus:ring-[#A855F7]"
                />
                Definido en Shootouts (Punto extra +1 pt)
              </label>

              <div
                v-if="formData.has_shootouts"
                class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-lg border border-slate-200"
              >
                <div>
                  <label class="block text-[10px] font-semibold uppercase text-[#64748B] mb-1">
                    SO {{ match.teamA?.name || match.team_a?.name || 'Local' }}
                  </label>
                  <input
                    type="number"
                    min="0"
                    v-model.number="formData.shootout_score_a"
                    class="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-center text-[#0F172A]"
                  />
                </div>

                <div>
                  <label class="block text-[10px] font-semibold uppercase text-[#64748B] mb-1">
                    SO {{ match.teamB?.name || match.team_b?.name || 'Visitante' }}
                  </label>
                  <input
                    type="number"
                    min="0"
                    v-model.number="formData.shootout_score_b"
                    class="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-center text-[#0F172A]"
                  />
                </div>

                <div>
                  <label class="block text-[10px] font-semibold uppercase text-[#64748B] mb-1">
                    Ganador Punto Extra
                  </label>
                  <select
                    v-model="formData.shootout_winner_id"
                    class="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
                  >
                    <option :value="null">Seleccionar...</option>
                    <option :value="teamAId">
                      {{ match.teamA?.name || match.team_a?.name || 'Local' }}
                    </option>
                    <option :value="teamBId">
                      {{ match.teamB?.name || match.team_b?.name || 'Visitante' }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- 3. ALINEACIONES -->
          <div class="space-y-3">
            <div class="border-b border-slate-200 pb-2">
              <h4 class="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                Alineaciones y Elegibilidad
              </h4>
              <p class="text-xs text-[#64748B]">
                Selecciona titulares y suplentes para registrar sus partidos jugados.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Local Lineup -->
              <div class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3">
                <h5
                  class="font-semibold text-xs uppercase tracking-wider text-[#0F172A] flex items-center gap-2"
                >
                  <span class="w-2 h-2 rounded-full bg-[#A855F7]"></span>
                  {{ match.teamA?.name || match.team_a?.name }}
                </h5>
                <div>
                  <span class="text-[11px] font-semibold text-[#A855F7] block mb-1">Titulares</span>
                  <div
                    class="max-h-32 overflow-y-auto space-y-1 bg-white p-2 rounded-lg border border-slate-200 text-xs"
                  >
                    <label
                      v-for="p in getPlayersForTeam(teamAId)"
                      :key="p.id"
                      class="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-md transition-colors"
                    >
                      <input
                        type="checkbox"
                        :value="p.id"
                        v-model="lineformData.home_starters"
                        class="rounded border-slate-300 text-[#A855F7] focus:ring-[#A855F7]"
                      />
                      <span class="font-medium text-[#0F172A]">
                        #{{ p.number || '-' }} {{ p.name }}
                      </span>
                    </label>
                  </div>
                </div>
                <div>
                  <span class="text-[11px] font-semibold text-[#16A34A] block mb-1">
                    Suplentes que ingresaron
                  </span>
                  <div
                    class="max-h-28 overflow-y-auto space-y-1 bg-white p-2 rounded-lg border border-slate-200 text-xs"
                  >
                    <label
                      v-for="p in getPlayersForTeam(teamAId).filter(
                        (x: { id: number }) => !lineformData.home_starters.includes(x.id),
                      )"
                      :key="p.id"
                      class="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-md transition-colors"
                    >
                      <input
                        type="checkbox"
                        :value="p.id"
                        v-model="lineformData.home_substitutes"
                        class="rounded border-slate-300 text-[#16A34A] focus:ring-[#16A34A]"
                      />
                      <span class="font-medium text-[#0F172A]">
                        #{{ p.number || '-' }} {{ p.name }}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <!-- Visitor Lineup -->
              <div class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3">
                <h5
                  class="font-semibold text-xs uppercase tracking-wider text-[#0F172A] flex items-center gap-2"
                >
                  <span class="w-2 h-2 rounded-full bg-[#CA8A04]"></span>
                  {{ match.teamB?.name || match.team_b?.name }}
                </h5>
                <div>
                  <span class="text-[11px] font-semibold text-[#A855F7] block mb-1">Titulares</span>
                  <div
                    class="max-h-32 overflow-y-auto space-y-1 bg-white p-2 rounded-lg border border-slate-200 text-xs"
                  >
                    <label
                      v-for="p in getPlayersForTeam(teamBId)"
                      :key="p.id"
                      class="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-md transition-colors"
                    >
                      <input
                        type="checkbox"
                        :value="p.id"
                        v-model="lineformData.away_starters"
                        class="rounded border-slate-300 text-[#A855F7] focus:ring-[#A855F7]"
                      />
                      <span class="font-medium text-[#0F172A]">
                        #{{ p.number || '-' }} {{ p.name }}
                      </span>
                    </label>
                  </div>
                </div>
                <div>
                  <span class="text-[11px] font-semibold text-[#16A34A] block mb-1">
                    Suplentes que ingresaron
                  </span>
                  <div
                    class="max-h-28 overflow-y-auto space-y-1 bg-white p-2 rounded-lg border border-slate-200 text-xs"
                  >
                    <label
                      v-for="p in getPlayersForTeam(teamBId).filter(
                        (x: { id: number }) => !lineformData.away_starters.includes(x.id),
                      )"
                      :key="p.id"
                      class="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-md transition-colors"
                    >
                      <input
                        type="checkbox"
                        :value="p.id"
                        v-model="lineformData.away_substitutes"
                        class="rounded border-slate-300 text-[#16A34A] focus:ring-[#16A34A]"
                      />
                      <span class="font-medium text-[#0F172A]">
                        #{{ p.number || '-' }} {{ p.name }}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 4. INCIDENCIAS -->
          <div class="space-y-3 pt-1">
            <div class="flex justify-between items-center border-b border-slate-200 pb-2 gap-3">
              <div>
                <h4 class="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                  Incidencias (Goles y Tarjetas)
                </h4>
                <p class="text-[11px] text-[#64748B]">
                  {{
                    isLiveMatch
                      ? 'Registro rápido para goles o tarjetas durante el encuentro.'
                      : 'Carga rápida de goles por jugador o gestión manual de eventos.'
                  }}
                </p>
              </div>
              <button
                type="button"
                @click="addEvent"
                class="text-xs bg-purple-50 border border-purple-200 text-[#A855F7] px-3 py-1.5 rounded-lg font-semibold hover:bg-purple-100 transition-colors cursor-pointer shrink-0"
              >
                + Fila Manual
              </button>
            </div>

            <!-- MODO EN VIVO -->
            <div
              v-if="isLiveMatch"
              class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#A855F7]">
                  Registro Rápido en Vivo
                </span>
                <span class="text-[11px] text-[#64748B]">Gol o tarjeta</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <select
                  v-model="liveQuickForm.type"
                  class="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A]"
                >
                  <option value="goal">Gol</option>
                  <option value="yellow_card">Tarjeta Amarilla</option>
                  <option value="red_card">Tarjeta Roja</option>
                </select>

                <select
                  v-model="liveQuickForm.team_id"
                  @change="liveQuickForm.player_id = null"
                  class="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A]"
                >
                  <option :value="teamAId">{{ match.teamA?.name || match.team_a?.name }}</option>
                  <option :value="teamBId">{{ match.teamB?.name || match.team_b?.name }}</option>
                </select>

                <select
                  v-model="liveQuickForm.player_id"
                  class="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A]"
                >
                  <option :value="null">Jugador...</option>
                  <option
                    v-for="p in getPlayersForTeam(liveQuickForm.team_id)"
                    :key="p.id"
                    :value="p.id"
                  >
                    #{{ p.number || '-' }} {{ p.name }}
                  </option>
                </select>

                <div class="flex items-center gap-2">
                  <input
                    type="number"
                    v-model.number="liveQuickForm.minute"
                    placeholder="Min"
                    min="1"
                    max="120"
                    class="w-16 bg-white border border-slate-300 rounded-lg px-2 py-2 text-xs font-medium text-center text-[#0F172A]"
                  />
                  <button
                    type="button"
                    @click="applyLiveQuickIncident"
                    class="flex-1 bg-[#A855F7] hover:bg-[#9333EA] text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Agregar
                  </button>
                </div>
              </div>
            </div>

            <!-- MODO EDICIÓN / POST-PARTIDO -->
            <div v-else class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#A855F7]">
                  Carga Rápida de Goles por Jugador
                </span>
                <label
                  class="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    v-model="bulkGoalsForm.syncScore"
                    class="rounded border-slate-300 text-[#A855F7] focus:ring-[#A855F7]"
                  />
                  Actualizar marcador automáticamente
                </label>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <select
                  v-model="bulkGoalsForm.team_id"
                  @change="bulkGoalsForm.player_id = null"
                  class="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A]"
                >
                  <option :value="teamAId">{{ match.teamA?.name || match.team_a?.name }}</option>
                  <option :value="teamBId">{{ match.teamB?.name || match.team_b?.name }}</option>
                </select>

                <select
                  v-model="bulkGoalsForm.player_id"
                  class="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A]"
                >
                  <option :value="null">Selecciona Jugador...</option>
                  <option
                    v-for="p in getPlayersForTeam(bulkGoalsForm.team_id)"
                    :key="p.id"
                    :value="p.id"
                  >
                    #{{ p.number || '-' }} {{ p.name }}
                  </option>
                </select>

                <div class="flex items-center gap-1.5">
                  <span class="text-[11px] font-medium text-[#64748B] shrink-0">Goles:</span>
                  <input
                    type="number"
                    v-model.number="bulkGoalsForm.quantity"
                    min="1"
                    max="50"
                    class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-center text-[#0F172A]"
                  />
                </div>

                <button
                  type="button"
                  @click="applyBulkGoals"
                  class="bg-[#A855F7] hover:bg-[#9333EA] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  + Añadir Goles
                </button>
              </div>
            </div>

            <div
              v-if="formData.events.length === 0"
              class="text-center py-5 text-xs text-[#64748B] italic bg-[#F8FAFC] rounded-xl border border-dashed border-slate-300"
            >
              Sin incidencias registradas en este encuentro
            </div>

            <div
              v-for="(event, index) in formData.events"
              :key="index"
              class="flex items-center gap-2 bg-[#F8FAFC] p-2.5 rounded-lg border border-slate-200"
            >
              <select
                v-model="event.type"
                class="bg-white border border-slate-300 rounded-lg p-2 text-xs font-medium text-[#0F172A] flex-1"
              >
                <option value="goal">Gol</option>
                <option value="yellow_card">Amarilla</option>
                <option value="red_card">Roja</option>
              </select>

              <select
                v-model="event.team_id"
                @change="event.player_id = null"
                class="bg-white border border-slate-300 rounded-lg p-2 text-xs font-medium text-[#0F172A] flex-1"
              >
                <option :value="teamAId">{{ match.teamA?.name || match.team_a?.name }}</option>
                <option :value="teamBId">{{ match.teamB?.name || match.team_b?.name }}</option>
              </select>

              <select
                v-model="event.player_id"
                class="bg-white border border-slate-300 rounded-lg p-2 text-xs font-medium text-[#0F172A] flex-1"
              >
                <option :value="null">Selecciona Jugador...</option>
                <option v-for="p in getPlayersForTeam(event.team_id)" :key="p.id" :value="p.id">
                  #{{ p.number || '-' }} {{ p.name }}
                </option>
              </select>

              <input
                type="number"
                v-model.number="event.minute"
                placeholder="Min"
                class="w-16 bg-white border border-slate-300 rounded-lg p-2 text-xs font-medium text-center text-[#0F172A]"
                min="1"
                max="120"
              />

              <button
                type="button"
                @click="removeEvent(index)"
                class="text-[#DC2626] hover:opacity-80 font-semibold px-2 cursor-pointer text-sm"
                aria-label="Eliminar incidencia"
              >
                &times;
              </button>
            </div>
          </div>
        </template>
      </div>

      <!-- FOOTER -->
      <div class="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-[#F8FAFC]">
        <button
          type="button"
          @click="$emit('close')"
          class="px-4 py-2 rounded-lg text-xs font-semibold text-[#64748B] hover:bg-slate-200/70 hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="button"
          @click="saveMatch"
          :disabled="saving || loading || !match"
          class="px-5 py-2 rounded-lg text-xs font-semibold bg-[#A855F7] hover:bg-[#9333EA] text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
        >
          {{ saving ? 'Guardando cambios...' : 'Guardar Partido' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import api from '../../../services/api'

const props = defineProps<{ matchId: number }>()
const emit = defineEmits(['close', 'updated'])

const match = ref<any>(null)
const loading = ref<boolean>(true)
const saving = ref<boolean>(false)

const formData = ref({
  date: '',
  location: '',
  status: 'scheduled',
  score_a: 0,
  score_b: 0,
  has_shootouts: false,
  shootout_score_a: null as number | null,
  shootout_score_b: null as number | null,
  shootout_winner_id: null as number | null,
  events: [] as any[],
})

const lineformData = ref({
  home_starters: [] as number[],
  home_substitutes: [] as number[],
  away_starters: [] as number[],
  away_substitutes: [] as number[],
})

const teamAId = computed(() => match.value?.team_a_id || match.value?.teamA?.id)
const teamBId = computed(() => match.value?.team_b_id || match.value?.teamB?.id)
const isLiveMatch = computed(() => formData.value.status === 'live')
const isDrawScore = computed(
  () => Number(formData.value.score_a ?? 0) === Number(formData.value.score_b ?? 0),
)

const liveQuickForm = ref({
  type: 'goal' as 'goal' | 'yellow_card' | 'red_card',
  team_id: null as number | null,
  player_id: null as number | null,
  minute: null as number | null,
})

const bulkGoalsForm = ref({
  team_id: null as number | null,
  player_id: null as number | null,
  quantity: 1,
  syncScore: true,
})

watch(
  [teamAId, teamBId],
  ([aId, bId]) => {
    const defaultTeam = aId || bId || null
    if (!liveQuickForm.value.team_id) liveQuickForm.value.team_id = defaultTeam
    if (!bulkGoalsForm.value.team_id) bulkGoalsForm.value.team_id = defaultTeam
  },
  { immediate: true },
)

const formatDateForInput = (rawDate: string | null | undefined): string => {
  if (!rawDate) return ''

  const cleanMatch = String(rawDate)
    .trim()
    .match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/)
  if (cleanMatch && !String(rawDate).endsWith('Z') && !/[+-]\d{2}:?\d{2}$/.test(String(rawDate))) {
    return `${cleanMatch[1]}T${cleanMatch[2]}`
  }

  const d = new Date(rawDate)
  if (isNaN(d.getTime())) return ''

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const syncScoreFromEvents = () => {
  const goalsA = formData.value.events.filter(
    (e) => e.type === 'goal' && Number(e.team_id) === Number(teamAId.value),
  ).length
  const goalsB = formData.value.events.filter(
    (e) => e.type === 'goal' && Number(e.team_id) === Number(teamBId.value),
  ).length
  formData.value.score_a = goalsA
  formData.value.score_b = goalsB
}

const applyLiveQuickIncident = () => {
  if (!liveQuickForm.value.player_id) {
    alert('Selecciona un jugador para registrar la incidencia.')
    return
  }

  const targetTeam = liveQuickForm.value.team_id || teamAId.value
  formData.value.events.push({
    type: liveQuickForm.value.type,
    team_id: targetTeam,
    player_id: liveQuickForm.value.player_id,
    minute: liveQuickForm.value.minute ?? null,
  })

  if (liveQuickForm.value.type === 'goal') {
    if (Number(targetTeam) === Number(teamAId.value)) {
      formData.value.score_a = Number(formData.value.score_a ?? 0) + 1
    } else if (Number(targetTeam) === Number(teamBId.value)) {
      formData.value.score_b = Number(formData.value.score_b ?? 0) + 1
    }
  }

  liveQuickForm.value.player_id = null
  liveQuickForm.value.minute = null
}

const applyBulkGoals = () => {
  const qty = Number(bulkGoalsForm.value.quantity || 0)
  if (!bulkGoalsForm.value.player_id) {
    alert('Selecciona un jugador para asignar los goles.')
    return
  }
  if (!Number.isInteger(qty) || qty < 1) {
    alert('Ingresa una cantidad válida de goles (mínimo 1).')
    return
  }

  const targetTeam = bulkGoalsForm.value.team_id || teamAId.value
  for (let i = 0; i < qty; i++) {
    formData.value.events.push({
      type: 'goal',
      team_id: targetTeam,
      player_id: bulkGoalsForm.value.player_id,
      minute: null,
    })
  }

  if (bulkGoalsForm.value.syncScore) {
    syncScoreFromEvents()
  }

  bulkGoalsForm.value.quantity = 1
}

const fetchMatchData = async () => {
  try {
    loading.value = true
    const res = await api.get(`/matches/${props.matchId}`)
    const resData = res.data?.data || res.data
    match.value = resData?.match || resData

    if (!match.value) return

    formData.value = {
      date: formatDateForInput(match.value.date),
      location: match.value.location || '',
      status: match.value.status || 'scheduled',
      score_a: match.value.score_a ?? 0,
      score_b: match.value.score_b ?? 0,
      has_shootouts: Boolean(match.value.has_shootouts),
      shootout_score_a: match.value.shootout_score_a ?? null,
      shootout_score_b: match.value.shootout_score_b ?? null,
      shootout_winner_id: match.value.shootout_winner_id ?? null,
      events: Array.isArray(resData?.timeline)
        ? resData.timeline.map((e: any) => ({
            type: e.type,
            team_id: e.team_id,
            player_id: e.player_id || e.player?.id,
            minute: e.minute,
          }))
        : [],
    }

    liveQuickForm.value.team_id = teamAId.value || teamBId.value || null
    bulkGoalsForm.value.team_id = teamAId.value || teamBId.value || null

    if (match.value.match_players || resData?.match_players) {
      const players = match.value.match_players || resData.match_players
      players.forEach((mp: any) => {
        if (mp.team_id === teamAId.value) {
          if (mp.type === 'starter') lineformData.value.home_starters.push(mp.player_id)
          else if (mp.type === 'substitute') lineformData.value.home_substitutes.push(mp.player_id)
        } else if (mp.team_id === teamBId.value) {
          if (mp.type === 'starter') lineformData.value.away_starters.push(mp.player_id)
          else if (mp.type === 'substitute') lineformData.value.away_substitutes.push(mp.player_id)
        }
      })
    }
  } catch (error) {
    console.error('Error al obtener datos:', error)
  } finally {
    loading.value = false
  }
}

const getPlayersForTeam = (teamId: number | null) => {
  if (!match.value || !teamId) return []
  if (Number(teamId) === Number(teamAId.value))
    return match.value.teamA?.players || match.value.team_a?.players || []
  if (Number(teamId) === Number(teamBId.value))
    return match.value.teamB?.players || match.value.team_b?.players || []
  return []
}

const addEvent = () => {
  formData.value.events.push({
    type: 'goal',
    team_id: teamAId.value,
    player_id: null,
    minute: null,
  })
}

const removeEvent = (index: number) => {
  formData.value.events.splice(index, 1)
}

const saveMatch = async () => {
  saving.value = true
  try {
    const applyShootouts = isDrawScore.value && Boolean(formData.value.has_shootouts)
    const payload = {
      ...formData.value,
      has_shootouts: applyShootouts,
      shootout_score_a: applyShootouts ? formData.value.shootout_score_a : null,
      shootout_score_b: applyShootouts ? formData.value.shootout_score_b : null,
      shootout_winner_id: applyShootouts ? formData.value.shootout_winner_id : null,
      date: formData.value.date ? formData.value.date.replace('T', ' ') + ':00' : null,
    }
    await api.put(`/matches/${props.matchId}`, payload)

    if (
      lineformData.value.home_starters.length > 0 ||
      lineformData.value.home_substitutes.length > 0
    ) {
      await api.post(`/matches/${props.matchId}/lineup`, {
        team_id: teamAId.value,
        starters: lineformData.value.home_starters,
        substitutes: lineformData.value.home_substitutes,
      })
    }

    if (
      lineformData.value.away_starters.length > 0 ||
      lineformData.value.away_substitutes.length > 0
    ) {
      await api.post(`/matches/${props.matchId}/lineup`, {
        team_id: teamBId.value,
        starters: lineformData.value.away_starters,
        substitutes: lineformData.value.away_substitutes,
      })
    }

    emit('updated')
  } catch (error: any) {
    console.error('Error completo al guardar partido:', error.response?.data || error)
    const validationErrors = error.response?.data?.errors
    if (validationErrors) {
      const firstMsg = Object.values(validationErrors).flat()[0]
      alert(String(firstMsg || error.response?.data?.message || 'Error de validación'))
    } else {
      alert(error.response?.data?.message || 'Error al actualizar')
    }
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchMatchData()
})
</script>

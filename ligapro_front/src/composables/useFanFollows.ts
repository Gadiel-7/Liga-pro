import { ref, watch } from 'vue'
import api from '../services/api'

export interface FollowedLeague {
  id: number | string
  name: string
  logo?: string | null
  shield_url?: string | null
}

export interface FollowedTeam {
  id: number | string
  name: string
  logo?: string | null
  shield_url?: string | null
  leagueName?: string | null
}

export interface FollowedPlayer {
  id: number | string
  name: string
  teamName?: string | null
  position?: string | null
  photo?: string | null
}

interface FollowState {
  leagues: FollowedLeague[]
  teams: FollowedTeam[]
  players: FollowedPlayer[]
}

const STORAGE_KEY = 'ligapro_fan_follows_v1'

const loadCache = (): FollowState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { leagues: [], teams: [], players: [] }
    const parsed = JSON.parse(raw)
    return {
      leagues: Array.isArray(parsed.leagues) ? parsed.leagues : [],
      teams: Array.isArray(parsed.teams) ? parsed.teams : [],
      players: Array.isArray(parsed.players) ? parsed.players : [],
    }
  } catch {
    return { leagues: [], teams: [], players: [] }
  }
}

const state = ref<FollowState>(loadCache())
const loadingFollows = ref(false)
const syncError = ref('')

watch(
  state,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // Ignorar errores de almacenamiento local
    }
  },
  { deep: true },
)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const normalizeLeague = (item: Record<string, any>): FollowedLeague => ({
  id: item.id,
  name: item.name ?? item.nombre ?? 'Liga',
  logo: item.logo ?? null,
  shield_url: item.shield_url ?? null,
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const normalizeTeam = (item: Record<string, any>): FollowedTeam => ({
  id: item.id,
  name: item.name ?? item.nombre ?? 'Equipo',
  logo: item.logo ?? null,
  shield_url: item.shield_url ?? null,
  leagueName: item.league_name ?? item.leagueName ?? null,
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const normalizePlayer = (item: Record<string, any>): FollowedPlayer => ({
  id: item.id,
  name: item.name ?? item.nombre ?? 'Jugador',
  teamName: item.team_name ?? item.teamName ?? null,
  position: item.position ?? item.posicion ?? null,
  photo: item.photo ?? item.avatar ?? null,
})

export function useFanFollows() {
  const fetchFollows = async () => {
    try {
      loadingFollows.value = true
      syncError.value = ''
      const res = await api.get('/aficionado/follows')
      const data = res.data ?? {}

      state.value = {
        leagues: Array.isArray(data.leagues) ? data.leagues.map(normalizeLeague) : [],
        teams: Array.isArray(data.teams) ? data.teams.map(normalizeTeam) : [],
        players: Array.isArray(data.players) ? data.players.map(normalizePlayer) : [],
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      syncError.value =
        error?.response?.data?.message || 'No se pudieron sincronizar tus seguimientos.'
      console.error('Error al cargar seguimientos:', error)
    } finally {
      loadingFollows.value = false
    }
  }

  const isLeagueFollowed = (id: number | string) =>
    state.value.leagues.some((item) => String(item.id) === String(id))

  const isTeamFollowed = (id: number | string) =>
    state.value.teams.some((item) => String(item.id) === String(id))

  const isPlayerFollowed = (id: number | string) =>
    state.value.players.some((item) => String(item.id) === String(id))

  const toggleFollowLeague = async (league: FollowedLeague) => {
    const previous = [...state.value.leagues]
    const exists = isLeagueFollowed(league.id)

    state.value.leagues = exists
      ? state.value.leagues.filter((item) => String(item.id) !== String(league.id))
      : [...state.value.leagues, normalizeLeague(league)]

    try {
      syncError.value = ''
      await api.post('/aficionado/follows/toggle', {
        type: 'league',
        id: Number(league.id),
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      state.value.leagues = previous
      syncError.value = error?.response?.data?.message || 'No se pudo actualizar la liga.'
      console.error('Error al alternar seguimiento de liga:', error)
    }
  }

  const toggleFollowTeam = async (team: FollowedTeam) => {
    const previous = [...state.value.teams]
    const exists = isTeamFollowed(team.id)

    state.value.teams = exists
      ? state.value.teams.filter((item) => String(item.id) !== String(team.id))
      : [...state.value.teams, normalizeTeam(team)]

    try {
      syncError.value = ''
      await api.post('/aficionado/follows/toggle', {
        type: 'team',
        id: Number(team.id),
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      state.value.teams = previous
      syncError.value = error?.response?.data?.message || 'No se pudo actualizar el equipo.'
      console.error('Error al alternar seguimiento de equipo:', error)
    }
  }

  const toggleFollowPlayer = async (player: FollowedPlayer) => {
    const previous = [...state.value.players]
    const exists = isPlayerFollowed(player.id)

    state.value.players = exists
      ? state.value.players.filter((item) => String(item.id) !== String(player.id))
      : [...state.value.players, normalizePlayer(player)]

    try {
      syncError.value = ''
      await api.post('/aficionado/follows/toggle', {
        type: 'player',
        id: Number(player.id),
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      state.value.players = previous
      syncError.value = error?.response?.data?.message || 'No se pudo actualizar el jugador.'
      console.error('Error al alternar seguimiento de jugador:', error)
    }
  }

  return {
    followsState: state,
    loadingFollows,
    syncError,
    fetchFollows,
    isLeagueFollowed,
    isTeamFollowed,
    isPlayerFollowed,
    toggleFollowLeague,
    toggleFollowTeam,
    toggleFollowPlayer,
  }
}

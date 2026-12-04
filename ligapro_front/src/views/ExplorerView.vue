<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '../services/api'
import { useFanFollows } from '../composables/useFanFollows'

const router = useRouter()
const route = useRoute()
const { fetchFollows, isLeagueFollowed, toggleFollowLeague } = useFanFollows()

interface League {
  id: number | string
  name: string
  description?: string | null
  logo?: string | null
  shield_url?: string | null
}

interface Match {
  id: number | string
  local_team_name?: string | null
  visitor_team_name?: string | null
  teamA?: { name: string; shield_url?: string; logo?: string }
  teamB?: { name: string; shield_url?: string; logo?: string }
  homeTeam?: { name: string; shield_url?: string; logo?: string }
  awayTeam?: { name: string; shield_url?: string; logo?: string }
  team_a?: { name: string; nombre?: string; logo?: string; shield_url?: string }
  team_b?: { name: string; nombre?: string; logo?: string; shield_url?: string }
  score_a?: number
  score_b?: number
  status?: string
  date?: string
  match_date?: string
}

interface NewsItem {
  id: string
  title: string
  summary: string
  url: string
  source: string
  publishedAt: string
  image?: string
}

const leagues = ref<League[]>([])
const matches = ref<Match[]>([])
const news = ref<NewsItem[]>([])
const loading = ref(true)
const newsLoading = ref(true)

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

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement | null
  if (target) target.style.display = 'none'
}

const stripHtml = (html = ''): string => {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const formatNewsDate = (dateStr?: string): string => {
  if (!dateStr) return 'Hoy'
  const parsed = new Date(dateStr.replace(' ', 'T'))
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })
}

const normalizeNewsList = (rawList: any[]): NewsItem[] => {
  if (!Array.isArray(rawList)) return []
  return rawList
    .map((item: any, idx: number) => {
      const title = String(item?.title || item?.titulo || '').trim()
      const url = String(item?.url || item?.link || '').trim()
      if (!title || !url) return null
      return {
        id: String(item?.id || item?.guid || `${idx}-${title}`),
        title,
        summary: stripHtml(item?.summary || item?.description || item?.content || ''),
        url,
        source: String(item?.source || item?.author || 'Fútbol').trim(),
        publishedAt: formatNewsDate(item?.published_at || item?.pubDate || item?.date),
        image: item?.image || item?.thumbnail || item?.enclosure?.link || '',
      }
    })
    .filter((item): item is NewsItem => Boolean(item))
    .slice(0, 6)
}

const fetchFootballNews = async () => {
  try {
    newsLoading.value = true

    try {
      const apiRes = await api.get('/aficionado/news')
      const apiList = normalizeNewsList(
        apiRes.data?.news || apiRes.data?.articles || apiRes.data?.data || apiRes.data,
      )
      if (apiList.length > 0) {
        news.value = apiList
        return
      }
    } catch {
      // Usa respaldo RSS público si el endpoint aún no existe
    }

    const rssUrl = encodeURIComponent('https://www.espn.com/espn/rss/soccer/news')
    const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`)
    if (!res.ok) throw new Error('No se pudo obtener el feed de noticias')

    const data = await res.json()
    news.value = normalizeNewsList(
      (data?.items || []).map((item: any) => ({
        ...item,
        source: data?.feed?.title || 'ESPN Fútbol',
      })),
    )
  } catch (error) {
    console.error('Error al cargar noticias de fútbol:', error)
    news.value = []
  } finally {
    newsLoading.value = false
  }
}

const fetchData = async () => {
  try {
    loading.value = true
    const [leaguesRes, matchesRes] = await Promise.all([
      api.get('/leagues'),
      api.get('/aficionado/matches'),
    ])
    leagues.value = leaguesRes.data.data || leaguesRes.data
    matches.value = matchesRes.data.matches || matchesRes.data.data || matchesRes.data
  } catch (error) {
    console.error('Error al cargar datos del aficionado:', error)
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

onMounted(() => {
  fetchData()
  fetchFollows()
  fetchFootballNews()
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
            class="w-9 h-9 rounded-full bg-[#FFFFFF] border-2 border-purple-200 flex items-center justify-center shrink-0 group-hover:border-[#A855F7] transition-colors"
          >
            <span class="text-[#A855F7] font-bold text-xs">
              {{ fanInitial }}
            </span>
          </div>
          <span
            class="text-sm font-bold tracking-tight text-[#0F172A] group-hover:text-[#A855F7] transition-colors"
          >
            {{ fanName }}
          </span>
        </router-link>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h1 class="text-lg font-bold tracking-tight text-[#0F172A]">Ligas</h1>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            {{ leagues.length }}
          </span>
        </div>

        <div
          v-if="loading"
          class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
        >
          <div
            v-for="i in 5"
            :key="i"
            class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 aspect-square animate-pulse"
          ></div>
        </div>

        <div
          v-else-if="leagues.length === 0"
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-10 text-center text-xs font-medium text-[#64748B]"
        >
          Sin ligas disponibles.
        </div>

        <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <div
            v-for="league in leagues"
            :key="league.id"
            @click="router.push(`/aficionado/leagues/${league.id}`)"
            class="group bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 aspect-square shadow-xs hover:border-[#A855F7] transition-all cursor-pointer flex flex-col items-center justify-center text-center relative"
          >
            <button
              type="button"
              @click.stop="
                toggleFollowLeague({
                  id: league.id,
                  name: league.name,
                  logo: league.logo || null,
                  shield_url: league.shield_url || null,
                })
              "
              :aria-label="isLeagueFollowed(league.id) ? 'Dejar de seguir liga' : 'Seguir liga'"
              class="absolute top-3 right-3 z-10 w-7 h-7 rounded-full flex items-center justify-center bg-[#FFFFFF] border border-slate-200 hover:border-[#A855F7] transition-colors cursor-pointer"
            >
              <span
                class="text-xs leading-none"
                :class="isLeagueFollowed(league.id) ? 'text-[#CA8A04]' : 'text-[#64748B]'"
              >
                {{ isLeagueFollowed(league.id) ? '★' : '☆' }}
              </span>
            </button>

            <div
              class="w-14 h-14 rounded-2xl bg-[#FFFFFF] border border-slate-200 flex items-center justify-center text-[#A855F7] text-lg font-bold mb-3 overflow-hidden shrink-0"
            >
              <img
                v-if="league.logo || league.shield_url"
                :src="getImageUrl(league.logo || league.shield_url || null)"
                class="w-full h-full object-cover"
                @error="handleImageError"
              />
              <span v-else>{{ (league.name || 'L').charAt(0).toUpperCase() }}</span>
            </div>

            <h2
              class="text-xs sm:text-sm font-bold text-[#0F172A] group-hover:text-[#A855F7] transition-colors line-clamp-2"
            >
              {{ league.name }}
            </h2>
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold tracking-tight text-[#0F172A]">Partidos</h2>
        </div>

        <div class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div v-if="loading" class="text-center py-8 text-xs font-medium text-[#64748B]">
            Cargando partidos...
          </div>
          <div
            v-else-if="matches.length === 0"
            class="text-center py-8 text-xs font-medium text-[#64748B]"
          >
            Sin partidos programados.
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div
              v-for="match in matches.slice(0, 6)"
              :key="match.id"
              class="flex items-center justify-between p-3.5 bg-[#FFFFFF] border border-slate-200 rounded-xl hover:border-purple-300 transition-colors gap-3"
            >
              <div class="flex items-center gap-2 flex-1 justify-end text-right overflow-hidden">
                <span class="font-bold text-xs sm:text-sm text-[#0F172A] truncate">
                  {{
                    match.teamA?.name ||
                    match.homeTeam?.name ||
                    match.team_a?.name ||
                    match.team_a?.nombre ||
                    match.local_team_name ||
                    'Local'
                  }}
                </span>
                <div
                  class="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden"
                >
                  <img
                    v-if="
                      match.teamA?.shield_url ||
                      match.teamA?.logo ||
                      match.homeTeam?.shield_url ||
                      match.homeTeam?.logo ||
                      match.team_a?.logo ||
                      match.team_a?.shield_url
                    "
                    :src="
                      getImageUrl(
                        match.teamA?.shield_url ||
                          match.teamA?.logo ||
                          match.homeTeam?.shield_url ||
                          match.homeTeam?.logo ||
                          match.team_a?.logo ||
                          match.team_a?.shield_url ||
                          null,
                      )
                    "
                    class="w-full h-full object-cover"
                    @error="handleImageError"
                  />
                  <span v-else class="text-[9px] font-bold text-[#A855F7]">L</span>
                </div>
              </div>

              <div
                class="px-3 py-1 bg-[#F8FAFC] border border-slate-200 rounded-lg text-xs font-bold shrink-0"
              >
                <span
                  v-if="match.status === 'completed' || match.status === 'live'"
                  class="text-[#0F172A]"
                >
                  {{ match.score_a ?? 0 }} - {{ match.score_b ?? 0 }}
                </span>
                <span v-else class="text-[#A855F7]">VS</span>
              </div>

              <div class="flex items-center gap-2 flex-1 justify-start text-left overflow-hidden">
                <div
                  class="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden"
                >
                  <img
                    v-if="
                      match.teamB?.shield_url ||
                      match.teamB?.logo ||
                      match.awayTeam?.shield_url ||
                      match.awayTeam?.logo ||
                      match.team_b?.logo ||
                      match.team_b?.shield_url
                    "
                    :src="
                      getImageUrl(
                        match.teamB?.shield_url ||
                          match.teamB?.logo ||
                          match.awayTeam?.shield_url ||
                          match.awayTeam?.logo ||
                          match.team_b?.logo ||
                          match.team_b?.shield_url ||
                          null,
                      )
                    "
                    class="w-full h-full object-cover"
                    @error="handleImageError"
                  />
                  <span v-else class="text-[9px] font-bold text-[#A855F7]">V</span>
                </div>
                <span class="font-bold text-xs sm:text-sm text-[#0F172A] truncate">
                  {{
                    match.teamB?.name ||
                    match.awayTeam?.name ||
                    match.team_b?.name ||
                    match.team_b?.nombre ||
                    match.visitor_team_name ||
                    'Visitante'
                  }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold tracking-tight text-[#0F172A]">Noticias</h2>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            {{ news.length }}
          </span>
        </div>

        <div v-if="newsLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="i in 3"
            :key="i"
            class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 h-40 animate-pulse"
          ></div>
        </div>

        <div
          v-else-if="news.length === 0"
          class="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-8 text-center text-xs font-medium text-[#64748B]"
        >
          Sin noticias disponibles por el momento.
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            v-for="item in news"
            :key="item.id"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="group bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-[#A855F7] transition-all flex flex-col justify-between gap-3"
          >
            <div class="space-y-2">
              <div
                class="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B]"
              >
                <span class="text-[#A855F7] font-bold truncate">{{ item.source }}</span>
                <span class="shrink-0">{{ item.publishedAt }}</span>
              </div>

              <h3
                class="text-sm font-bold text-[#0F172A] group-hover:text-[#A855F7] transition-colors line-clamp-2 leading-snug"
              >
                {{ item.title }}
              </h3>

              <p v-if="item.summary" class="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                {{ item.summary }}
              </p>
            </div>

            <div
              class="pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-[#0F172A] group-hover:text-[#A855F7] transition-colors"
            >
              <span>Leer nota</span>
              <span>&rarr;</span>
            </div>
          </a>
        </div>
      </section>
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

import axios from 'axios'

const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sb_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sb_token')
      localStorage.removeItem('sb_user')
      window.location.href = '/admin/login'
    }
    return Promise.reject(err.response?.data || err)
  }
)

// Auth
export const login   = (data)  => api.post('/auth/login', data)
export const getMe   = ()      => api.get('/auth/me')

// News
export const getNews       = (params) => api.get('/news', { params })
export const getNewsItem   = (id)     => api.get(`/news/${id}`)
export const createNews    = (data)   => api.post('/news', data)
export const updateNews    = (id, d)  => api.put(`/news/${id}`, d)
export const deleteNews    = (id)     => api.delete(`/news/${id}`)

// Banners
export const getBanners    = (params) => api.get('/banners', { params })
export const createBanner  = (data)   => api.post('/banners', data)
export const updateBanner  = (id, d)  => api.put(`/banners/${id}`, d)
export const deleteBanner  = (id)     => api.delete(`/banners/${id}`)

// Teams
export const getTeams      = (params) => api.get('/teams', { params })
export const getTeam       = (id)     => api.get(`/teams/${id}`)
export const createTeam    = (data)   => api.post('/teams', data)
export const updateTeam    = (id, d)  => api.put(`/teams/${id}`, d)
export const deleteTeam    = (id)     => api.delete(`/teams/${id}`)

// Players
export const getPlayers    = (params) => api.get('/players', { params })
export const getPlayer     = (id)     => api.get(`/players/${id}`)
export const createPlayer  = (data)   => api.post('/players', data)
export const updatePlayer  = (id, d)  => api.put(`/players/${id}`, d)
export const deletePlayer  = (id)     => api.delete(`/players/${id}`)

// Events
export const getEvents     = (params) => api.get('/events', { params })
export const createEvent   = (data)   => api.post('/events', data)
export const updateEvent   = (id, d)  => api.put(`/events/${id}`, d)
export const deleteEvent   = (id)     => api.delete(`/events/${id}`)

// Encounters
export const getEncounters     = (params) => api.get('/encounters', { params })
export const createEncounter   = (data)   => api.post('/encounters', data)
export const updateEncounter   = (id, d)  => api.put(`/encounters/${id}`, d)
export const deleteEncounter   = (id)     => api.delete(`/encounters/${id}`)
export const importEncounterCsv = (file, sport = 'baseball')  => {
  const form = new FormData()
  form.append('csv', file)
  form.append('sport', sport)
  return api.post('/encounters/import', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}
export const updateEncounterCsv = (file)  => {
  const form = new FormData()
  form.append('csv', file)
  return api.post('/encounters/update-scores', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}

// Standings
export const getStandings = (params) => api.get('/standings', { params })

// Products
export const getProducts         = (params) => api.get('/products', { params })
export const getProduct          = (slug)   => api.get(`/products/${slug}`)
export const getProductCategories= ()       => api.get('/products/categories')
export const createProduct       = (data)   => api.post('/products', data)
export const updateProduct       = (id, d)  => api.put(`/products/${id}`, d)
export const deleteProduct       = (id)     => api.delete(`/products/${id}`)

// Settings
export const getSettings         = ()       => api.get('/settings')
export const updateSettings      = (data)   => api.post('/settings', data)

// Advertisements
export const getAdvertisements    = (params) => api.get('/advertisements', { params })
export const createAdvertisement  = (data)   => api.post('/advertisements', data)
export const updateAdvertisement  = (id, d)  => api.put(`/advertisements/${id}`, d)
export const deleteAdvertisement  = (id)     => api.delete(`/advertisements/${id}`)

// Gallery
export const getGallery         = (teamId)  => api.get('/gallery', { params: { team_id: teamId } })
export const createGalleryItem  = (data)    => api.post('/gallery', data)
export const updateGalleryItem  = (id, d)   => api.put(`/gallery/${id}`, d)
export const deleteGalleryItem  = (id)      => api.delete(`/gallery/${id}`)

// Upload
export const uploadFile = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}

export default api

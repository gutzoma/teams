import { createContext, useContext, useState, useEffect } from 'react'

const SportContext = createContext()

const THEMES = {
  softball: {
    50: '252 228 240', 100: '249 181 216', 200: '244 133 187',
    300: '240 92 165',  400: '234 45 142',  500: '224 25 122',
    600: '190 0 104',   700: '150 0 82',    800: '110 0 60',
    900: '74 0 39',
    bg: '#0d0419', bgDark: '#1e0035', brand: '#e0197a',
  },
  baseball: {
    50: '232 244 255', 100: '195 224 255', 200: '158 205 255',
    300: '96 170 255',  400: '47 133 255',  500: '0 96 230',
    600: '0 73 196',    700: '0 52 143',    800: '0 34 102',
    900: '0 21 64',
    bg: '#050a14', bgDark: '#001540', brand: '#0060e6',
  },
}

export function applyTheme(sport) {
  const t = THEMES[sport] ?? THEMES.softball
  const root = document.documentElement
  root.setAttribute('data-sport', sport)
  ;['50','100','200','300','400','500','600','700','800','900'].forEach(k => {
    root.style.setProperty(`--brand-${k}`, t[k])
  })
  root.style.setProperty('--bg', t.bg)
  root.style.setProperty('--bg-dark', t.bgDark)
  root.style.setProperty('--brand', t.brand)
  document.body.style.background = t.bg
}

export function SportProvider({ children }) {
  const [sport, setSportState] = useState(
    () => localStorage.getItem('sb_sport') ?? 'softball'
  )
  const [adminSport, setAdminSportState] = useState(
    () => localStorage.getItem('sb_admin_sport') ?? 'baseball'
  )

  // Apply theme on mount and when sport changes
  useEffect(() => { applyTheme(sport) }, [sport])

  const setSport = (s) => {
    setSportState(s)
    localStorage.setItem('sb_sport', s)
    applyTheme(s)
  }

  const setAdminSport = (s) => {
    setAdminSportState(s)
    localStorage.setItem('sb_admin_sport', s)
  }

  return (
    <SportContext.Provider value={{ sport, setSport, adminSport, setAdminSport }}>
      {children}
    </SportContext.Provider>
  )
}

export const useSport = () => useContext(SportContext)

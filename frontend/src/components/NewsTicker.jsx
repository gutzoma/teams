import { useQuery } from '@tanstack/react-query'
import { getNews } from '../api/api'

export default function NewsTicker() {
  const { data } = useQuery({
    queryKey: ['news-ticker'],
    queryFn: () => getNews({ limit: 10 }),
    staleTime: 1000 * 60 * 2,
  })

  const items = data?.data?.items ?? []

  if (items.length === 0) return null

  const text = items.map(n => `⚾ ${n.title}`).join('   ·   ')

  return (
    <div className="bg-brand-600/20 border-y border-brand-500/20 py-2 overflow-hidden">
      <div className="ticker-wrapper">
        <div className="ticker-inner text-sm text-white/70 font-medium">
          {text}&nbsp;&nbsp;&nbsp;{text}
        </div>
      </div>
    </div>
  )
}

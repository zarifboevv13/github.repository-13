import { useEffect, useState } from 'react'
import './App.css'

const ITUNES_API = 'https://itunes.apple.com/search'

function App() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim())
    }, 400)

    return () => clearTimeout(handler)
  }, [query])

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setTracks([])
      setError('Type at least 2 characters to search songs.')
      return
    }

    const controller = new AbortController()
    const searchUrl = `${ITUNES_API}?term=${encodeURIComponent(debouncedQuery)}&entity=song&limit=20`

    setLoading(true)
    setError('')

    fetch(searchUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Server returned an unexpected response.')
        }
        return response.json()
      })
      .then((data) => {
        setTracks(data.results || [])
        if (!data.results || data.results.length === 0) {
          setError('No tracks found. Try a different artist or song name.')
        }
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setTracks([])
          setError('Failed to load search results. Please try again.')
        }
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [debouncedQuery])

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <div>
          <span className="eyebrow">Musiqa Qidirish</span>
          <h1>Tez, zamonaviy va aniq musiqani toping</h1>
          <p>
            Artist, trek nomi yoki albomni kiriting. Natijalar darhol yuklanadi —
            debounce orqali oqilona so‘rovlar yuboriladi.
          </p>
        </div>
        <div className="search-panel">
          <label htmlFor="search-input">Qidiruv</label>
          <input
            id="search-input"
            type="search"
            value={query}
            placeholder="Misol: Dua Lipa, Coldplay, BTS..."
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="search-hint">
            {loading ? 'Yuklanmoqda...' : 'Debounce: so‘rov 400ms kechiktiriladi.'}
          </div>
        </div>
      </header>

      <main className="results-panel">
        {error && !loading ? (
          <div className="status-card">{error}</div>
        ) : null}

        {tracks.length > 0 && (
          <div className="result-count">Topilgan treklar: {tracks.length}</div>
        )}

        <section className="track-grid">
          {tracks.map((track) => (
            <article key={track.trackId} className="track-card">
              <img
                src={track.artworkUrl100.replace('100x100bb', '320x320bb')}
                alt={`${track.trackName} albomi`}
                className="track-art"
              />
              <div className="track-meta">
                <div>
                  <h2>{track.trackName}</h2>
                  <p>{track.artistName}</p>
                  <span>{track.collectionName}</span>
                </div>
                <div className="track-footer">
                  <span>{track.primaryGenreName}</span>
                  <span>{track.trackTimeMillis ? new Date(track.trackTimeMillis).toISOString().slice(14, 19) : '–'}</span>
                </div>
              </div>
              <div className="audio-block">
                <audio controls preload="none" src={track.previewUrl} />
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App

import { useState, useRef, useEffect } from 'react'

const API = 'http://localhost:8000'

const ChipIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="7" y="7" width="10" height="10" rx="1"/>
    <path d="M7 9H4M7 12H4M7 15H4M17 9h3M17 12h3M17 15h3M9 7V4M12 7V4M15 7V4M9 17v3M12 17v3M15 17v3"/>
  </svg>
)

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/>
  </svg>
)

const BotIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="10" rx="2"/>
    <path d="M12 11V7M9 7h6M7 15h.01M17 15h.01"/>
  </svg>
)

function Spinner() {
  return (
    <div style={{ display: 'flex', gap: '5px', alignItems: 'center', padding: '4px 0' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: '50%',
          background: 'var(--accent)',
          animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`
        }} />
      ))}
      <style>{`@keyframes pulse { 0%,100%{opacity:.2;transform:scale(.8)} 50%{opacity:1;transform:scale(1)} }`}</style>
    </div>
  )
}

function RequirementsTag({ reqs }) {
  const tags = Object.entries(reqs).filter(([, v]) => v && v !== 'any' && v !== false)
  if (!tags.length) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
      {tags.map(([k, v]) => (
        <span key={k} style={{
          background: 'var(--accent-dim)',
          border: '1px solid var(--accent)',
          color: 'var(--accent)',
          fontSize: 11,
          fontFamily: 'var(--font-mono)',
          padding: '2px 8px',
          borderRadius: 4,
          textTransform: 'uppercase',
          letterSpacing: 1
        }}>
          {k}: {String(v)}
        </span>
      ))}
    </div>
  )
}

function DBResults({ results }) {
  if (!results?.length) return null
  return (
    <div style={{ marginTop: 14 }}>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: 1, marginBottom: 8 }}>
        TOP MATCHES FROM DATABASE
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {results.slice(0, 3).map((mcu, i) => (
          <div key={i} style={{
            background: '#0d0d0d',
            border: '1px solid var(--border)',
            borderRadius: 6,
            padding: '8px 12px',
            fontFamily: 'var(--font-mono)',
            fontSize: 12
          }}>
            <span style={{ color: 'var(--accent)', marginRight: 8 }}>#{i + 1}</span>
            <span style={{ color: 'var(--text)' }}>
              {mcu.name || mcu.part_number || mcu.manufacturer || JSON.stringify(mcu).slice(0, 60)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      gap: 10,
      marginBottom: 20,
      alignItems: 'flex-start'
    }}>
      {/* Avatar */}
      <div style={{
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        background: isUser ? '#1e1e1e' : 'var(--accent-dim)',
        border: `1px solid ${isUser ? 'var(--border)' : 'var(--accent)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: isUser ? 'var(--text-muted)' : 'var(--accent)'
      }}>
        {isUser ? <ChipIcon /> : <BotIcon />}
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: '75%',
        background: isUser ? 'var(--user-bg)' : 'var(--bot-bg)',
        border: `1px solid ${isUser ? 'var(--border)' : '#1a3322'}`,
        borderRadius: isUser ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
        padding: '12px 16px',
      }}>
        {msg.loading ? (
          <Spinner />
        ) : (
          <>
            <div style={{ position: 'relative' }}>
  <p style={{
    fontSize: 14,
    lineHeight: 1.7,
    color: 'var(--text)',
    whiteSpace: 'pre-wrap',
    fontFamily: 'var(--font-ui)',
    paddingRight: 28
  }}>
    {msg.content}
  </p>
  {!isUser && msg.content && (
    <button
      onClick={() => {
        navigator.clipboard.writeText(msg.content)
        const btn = document.getElementById(`copy-${msg.id}`)
        if (btn) { btn.innerText = '✓'; setTimeout(() => { btn.innerText = '⎘' }, 1500) }
      }}
      id={`copy-${msg.id}`}
      title="Copy"
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        background: 'transparent',
        border: '1px solid var(--border)',
        borderRadius: 5,
        color: 'var(--text-muted)',
        cursor: 'pointer',
        fontSize: 13,
        width: 24,
        height: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
        transition: 'all 0.2s'
      }}
      onMouseEnter={e => { e.target.style.color = 'var(--accent)'; e.target.style.borderColor = 'var(--accent)' }}
      onMouseLeave={e => { e.target.style.color = 'var(--text-muted)'; e.target.style.borderColor = 'var(--border)' }}
    >
      ⎘
    </button>
  )}
</div>

            {msg.data && (
              <>
                <RequirementsTag reqs={msg.data.requirements} />
                <DBResults results={msg.data.database_results} />
                <div style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {msg.data.processing_time?.toFixed(2)}s
                  </span>
                  {msg.data.web_fallback_used && (
                    <span style={{
                      fontSize: 11, color: '#f59e0b',
                      fontFamily: 'var(--font-mono)',
                      background: '#f59e0b11',
                      border: '1px solid #f59e0b44',
                      padding: '1px 7px', borderRadius: 4
                    }}>
                      WEB FALLBACK
                    </span>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: 'assistant',
      content: 'Hello! Describe what you need and I\'ll recommend the best microcontroller for your project.\n\nTry: "I need a low power MCU with WiFi for a battery-powered IoT sensor"',
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [health, setHealth] = useState(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    fetch(`${API}/health`)
      .then(r => r.json())
      .then(d => setHealth(d.status))
      .catch(() => setHealth('offline'))
  }, [])

  async function sendMessage() {
    const q = input.trim()
    if (!q || loading) return

    const userMsg = { id: Date.now(), role: 'user', content: q }
    const loadingMsg = { id: Date.now() + 1, role: 'assistant', loading: true }

    setMessages(prev => [...prev, userMsg, loadingMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${API}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      })
      const data = await res.json()

      setMessages(prev => prev.map(m =>
        m.id === loadingMsg.id
          ? {
              ...m,
              loading: false,
              content: data.success
                ? data.ai_recommendation
                : `Error: ${data.error_message}`,
              data: data.success ? data : null
            }
          : m
      ))
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === loadingMsg.id
          ? { ...m, loading: false, content: 'Could not reach backend. Is it running on port 8000?' }
          : m
      ))
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{
        padding: '16px 24px',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--surface)',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--accent)'
          }}>
            <ChipIcon />
          </div>
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 800, letterSpacing: 1 }}>MCU AI ASSISTANT</h1>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              1500+ microcontrollers · Groq LLM
            </p>
          </div>
        </div>

        {/* Health dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: health === 'healthy' ? 'var(--accent)' : health === 'offline' ? '#ef4444' : '#f59e0b',
            boxShadow: health === 'healthy' ? '0 0 8px var(--accent)' : 'none'
          }} />
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            {health ?? 'checking...'}
          </span>
        </div>
      </header>

      {/* Messages */}
      <main style={{
        flex: 1, overflowY: 'auto',
        padding: '24px 20px',
        maxWidth: 820, width: '100%', margin: '0 auto', alignSelf: 'stretch'
      }}>
        {messages.map(msg => <Message key={msg.id} msg={msg} />)}
        <div ref={bottomRef} />
      </main>

      {/* Input */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--surface)',
        padding: '16px 20px',
        flexShrink: 0
      }}>
        <div style={{
          maxWidth: 820, margin: '0 auto',
          display: 'flex', gap: 10, alignItems: 'flex-end'
        }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder="Describe your MCU requirements..."
            rows={1}
            style={{
              flex: 1,
              background: '#0d0d0d',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '12px 16px',
              color: 'var(--text)',
              fontFamily: 'var(--font-ui)',
              fontSize: 14,
              resize: 'none',
              outline: 'none',
              lineHeight: 1.6,
              transition: 'border-color 0.2s'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            style={{
              width: 44, height: 44, borderRadius: 10, flexShrink: 0,
              background: loading || !input.trim() ? 'var(--border)' : 'var(--accent)',
              border: 'none', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: loading || !input.trim() ? 'var(--text-muted)' : '#000',
              transition: 'all 0.2s'
            }}
          >
            <SendIcon />
          </button>
        </div>
        <p style={{
          maxWidth: 820, margin: '8px auto 0',
          fontSize: 11, color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)', textAlign: 'center'
        }}>
          Enter to send · Shift+Enter for new line
        </p>
      </footer>
    </div>
  )
}
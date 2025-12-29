import { useState, useEffect } from 'react'
import { createDeck } from './utils/deck'
import { calculateHand } from './utils/hand'
import { aiDecision } from './utils/ai'
import Card from './components/Card'
import {
  playMusic,
  playClick,
  playMoustache,
  setMusicVolume,
  setSfxVolume
} from './utils/sound'



const initialPlayers = [
  { name: 'A Bajuszos Legenda', seat: 'bottom', isAI: false },
  { name: 'Csavart Képű', seat: 'left', isAI: true },
  { name: 'Pókerfazon', seat: 'top', isAI: true },
  { name: 'Dörzsölt Keverő', seat: 'right', isAI: true },
].map(p => ({
  ...p,
  hand: [],
  stand: false,
  reveal: p.seat === 'bottom',
}))

export default function App() {
  const [deck, setDeck] = useState([])
  const [players, setPlayers] = useState(initialPlayers)
  const [turn, setTurn] = useState(0)
  const [phase, setPhase] = useState('menu')
  const [result, setResult] = useState(null)
  const [inputLocked, setInputLocked] = useState(false)
  const [musicVolume, setMusicVolumeState] = useState(35)
  const [sfxVolume, setSfxVolumeState] = useState(60)

  useEffect(() => {
    setMusicVolume(musicVolume / 100)
  }, [musicVolume])

  useEffect(() => {
    setSfxVolume(sfxVolume / 100)
  }, [sfxVolume])




  useEffect(() => {
    if (phase !== 'turns') return

    const current = players[turn]
    if (!current?.isAI || current.stand) return

    const timer = setTimeout(() => {
      aiPlay(turn)
    }, 700)

    return () => clearTimeout(timer)
  }, [turn, players, phase]) // ✅ FIX


  function withInputLock(fn, delay = 400) {
    if (inputLocked) return
    setInputLocked(true)
    fn()
    setTimeout(() => setInputLocked(false), delay)
  }

  function autoStandIfBust(player) {
    return calculateHand(player.hand) > 21
      ? { ...player, stand: true }
      : player
  }



  function advanceTurn() {
    setPlayers(prev => {
      const allStood = prev.every(pl => pl.stand)
      if (allStood) {
        endGame(prev)
        return prev
      }

      let next = turn
      for (let c = 0; c < prev.length; c++) {
        next = (next + 1) % prev.length
        if (!prev[next].stand) break
      }

      setTurn(next)
      return prev
    })
  }


  function isNaturalBlackjack(hand) {
    return hand.length === 2 && calculateHand(hand) === 21
  }


  function deal() {
    const d = createDeck()

    const p = initialPlayers.map(pl => {
      const hand = [d.pop(), d.pop()]
      const blackjack = isNaturalBlackjack(hand)

      return {
        ...pl,
        hand,
        stand: blackjack,        // ✅ auto-stand
        reveal: pl.seat === 'bottom',
        blackjack,               // optional flag (useful later)
      }
    })

    setDeck(d)
    setPlayers(p)
    setTurn(0)
    setPhase('turns')
    setResult(null)

    // 🔥 If anyone has natural blackjack, resolve immediately
    const naturals = p.filter(pl => pl.blackjack)
    if (naturals.length > 0) {
      endGame(p)
    }
  }



  function hit() {
    drawCard(turn)
    setTimeout(advanceTurn, 300)
  }


  function stand() {
    setPlayers(p => {
      const next = [...p]
      next[turn] = { ...next[turn], stand: true }
      return next
    })
    setTimeout(advanceTurn, 300)
  }



  function drawCard(i) {
    const d = [...deck]
    const p = [...players]

    const updatedPlayer = {
      ...p[i],
      hand: [...p[i].hand, d.pop()],
      reveal: p[i].seat === 'bottom',
    }

    p[i] = autoStandIfBust(updatedPlayer)

    setDeck(d)
    setPlayers(p)
  }


  function aiPlay(i) {
    setPlayers(prev => {
      const p = [...prev]
      const d = [...deck]

      const decision =
        p[i].hand.length < 2 ? 'hit' : aiDecision(p[i])

      if (decision === 'hit') {
        const updated = {
          ...p[i],
          hand: [...p[i].hand, d.pop()],
        }
        p[i] = autoStandIfBust(updated)
        setDeck(d)
      } else {
        p[i] = { ...p[i], stand: true }
      }

      return p
    })

    setTimeout(advanceTurn, 700)
  }



  function endGame(p) {
    const revealed = p.map(pl => ({ ...pl, reveal: true }))

    // 1️⃣ Detect natural blackjacks
    const naturals = revealed.filter(
      pl => pl.hand.length === 2 && calculateHand(pl.hand) === 21
    )

    const youNatural = naturals.find(pl => pl.name === 'A Bajuszos Legenda')

    // 2️⃣ Resolve natural blackjack first (highest priority)
    if (naturals.length > 0) {
      if (youNatural) {
        setResult(naturals.length > 1 ? 'DRAW' : 'WIN')
      } else {
        setResult('LOSE')
      }

      setPlayers(revealed)
      setPhase('done')
      return
    }

    // 3️⃣ Normal resolution (no naturals)
    const scores = revealed.map(pl => ({
      name: pl.name,
      score: calculateHand(pl.hand),
    }))

    const valid = scores.filter(s => s.score <= 21)
    const best = valid.length ? Math.max(...valid.map(s => s.score)) : 0

    const you = valid.find(v => v.name === 'A Bajuszos Legenda')
    const winners = valid.filter(v => v.score === best)

    let outcome = 'LOSE'

    if (you && you.score === best) {
      outcome = winners.length > 1 ? 'DRAW' : 'WIN'
    }

    setResult(outcome)
    setPlayers(revealed)
    setPhase('done')
  }



  return (
    <div className="table">

      {(phase === 'menu' || phase === 'settings') && (
        <div className="menu-container">
          {/* MAIN MENU */}
          <div className={`menu-panel menu ${phase === 'menu' ? 'active' : ''}`}>
            <div className="logo">
              <h1 className="title">Huszonegy</h1>
              <img
                src="/moustache.png"
                alt="moustache"
                className="moustache"
                onMouseEnter={e => {
                  playMoustache()

                  e.currentTarget.classList.remove('wiggle')
                  void e.currentTarget.offsetWidth
                  e.currentTarget.classList.add('wiggle')
                }}
              />
            </div>

            <div className="menu-buttons">
              <button onClick={() => {
                playClick()
                setPhase('settings')
              }}>
                Settings
              </button>
              <button
                onClick={() => {
                  playClick()
                  playMusic()
                  deal()
                }}
              >
                Play
              </button>
            </div>
          </div>

          {/* SETTINGS */}
          <div className={`menu-panel settings ${phase === 'settings' ? 'active' : ''}`}>
            <h2 className="subtitle">Settings</h2>

            <div className="setting">
              <label>Music</label>
              <input
                type="range"
                min="0"
                max="100"
                value={musicVolume}
                onChange={e => setMusicVolumeState(+e.target.value)}
              />
            </div>

            <div className="setting">
              <label>Sound</label>
              <input
                type="range"
                min="0"
                max="100"
                value={sfxVolume}
                onChange={e => setSfxVolumeState(+e.target.value)}
              />
            </div>


            <button onClick={() => {
              playClick()
              setPhase('menu')
            }}>
              Vissza
            </button>
          </div>
        </div>
      )}


      {(phase === 'idle' || phase === 'turns' || phase === 'done') && (
        <>
          <div className="controls">
            <button onClick={() => {
              playClick()
              withInputLock(deal)
            }}>
              Osztás
            </button>
            {phase === 'turns' && turn === 0 && (
              <>
                <button onClick={() => {
                  playClick()
                  withInputLock(hit)
                }}>
                  Lap
                </button>
                <button onClick={() => {
                  playClick()
                  withInputLock(stand)
                }}>
                  Megáll
                </button>

              </>
            )}
          </div>

          {players.map((pl, i) => (
            <div key={i} className={`seat ${pl.seat}`}>
              <h3>{pl.name}</h3>
              <div className="cards">
                {pl.hand.map((c, j) => (
                  <Card key={j} card={c} hidden={!pl.reveal && pl.isAI} />
                ))}
              </div>
            </div>
          ))}

          {result && <div className="result">{result}</div>}
        </>
      )}

    </div>
  )
}


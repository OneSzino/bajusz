import { useState } from 'react'

const colors = { H: 'red', D: 'red', S: 'black', C: 'black' }
const symbols = { H: '♥', D: '♦', S: '♠', C: '♣' }

export default function Card({ card, hidden }) {
  const [err, setErr] = useState(false)

  if (hidden) {
    return (
      <img
        className="card"
        src="/cards/back.png"
        alt="Card back"
      />
    )
  }


  if (err) {
    return (
      <div className="card fallback" style={{ color: colors[card.suit] }}>
        {card.label}{symbols[card.suit]}
      </div>
    )
  }

  return (
    <img
      className="card"
      src={card.image}
      onError={() => setErr(true)}
    />
  )
}

const suitMap = {
  H: 'h', // hearts
  D: 'k', // diamonds
  S: 'p', // spades
  C: 't', // clubs
}

const valueMap = {
  A: '1',
  J: 'j',
  Q: 'd',
  K: 'k',
}

const suits = ['H', 'D', 'S', 'C']
const values = [
  { label: 'A', value: 11 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
  { label: '5', value: 5 },
  { label: '6', value: 6 },
  { label: '7', value: 7 },
  { label: '8', value: 8 },
  { label: '9', value: 9 },
  { label: '10', value: 10 },
  { label: 'J', value: 10 },
  { label: 'Q', value: 10 },
  { label: 'K', value: 10 },
]

export function createDeck() {
  const deck = []

  for (const suit of suits) {
    for (const v of values) {
      const suitChar = suitMap[suit]
      const valueChar = valueMap[v.label] ?? v.label

      deck.push({
        suit,
        label: v.label,
        value: v.value,
        image: `/cards/${suitChar}${valueChar}.png`,
      })
    }
  }

  return deck.sort(() => Math.random() - 0.5)
}

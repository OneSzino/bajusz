export function calculateHand(hand) {
  let total = 0
  let aces = 0

  for (const card of hand) {
    total += card.value
    if (card.label === 'A') aces++
  }

  while (total > 21 && aces > 0) {
    total -= 10
    aces--
  }

  return total
}

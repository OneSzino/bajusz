import { calculateHand } from './hand'

export function aiDecision(player) {
  const total = calculateHand(player.hand)
  if (total < 17) return 'hit'
  if (total == 17 && Math.random() > 0.5) return 'hit'
  return 'stand'
}

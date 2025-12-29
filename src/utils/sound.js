const music = new Audio('/audio/music.mp3')
music.loop = true
music.volume = 0.15

const click = new Audio('/audio/click.wav')
click.volume = 0.6

const moustache = new Audio('/audio/moustache.wav')
moustache.volume = 0.7

export function playMusic() {
  music.play().catch(() => {})
}

export function stopMusic() {
  music.pause()
  music.currentTime = 0
}

export function playClick() {
  click.currentTime = 0
  click.play()
}

export function playMoustache() {
  moustache.currentTime = 0
  moustache.play()
}

/* 🔊 NEW: volume controls */

export function setMusicVolume(v) {
  music.volume = v
}

export function setSfxVolume(v) {
  click.volume = v
  moustache.volume = v
}

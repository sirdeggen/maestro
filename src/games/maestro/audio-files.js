const FILES = {
  'vivaldi-spring': new URL('./audio/vivaldi-spring.mp3', import.meta.url).href,
  'beethoven-fifth': new URL('./audio/beethoven-fifth.mp3', import.meta.url).href,
  'mozart-nachtmusik': new URL('./audio/mozart-nachtmusik.mp3', import.meta.url).href,
  'chopin-nocturne': new URL('./audio/chopin-nocturne.mp3', import.meta.url).href,
};

export function pieceUrl(id) {
  return FILES[id] || '';
}

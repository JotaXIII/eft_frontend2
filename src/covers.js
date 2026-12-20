const covers = import.meta.glob('./covers/*.webp', { eager: true, import: 'default' })

export function coverFor(isbn) {
  return covers[`./covers/${isbn}.webp`]
}

import { genres, listBooks, users } from './data'

test('el catálogo mantiene el límite por género y la disponibilidad concuerda con el historial activo', () => {
  expect(genres).toEqual(['Terror', 'Ciencia ficción', 'Fantasía'])
  expect(listBooks('Terror')).toHaveLength(10)
  expect(listBooks('Ensayo')).toEqual([])
  expect(listBooks('Todos')).toEqual(genres.flatMap(listBooks))

  for (const genre of genres) {
    for (const book of listBooks(genre)) {
      const readers = users.filter(({ prestamos }) =>
        prestamos.some(({ libro, devuelto }) => libro.isbn === book.isbn && !devuelto),
      )
      expect(book.lectores.map(({ id }) => id)).toEqual(readers.map(({ id }) => id))
      expect(book.prestadas).toBe(readers.length)
      expect(book.disponibles + book.prestadas).toBe(book.copias)
      expect(book.disponibles).toBeGreaterThanOrEqual(0)
    }
  }
})

const collection = [
  ['It', 'Stephen King', '9781501142970', 'Terror', 4],
  ['Misery', 'Stephen King', '9781668094709', 'Terror', 3],
  ['The Call of Cthulhu', 'H. P. Lovecraft', '9798880913800', 'Terror', 1],
  ['The Shining', 'Stephen King', '9780345806789', 'Terror', 2],
  ['At the Mountains of Madness', 'H. P. Lovecraft', '9780812974416', 'Terror', 3],
  ['Pet Sematary', 'Stephen King', '9781476794341', 'Terror', 2],
  ['Shadow over Innsmouth', 'H. P. Lovecraft', '9798880920860', 'Terror', 3],
  ['Christine', 'Stephen King', '9781501144189', 'Terror', 2],
  ['Dunwich Horror', 'H. P. Lovecraft', '9798880914852', 'Terror', 3],
  ['H. P. Lovecraft: Tales of Terror', 'H. P. Lovecraft', '9781398812123', 'Terror', 2],
  ['The H. P. Lovecraft Collection', 'H. P. Lovecraft', '9781682991664', 'Terror', 2],
  ['Star Wars: Thrawn', 'Timothy Zahn', '9780345511270', 'Ciencia ficción', 2],
  ['Star Wars: Heir to the Empire', 'Timothy Zahn', '9780593358764', 'Ciencia ficción', 3],
  ['El Señor de los Anillos: La Comunidad del Anillo', 'J. R. R. Tolkien', '9788445018057', 'Fantasía', 2],
  ['El Señor de los Anillos: Las Dos Torres', 'J. R. R. Tolkien', '9788445009604', 'Fantasía', 2],
  ['El Señor de los Anillos: El Retorno del Rey', 'J. R. R. Tolkien', '9788445009611', 'Fantasía', 3],
  ['Star Wars: Bloodline', 'Claudia Gray', '9780593974360', 'Ciencia ficción', 3],
]

const people = [
  { id: 'ana', nombre: 'Ana Morales' },
  { id: 'diego', nombre: 'Diego Rojas' },
  { id: 'valentina', nombre: 'Valentina Soto' },
  { id: 'mateo', nombre: 'Mateo Silva' },
]

const history = [
  { usuario: 'ana', libro: 0, prestamo: '2026-12-10', devolucion: '2026-12-24', devuelto: false },
  { usuario: 'diego', libro: 0, prestamo: '2026-12-11', devolucion: '2026-12-25', devuelto: false },
  { usuario: 'valentina', libro: 2, prestamo: '2026-12-12', devolucion: '2026-12-26', devuelto: false },
  { usuario: 'ana', libro: 11, prestamo: '2026-12-13', devolucion: '2026-12-27', devuelto: false },
  { usuario: 'diego', libro: 1, prestamo: '2026-11-24', devolucion: '2026-12-04', devuelto: true },
  { usuario: 'valentina', libro: 13, prestamo: '2026-12-14', devolucion: '2026-12-28', devuelto: false },
]

const books = collection.map(([titulo, autor, isbn, genero, copias]) => ({ titulo, autor, isbn, genero, copias }))

export const genres = [...new Set(books.map(({ genero }) => genero))]
export const users = people.map((person) => ({
  ...person,
  prestamos: history.filter(({ usuario }) => usuario === person.id)
    .map(({ libro, prestamo, devolucion, devuelto }) => ({ libro: books[libro], prestamo, devolucion, devuelto })),
}))

export function listBooks(genre) {
  const selectedGenres = genre === 'Todos' ? genres : [genre]
  const selection = selectedGenres.flatMap((current) =>
    books.filter(({ genero }) => genero === current).slice(0, 10),
  )

  return selection.map((book) => {
    const bookIndex = books.indexOf(book)
    const borrowers = history.filter(({ libro, devuelto }) => libro === bookIndex && !devuelto)
      .map(({ usuario }) => people.find(({ id }) => id === usuario))

    return {
      ...book,
      prestadas: borrowers.length,
      disponibles: book.copias - borrowers.length,
      lectores: borrowers,
    }
  })
}

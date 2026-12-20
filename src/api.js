const catalogQuery = `
  query Catalogo($genero: String!) {
    libros(genero: $genero) {
      titulo autor isbn genero disponibles prestadas
      lectores { id nombre }
    }
  }
`

async function request(path, options) {
  const base = window.location.protocol === 'file:' ? 'http://localhost/api/' : './api/'
  const response = await fetch(base + path, options)
  if (!response.ok) throw new Error('No se pudo consultar la biblioteca.')
  return response.json()
}

export const getGenres = () => request('generos')
export const getUsers = () => request('usuarios')

export async function getBooks(genre) {
  const result = await request('graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: catalogQuery, variables: { genero: genre } }),
  })
  if (result.errors?.length) throw new Error('No se pudo consultar el catálogo.')
  return result.data.libros
}

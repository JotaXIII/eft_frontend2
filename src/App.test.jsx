import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import App from './App'
import { createStore } from './store'
import { handlers } from './mocks/backend'

jest.mock('./covers', () => ({ coverFor: (isbn) => `/covers/${isbn}.webp` }))

const server = setupServer(...handlers)
const nodeFetch = globalThis.fetch

beforeAll(() => {
  globalThis.fetch = (path, options) => nodeFetch(new URL(path, 'http://localhost'), options)
  server.listen({ onUnhandledRequest: 'error' })
})
afterEach(() => server.resetHandlers())
afterAll(() => {
  server.close()
  globalThis.fetch = nodeFetch
})

function open(path = '/') {
  render(<Provider store={createStore()}><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></Provider>)
  return userEvent.setup()
}

test('muestra diez títulos y cambia el catálogo según el género', async () => {
  const user = open()
  const filter = await screen.findByLabelText('Género literario')
  expect(filter).toHaveValue('Todos')
  expect((await screen.findByRole('list', { name: 'Libros de Terror' })).children).toHaveLength(10)
  expect(screen.getByRole('list', { name: 'Libros de Ciencia ficción' }).children).toHaveLength(3)
  expect(screen.getByRole('list', { name: 'Libros de Fantasía' }).children).toHaveLength(3)
  await user.selectOptions(filter, 'Terror')
  const books = await screen.findByRole('list', { name: 'Resultados del catálogo' })
  expect(books.children).toHaveLength(10)
  expect(screen.queryByText('The H. P. Lovecraft Collection')).not.toBeInTheDocument()

  const borrowed = screen.getByRole('heading', { name: 'It', exact: true }).closest('li')
  expect(within(borrowed).getAllByText('2')).toHaveLength(2)
  expect(within(borrowed).getByRole('link', { name: 'Ana Morales' })).toBeInTheDocument()
  expect(within(borrowed).getByRole('link', { name: 'Diego Rojas' })).toBeInTheDocument()

  await user.selectOptions(screen.getByLabelText('Género literario'), 'Ciencia ficción')
  expect(await screen.findByText('Star Wars: Thrawn')).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'It', exact: true })).not.toBeInTheDocument()
})

test('navega desde un préstamo activo al usuario y vuelve al listado general', async () => {
  const user = open()
  await user.click(await screen.findByRole('link', { name: 'Diego Rojas' }))
  expect(await screen.findByRole('heading', { name: 'Diego Rojas' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Ana Morales' })).not.toBeInTheDocument()
  expect(screen.getByText('Devuelto')).toBeInTheDocument()
  expect(screen.getByText('Devolución prevista')).toBeInTheDocument()
  expect(screen.getByText('Fecha de devolución')).toBeInTheDocument()
  expect(screen.getByText('ISBN 9781668094709')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Ver todos los usuarios' }))
  expect(screen.getByText('Sin préstamos registrados.')).toBeInTheDocument()
})

test('conserva el género seleccionado al volver desde préstamos', async () => {
  const user = open()
  await user.selectOptions(await screen.findByLabelText('Género literario'), 'Fantasía')
  expect(await screen.findByText('El Señor de los Anillos: Las Dos Torres')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Préstamos' }))
  expect(await screen.findByRole('heading', { name: 'Mateo Silva' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Catálogo' }))
  expect(screen.getByLabelText('Género literario')).toHaveValue('Fantasía')
  expect(screen.getByText('El Señor de los Anillos: Las Dos Torres')).toBeInTheDocument()
})

test('recupera un fallo REST con reintento', async () => {
  server.use(http.get('*/api/usuarios', () => HttpResponse.json({}, { status: 503 }), { once: true }))
  const user = open('/prestamos')
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByRole('heading', { name: 'Ana Morales' })).toBeInTheDocument()
})

test('recupera un error GraphQL con reintento', async () => {
  server.use(http.post('*/api/graphql', () => HttpResponse.json({ errors: [{ message: 'Error' }] }), { once: true }))
  const user = open()
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByRole('heading', { name: 'It', exact: true })).toBeInTheDocument()
})

test('muestra un género sin libros', async () => {
  server.use(http.get('*/api/generos', () => HttpResponse.json(['Ensayo'])))
  const user = open()
  await user.selectOptions(await screen.findByLabelText('Género literario'), 'Ensayo')
  expect(await screen.findByText('No hay libros para este género.')).toBeInTheDocument()
})

test('muestra estados sin géneros o usuarios', async () => {
  server.use(
    http.get('*/api/generos', () => HttpResponse.json([])),
    http.get('*/api/usuarios', () => HttpResponse.json([])),
  )
  const user = open('/otra-ruta')
  expect(await screen.findByText('No hay géneros disponibles.')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Préstamos' }))
  expect(await screen.findByText('No hay usuarios registrados.')).toBeInTheDocument()
})

test('el backend GraphQL aplica la selección de campos y rechaza consultas inválidas', async () => {
  const response = await fetch('./api/graphql', {
    method: 'POST',
    body: JSON.stringify({ query: '{ libros(genero: "Fantasía") { autor } }' }),
  })
  expect(await response.json()).toEqual({ data: { libros: [{ autor: 'J. R. R. Tolkien' }, { autor: 'J. R. R. Tolkien' }, { autor: 'J. R. R. Tolkien' }] } })
  const invalid = await fetch('./api/graphql', { method: 'POST', body: 'no es JSON' })
  expect(invalid.status).toBe(400)
})

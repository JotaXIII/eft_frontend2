import { http, HttpResponse } from 'msw'
import { buildSchema, graphql } from 'graphql'
import { genres, listBooks, users } from './data'

const schema = buildSchema(`
  type Lector {
    id: ID!
    nombre: String!
  }

  type Libro {
    titulo: String!
    autor: String!
    isbn: String!
    genero: String!
    prestadas: Int!
    disponibles: Int!
    lectores: [Lector!]!
  }

  type Query {
    libros(genero: String!): [Libro!]!
  }
`)

export async function executeCatalog({ query, variables, operationName }) {
  return graphql({
    schema,
    source: query,
    variableValues: variables,
    operationName,
    rootValue: { libros: ({ genero }) => listBooks(genero) },
  })
}

export const handlers = [
  http.get('*/api/generos', () => HttpResponse.json(genres)),
  http.get('*/api/usuarios', () => HttpResponse.json(users)),
  http.post('*/api/graphql', async ({ request }) => {
    const body = await request.json().catch(() => null)
    if (typeof body?.query !== 'string') {
      return HttpResponse.json({ errors: [{ message: 'Se requiere una consulta GraphQL.' }] }, { status: 400 })
    }
    return HttpResponse.json(await executeCatalog(body))
  }),
]

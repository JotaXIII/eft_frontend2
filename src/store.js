import { configureStore, createSlice } from '@reduxjs/toolkit'
import { getBooks, getGenres, getUsers } from './api'

const library = createSlice({
  name: 'biblioteca',
  initialState: { genre: 'Todos', genres: {}, users: {}, books: {} },
  reducers: {
    genreSelected(state, { payload }) {
      state.genre = payload
    },
    requestUpdated(state, { payload: { section, genre, request } }) {
      if (section === 'books') state.books[genre] = request
      else state[section] = request
    },
  },
})

export const { genreSelected } = library.actions

export function loadSection(section, genre) {
  return async (dispatch, getState) => {
    const state = getState()
    const previous = section === 'books' ? state.books[genre] : state[section]
    if (previous?.status === 'loading' || previous?.status === 'ready') return

    const update = (request) => dispatch(library.actions.requestUpdated({ section, genre, request }))
    update({ status: 'loading' })
    try {
      const queries = { genres: getGenres, users: getUsers, books: getBooks }
      update({ status: 'ready', data: await queries[section](genre) })
    } catch {
      update({ status: 'error' })
    }
  }
}

export function createStore() {
  return configureStore({ reducer: library.reducer })
}

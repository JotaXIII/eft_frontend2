import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, NavLink, Navigate, Route, Routes, useSearchParams } from 'react-router-dom'
import { genreSelected, loadSection } from './store'
import { coverFor } from './covers'

const dateFormat = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeZone: 'UTC' })
const formatDate = (date) => dateFormat.format(new Date(date))
const panel = 'rounded-2xl border border-line bg-white'
const action = 'rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-muted'

function Heading({ title, children, featured = false }) {
  return (
    <div className={`hero relative isolate mb-7 flex items-end overflow-hidden rounded-3xl px-6 py-8 text-white shadow-lg shadow-ink/10 sm:px-10 lg:px-14 ${featured ? 'hero-featured min-h-60 lg:min-h-80 lg:pb-13' : 'min-h-44 lg:min-h-52'}`}>
      <div className="max-w-xl border-l-2 border-[#cf9f77] pl-4 sm:pl-6">
        <h1 className="font-display text-4xl leading-[.94] tracking-tight text-balance sm:text-6xl lg:text-7xl">{title}</h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#f2ded0] sm:text-base">{children}</p>
      </div>
    </div>
  )
}

function RequestState({ request, retry, children }) {
  if (request?.status === 'error') {
    return (
      <div role="alert" className="rounded-2xl bg-clay p-5 text-rust">
        <p className="mb-3">No se pudo cargar la información.</p>
        <button type="button" className={action} onClick={retry}>Reintentar</button>
      </div>
    )
  }

  if (request?.status !== 'ready') {
    return <p role="status" className="rounded-xl bg-moss p-4">Cargando…</p>
  }

  return children(request.data)
}

function BookDetails({ book }) {
  return (
    <>
      <h3 className="font-display text-[1.35rem] leading-tight">{book.titulo}</h3>
      <p className="mt-1 text-sm text-muted">{book.autor}</p>
      <p className="mt-2 font-mono text-[.68rem] tracking-wide text-muted">ISBN {book.isbn}</p>
    </>
  )
}

function BookCard({ book }) {
  return (
    <li className={panel + ' group/book flex flex-col overflow-hidden shadow-sm transition-shadow hover:shadow-lg'}>
      <div className="cover-stage relative grid place-items-center overflow-hidden px-5 py-6" data-genre={book.genero}>
        <img alt="" src={coverFor(book.isbn)} className="h-44 w-auto max-w-full rounded-sm object-contain shadow-[0_12px_22px_#130e1488] transition-transform motion-safe:group-hover/book:scale-105 sm:h-48" />
      </div>
      <div className="flex grow flex-col p-5">
        <BookDetails book={book} />
        <dl className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <div className="copy-stat" data-state={book.disponibles ? 'available' : 'unavailable'}>
            <dt>Disponibles</dt>
            <dd>{book.disponibles}</dd>
          </div>
          <div className="copy-stat" data-state="loaned">
            <dt>Prestadas</dt>
            <dd>{book.prestadas}</dd>
          </div>
        </dl>
        <div className="mt-4 border-t border-line pt-3 text-sm">
          <p className="font-semibold">Lectores con préstamo activo</p>
          {book.lectores.length ? (
            <ul className="mt-1 space-y-1">
              {book.lectores.map((reader) => (
                <li key={reader.id}>
                  <Link className="text-muted underline underline-offset-4 hover:text-ink" to={`/prestamos?lector=${reader.id}`}>{reader.nombre}</Link>
                </li>
              ))}
            </ul>
          ) : <p className="mt-1 text-muted">Sin préstamos activos.</p>}
        </div>
      </div>
    </li>
  )
}

function BookGrid({ books, genre, showHeading = false }) {
  return (
    <section aria-label={genre}>
      {showHeading && (
        <div className="mb-4 flex items-center gap-4">
          <h2 className="font-display text-3xl tracking-tight">{genre}</h2>
          <div aria-hidden="true" className="h-px flex-1 bg-line" />
          <span className="text-sm tabular-nums text-muted">{books.length} títulos</span>
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={showHeading ? `Libros de ${genre}` : 'Resultados del catálogo'}>
        {books.map((book) => <BookCard key={book.isbn} book={book} />)}
      </ul>
    </section>
  )
}

function Catalog() {
  const dispatch = useDispatch()
  const genre = useSelector((state) => state.genre)
  const genres = useSelector((state) => state.genres)
  const books = useSelector((state) => state.books[genre])
  const hasGenres = Boolean(genres.data?.length)

  useEffect(() => { dispatch(loadSection('genres')) }, [dispatch])
  useEffect(() => {
    if (hasGenres) dispatch(loadSection('books', genre))
  }, [dispatch, genre, hasGenres])

  return (
    <>
      <Heading title="Catálogo de libros" featured>Consulta la disponibilidad de ejemplares y sus préstamos activos.</Heading>
      <RequestState request={genres} retry={() => dispatch(loadSection('genres'))}>
        {(options) => options.length ? (
          <section aria-label="Libros por género">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-4 shadow-sm sm:px-5">
              <label className="grid w-full max-w-xs gap-2 text-sm font-semibold">
                Género literario
                <select
                  className="cursor-pointer rounded-xl border border-line bg-paper px-4 py-2.5 font-medium"
                  value={genre}
                  onChange={(event) => dispatch(genreSelected(event.target.value))}
                >
                  <option>Todos</option>
                  {options.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
              {books?.status === 'ready' && (
                <p className="rounded-full bg-lavender px-3.5 py-2 text-sm font-semibold text-ink" aria-live="polite">{books.data.length} títulos</p>
              )}
            </div>
            <RequestState request={books} retry={() => dispatch(loadSection('books', genre))}>
              {(items) => {
                if (!items.length) return <p>No hay libros para este género.</p>
                if (genre !== 'Todos') return <BookGrid books={items} genre={genre} />

                const grouped = Object.groupBy(items, (book) => book.genero)
                return (
                  <div className="grid gap-8 sm:gap-11">
                    {Object.entries(grouped).map(([current, titles]) => (
                      <BookGrid key={current} books={titles} genre={current} showHeading />
                    ))}
                  </div>
                )
              }}
            </RequestState>
          </section>
        ) : <p>No hay géneros disponibles.</p>}
      </RequestState>
    </>
  )
}

function Loan({ loan }) {
  return (
    <li className="rounded-xl bg-paper p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-3">
        <img alt="" src={coverFor(loan.libro.isbn)} className="h-19 w-13 shrink-0 rounded-sm object-contain" />
        <div className="min-w-36 flex-1"><BookDetails book={loan.libro} /></div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${loan.devuelto ? 'bg-white text-muted' : 'bg-moss text-ink'}`}>
          {loan.devuelto ? 'Devuelto' : 'Activo'}
        </span>
      </div>
      <dl className="mt-4 grid gap-2 border-t border-line pt-3 text-sm sm:grid-cols-2">
        <div><dt className="text-muted">Fecha de préstamo</dt><dd><time dateTime={loan.prestamo}>{formatDate(loan.prestamo)}</time></dd></div>
        <div><dt className="text-muted">{loan.devuelto ? 'Fecha de devolución' : 'Devolución prevista'}</dt><dd><time dateTime={loan.devolucion}>{formatDate(loan.devolucion)}</time></dd></div>
      </dl>
    </li>
  )
}

function Loans() {
  const dispatch = useDispatch()
  const users = useSelector((state) => state.users)
  const [params] = useSearchParams()
  const selected = params.get('lector')

  useEffect(() => { dispatch(loadSection('users')) }, [dispatch])

  return (
    <>
      <Heading title="Préstamos por usuario">Consulta los libros solicitados y sus fechas de préstamo y devolución.</Heading>
      <RequestState request={users} retry={() => dispatch(loadSection('users'))}>
        {(people) => {
          const reader = people.find(({ id }) => id === selected)
          const visiblePeople = reader ? [reader] : people
          return (
            <>
              {reader && <Link to="/prestamos" className="mb-5 inline-block text-sm font-semibold underline underline-offset-4">Ver todos los usuarios</Link>}
              {visiblePeople.length ? (
                <div className="grid items-start gap-4 lg:grid-cols-2">
                  {visiblePeople.map((person) => (
                    <section key={person.id} className={panel + ' p-5 sm:p-6'} aria-labelledby={person.id}>
                      <h2 id={person.id} className="mb-4 font-display text-2xl">{person.nombre}</h2>
                      {person.prestamos.length ? (
                        <ul className="grid gap-3">
                          {person.prestamos.map((loan) => <Loan key={`${loan.libro.isbn}-${loan.prestamo}`} loan={loan} />)}
                        </ul>
                      ) : <p className="text-sm text-muted">Sin préstamos registrados.</p>}
                    </section>
                  ))}
                </div>
              ) : <p>No hay usuarios registrados.</p>}
            </>
          )
        }}
      </RequestState>
    </>
  )
}

export default function App() {
  const navStyle = ({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold ${isActive ? 'bg-[#f5e7d7] text-ink' : 'text-[#f6e9dc] hover:bg-white/10'}`

  return (
    <>
      <header className="border-b border-[#533038] bg-[#27191b] text-[#f6e9dc]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link to="/" className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight sm:text-xl">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl border border-[#ad7a75] bg-accent">
              <span className="h-4 w-5 rounded-sm border-2 border-white bg-[linear-gradient(90deg,transparent_45%,white_45%,white_55%,transparent_55%)]" />
            </span>
            Lecturas para Todos
          </Link>
          <nav aria-label="Navegación principal" className="flex gap-1">
            <NavLink to="/" end className={navStyle}>Catálogo</NavLink>
            <NavLink to="/prestamos" className={navStyle}>Préstamos</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/prestamos" element={<Loans />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}

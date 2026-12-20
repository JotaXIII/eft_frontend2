import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { createStore } from './store'
import { startMocks } from './mocks/browser'
import './styles.css'

const root = createRoot(document.getElementById('root'))

startMocks().then(() => {
  root.render(
    <Provider store={createStore()}>
      <HashRouter>
        <App />
      </HashRouter>
    </Provider>,
  )
}).catch(() => {
  root.render(<p role="alert" className="mx-auto max-w-xl p-8">No se pudo iniciar la biblioteca. Vuelve a cargar la página.</p>)
})

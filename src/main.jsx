import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Obs: NAO usamos React.StrictMode. Em StrictMode o React monta/desmonta/monta
// os efeitos em desenvolvimento, o que criava uma corrida no join da sala
// (a primeira montagem era "cancelada" e descartava a lista de jogadores).
ReactDOM.createRoot(document.getElementById('root')).render(<App />)

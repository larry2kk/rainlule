import RadarMap from './components/RadarMap'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Luleå Rain Radar</h1>
        <p>Live precipitation animation for Luleå center</p>
      </header>
      <RadarMap />
    </div>
  )
}

export default App

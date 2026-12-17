
import './App.css'

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>FIXORA</h2>

        <nav>
          <a className="active" href="#">Dashboard</a>
          <a href="#">Avadanlıqlar</a>
          <a href="#">Texniki sorğular</a>
          <a href="#">Təmir işləri</a>
          <a href="#">Planlı baxış</a>
          <a href="#">İşçilər</a>
        </nav>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>İdarəetmə paneli</h1>
            <p>Fixora sisteminə xoş gəlmisiniz!</p>
          </div>
          <div className="profile">Admin</div>
        </header>

        <section className="stats">
          <div className="card">
            <p>Ümumi avadanlıqlar</p>
            <h2>24</h2>
          </div>

          <div className="card">
            <p>Aktiv sorğular</p>
            <h2>8</h2>
          </div>

          <div className="card">
            <p>Təmir olunur</p>
            <h2>5</h2>
          </div>

          <div className="card">
            <p>İşçilər</p>
            <h2>12</h2>
          </div>
        </section>

        <section className="content">
          <h2>Son texniki sorğular</h2>

          <table>
            <thead>
              <tr>
                <th>Avadanlıq</th>
                <th>Problem</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Kondisioner</td>
                <td>Soyutmur</td>
                <td>Gözləyir</td>
              </tr>
              <tr>
                <td>Generator</td>
                <td>Texniki nasazlıq</td>
                <td>Təmir olunur</td>
              </tr>
              <tr>
                <td>Lift</td>
                <td>Səs problemi</td>
                <td>Tamamlandı</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>
    </div>
  )
}

export default App



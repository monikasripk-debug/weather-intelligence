import { useState } from "react";

function App() {
  return (
    <div className="app-container">
      <header className="header">
        <h1>Weather Intelligence</h1>
        <p>Smart dashboard for instant weather insights</p>
      </header>

      <main>
        <section className="features">
          <h2>Features</h2>
          <div className="feature-cards">
            <div className="feature-card">
              <div className="feature-icon">🌤️</div>
              <h3>Live Weather</h3>
              <p>
                View important weather information such as temperature,
                humidity and wind speed.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Weather Analytics</h3>
              <p>
                Understand weather patterns through simple and useful
                analytics.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔔</div>
              <h3>Smart Alerts</h3>
              <p>
                Get useful alerts when weather conditions change.
              </p>
            </div>
          </div>
        </section>

        <section className="about" id="about">
          <h2>Weather Intelligence</h2>
          <p>
            A smart weather dashboard designed to make weather information
            simple, clear and easy to understand.
          </p>
        </section>
      </main>

      <footer>
        <p>© 2026 Weather Intelligence • Built with React</p>
      </footer>
    </div>
  );
}

export default App;
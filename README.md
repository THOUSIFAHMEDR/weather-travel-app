# Vagabond Sky — Weather & Travel Planner 🌤️🗺️🎒

Vagabond Sky is a premium, dark-mode-first Weather and Travel planning dashboard. Built with a modern glassmorphic theme, it analyzes current atmospheric conditions to generate travel compatibility scores, smart packing suggestions, custom threshold warnings, and interactive weather radars.

---

## 🌟 Key Features

*   **Live Weather Banner**: Displays current temperatures, description, feels-like readings, and daily spreads in a clean, visual format.
*   **Vagabond Travel Score (0–100)**: A custom algorithm weighing:
    *   *Weather quality* (40 pts)
    *   *Air Quality Index* (35 pts)
    *   *Precipitation probability* (25 pts)
    *   *Clothing Planner & Smart Advice*: Dynamic packing lists (e.g. thermal coats, SPF protection, umbrellas) and safety warnings based on local values.
*   **Air Quality Details (WHO Index)**: Color-coded air quality severity bars along with PM2.5 and PM10 particulate concentrations.
*   **Detailed Forecasts**:
    *   *Hourly Panel*: Horizontal scrolling view of the next 24 hours with temperatures and rain likelihood percentages.
    *   *5-Day Forecast Spread*: Renders minimum and maximum temperature spreads using styled range bars.
*   **Interactive Radar Map**: Full Leaflet integration supporting layer toggles for:
    *   *Temperature*
    *   *Cloud Cover*
    *   *Wind Speeds*
    *   *Precipitation*
    *   *Pulsing Center Marker*: Dynamic popup content showing live metrics for the selected active layer.
*   **Threshold Alerts Center**: Configure safety parameters for weather events (extreme heat/cold, heavy rain, poor AQI) with list management, toggle controls, and browser Notification API alerts.
*   **Saved Destinations (Favorites)**: Pin destinations to a grid dashboard that dynamically queries and renders live temperature summaries.

---

## 🛠️ Tech Stack

*   **Core**: React 19, TypeScript, Vite
*   **Styling**: Tailwind CSS (configured using custom semantic component layers `@layer components`)
*   **Routing**: React Router 7
*   **Mapping**: Leaflet (vanilla integration optimized for React 19 compatibility)
*   **Iconography**: Lucide Icons

---

## 🚀 Installation & Setup

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/Thousifrahmed/weather-travel-app.git
    cd weather-travel-app
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    Create a `.env` file in the root directory:
    ```env
    VITE_OWM_KEY=your_openweathermap_api_key_here
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

5.  **Compile Production Build**:
    ```bash
    npm run build
    ```

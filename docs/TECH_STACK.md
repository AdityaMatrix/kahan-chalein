# Tech Stack

## Recommended MVP Stack
| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | React Native (Expo) or React + Leaflet | Cross-platform, map-friendly |
| Map | OpenStreetMap tiles + Leaflet/Mapbox GL | Free, no API key required for MVP |
| Routing/Travel time | OSRM or Valhalla (self-hosted) + Dijkstra | Accurate road travel time, not straight-line |
| Backend | Node.js + Express or Python FastAPI | Fast to iterate |
| Database | PostgreSQL + PostGIS | Geo queries, proximity search |
| Auth | JWT (email/password) + optional OAuth | Simple |
| Booking | Affiliate/deeplink URLs | No payments in MVP |
| Hosting | Render / Railway / Fly.io | Easy deploy |

## Data Flow
Client (map + preferences) <-> API (REST/GraphQL) <-> PostGIS (venues, users) <-> OSRM (travel times) <-> Dijkstra service (middle point)

## Environment Variables
- DATABASE_URL
- JWT_SECRET
- OSRM_BASE_URL (optional, self-hosted)
- MAP_TILE_URL

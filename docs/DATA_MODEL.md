# Data Model & Logic

## Schema (PostgreSQL)

**users**
- id UUID PK
- name TEXT
- email TEXT UNIQUE
- password_hash TEXT
- home_area TEXT        -- area/zone only, no full address
- avatar_url TEXT
- privacy_plans_created BOOLEAN DEFAULT true
- privacy_outings_count BOOLEAN DEFAULT true
- privacy_places_explored BOOLEAN DEFAULT true
- privacy_home_area BOOLEAN DEFAULT true
- plans_created INT DEFAULT 0
- outings_count INT DEFAULT 0
- places_explored INT DEFAULT 0
- fav_categories JSONB DEFAULT '[]'
- created_at TIMESTAMP

**friendships**
- id UUID PK
- user_id FK users
- friend_id FK users
- status TEXT -- pending/accepted/blocked
- created_at TIMESTAMP

**plans**
- id UUID PK
- creator_id FK users
- title TEXT
- date_time TIMESTAMP
- status TEXT -- planning/decided/completed/cancelled
- chosen_venue_id FK venues
- created_at TIMESTAMP

**plan_participants**
- id UUID PK
- plan_id FK plans
- user_id FK users
- status TEXT -- invited/joined/declined
- joined_at TIMESTAMP

**preferences**
- id UUID PK
- plan_id FK plans
- user_id FK users
- category TEXT -- dining/movie/event/activity/play
- price_range TEXT -- low/medium/high
- time_slots TEXT[]
- preferred_areas TEXT[]

**venues**
- id UUID PK
- name TEXT
- category TEXT -- dining/movie/event/activity/play/court
- area TEXT
- lat DECIMAL
- lng DECIMAL
- price_range TEXT
- rating DECIMAL
- booking_url TEXT
- booking_provider TEXT

**events**
- id UUID PK
- venue_id FK venues
- title TEXT
- start_time TIMESTAMP
- end_time TIMESTAMP
- price TEXT
- booking_url TEXT

**past_activities**
- id UUID PK
- user_id FK users
- venue_id FK venues
- category TEXT
- date TIMESTAMP
- liked BOOLEAN DEFAULT true

## Logic: Feasible Middle Point

1. Store each friend's `home_area`. Map areas to graph nodes (city zones/intersections).
2. Build weighted graph: edge weight = road travel time (from OSRM).
3. Run Dijkstra from each friend's node -> shortest time to every node.
4. For every reachable node, compute `max_time` = max over friends of travel time.
5. Keep nodes where `max_time <= budget` (e.g., 30 min).
6. These are feasible middle zones. Show venues/events within them.

## Logic: "Surprise Us"

1. Collect `past_activities` for all plan participants.
2. Aggregate category counts, weight by recency (newer = higher) and `liked`.
3. Match venue/event categories to top friend categories.
4. Restrict to feasible middle zones (from step above).
5. Rank by (match score × rating × proximity). Return top N.

## Privacy Rules

- Only `home_area` (zone name) is stored, never street address.
- Map renders area-level markers, not exact coordinates of homes.
- Profile stats shown only if corresponding privacy flag is true.
- Plan location/chosen venue revealed to participants only after decision.

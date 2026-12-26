# Group Decision App — Plan & Architecture

## Vision
A Snapchat-style map + group decision app. A group of friends in different city areas creates a plan, shares preferences, browses nearby places/events on a map, votes or lets the app suggest ("surprise us"), picks a meeting spot in a feasible middle area, and books.

## Core Loop
1. Sign up / connect as friends (area-level location only, no full address)
2. User creates a plan + invites friends
3. Friends join; each sets preferences (dining/movie/event/activity/play, price, time)
4. Map shows nearby venues/events with booking links
5. Group votes OR taps "surprise us" (recommendation from past group activity)
6. App surfaces feasible middle-area options (minimizes travel for all)
7. Group picks a spot -> confirm -> booking link shared

## Entities (Data Model)
- **User**: id, name, email, home_area, privacy flags, stats (plans_created, outings, places_explored, fav_categories)
- **Friendship**: user_id, friend_id, status
- **Plan**: id, creator_id, title, date_time, status (planning/decided/completed/cancelled), chosen_venue_id
- **PlanParticipant**: plan_id, user_id, status (invited/joined/declined)
- **Preference**: plan_id, user_id, category, price_range, time_slots, areas
- **Venue**: id, name, category, area, lat, lng, price_range, rating, booking_url
- **Event**: id, venue_id, title, start_time, price, booking_url
- **PastActivity**: user_id, venue_id, category, date, liked

## Key Algorithms / Logic
- **Feasible middle point**: model city as weighted graph (nodes = areas/intersections, edges = roads weighted by travel time). Run Dijkstra from each friend's home area. Score each reachable node by max travel time (fairness) or total time. Filter to nodes where everyone arrives within budget, then show nearby venues.
- **"Surprise us"**: aggregate friends' PastActivity by category (weight by recency + frequency), match to Venue/Event categories, restrict to feasible middle area, rank by match score + rating.
- **Privacy**: only home_area stored/displayed (never full address); profile fields opt-in; plan location revealed only after decision.

## Routing (Screens)
- `/login`, `/signup`
- `/profile` (edit, privacy toggles, Spotify-wrapped stats)
- `/friends` (add/manage friends)
- `/plans` (my plans + incoming invites)
- `/plans/create` (title, date, invite friends)
- `/plans/:id` (plan detail: map, options, vote, surprise us)
- `/venues/:id` (venue detail, booking link)

## Tech Stack (MVP recommendation)
- **Frontend**: React Native (Expo) or React + Leaflet/Mapbox for web map
- **Backend**: Node.js + Express (or Python FastAPI)
- **Database**: PostgreSQL + PostGIS (geo queries)
- **Map/Geo**: OpenStreetMap + OSRM/Valhalla for travel times + Dijkstra
- **Auth**: JWT / OAuth
- **Booking**: affiliate/deeplink URLs (no real payments in MVP)

## Phases
1. MVP: one city, mock venue data, explicit preferences, manual middle point, booking links only
2. Real map data + OSRM travel times + Dijkstra middle point
3. "Surprise us" recommendation engine + PostGIS
4. Profile privacy + wrapped stats + real bookings/deeplinks

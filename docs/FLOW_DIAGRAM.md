# Flow & Routing Diagrams

## User Flow (Mermaid)

```mermaid
flowchart TD
    A[Open App] --> B{Logged in?}
    B -- No --> C[Login / Signup]
    B -- Yes --> D[Home: Friends + Plans]
    C --> D
    D --> E[Create Plan]
    E --> F[Set title, date, invite friends]
    F --> G[Invites sent]
    G --> H[Friends join plan]
    H --> I[All joined]
    I --> J[Open Plan Detail + Map]
    J --> K[Set preferences: category, price, time]
    K --> L{Decision mode?}
    L -- Vote --> M[Browse venues/events on map]
    M --> N[Each friend reacts/votes]
    N --> O[Majority picks venue]
    L -- Surprise Us --> P[Aggregate past activity]
    P --> Q[Filter to feasible middle area]
    Q --> R[Ranked suggestion shown]
    R --> O
    O --> S[Confirm venue]
    S --> T[Share booking link]
    T --> U[Plan marked decided]
    U --> V[Update stats: outings, places explored]
```

## Plan Decision Sub-flow (Middle Point + Recommendation)

```mermaid
flowchart TD
    A[Plan created, friends joined] --> B[Each friend home_area known]
    B --> C[Build city graph: nodes=areas, edges=road travel time]
    C --> D[Dijkstra from each friend's area]
    D --> E[Score every reachable node by max travel time]
    E --> F[Filter nodes where all arrive within budget]
    F --> G[Feasible middle-area candidate zones]
    G --> H[Show venues/events in those zones on map]
    H --> I{Surprise us?}
    I -- Yes --> J[Match venues to friends' past activity categories]
    J --> K[Rank by match score + rating + proximity]
    I -- No --> L[Friends vote/react to visible venues]
    K --> M[Top suggestion presented]
    L --> M
    M --> N[Group confirms one venue]
    N --> O[Booking link shared]
```

## App Routing (Screens)

```mermaid
flowchart LR
    Login[/login] --> Home[/]
    Home --> Profile[/profile]
    Home --> Friends[/friends]
    Home --> Plans[/plans]
    Plans --> Create[/plans/create]
    Plans --> PlanDetail[/plans/:id]
    PlanDetail --> VenueDetail[/venues/:id]
    Profile --> Privacy[Privacy settings]
    Profile --> Wrapped[Spotify-wrapped stats]
```

## Privacy Boundaries

```mermaid
flowchart TD
    User[User] -->|Sets| Privacy[Privacy toggles]
    Privacy --> P1[Show plans created]
    Privacy --> P2[Show outings count]
    Privacy --> P3[Show places explored]
    Privacy --> P4[Show home area]
    P4 -->|Default ON, area only| Map[Map displays area, not full address]
    HomeAddr[Full home address] -->|Never stored| X[/]
```

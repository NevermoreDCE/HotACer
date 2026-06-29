# Schema Diagram (ERD)

```mermaid
erDiagram
  USERS ||--o{ CAMPAIGNS : creates
  CAMPAIGNS ||--o{ PILOTS : contains
  PILOTS ||--o{ SHIPS : flies
  SHIPS ||--o| LOADOUTS : equips
  CAMPAIGNS ||--o{ ENCOUNTERS : records

  USERS {
    uuid id PK
    text email
  }

  CAMPAIGNS {
    uuid id PK
    uuid created_by FK
    text name
    text status
    int version
    timestamptz deleted_at
  }

  PILOTS {
    uuid id PK
    uuid campaign_id FK
    int callsign_number
    text player_name
    text pilot_name
    text status
    int version
    timestamptz deleted_at
  }

  SHIPS {
    uuid id PK
    uuid pilot_id FK
    text chassis
    text status
    int version
    timestamptz deleted_at
  }

  LOADOUTS {
    uuid id PK
    uuid ship_id FK
    jsonb weapons
    jsonb upgrades
    int cost_points
    int version
    timestamptz deleted_at
  }

  ENCOUNTERS {
    uuid id PK
    uuid campaign_id FK
    date encounter_date
    text enemy_type
    text outcome
    jsonb pilot_performance
    jsonb ship_snapshots
    int version
    timestamptz deleted_at
  }
```

## Notes

1. Every mutable table includes `version` for optimistic locking.
2. Every table except `users` includes `deleted_at` for soft-delete semantics.
3. Encounter `ship_snapshots` preserves immutable historical state.

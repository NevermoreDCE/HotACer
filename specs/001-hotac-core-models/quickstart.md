# Quickstart: HotAC Core Data Models Validation

**Phase**: 1 (design & validation)  
**Date**: 2026-06-27  
**Goal**: Demonstrate end-to-end feature functionality with mobile-friendly UI validation

---

## Prerequisites

- Backend: Azure Functions running locally (or dev deployment)
- Frontend: Next.js dev server (or staging)
- Database: Cosmos DB connection (local or dev instance)
- Auth: Azure AD B2C test account (user@example.com)
- Tools: Postman/cURL OR browser dev tools

---

## Validation Scenario 1: Campaign Creation & Pilot Addition

**User Story**: US1 - Campaign and Pilot Foundation

**Mobile UX Checklist**:
- [ ] Campaign name input: 44×44px minimum touch target
- [ ] Form single-column layout on mobile (<480px width)
- [ ] Button spacing: 16px minimum between interactive elements
- [ ] No horizontal scrolling

**API Validation**:

1. **Create Campaign**:
   ```bash
   curl -X POST http://localhost:7071/api/campaigns \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Bespin Run v1",
       "campaign_notes": "Defend Luke at Cloud City"
     }'
   ```
   **Expected Response** (201 Created):
   ```json
   {
     "id": "550e8400-e29b-41d4-a716-446655440000",
     "name": "Bespin Run v1",
     "status": "active",
     "created_by": "user-123",
     "created_at": "2026-06-27T10:00:00Z",
     "version": 1
   }
   ```

2. **Add Pilot to Campaign**:
   ```bash
   curl -X POST http://localhost:7071/api/campaigns/{campaignId}/pilots \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "player_name": "Alice Johnson",
       "pilot_name": "Red Leader",
       "faction": "Rebel"
     }'
   ```
   **Expected Response** (201 Created):
   ```json
   {
     "id": "660e8400-e29b-41d4-a716-446655440001",
     "campaign_id": "550e8400-e29b-41d4-a716-446655440000",
     "player_name": "Alice Johnson",
     "pilot_name": "Red Leader",
     "callsign_number": 1,
     "status": "active",
     "pilot_skill": 1,
     "gunnery": 0,
     "tactics": 0,
     "leadership": 0,
     "experience_points": 0,
     "version": 1
   }
   ```

**Expected Behavior**:
- Campaign appears in user's campaign list
- Pilot is immediately available for ship assignment
- Row-level security enforced: user cannot see other users' campaigns

---

## Validation Scenario 2: Ship Configuration & Loadout Creation

**User Story**: US2 - Ship Configuration & Loadout

**Mobile UX Checklist**:
- [ ] Chassis dropdown: native mobile select or styled with >44px height
- [ ] Weapon/upgrade picker: scrollable list, not modal overflow
- [ ] Ship stats display: responsive grid (shields, hull, agility)
- [ ] Cost calculation: real-time update without API call delay

**Data Validation**:

1. **Create Ship**:
   ```bash
   curl -X POST http://localhost:7071/api/pilots/{pilotId}/ships \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "chassis": "X-wing",
       "shields_max": 8,
       "hull_points_max": 3,
       "agility": 3
     }'
   ```
   **Expected Response** (201 Created):
   ```json
   {
     "id": "770e8400-e29b-41d4-a716-446655440002",
     "pilot_id": "660e8400-e29b-41d4-a716-446655440001",
     "chassis": "X-wing",
     "shields_current": 8,
     "shields_max": 8,
     "hull_points_current": 3,
     "hull_points_max": 3,
     "agility": 3,
     "status": "active",
     "version": 1
   }
   ```

2. **Create Loadout**:
   ```bash
   curl -X POST http://localhost:7071/api/ships/{shipId}/loadouts \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "weapons": [
         { "type": "Cannon", "quantity": 4, "modifications": [] }
       ],
       "upgrades": [
         { "slot": 1, "type": "Astromech", "modifications": ["R2 Unit"] }
       ],
       "cost_points": 2
     }'
   ```
   **Expected Response** (201 Created):
   ```json
   {
     "id": "880e8400-e29b-41d4-a716-446655440003",
     "ship_id": "770e8400-e29b-41d4-a716-446655440002",
     "weapons": [...],
     "upgrades": [...],
     "cost_points": 2,
     "version": 1
   }
   ```

**Expected Behavior**:
- Ship appears under pilot's active ships
- Loadout cost validated against pilot skill level
- No N+1 queries: single API call returns full ship + loadout

---

## Validation Scenario 3: Encounter Recording & Pilot Stats Update

**User Story**: US3 - Encounter Tracking & Battle Log

**Mobile UX Checklist**:
- [ ] Date picker: native input type="date" (mobile-friendly)
- [ ] Numeric inputs (shots, hits, damage): increment/decrement buttons (touch-friendly)
- [ ] Pilot checkbox list: scrollable, not cramped
- [ ] Submit button: >44×44px, center-aligned

**API Validation**:

1. **Record Encounter**:
   ```bash
   curl -X POST http://localhost:7071/api/campaigns/{campaignId}/encounters \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "encounter_date": "2026-06-27",
       "enemy_type": "TIE Fighter Patrol",
       "enemy_count": 4,
       "outcome": "win",
       "pilot_performance": [
         {
           "pilot_id": "660e8400-e29b-41d4-a716-446655440001",
           "shots_fired": 12,
           "hits": 8,
           "damage_dealt": 15,
           "kill_credit": 1
         }
       ],
       "encounter_notes": "High-altitude chase over snow fields"
     }'
   ```
   **Expected Response** (201 Created):
   ```json
   {
     "id": "990e8400-e29b-41d4-a716-446655440004",
     "campaign_id": "550e8400-e29b-41d4-a716-446655440000",
     "encounter_date": "2026-06-27",
     "enemy_type": "TIE Fighter Patrol",
     "outcome": "win",
     "pilot_performance": [...],
     "version": 1
   }
   ```

2. **Update Pilot Skill & XP**:
   ```bash
   curl -X PUT http://localhost:7071/api/campaigns/{campaignId}/pilots/{pilotId} \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "experience_points": 5,
       "gunnery": 1,
       "version": 1
     }'
   ```
   **Expected Response on Success** (200 OK):
   ```json
   {
     "id": "660e8400-e29b-41d4-a716-446655440001",
     "experience_points": 5,
     "gunnery": 1,
     "version": 2
   }
   ```

   **Expected Response on Conflict** (409 Conflict - concurrent edit):
   ```json
   {
     "error": "Version mismatch",
     "current_version": 2,
     "message": "Pilot was updated by another user. Current version is 2, expected 1. Retry with updated version."
   }
   ```

**Expected Behavior**:
- Encounter appears in campaign's encounter history (filterable by date/outcome)
- Pilot version incremented; client retries with new version on 409
- XP and skills updated atomically
- Historical encounter data preserved (no mutation of recorded stats)

---

## Validation Scenario 4: Data Integrity & Soft Delete

**User Story**: US4 - Data Integrity & Relationships

**Constraint Validation**:

1. **Unique Callsign Per Campaign**:
   ```bash
   # Attempt: Add second pilot with callsign_number = 1 (should auto-assign or reject)
   curl -X POST http://localhost:7071/api/campaigns/{campaignId}/pilots \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "player_name": "Bob Smith"
     }'
   ```
   **Expected Behavior**: Auto-assigns callsign_number = 2 (not 1)

2. **Soft Delete with 90-Day Retention**:
   ```bash
   # Soft-delete pilot
   curl -X DELETE http://localhost:7071/api/campaigns/{campaignId}/pilots/{pilotId} \
     -H "Authorization: Bearer {token}"
   ```
   **Expected Response** (204 No Content)

   **Verify soft delete** (pilot still exists with deleted_at timestamp):
   ```bash
   curl -X GET http://localhost:7071/api/campaigns/{campaignId}/pilots?include_deleted=false \
     -H "Authorization: Bearer {token}"
   ```
   **Expected**: Deleted pilot NOT in list

   ```bash
   curl -X GET http://localhost:7071/api/campaigns/{campaignId}/pilots?include_deleted=true \
     -H "Authorization: Bearer {token}"
   ```
   **Expected**: Deleted pilot shown with deleted_at timestamp

3. **Cascade Delete (Campaign → Pilots → Ships)**:
   ```bash
   # Soft-delete campaign
   curl -X DELETE http://localhost:7071/api/campaigns/{campaignId} \
     -H "Authorization: Bearer {token}"
   ```
   **Expected Behavior**: Campaign, all pilots, all ships marked deleted_at

4. **Optimistic Locking (Version Conflict)**:
   ```bash
   # User A: GET campaign (version=1)
   # User B: PUT campaign (version increments to 2)
   # User A: PUT campaign with stale version=1 (should fail)
   
   curl -X PUT http://localhost:7071/api/campaigns/{campaignId} \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Updated Name",
       "version": 1
     }'
   ```
   **Expected Response** (409 Conflict):
   ```json
   {
     "error": "Version conflict",
     "current_version": 2,
     "message": "Your changes conflict with a recent update. Retry with version 2."
   }
   ```

---

## Performance Validation

**Query Latency** (<200ms target):

1. List 100 campaigns for user:
   ```bash
   time curl -X GET http://localhost:7071/api/campaigns?limit=100
   ```
   **Expected**: <200ms response time

2. Get campaign with 1000 pilots:
   ```bash
   time curl -X GET http://localhost:7071/api/campaigns/{campaignId}
   ```
   **Expected**: <100ms response time (pilots in separate request)

3. List 100 encounters per campaign:
   ```bash
   time curl -X GET http://localhost:7071/api/campaigns/{campaignId}/encounters?limit=100
   ```
   **Expected**: <200ms response time

---

## Security & Authorization Validation

**Row-Level Security** (users cannot access other users' data):

1. User A creates campaign X
2. User B attempts: `GET /api/campaigns/{campaign_X_id}`
   **Expected Response** (403 Forbidden):
   ```json
   {
     "error": "Access denied",
     "message": "You do not have permission to access this campaign."
   }
   ```

**Auth Token Validation**:

1. Missing token:
   ```bash
   curl -X GET http://localhost:7071/api/campaigns
   ```
   **Expected Response** (401 Unauthorized)

2. Invalid token:
   ```bash
   curl -X GET http://localhost:7071/api/campaigns \
     -H "Authorization: Bearer invalid_token"
   ```
   **Expected Response** (401 Unauthorized)

---

## Validation Checklist (Manual Testing)

### UI/UX (Mobile)

- [ ] Campaign form: single column, 44×44px button, no horizontal scroll
- [ ] Pilot creation: text inputs with labels above (not placeholder-only)
- [ ] Ship chassis dropdown: native select or custom with >44px height
- [ ] Weapon/upgrade picker: scrollable, not modal-blocked
- [ ] Encounter date picker: native input (type="date")
- [ ] Numeric fields (damage, etc.): +/- buttons accessible on mobile
- [ ] All interactions: no 300ms tap delay (fastclick.js or touchstart handlers)

### Data Validation

- [ ] Callsign auto-increments per campaign
- [ ] Pilot skill (1-8), gunnery/tactics/leadership (0+) validated
- [ ] Ship shield/hull checked (current ≤ max)
- [ ] Loadout cost validated against pilot skill
- [ ] Soft delete: deleted_at set, queries exclude by default
- [ ] Version conflicts: 409 returned with current_version

### Performance

- [ ] Campaign list: <200ms (p95)
- [ ] Pilot detail: <100ms
- [ ] Encounter list: <200ms (p95) with filtering
- [ ] No N+1 queries observed in logs

### Security

- [ ] Row-level security: users cannot access other users' campaigns (403)
- [ ] Auth required: missing token → 401
- [ ] Invalid token: rejected (401)

---

## Success Criteria

✅ **Feature Complete if**:
1. All 4 scenarios pass API validation
2. Mobile UI meets 44×44px target specifications
3. Query latency <200ms (p95)
4. Soft delete + optimistic locking working
5. Row-level security enforced
6. 95%+ test coverage achieved (unit + integration)

---

## Next Steps

After validation:
1. Break down 4 user stories into tasks (see `/speckit.tasks`)
2. Implement backend schema + API endpoints (Phase 1 implementation)
3. Implement frontend forms + React Query hooks (Phase 1 implementation)
4. Add integration tests validating all scenarios above (Phase 2)
5. Deploy to Azure dev environment (Phase 3)

---

## Related Artifacts

- [Data Model](data-model.md) — Complete schema design with SQL
- [Contracts](contracts/) — API endpoint JSON specifications
- [Research](research.md) — Technical decisions and rationale
- [Specification](spec.md) — User stories and requirements

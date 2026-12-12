# FixNear — Advanced Practice Exercises

This branch is dedicated to advanced practice on the FixNear application. The exercises are intentionally challenging: implement them in the existing architecture, keep the current features working, and document important technical decisions.

## Rules

- Complete all **10 exercises**: **3 Backend (Node.js, Express, MongoDB)** and **7 Frontend (React)**.
- Work only on the `practice` branch. Do not merge these exercises into `dev` unless explicitly requested.
- Do not replace the existing application with a new project. Extend the current codebase.
- Keep the existing authentication, roles, sectors, sites, interventions, technician workflow, and map behavior compatible.
- Validate data on the server. Never trust frontend validation or client-supplied role/user identifiers.
- Handle loading, empty, success, and error states in the UI.
- Add tests for business rules and edge cases. Do not consider an exercise complete just because the happy path works.
- Use clear, focused commits. Suggested format: `practice(backend): ...` or `practice(frontend): ...`.

---

# Part A — Backend (3 hard exercises)

## B1. Geospatial technician matching and ranked intervention dispatch

**Goal:** Build a reliable dispatch engine that recommends the most suitable available technicians for an intervention.

### Requirements

1. Store each technician's latest valid position as a GeoJSON `Point` and create the appropriate MongoDB `2dsphere` index.
2. Only consider technicians who are marked available, have a recent location update, and are eligible for the intervention's sector.
3. Find candidates within a configurable radius. Do not hardcode the radius in the controller.
4. Rank candidates using at least:
   - distance to the intervention site;
   - time since the technician's last location update;
   - current active workload;
   - sector eligibility.
5. Prevent a technician from being assigned to two conflicting active interventions.
6. Make assignment atomic. Two concurrent requests must not reserve the same technician.
7. Return a clear explanation for each candidate's score and why a candidate was excluded.
8. Handle missing coordinates, stale locations, no candidates, and invalid GeoJSON safely.

### Acceptance criteria

- A technician with an old location is excluded.
- An unavailable technician is never recommended.
- A technician outside the configured radius is excluded.
- Concurrent assignment attempts cannot double-assign one technician.
- Results are deterministic for equal input data and include distance information.
- Add automated tests for ranking, eligibility, stale positions, and concurrent assignment.

**Deliverables:** models/indexes, service, routes/controller integration, tests, and a short explanation of the ranking formula.

---

## B2. Intervention lifecycle, audit trail, and role-based state machine

**Goal:** Replace loosely controlled status updates with a strict and auditable intervention lifecycle.

### Requirements

1. Define the allowed intervention states and transitions (for example: pending, assigned, in progress, completed, cancelled). Adapt names to the existing model.
2. Enforce transitions in a dedicated service/domain layer, not directly in route handlers.
3. Apply role rules:
   - clients can create and view their own interventions;
   - technicians can act only on interventions assigned to them;
   - privileged users can perform explicitly permitted administrative actions.
4. Require transition-specific data. For example, completion must include a completion note and timestamp; cancellation must include a reason.
5. Record every successful transition in an immutable history collection or embedded audit log with actor, previous state, next state, timestamp, and metadata.
6. Prevent clients from changing protected fields such as assigned technician, owner, status, or audit history through generic update endpoints.
7. Make state changes concurrency-safe using optimistic concurrency or an atomic conditional update.
8. Expose a paginated history endpoint with filtering by actor, state, and date range.

### Acceptance criteria

- Invalid transitions return a consistent client error and do not mutate the document.
- A technician cannot update another technician's intervention.
- Every successful transition creates exactly one audit event.
- A stale concurrent update is rejected rather than silently overwriting a newer state.
- Audit history cannot be edited or deleted through ordinary application endpoints.
- Tests cover every allowed transition, forbidden transition, role boundary, and concurrency conflict.

**Deliverables:** transition map, domain service, audit schema, protected API endpoints, tests, and API examples.

---

## B3. Reliable intervention notifications with an outbox and retry mechanism

**Goal:** Notify clients and technicians about important intervention events without losing notifications when a request or external delivery fails.

### Requirements

1. Identify events that require notifications: intervention created, technician assigned, work started, intervention completed, and intervention cancelled.
2. Implement a transactional outbox (or a clearly justified equivalent) so the business change and notification event are persisted consistently.
3. Process pending events asynchronously in batches.
4. Track delivery attempts, next retry time, last error, and final delivery status.
5. Use exponential backoff with a maximum retry count and a dead-letter state.
6. Make event processing idempotent. Reprocessing the same event must not create duplicate notifications.
7. Keep notification templates separate from delivery logic.
8. Add structured logs and a protected endpoint or admin view for inspecting failed events.
9. Ensure notification processing never blocks the normal intervention API response.

### Acceptance criteria

- If notification delivery fails, the intervention change remains valid and the event is retried.
- Restarting the worker does not lose pending events.
- Reprocessing an event does not duplicate the notification.
- Exhausted events become visible in a dead-letter state.
- Tests cover retries, duplicate processing, worker restart behavior, and permanent failure.

**Deliverables:** outbox model, worker/service, retry policy, notification adapter, tests, and setup documentation.

---

# Part B — Frontend with React (7 hard exercises)

## F1. Advanced map interaction: clustered markers, viewport queries, and drawing filters

**Goal:** Turn the existing React Leaflet map into a scalable operational map.

### Requirements

1. Display sites and interventions with distinct marker styles and useful popups.
2. Cluster markers when zoomed out; avoid rendering thousands of individual markers at once.
3. Fetch map data according to the current visible bounds instead of downloading every record.
4. Debounce viewport changes and cancel obsolete requests with `AbortController`.
5. Synchronize map bounds, selected filters, and URL query parameters.
6. Add filters for sector, intervention status, and date range.
7. Allow the user to draw or select an area and show only records inside it.
8. Preserve a selected intervention when the map refreshes, provided it remains in the result set.
9. Handle permission denial, failed geolocation, empty results, and loading states.

### Acceptance criteria

- Panning rapidly does not display stale results from an older request.
- The URL can restore the selected filters and map view after refresh.
- Changing filters does not reset the map unexpectedly.
- Large datasets remain responsive.
- Include tests for query synchronization, debounce/cancellation, and filter behavior.

**Deliverables:** reusable map components, map data hook/service, URL synchronization, and tests.

---

## F2. Multi-step intervention creation wizard with resilient drafts

**Goal:** Build a guided intervention creation flow that prevents incomplete or invalid submissions.

### Requirements

1. Split creation into clear steps: sector/site selection, problem details, map location confirmation, and review.
2. Validate each step before allowing navigation to the next step.
3. Keep form state when moving backward and forward.
4. Save a draft locally with a version and timestamp; restore it after refresh.
5. Detect and handle an outdated draft schema without crashing.
6. Prevent duplicate submissions and show a clear submission state.
7. On server validation errors, map field errors to the correct step and preserve all entered values.
8. Warn before leaving when unsaved changes exist.
9. Clear the saved draft only after the server confirms successful creation.

### Acceptance criteria

- Refreshing the page restores a valid draft.
- Invalid fields prevent progression and show actionable errors.
- A double click cannot create duplicate interventions.
- A server error does not erase the user's work.
- Tests cover step navigation, draft migration/restoration, validation, and duplicate-submit prevention.

**Deliverables:** wizard components, validation layer, draft hook/storage adapter, and tests.

---

## F3. Real-time intervention board with optimistic updates and conflict recovery

**Goal:** Build a live operations board for clients and technicians.

### Requirements

1. Display interventions grouped by lifecycle status with filters and search.
2. Receive live updates using the real-time transport selected for the project (WebSocket or Server-Sent Events).
3. Use optimistic UI for permitted status actions.
4. If the server rejects an optimistic update, restore the previous state and explain why.
5. Detect out-of-order or duplicate events using event IDs or version numbers.
6. Reconcile live events with paginated data without duplicating cards.
7. Show connection state and reconnect with bounded exponential backoff.
8. Provide a manual refresh fallback when the real-time connection is unavailable.

### Acceptance criteria

- A rejected update is rolled back correctly.
- Duplicate and out-of-order events do not corrupt the board.
- Reconnection refreshes or reconciles missed changes.
- Role restrictions are reflected in available actions, while the backend remains authoritative.
- Tests cover optimistic rollback, event deduplication, and reconnection behavior.

**Deliverables:** board UI, real-time hook, event reconciliation layer, and tests.

---

## F4. Complex server-side table: filtering, sorting, pagination, and URL state

**Goal:** Create a reusable intervention table that remains correct with large datasets.

### Requirements

1. Support server-side pagination, sorting, text search, and multiple filters.
2. Encode table state in URL query parameters so views can be bookmarked and shared.
3. Validate and normalize query parameters before sending API requests.
4. Debounce search input and cancel obsolete requests.
5. Keep pagination consistent when filters change (return to the first page).
6. Support loading skeletons, empty states, and recoverable errors.
7. Preserve selected rows only when they still exist in the current result set.
8. Add accessible sorting controls and keyboard navigation.

### Acceptance criteria

- Refreshing a URL restores the same table view.
- Changing a filter resets pagination correctly.
- Rapid searches cannot overwrite newer results with stale responses.
- Invalid URL parameters fall back to safe defaults.
- Tests cover query serialization, normalization, sorting, and request cancellation.

**Deliverables:** reusable table, query-state hook, API integration, and tests.

---

## F5. Role-aware route protection and session lifecycle

**Goal:** Harden the React application navigation and authentication experience.

### Requirements

1. Implement route guards for unauthenticated users and role-restricted pages.
2. Handle expired or invalid tokens consistently across all API requests.
3. Prevent multiple simultaneous refresh attempts if the backend supports refresh tokens.
4. Queue failed requests during a refresh and replay them safely once.
5. If refresh fails, clear the session and redirect to login without an infinite redirect loop.
6. Preserve the intended destination and return the user there after successful login.
7. Prevent authenticated users from accidentally revisiting login/register pages unless the flow explicitly allows it.
8. Handle cross-tab logout/session changes.
9. Do not treat hidden UI controls as authorization; the backend must still enforce permissions.

### Acceptance criteria

- Expired sessions do not produce endless request loops.
- Concurrent API failures trigger at most one refresh operation.
- A user cannot access a restricted route by typing its URL.
- Logout in another tab is reflected in the current tab.
- Tests cover guards, refresh concurrency, failed refresh, and cross-tab session changes.

**Deliverables:** auth provider/hooks, route guards, API client integration, and tests.

---

## F6. Technician availability and location tracking with privacy controls

**Goal:** Build a robust technician availability interface that safely manages location updates.

### Requirements

1. Provide explicit controls to become available or unavailable.
2. Request browser geolocation permission only after a clear user action.
3. Display permission state and handle denied, unavailable, and timeout cases.
4. Send location updates at a controlled interval and only while the technician is available.
5. Stop location updates immediately when the technician becomes unavailable or logs out.
6. Avoid sending duplicate coordinates and handle network interruptions.
7. Show the timestamp of the last successful location update and warn when it becomes stale.
8. Do not expose a technician's precise location to unauthorized roles.
9. Make tracking behavior understandable and visible to the technician.

### Acceptance criteria

- No location request starts without user consent.
- Tracking stops when availability is disabled.
- A failed request does not falsely update the last-successful timestamp.
- Stale location state is visible.
- Tests cover permission states, start/stop behavior, duplicate suppression, and failed updates.

**Deliverables:** availability panel, geolocation hook, location API service, privacy-aware UI, and tests.

---

## F7. Performance and accessibility audit of the dashboards

**Goal:** Improve the client and technician dashboards under realistic data and accessibility conditions.

### Requirements

1. Identify expensive renders and apply memoization only where profiling shows a benefit.
2. Virtualize long intervention lists.
3. Split large route/page bundles with lazy loading and meaningful loading fallbacks.
4. Avoid unnecessary API requests when navigating between dashboard sections.
5. Ensure forms, dialogs, menus, maps, and status messages have appropriate accessible names and keyboard behavior.
6. Provide visible focus styles and sufficient color contrast.
7. Respect reduced-motion preferences.
8. Make layouts usable at narrow mobile widths and at 200% zoom.
9. Record before/after measurements for bundle size, render behavior, and list performance.

### Acceptance criteria

- Long lists remain responsive without rendering every row at once.
- Keyboard-only users can complete the main client and technician workflows.
- Dialog focus is managed correctly and returns to the triggering control when closed.
- Reduced-motion settings are respected.
- Include a concise audit report with measurements and remaining limitations.

**Deliverables:** measured optimizations, accessibility fixes, automated checks where practical, and an audit report.

---

## Completion checklist

- [ ] B1 — Geospatial technician matching and ranked dispatch
- [ ] B2 — Intervention lifecycle and immutable audit trail
- [ ] B3 — Reliable notifications with outbox and retries
- [ ] F1 — Advanced map interaction and viewport queries
- [ ] F2 — Multi-step intervention wizard and resilient drafts
- [ ] F3 — Real-time intervention board
- [ ] F4 — Server-side table with URL state
- [ ] F5 — Role-aware routes and session lifecycle
- [ ] F6 — Technician availability and privacy-aware location tracking
- [ ] F7 — Dashboard performance and accessibility audit

**Definition of done:** implementation integrated into the existing FixNear app, automated tests passing, edge cases handled, and the relevant README/API notes updated.

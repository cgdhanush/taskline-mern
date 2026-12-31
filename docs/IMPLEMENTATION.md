# Implementation guide

## What happens when a task is created?

1. `TaskForm` owns a draft. HTML constraints cover required/length inputs; its submit handler also rejects whitespace-only titles.
2. `App.save` calls `api.create`. The API client sends JSON to `/api/tasks`, handles network/HTTP failures, and surfaces a useful message.
3. Express parses a size-limited JSON body. The task router checks database availability and validates the complete payload with a strict Zod schema. Unknown keys are rejected.
4. `Task.create` validates the Mongoose document and inserts it into MongoDB. The response is sent only after the insert succeeds.
5. The response uses status 201, a Location header, and a `data` envelope. React closes the dialog and reloads the board and summary. A failed save leaves the draft available to correct or retry.

## Why both Zod and Mongoose?

Zod validates the API boundary, query strings, object IDs, allowed fields, and partial-update semantics. Mongoose protects the data model even when code writes directly through the model, as the seed script does. Update operations explicitly enable `runValidators` and allow only `$set` of validated fields. Neither layer alone replaces the other.

## How are dates represented?

A due date is a calendar date, not an instant. It is stored as a `YYYY-MM-DD` string or null. A validator checks the format and round-trips it through UTC to reject impossible dates such as February 30. Date ordering works lexicographically in this format. Both backend summary counts and frontend badges use the current UTC date; completed tasks are never overdue.

## How does the board stay consistent?

The database is the source of truth. Mutations are pessimistic: wait for success, then refetch. Search is debounced for 300 ms. Fetches are aborted when filters change or a component unmounts; a 15-second deadline handles stalled requests. Filters reset pagination. If the final item on a page disappears, the next result clamps the page to the remaining range.

This is not real-time collaboration. Two edits to the same field use last-write-wins. For a larger collaborative product, add version-based optimistic concurrency and a notification channel.

## Why explicit status controls?

A native select works for keyboard, screen-reader, and touch users without requiring drag-and-drop. Native modal dialogs provide focus containment and Escape behavior. The dialog stays open and preserves entered text if a write fails.

## How are queries bounded?

List queries accept a small allowlist of filters, cap search at 100 characters, and cap a page at 100 records. Search text is escaped before becoming a regex so punctuation is literal. An index supports status/update ordering. Substring matching can still scan many documents, so large datasets would need indexed search and a different pagination strategy.

## What should be explained in a review?

- Follow a task from browser submit to its stored MongoDB document, including every failure response.
- Explain why `PATCH` is partial, why an empty update is rejected, and why `DELETE` returns 204.
- Show a failed input test and prove that the database stayed unchanged.
- Demonstrate persistence after refreshing and after reconnecting to MongoDB.
- Explain why summaries are workspace-wide while column counts are page-specific.
- Distinguish initial Codex assistance from actual Code0 review activities; present only verified evidence.
- Discuss the intentionally excluded authentication and authorization layer before any public writable deployment.

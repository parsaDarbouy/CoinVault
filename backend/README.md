# Assumptions

1. Deletion is hard delete (not soft delete). If soft delete is needed, we can add a field for it.
2. No authentication is required. If needed, we can use the existing auth middleware already available in the project.

# Notes CRUD API (In-Memory)

This project includes a simple CRUD API for a `Notes` application using an in-memory hash-table (no database).

## Endpoints

All endpoints are mounted under: `GET /api/notes`

1. `POST /api/notes`
   - Creates a new note.
   - Body:
     - `title` (optional): string
     - `content` (optional): string
   - Response: `{ success: true, note }`

2. `GET /api/notes`
   - Retrieves all notes.
   - Response: `{ success: true, notes, count }`

3. `GET /api/notes/:id`
   - Retrieves a specific note by `id`.
   - Response: `{ success: true, note }`

4. `PUT /api/notes/:id`
   - Updates an existing note (partial update).
   - Body:
     - `title` (optional)
     - `content` (optional)
   - Response: `{ success: true, note }`

5. `DELETE /api/notes/:id`
   - Deletes a note.
   - Response: `{ success: true, message }`

## In-Memory Storage Details

- Notes are stored in a hash table: `notesById` (object dictionary) for fast `GET /notes/:id` and `DELETE /notes/:id`.
- IDs are generated as UUIDs.
- Data resets when the server restarts.

## Tests (Jest)

There was no existing backend test framework initially, so we added **Jest + Supertest**. The tests run against a lightweight Express app that mounts only the Notes routes (no server/port needed).

What it tests:

- A create request with no `title`/`content` returns **400**
- Creating 4 valid notes returns **201**
- Getting all notes returns **200** and the expected `count`
- Getting a note with an invalid id returns **400**
- Updating with no fields returns **400**
- Updating valid notes returns **200**
- Deleting a note returns **200**, and the final list reflects the deletion

Run:

```bash
cd ..
npm run test:backend
```

## Quick Test (curl)

Create:

```bash
curl -X POST http://localhost:4001/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"First","content":"Hello"}'
```

Get all:

```bash
curl http://localhost:4001/api/notes
```

Get one:

```bash
curl http://localhost:4001/api/notes/<uuid>
```

Update:

```bash
curl -X PUT http://localhost:4001/api/notes/<uuid> \
  -H "Content-Type: application/json" \
  -d '{"content":"Updated text"}'
```

Delete:

```bash
curl -X DELETE http://localhost:4001/api/notes/<uuid>
```

## Console Output

Create/update/delete operations log to the server console with the note id.


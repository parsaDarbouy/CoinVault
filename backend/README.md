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
- A counter `nextNoteId` is used to assign the next `id`.
- Data resets when the server restarts.

## Quick Test (curl)

Create:

```bash
curl -X POST http://localhost:4000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"First","content":"Hello"}'
```

Get all:

```bash
curl http://localhost:4000/api/notes
```

Get one:

```bash
curl http://localhost:4000/api/notes/1
```

Update:

```bash
curl -X PUT http://localhost:4000/api/notes/1 \
  -H "Content-Type: application/json" \
  -d '{"content":"Updated text"}'
```

Delete:

```bash
curl -X DELETE http://localhost:4000/api/notes/1
```

## Console Output

Create/update/delete operations log to the server console with the note id.


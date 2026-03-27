const asyncErrorHandler = require("../middlewares/helpers/asyncErrorHandler");
const ErrorHandler = require("../utils/errorHandler");
const { v4: uuidv4, validate: uuidValidate } = require("uuid");

// In-memory hash table (object dictionary) for O(1) reads/deletes by id.
const notesById = Object.create(null);

const getNoteObject = (id) => notesById[id];

const isValidUuid = (id) => typeof id === "string" && uuidValidate(id);

const normalizeNoteField = (value, fieldName) => {
  if (value === undefined) return { value: undefined, error: null };
  if (typeof value === "string") return { value, error: null };
  if (typeof value === "number" || typeof value === "boolean") {
    return { value: String(value), error: null };
  }
  return {
    value: undefined,
    error: new ErrorHandler(
      `\`${fieldName}\` must be a string (or number/boolean that can be coerced to string).`,
      400
    ),
  };
};

exports.createNote = asyncErrorHandler(async (req, res, next) => {
  const { title, content } = req.body || {};

  if (title === undefined && content === undefined) {
    return next(new ErrorHandler("Provide at least `title` or `content`.", 400));
  }

  const { value: normalizedTitle, error: titleError } = normalizeNoteField(
    title,
    "title"
  );
  if (titleError) return next(titleError);
  const { value: normalizedContent, error: contentError } = normalizeNoteField(
    content,
    "content"
  );
  if (contentError) return next(contentError);

  const id = uuidv4();
  const now = new Date().toISOString();

  const note = {
    id,
    title: normalizedTitle !== undefined ? normalizedTitle : "",
    content: normalizedContent !== undefined ? normalizedContent : "",
    createdAt: now,
    updatedAt: now,
  };

  // Hash table insert.
  notesById[id] = note;

  console.log(`[notes] created id=${id}`);

  res.status(201).json({
    success: true,
    note,
  });
});

exports.getAllNotes = asyncErrorHandler(async (req, res, next) => {
  const notes = Object.keys(notesById).map((id) => getNoteObject(id));

  res.status(200).json({
    success: true,
    notes,
    count: notes.length,
  });
});

exports.getNoteById = asyncErrorHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return next(new ErrorHandler(`Invalid note id: ${id}`, 400));
  }
  const note = getNoteObject(id);

  if (!note) {
    return next(new ErrorHandler(`Note not found with id: ${id}`, 404));
  }

  res.status(200).json({
    success: true,
    note,
  });
});

exports.updateNoteById = asyncErrorHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return next(new ErrorHandler(`Invalid note id: ${id}`, 400));
  }
  const note = getNoteObject(id);

  if (!note) {
    return next(new ErrorHandler(`Note not found with id: ${id}`, 404));
  }

  const { title, content } = req.body || {};

  if (title === undefined && content === undefined) {
    return next(new ErrorHandler("No fields to update.", 400));
  }

  const { value: normalizedTitle, error: titleError } = normalizeNoteField(
    title,
    "title"
  );
  if (titleError) return next(titleError);
  const { value: normalizedContent, error: contentError } = normalizeNoteField(
    content,
    "content"
  );
  if (contentError) return next(contentError);

  // Partial update (only provided fields are changed).
  if (normalizedTitle !== undefined) note.title = normalizedTitle;
  if (normalizedContent !== undefined) note.content = normalizedContent;

  note.updatedAt = new Date().toISOString();

  console.log(`[notes] updated id=${id}`);

  res.status(200).json({
    success: true,
    note,
  });
});

exports.deleteNoteById = asyncErrorHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    return next(new ErrorHandler(`Invalid note id: ${id}`, 400));
  }
  const note = getNoteObject(id);

  if (!note) {
    return next(new ErrorHandler(`Note not found with id: ${id}`, 404));
  }

  // Hash table delete (O(1)).
  delete notesById[id];

  console.log(`[notes] deleted id=${id}`);

  res.status(200).json({
    success: true,
    message: `Deleted note with id=${id}`,
  });
});

// Test-only helper to reset in-memory store between Jest runs.
// Exported as a non-route function; doesn't affect runtime behavior.
exports.__resetNotesStore = () => {
  for (const key of Object.keys(notesById)) delete notesById[key];
};


const request = require("supertest");
const { validate: uuidValidate } = require("uuid");

const app = require("./testApp");
const notesController = require("../controllers/notesController");

describe("Notes API", () => {
  beforeEach(() => {
    notesController.__resetNotesStore();
  });

  test("matches Makefile flow (create/read/get/update/delete)", async () => {
    // 1) First add should fail (missing title/content)
    await request(app).post("/api/notes").send({}).expect(400);

    // 2) Add 4 notes (total successful adds: 4)
    const c1 = await request(app)
      .post("/api/notes")
      .send({ title: "n1", content: "c1" })
      .expect(201);
    const c2 = await request(app)
      .post("/api/notes")
      .send({ title: "n2", content: "c2" })
      .expect(201);
    const c3 = await request(app)
      .post("/api/notes")
      .send({ title: "n3", content: "c3" })
      .expect(201);
    const c4 = await request(app)
      .post("/api/notes")
      .send({ title: "n4", content: "c4" })
      .expect(201);

    const id1 = c1.body?.note?.id;
    const id2 = c2.body?.note?.id;
    const id3 = c3.body?.note?.id;
    const id4 = c4.body?.note?.id;

    for (const id of [id1, id2, id3, id4]) {
      expect(typeof id).toBe("string");
      expect(uuidValidate(id)).toBe(true);
    }
    expect(new Set([id1, id2, id3, id4]).size).toBe(4);

    // 3) Get all notes
    const all1 = await request(app).get("/api/notes").expect(200);
    expect(all1.body).toMatchObject({ success: true, count: 4 });
    expect(all1.body.notes).toHaveLength(4);
    expect(new Set(all1.body.notes.map((n) => n.id)).size).toBe(4);

    // 4) Get by ID (first should fail because invalid ID)
    await request(app).get("/api/notes/abc").expect(400);
    const one = await request(app).get(`/api/notes/${id1}`).expect(200);
    expect(one.body).toMatchObject({
      success: true,
      note: { id: id1, title: "n1", content: "c1" },
    });

    // 5) Updates (one should fail: no fields to update)
    await request(app).put(`/api/notes/${id1}`).send({}).expect(400);
    const updated1 = await request(app)
      .put(`/api/notes/${id1}`)
      .send({ title: "n1-updated" })
      .expect(200);
    expect(updated1.body.note.title).toBe("n1-updated");

    const updated2 = await request(app)
      .put(`/api/notes/${id2}`)
      .send({ content: "c2-updated" })
      .expect(200);
    expect(updated2.body.note.content).toBe("c2-updated");

    // 6) Get all notes again
    const all2 = await request(app).get("/api/notes").expect(200);
    expect(all2.body).toMatchObject({ success: true, count: 4 });

    // 7) Delete one, then get all notes
    await request(app).delete(`/api/notes/${id3}`).expect(200);
    const all3 = await request(app).get("/api/notes").expect(200);
    expect(all3.body).toMatchObject({ success: true, count: 3 });
    expect(all3.body.notes.map((n) => n.id)).toEqual(
      expect.arrayContaining([id1, id2, id4])
    );
    expect(all3.body.notes.map((n) => n.id)).not.toContain(id3);
  });
});


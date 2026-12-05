import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db/cliente.js";

describe("GET /productos", () => {
  it("ejecuta una consulta SQL parametrizada para cooperativaId, limit y offset", async () => {
    const querySpy = vi.spyOn(db, "query");

    try {
      const response = await request(app)
        .get("/productos")
        .query({ cooperativaId: 10, pagina: 1 });

      expect(response.status).toBe(200);
      expect(querySpy).toHaveBeenCalledTimes(1);
      const [consulta, parametros] = querySpy.mock.calls[0];
      expect(consulta).toContain("cooperativa_id = $1");
      expect(consulta).toContain("LIMIT $2 OFFSET $3");
      expect(consulta).not.toContain("cooperativa_id = 10");
      expect(consulta).not.toContain("LIMIT 20");
      expect(consulta).not.toContain("OFFSET 0");
      expect(parametros).toEqual([10, 20, 0]);
    } finally {
      querySpy.mockRestore();
    }
  });

  it("pagina de a 20 productos calculando el offset por página", async () => {
    const querySpy = vi.spyOn(db, "query");

    try {
      const response = await request(app)
        .get("/productos")
        .query({ cooperativaId: 10, pagina: 2 });

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
      const [, parametros] = querySpy.mock.calls[0];
      expect(parametros).toEqual([10, 20, 20]);
    } finally {
      querySpy.mockRestore();
    }
  });

  it("devuelve los productos de una cooperativa", async () => {
    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: 10, pagina: 1 });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);
    expect(response.body[0]).toMatchObject({
      nombre: "Miel de monte",
      cooperativaId: 10,
    });
  });

  it("rechaza un cooperativaId inválido", async () => {
    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: "abc" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "cooperativaId inválido" });
  });

  it("rechaza un cooperativaId negativo o decimal", async () => {
    const negativo = await request(app)
      .get("/productos")
      .query({ cooperativaId: -5 });
    expect(negativo.status).toBe(400);
    expect(negativo.body).toEqual({ error: "cooperativaId inválido" });

    const decimal = await request(app)
      .get("/productos")
      .query({ cooperativaId: "1.5" });
    expect(decimal.status).toBe(400);
    expect(decimal.body).toEqual({ error: "cooperativaId inválido" });
  });

  it("rechaza una página inválida o vacía", async () => {
    const cero = await request(app)
      .get("/productos")
      .query({ cooperativaId: 10, pagina: 0 });
    expect(cero.status).toBe(400);
    expect(cero.body).toEqual({ error: "pagina inválida" });

    const vacia = await request(app)
      .get("/productos")
      .query({ cooperativaId: 10, pagina: "" });
    expect(vacia.status).toBe(400);
    expect(vacia.body).toEqual({ error: "pagina inválida" });
  });

  it("rechaza la ausencia de cooperativaId", async () => {
    const response = await request(app).get("/productos");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "cooperativaId inválido" });
  });

  it("devuelve 404 si la cooperativa no existe", async () => {
    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: 999 });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Cooperativa no encontrada" });
  });

  it("responde 500 en JSON genérico sin exponer detalles internos ante un fallo inesperado", async () => {
    const querySpy = vi
      .spyOn(db, "query")
      .mockRejectedValueOnce(new Error("Detalle sensible de PostgreSQL"));

    try {
      const response = await request(app)
        .get("/productos")
        .query({ cooperativaId: 10, pagina: 1 });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: "Error interno" });
      expect(response.text).not.toContain("Detalle sensible");
    } finally {
      querySpy.mockRestore();
    }
  });
});

describe("Archivos estáticos /images", () => {
  it("sirve las imágenes de los productos desde /images", async () => {
    const response = await request(app).get("/images/miel.jpg");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("image/jpeg");
  });
});

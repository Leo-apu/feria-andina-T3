import { Provider } from "react-redux";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalogo } from "./Catalogo.js";
import { crearStore } from "../store.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Catalogo", () => {
  it("muestra el estado de carga mientras espera la respuesta de la API", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={10} />
      </Provider>,
    );

    expect(screen.getByText("Cargando productos...")).toBeVisible();
    expect(
      screen.queryByText("No hay productos disponibles en esta cooperativa."),
    ).toBeNull();
  });

  it("muestra los productos recibidos por la API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            id: 1,
            nombre: "Miel de monte",
            precio: 1200,
            stock: 8,
            categoria: "Almacén",
            cooperativaId: 10,
            imagenUrl: "/images/miel.jpg",
          },
        ],
      }),
    );

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={10} />
      </Provider>,
    );

    expect(
      await screen.findByRole("heading", { name: "Miel de monte" }),
    ).toBeVisible();
    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(
        "/productos?cooperativaId=10&pagina=1",
      ),
    );
  });

  it("recarga los productos cuando cambia cooperativaId", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    vi.stubGlobal("fetch", fetchMock);

    const store = crearStore();
    const { rerender } = render(
      <Provider store={store}>
        <Catalogo cooperativaId={10} />
      </Provider>,
    );

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/productos?cooperativaId=10&pagina=1",
      ),
    );

    rerender(
      <Provider store={store}>
        <Catalogo cooperativaId={20} />
      </Provider>,
    );

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/productos?cooperativaId=20&pagina=1",
      ),
    );
  });

  it("muestra alerta de error y permite reintentar cuando la API falla", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            id: 2,
            nombre: "Quinoa",
            precio: 850,
            stock: 10,
            categoria: "Almacén",
            cooperativaId: 10,
            imagenUrl: "/images/quinoa.jpg",
          },
        ],
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={10} />
      </Provider>,
    );

    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("No pudimos cargar el catálogo");

    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("heading", { name: "Quinoa" })).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("muestra estado vacío cuando la cooperativa no tiene productos", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
      }),
    );

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={10} />
      </Provider>,
    );

    expect(
      await screen.findByText(
        "No hay productos disponibles en esta cooperativa.",
      ),
    ).toBeVisible();
  });
});

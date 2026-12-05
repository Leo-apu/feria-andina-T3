import express from "express";
import { fileURLToPath } from "node:url";
import { productosRouter } from "./rutas/productos.js";

const rutaImagenes = fileURLToPath(new URL("../data/images", import.meta.url));

export const app = express();

app.use(express.json());
app.use("/images", express.static(rutaImagenes));
app.use("/productos", productosRouter);

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("Error no controlado en API:", error);
    return res.status(500).json({ error: "Error interno" });
  },
);

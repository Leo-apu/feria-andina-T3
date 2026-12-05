import { useState } from "react";
import styles from "./App.module.css";
import { Catalogo } from "./catalogo/Catalogo.js";

const COOPERATIVAS = [
  { id: 10, nombre: "Manos de la Quebrada" },
  { id: 20, nombre: "Sabores del Valle" },
  { id: 30, nombre: "Textiles del Norte" },
  { id: 40, nombre: "Raíces del Monte" },
];

export function App() {
  const [cooperativaActiva, setCooperativaActiva] = useState(10);

  return (
    <div className={styles.shell}>
      <header className={styles.cabecera}>
        <div className={styles.cabeceraContenido}>
          <div className={styles.marcaContenedor}>
            <span className={styles.subtituloMarca}>Mercado Cooperativo</span>
            <h1 className={styles.tituloPrincipal}>Feria Andina</h1>
          </div>

          <nav className={styles.selectorContenedor} aria-label="Cooperativas">
            <span className={styles.selectorEtiqueta}>Cooperativa:</span>
            <div className={styles.pestañasLista}>
              {COOPERATIVAS.map((coop) => {
                const esActiva = coop.id === cooperativaActiva;
                return (
                  <button
                    key={coop.id}
                    type="button"
                    aria-pressed={esActiva}
                    className={`${styles.pestañaBoton} ${esActiva ? styles.pestañaActiva : ""}`}
                    onClick={() => setCooperativaActiva(coop.id)}
                  >
                    {coop.nombre}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </header>

      <main className={styles.contenidoPrincipal}>
        <Catalogo cooperativaId={cooperativaActiva} />
      </main>

      <footer className={styles.piePagina}>
        <p>Feria Andina · Red de cooperativas regionales y comercio justo</p>
      </footer>
    </div>
  );
}

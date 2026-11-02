# Modelo 3D del tren

Coloca aquí el archivo del modelo. Es la única dependencia externa que necesita el visor 3D.

## Qué formato necesito

| Requisito | Motivo |
|---|---|
| `.glb` (un solo archivo) | Se sirve desde `public/` sin más archivos sueltos y funciona sin internet |
| **Sin Draco** | El decodificador de Draco se descarga de un CDN por defecto; sin internet fallaría |
| **Sin KTX2/Basis** | El transcodificador también viene de un CDN |
| Texturas PNG o JPEG | Formatos que el navegador decodifica sin nada extra |
| Polígonos bajos (miles, no millones) | El visor corre a 30–60 FPS junto al mapa |
| Eje Y hacia arriba | Es el estándar de glTF y el que usa la escena del visor |

## Dónde va

```text
front/public/models/train/train.glb
```

Ese nombre exacto es el que espera el visor. Si tu archivo se llama distinto, dímelo y ajusto la ruta.

## Licencia

- **CC0** → sin atribución, ideal.
- **CC-BY** → dime el autor y la licencia y añado la atribución en la interfaz.

## Qué hago con él

- Lo cargo en el visor 3D con `useGLTF` + `Suspense` + `preload` (el camino correcto según la documentación de drei).
- Lo escalo con un factor documentado para que se lea en el visor.
- Lo oriento con el **rumbo del GNSS** y lo inclino con el **roll/pitch del IMU**: el modelo se mueve con el GPS y se inclina con la IMU.

## En el mapa

En el mapa el tren sigue siendo una extrusión: es lo único que el mapa proyecta bien por construcción. Un modelo GLB sobre el mapa exige una capa personalizada con la matriz de proyección de MapLibre v6, que medí y es frágil. Si lo quieres igual en el mapa, lo hago, pero con el modelo ya en la carpeta.

## Opciones para obtenerlo

**Kenney Train Kit (recomendado, CC0)**
→ https://kenney.nl/assets/train-kit
→ botón Download, descomprime, y copia un `.glb` de la carpeta de modelos GLB.

**Poly Pizza (CC-BY)**
→ https://poly.pizza
→ busca "train" y descarga el `.glb`.

Si me pasas una URL directa de descarga, lo bajo yo y valido que complies las reglas de arriba.

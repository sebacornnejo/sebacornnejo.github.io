# Ocean Atlas: cómo repetir el cálculo

El sitio publicado es estático. Estos programas solo hacen falta para actualizar o ampliar los datos de `../datos/`.

## Requisitos

- Python 3.11 o posterior con `numpy`, `scipy`, `scikit-learn`, `netCDF4`, `shapely` 2 y `pyshp`.
- `copernicusmarine` 2 o posterior y una cuenta gratuita de Copernicus Marine. Ejecuta `copernicusmarine login` una sola vez. La herramienta guarda las credenciales en tu carpeta de usuario; no las copies en este repositorio.
- Unos 200 MB libres. La descarga total es de aproximadamente 1,1 GB, pero los campos originales no se guardan en disco.

## Pasos

Elige una carpeta de trabajo fuera del repositorio. En los ejemplos se llama `trabajo`.

1. Crea `trabajo/geo/src`, `trabajo/geo/lme`, `trabajo/geo/bathy`, `trabajo/geo/land` y `trabajo/campos`.
2. Descarga los límites: `python fetch_geo.py trabajo/geo/src` y `python fetch_mpa.py trabajo/geo/src`.
3. Descomprime a mano estos tres archivos:
   - [Large Marine Ecosystems, LME66.zip](https://www.sciencebase.gov/catalog/item/55c77722e4b08400b1fd8244) en `trabajo/geo/lme`.
   - [Natural Earth, batimetría de 200 m](https://naciscdn.org/naturalearth/10m/physical/ne_10m_bathymetry_K_200.zip) en `trabajo/geo/bathy`.
   - [Natural Earth, costas 1:50m](https://naciscdn.org/naturalearth/50m/physical/ne_50m_land.zip) en `trabajo/geo/land`.
4. Calcula las huellas: `python build_masks.py regions.csv trabajo/geo trabajo/huellas.npz`.
5. Descarga y reduce los campos: `python fetch_fields.py sst trabajo/campos`, y lo mismo con `phy`, `wav` y `chl`.
6. Dibuja la base del mapa: `python build_land.py trabajo/geo/land/ne_50m_land.shp trabajo/land.json`.
7. Genera los datos del sitio: `python build_atlas.py regions.csv trabajo/huellas.npz trabajo/campos trabajo/land.json ../datos`.

Para repetir los contrastes con otras fuentes:

- Dependencia del método: `python check_robustness.py`. Usa solo `datos/atlas.json`.
- Salinidad: descarga el archivo que indica `check_salinity.py` y ejecútalo.
- Temperatura y capa de mezcla: `python check_external.py argo ../datos`.
- Oleaje: `python check_external.py waves ../datos`. Tarda unos diez minutos.

Para cambiar solo el método de comparación no hace falta descargar nada: edita `build_space.py` y ejecuta `python build_space.py ../datos/atlas.json`. Parte de los promedios mensuales ya publicados.

El último paso se detiene si un promedio regional sale de los límites físicos definidos en `VARS`. También imprime los rangos, los meses sin datos, el aporte de cada variable a la diferencia, la varianza de los ejes y el índice de silueta de las familias. Revísalos antes de publicar.

## Agregar una región

Añade una fila a `regions.csv` y repite los pasos 2, 4 y 7. Las columnas son: identificador, nombre en español, nombre en inglés, categoría, cuenca, fuente, clave en la fuente y recorte opcional.

| `src` | Clave | Recorte |
|---|---|---|
| `lme` | número del ecosistema | latitud mínima y máxima |
| `iho`, `eez` | `mrgid` de Marine Regions; añádelo también en `fetch_geo.py` | latitud mínima y máxima |
| `lh` | código de la provincia de Longhurst | latitud mínima y máxima |
| `chile`, `nz`, `noaa`, `capad`, `ccamlr` | nombre o código del área protegida | no se usa |
| `bank` | vacía | oeste, sur, este y norte; conserva lo que tiene menos de 200 m |
| `circle` | vacía | longitud, latitud y radio en km |

Las regiones en forma de anillo, como las del océano Austral, necesitan un punto en `ANCHOR` para ubicar su marca.

## Decisiones que conviene conservar

- **Acceso a Copernicus.** `fetch_fields.py` fija el servicio `arco-geo-series`. El predeterminado agrupa los datos por tiempo y transfiere muchas veces más para obtener los mismos mapas.
- **Sin relleno.** Un mes con menos de la mitad de la región cubierta queda vacío.
- **Escala.** Las mismas fórmulas están en `build_space.py` y en `../atlas.js`. Si cambias unas, cambia las otras.
- **Peso de las variables.** Cada variable se divide por su dispersión entre regiones, y las anomalías del ciclo tienen su propia escala. `build_space.py` imprime cuánto aporta cada una: debería quedar entre 13 % y 18 %. Sin ese ajuste, la salinidad decidía 36 % de las condiciones y la capa de mezcla 54 % del ciclo.
- **Distancias.** `atlas.json` guarda la distancia mínima entre bordes en pasos de 250 km, redondeada hacia abajo. La primera versión usaba una muestra de unas 800 celdas por región. Se comparó con las huellas completas de 1° y se corrigieron 171 de los 19 503 pares, con diferencias de hasta 272 km. `build_atlas.py` ahora usa todas las celdas.
- **Idiomas.** `../index.html` y `../en/index.html` comparten estructura, código y datos. Los textos que escribe el código están en `../idioma/`. Todo cambio va en los dos.
- **Geometrías.** El sitio publica celdas de 1° derivadas del cálculo, no los polígonos originales. Los límites de WDPA y MEOW no se usan por sus condiciones de redistribución.

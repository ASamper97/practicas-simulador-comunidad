# Formato de una práctica (versión 1)

Una práctica es **un único fichero JSON** en `practicas/`. Describe qué tiene que hacer el piloto y cómo se puntúa, usando las piezas que ya tiene el simulador de ALTIUS. No hace falta programar nada.

> **Esquema formal:** [`schema/practica.schema.json`](schema/practica.schema.json) · **Comprobar:** `node validar.mjs practicas/tu-practica.json`

## Campos

| Campo | Obligatorio | Qué es |
|---|---|---|
| `formato` | sí | Siempre `1` |
| `id` | sí | Identificador único: `comunidad-` y minúsculas, números o guiones, **41 caracteres como máximo** en total (lo exige la base de datos de partidas). Debe coincidir con el nombre del fichero |
| `titulo` | sí | Título corto (máx. 70) |
| `autor.alias` | sí | Tu alias público. **Nunca** tu correo ni tu teléfono |
| `licencia` | sí | `CC-BY-SA-4.0` |
| `curso` | sí | Uno de los cursos del simulador (ver lista abajo) |
| `escenario` | sí | Dónde se vuela. En la versión 1, `nave-industrial` |
| `regla` | sí | La regla en una frase («Fotografía los 5 tramos de la cubierta») |
| `habilidad` | sí | Qué habilidad real entrena |
| `objetivo`, `pasos`, `consejo` | sí | Lo que ve el piloto antes de volar |
| `limiteS` | sí | Tiempo máximo, de 30 a 900 segundos |
| `duracion` | sí | El tiempo en palabras («3 minutos») |
| `condiciones` | no | `viento` (`velocidad` [mín, máx] en m/s, de 0 a 12; `turbulencia`, de 0 a 1), `noche`, `modo` (`P` con GPS o `ATTI` sin GPS) y `requiere` (`["termica"]` si exige cámara térmica) |
| `inicio` | no | `rumboDeg` (hacia dónde mira el dron al empezar, 0–359) y `gimbalDeg` (inclinación inicial de la cámara, −90 a 0) |
| `evaluacion` | sí | Cómo se puntúa (ver abajo) |
| `normativa` | no | Cualquier afirmación sobre normativa, **cada una con su fuente oficial** (BOE, AESA, ENAIRE, EASA o EUR-Lex) |

### Cursos válidos
`Escuela de vuelo` · `Cámara y captura` · `Inspección` · `Obra urbana` · `Vuelo en interiores` · `Vuelo nocturno` · `Termografía` · `Inmobiliaria` · `Agricultura` · `Búsqueda y localización` · `Situaciones anómalas`

### Escenario `nave-industrial`
Una nave con una cubierta de placas solares. Las coordenadas de la práctica son **en metros y relativas al centro de la cubierta**:
- `x` positivo hacia el este;
- `z` positivo hacia el norte;
- `y` es la altura **sobre la cubierta** (0 = la cubierta).

La cubierta es un cuadrado de **16 × 16 m** (de −8 a 8 en `x` y en `z`) sobre una nave de 9 m de alto. El dron despega en la H de las prácticas, a unos **73 m al sur-sureste** (`x` ≈ 20, `z` ≈ −70), y tiene que volver a aterrizar en ella. *(Medidas del simulador, comprobadas el 24/11/2026.)* El simulador traduce estas coordenadas a las suyas al cargar la práctica.

## `evaluacion`

**La nota sobre 1000 la calcula el simulador según el tipo, igual que en sus prácticas propias:**
- `fotos`: 550 por tener todas las fotos válidas, hasta 300 por la calidad del encuadre (y no disparar de más) y hasta 150 por aterrizar en el centro de la H.
- `cobertura`: hasta 550 por el solape (cada zona en al menos dos fotos), 150 por cubrirlo todo al menos una vez, 150 por mantener la misma altura y 150 por el aterrizaje.

Si aterrizas sin todas las fotos o se acaba el tiempo, la práctica no puntúa.

### Tipo `fotos`: fotografiar objetivos concretos
```json
"evaluacion": {
  "tipo": "fotos",
  "pista": "fotografía cada tramo desde arriba",
  "objetivos": [
    { "id": "tramo-1", "etiqueta": "Tramo 1", "punto": { "x": 0, "y": 0.3, "z": -6.4 },
      "distMin": 4, "distMax": 14, "inclinacionMaxDeg": -60, "alturaMin": 4, "alturaMax": 14, "encuadre": 0.5 }
  ]
}
```
Por objetivo:
- `distMin` y `distMax`: distancia de la cámara al objetivo, en metros.
- `desdeRumboDeg` y `toleranciaRumboDeg`: desde qué lado hay que hacer la foto.
- `inclinacionMaxDeg`: por ejemplo, −60 para una foto casi cenital.
- `horizontalMax`: separación horizontal máxima entre la cámara y el objetivo.
- `alturaMin` y `alturaMax`: altura de la cámara **sobre la cubierta** (no sobre el suelo).
- `encuadre`: de 0,1 a 1; cuánto debe estar centrado el objetivo en la foto.

Hay que poner de 1 a 20 objetivos.

### Tipo `cobertura`: cubrir una zona con fotos solapadas
`zona` es un rectángulo sobre la cubierta, `alturaFoto` la altura de la cámara **sobre la cubierta**, `inclinacionMaxDeg` lo vertical que debe mirar la cámara (−70 o menos) y `celdaM` el tamaño de cada cuadro que se comprueba (de 1 a 5 m; 2 por defecto).
```json
"evaluacion": {
  "tipo": "cobertura",
  "zona": { "x1": -8, "z1": -8, "x2": 8, "z2": 8 },
  "alturaFoto": { "min": 15, "max": 40 },
  "celdaM": 2,
  "inclinacionMaxDeg": -70,
  "textos": { "que": "la cubierta", "sinFotos": "No has hecho fotos de la cubierta.", "pocoSolape": "Falta solape entre fotos.", "bien": "Cubierta completa con solape." }
}
```

## Lo que NO se puede hacer en la versión 1
- Escenarios nuevos, edificios u obstáculos a medida (llegarán en versiones futuras).
- Lógica propia o código: solo los tipos `fotos` y `cobertura`.
- Lugares reales de España (llegará con «Vuela en tu pueblo»).

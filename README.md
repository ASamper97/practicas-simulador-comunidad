# Prácticas de la comunidad para el simulador de ALTIUS

¿Eres piloto, instructor o trabajas con drones? **Propón una práctica** para el simulador de [ALTIUS](https://altius.dronemur.com/simulador/): una inspección, un barrido térmico, un encuadre difícil… Si se aprueba, la vuelan los pilotos y los alumnos de los centros de formación, **con tu alias como autor**.

No hace falta programar: una práctica es **un fichero JSON** que describe qué tiene que hacer el piloto y cómo se puntúa.

## Cómo proponer una práctica
1. Lee el formato: [FORMATO.md](FORMATO.md). Hay dos ejemplos en [`practicas/`](practicas/).
2. Copia un ejemplo, cámbiale el nombre (`practicas/comunidad-tu-practica.json`, igual que su `id`) y edítalo.
3. Compruébalo: `node validar.mjs practicas/comunidad-tu-practica.json` (Node 18 o superior, sin instalar nada).
4. Abre una *pull request*. La comprobación automática vuelve a validarla.
5. La revisamos a mano con las [normas de revisión](REVISION.md). Si se aprueba, entra en el simulador en la siguiente versión.

## Qué se puede hacer hoy (formato 1)
- Escenario: la **nave industrial** con cubierta de placas (16 × 16 m).
- Dos tipos de práctica: **fotos** (fotografiar objetivos concretos con distancia, ángulo y encuadre) y **cobertura** (cubrir una zona con fotos solapadas).
- Viento, noche, vuelo sin GPS (ATTI) y cámara térmica.

Vendrán más escenarios y lugares reales de España.

## Licencias
- **Prácticas** (`practicas/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Al proponer una, confirmas que es obra tuya (o que tienes derecho a aportarla), aceptas publicarla con esta licencia y que ALTIUS la use en su simulador, también en sus servicios de pago, citando tu alias. Ver [CONTRIBUTING.md](CONTRIBUTING.md).
- **Validador y esquema:** MIT (ver [LICENSE](LICENSE)).

## Importante
Las prácticas son **ejercicios de pilotaje en un simulador**. No son formación oficial, no habilitan para volar y no sustituyen a la normativa ni a los cursos de AESA.

# Guía de estudio del portafolio

Este repositorio va a estar en su CV. En la entrevista le van a preguntar por cualquier archivo, así que el objetivo es que pueda explicar **cada decisión** sin ayuda. Estudie un bloque por día y haga los ejercicios sin IA.

## Orden de lectura

1. `playwright.config.ts`: los 4 proyectos y por qué `setup` va primero.
2. `tests/setup/auth.setup.ts`: login una vez y `storageState`.
3. `src/pages/*` + `src/fixtures/test.ts`: page objects como fixtures.
4. `tests/ui/login.spec.ts`: pruebas guiadas por datos con un `for`.
5. `tests/ui/checkout.spec.ts`: `test.step` y por qué el dinero va en centavos.
6. `tests/ui/known-bugs.spec.ts` y `network.spec.ts`: `test.fail()` y `page.route`.
7. `src/api/booking-client.ts` + `tests/api/booking.spec.ts`: contratos con zod, `serial` y `expect.poll`.
8. `.github/workflows/playwright.yml`: sharding, blob reports y merge.

## Historias reales de esta suite (úselas en la entrevista)

**1. El test inestable del checkout.** La primera versión leía los precios con `allTextContents()`. Esa función **no espera**: a veces leía la página antes de que se mostrara y la suma daba 0 en vez de 37.98. Lo arreglé con `await expect(itemPrices).toHaveCount(2)` antes de leer.
> *"allTextContents doesn't auto-wait, so I added a web-first assertion first. That's the most common flakiness pattern I see."*

**2. El bug que "pasaba por la razón equivocada".** El test del bug de imágenes leía las imágenes sin esperar la lista. Con cero imágenes, `Set.size === length` se cumple (0 = 0). Moraleja: espere el estado esperado antes de comprobar.

**3. Un hallazgo real (BUG-003).** Al abrir `/inventory.html` directo, la página se ve bien, pero el servidor responde **HTTP 404**. Un usuario no lo nota; un monitor, un buscador o un verificador de enlaces sí.

**4. Un servicio externo inestable.** La API de demostración a veces tarda en reflejar un borrado. En vez de agregar un `sleep`, usé `expect.poll`, que reintenta hasta un límite.

## Preguntas que le van a hacer (respuesta corta en inglés)

- **Why fixtures instead of `new LoginPage(page)` in every test?** Setup lives in one place, each test gets its own instance, and Playwright handles teardown.
- **Why storageState?** I log in once per run instead of once per test: faster, and only the login specs depend on the login UI.
- **How do you avoid flaky tests?** Web-first assertions, no fixed waits, stable locators (test ids and roles), isolated test data, and lint rules for missing awaits.
- **Why `test.fail()` and not `test.skip()`?** A skip hides the bug forever. A fail documents it, and the moment it's fixed the run tells me.
- **Why zod in API tests?** A status code doesn't tell you the body is right. The schema validates the contract and gives a precise diff when it breaks.
- **How does sharding work?** Each runner gets a third of the tests and writes a blob report; a final job merges them into one HTML report.
- **Why compare money in cents?** Floating point: 0.1 + 0.2 isn't 0.3. Integers avoid false failures.

## Ejercicios (hágalos usted, sin IA)

1. **Fácil:** agregue a `login.spec.ts` un caso para `performance_glitch_user` que compruebe que llega al inventario aunque sea lento. Pista: ¿hace falta subir el timeout?
2. **Fácil:** en `inventory.spec.ts`, pruebe el orden "A to Z".
3. **Medio:** cree `src/pages/menu-page.ts` con el menú lateral y pruebe "Reset App State": el carrito debe quedar vacío.
4. **Medio:** agregue una prueba de API negativa: crear una reserva sin `firstname` debe dar error. Primero averigüe qué responde la API de verdad.
5. **Difícil:** en `network.spec.ts`, use `page.route` con `route.fulfill` para cambiar el precio que se muestra. Explique por qué en saucedemo eso no funciona (pista: ¿de dónde salen los precios?).

Para cada ejercicio: corra `npm run lint`, `npm run typecheck` y la prueba 3 veces (`--repeat-each=3`) antes de darlo por bueno.

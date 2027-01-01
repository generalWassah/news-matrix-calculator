# NEWS Matrix Calculator

A browser-based calculator focused on the North, East, West, and South (NEWS)
matrices.

## Separation of concerns

The project separates:

- `js/news.js` — NEWS matrix construction only.
- `js/news-substitution.js` — NEWS row/column substitution only.
- `js/matrix.js` — general matrix mathematics.
- `js/renderer.js` — DOM rendering only.
- `js/app.js` — application state and UI event handling.
- `css/styles.css` — presentation.
- `index.html` — page structure.

## Independent dimensions

Matrix A and Matrix B have separate dimension controls.

For example:

- A = North 5×5
- B = West 7×7

is valid.

The operation itself determines whether the two matrices are compatible:

- Addition/subtraction: same dimensions.
- Multiplication: columns of A = rows of B.
- Transpose: no matching-dimension requirement.
- Determinant/inverse: square matrix.
- Rank: rectangular or square matrix.

## NEWS substitution

Substitution is deliberately separate from generation. A NEWS matrix can first
be generated and then have a selected row or column replaced by its
mode-specific substitution vector.

The sign patterns are based on the existing implementation.

## Running

Because ES modules are used, open the project through a local web server rather
than directly with `file://`.

For example:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

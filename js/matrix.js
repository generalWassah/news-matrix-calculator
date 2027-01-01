/*
 * ============================================================
 * NEWS MATRIX CALCULATOR
 * File: js/matrix.js
 *
 * Purpose:
 *   General-purpose matrix operations.
 *
 * Supported operations:
 *   - Matrix validation and copying
 *   - Matrix dimensions
 *   - Matrix addition and subtraction
 *   - Matrix multiplication
 *   - Transpose
 *   - Determinant
 *   - Inverse
 *   - Rank
 *   - Matrix exponentiation
 *   - Modular arithmetic
 *
 * NEWS matrix generation and NEWS substitution are implemented
 * in separate modules.
 * ============================================================
 */


/* ============================================================
   1. VALIDATION AND BASIC MATRIX UTILITIES
   ============================================================ */

/**
 * Checks whether the supplied value is a non-empty rectangular
 * matrix containing finite numbers.
 *
 * @param {*} matrix
 * @returns {boolean}
 */
export function isMatrix(matrix) {
    if (!Array.isArray(matrix) || matrix.length === 0) {
        return false;
    }

    if (!Array.isArray(matrix[0]) || matrix[0].length === 0) {
        return false;
    }

    const columnCount = matrix[0].length;

    return matrix.every(
        row =>
            Array.isArray(row) &&
            row.length === columnCount &&
            row.every(
                value =>
                    typeof value === "number" &&
                    Number.isFinite(value)
            )
    );
}


/**
 * Validates a matrix and throws an error if invalid.
 *
 * @param {*} matrix
 * @param {string} name
 * @returns {number[][]}
 */
export function validateMatrix(matrix, name = "Matrix") {
    if (!isMatrix(matrix)) {
        throw new Error(
            `${name} must be a non-empty rectangular matrix containing finite numbers.`
        );
    }

    return matrix;
}


/**
 * Creates an independent copy of a matrix.
 *
 * @param {number[][]} matrix
 * @returns {number[][]}
 */
export function cloneMatrix(matrix) {
    validateMatrix(matrix);

    return matrix.map(row => [...row]);
}


/**
 * Returns the number of rows.
 *
 * @param {number[][]} matrix
 * @returns {number}
 */
export function rows(matrix) {
    validateMatrix(matrix);

    return matrix.length;
}


/**
 * Returns the number of columns.
 *
 * @param {number[][]} matrix
 * @returns {number}
 */
export function cols(matrix) {
    validateMatrix(matrix);

    return matrix[0].length;
}


/**
 * Checks whether a matrix is square.
 *
 * @param {number[][]} matrix
 * @returns {boolean}
 */
export function isSquare(matrix) {
    return (
        isMatrix(matrix) &&
        matrix.length === matrix[0].length
    );
}


/**
 * Validates that a matrix is square.
 *
 * @param {number[][]} matrix
 * @param {string} name
 * @returns {number[][]}
 */
export function validateSquareMatrix(
    matrix,
    name = "Matrix"
) {
    validateMatrix(matrix, name);

    if (!isSquare(matrix)) {
        throw new Error(
            `${name} must be square.`
        );
    }

    return matrix;
}


/**
 * Creates an n × n identity matrix.
 *
 * @param {number} n
 * @returns {number[][]}
 */
export function identityMatrix(n) {
    if (
        !Number.isSafeInteger(n) ||
        n < 1
    ) {
        throw new Error(
            "Identity matrix dimension must be a positive integer."
        );
    }

    return Array.from(
        { length: n },
        (_, i) =>
            Array.from(
                { length: n },
                (_, j) => i === j ? 1 : 0
            )
    );
}


/**
 * Creates a zero matrix.
 *
 * @param {number} rowCount
 * @param {number} columnCount
 * @returns {number[][]}
 */
export function zeroMatrix(rowCount, columnCount) {
    if (
        !Number.isSafeInteger(rowCount) ||
        !Number.isSafeInteger(columnCount) ||
        rowCount < 1 ||
        columnCount < 1
    ) {
        throw new Error(
            "Matrix dimensions must be positive integers."
        );
    }

    return Array.from(
        { length: rowCount },
        () => Array(columnCount).fill(0)
    );
}


/* ============================================================
   2. MATRIX ADDITION
   ============================================================ */

/**
 * Computes A + B.
 *
 * The two matrices must have identical dimensions.
 *
 * @param {number[][]} A
 * @param {number[][]} B
 * @returns {number[][]}
 */
export function add(A, B) {
    validateMatrix(A, "Matrix A");
    validateMatrix(B, "Matrix B");

    if (
        rows(A) !== rows(B) ||
        cols(A) !== cols(B)
    ) {
        throw new Error(
            "Addition requires matrices with identical dimensions."
        );
    }

    return A.map(
        (row, i) =>
            row.map(
                (value, j) => value + B[i][j]
            )
    );
}


/* ============================================================
   3. MATRIX SUBTRACTION
   ============================================================ */

/**
 * Computes A - B.
 *
 * The two matrices must have identical dimensions.
 *
 * @param {number[][]} A
 * @param {number[][]} B
 * @returns {number[][]}
 */
export function subtract(A, B) {
    validateMatrix(A, "Matrix A");
    validateMatrix(B, "Matrix B");

    if (
        rows(A) !== rows(B) ||
        cols(A) !== cols(B)
    ) {
        throw new Error(
            "Subtraction requires matrices with identical dimensions."
        );
    }

    return A.map(
        (row, i) =>
            row.map(
                (value, j) => value - B[i][j]
            )
    );
}


/* ============================================================
   4. MATRIX MULTIPLICATION
   ============================================================ */

/**
 * Computes A × B using ordinary matrix multiplication.
 *
 * The number of columns of A must equal the number of rows
 * of B.
 *
 * @param {number[][]} A
 * @param {number[][]} B
 * @returns {number[][]}
 */
export function multiply(A, B) {
    validateMatrix(A, "Matrix A");
    validateMatrix(B, "Matrix B");

    if (cols(A) !== rows(B)) {
        throw new Error(
            `Multiplication is incompatible: A has ${cols(A)} columns, ` +
            `but B has ${rows(B)} rows.`
        );
    }

    const result = zeroMatrix(
        rows(A),
        cols(B)
    );

    for (let i = 0; i < rows(A); i++) {
        for (let k = 0; k < cols(A); k++) {
            const value = A[i][k];

            for (let j = 0; j < cols(B); j++) {
                result[i][j] += value * B[k][j];
            }
        }
    }

    return result;
}


/* ============================================================
   5. MATRIX TRANSPOSE
   ============================================================ */

/**
 * Computes the transpose of a matrix.
 *
 * Rectangular matrices are supported.
 *
 * @param {number[][]} matrix
 * @returns {number[][]}
 */
export function transpose(matrix) {
    validateMatrix(matrix);

    return Array.from(
        { length: cols(matrix) },
        (_, j) =>
            Array.from(
                { length: rows(matrix) },
                (_, i) => matrix[i][j]
            )
    );
}


/* ============================================================
   6. DETERMINANT
   ============================================================ */

/**
 * Computes the determinant using Gaussian elimination
 * with partial pivoting.
 *
 * This implementation uses floating-point arithmetic.
 *
 * @param {number[][]} matrix
 * @returns {number}
 */
export function determinant(matrix) {
    validateSquareMatrix(matrix);

    const A = cloneMatrix(matrix);
    const n = A.length;

    let det = 1;
    let sign = 1;

    for (let k = 0; k < n; k++) {
        let pivotRow = k;

        for (let i = k + 1; i < n; i++) {
            if (
                Math.abs(A[i][k]) >
                Math.abs(A[pivotRow][k])
            ) {
                pivotRow = i;
            }
        }

        const pivot = A[pivotRow][k];

        if (pivot === 0) {
            return 0;
        }

        if (pivotRow !== k) {
            [A[k], A[pivotRow]] =
                [A[pivotRow], A[k]];

            sign *= -1;
        }

        const diagonal = A[k][k];

        det *= diagonal;

        for (let i = k + 1; i < n; i++) {
            const factor = A[i][k] / diagonal;

            for (let j = k + 1; j < n; j++) {
                A[i][j] -= factor * A[k][j];
            }

            A[i][k] = 0;
        }
    }

    return cleanNumber(det * sign);
}


/* ============================================================
   7. MATRIX INVERSE
   ============================================================ */

/**
 * Computes the inverse using Gauss-Jordan elimination.
 *
 * Throws an error when the matrix is singular or numerically
 * too close to singular for the selected tolerance.
 *
 * @param {number[][]} matrix
 * @returns {number[][]}
 */
export function inverse(matrix) {
    validateSquareMatrix(matrix);

    const n = matrix.length;

    const A = cloneMatrix(matrix);
    const I = identityMatrix(n);

    const tolerance = 1e-12;

    for (let k = 0; k < n; k++) {
        let pivotRow = k;

        for (let i = k + 1; i < n; i++) {
            if (
                Math.abs(A[i][k]) >
                Math.abs(A[pivotRow][k])
            ) {
                pivotRow = i;
            }
        }

        if (Math.abs(A[pivotRow][k]) <= tolerance) {
            throw new Error(
                "The matrix is singular or numerically too close to singular; its inverse cannot be computed reliably."
            );
        }

        if (pivotRow !== k) {
            [A[k], A[pivotRow]] =
                [A[pivotRow], A[k]];

            [I[k], I[pivotRow]] =
                [I[pivotRow], I[k]];
        }

        const pivot = A[k][k];

        for (let j = 0; j < n; j++) {
            A[k][j] /= pivot;
            I[k][j] /= pivot;
        }

        for (let i = 0; i < n; i++) {
            if (i === k) {
                continue;
            }

            const factor = A[i][k];

            for (let j = 0; j < n; j++) {
                A[i][j] -= factor * A[k][j];
                I[i][j] -= factor * I[k][j];
            }
        }
    }

    return I.map(
        row => row.map(cleanNumber)
    );
}


/* ============================================================
   8. MATRIX RANK
   ============================================================ */

/**
 * Computes the rank using Gaussian elimination.
 *
 * Rectangular matrices are supported.
 *
 * @param {number[][]} matrix
 * @returns {number}
 */
export function rank(matrix) {
    validateMatrix(matrix);

    const A = cloneMatrix(matrix);

    const m = rows(A);
    const n = cols(A);

    const tolerance = 1e-10;

    let pivotRow = 0;

    for (
        let column = 0;
        column < n && pivotRow < m;
        column++
    ) {
        let bestRow = pivotRow;

        for (let i = pivotRow + 1; i < m; i++) {
            if (
                Math.abs(A[i][column]) >
                Math.abs(A[bestRow][column])
            ) {
                bestRow = i;
            }
        }

        if (
            Math.abs(A[bestRow][column]) <= tolerance
        ) {
            continue;
        }

        [A[pivotRow], A[bestRow]] =
            [A[bestRow], A[pivotRow]];

        const pivot = A[pivotRow][column];

        for (let j = column; j < n; j++) {
            A[pivotRow][j] /= pivot;
        }

        for (let i = 0; i < m; i++) {
            if (i === pivotRow) {
                continue;
            }

            const factor = A[i][column];

            for (let j = column; j < n; j++) {
                A[i][j] -= factor * A[pivotRow][j];
            }
        }

        pivotRow++;
    }

    return pivotRow;
}


/* ============================================================
   9. MATRIX EXPONENTIATION
   ============================================================ */

/**
 * Computes A^k by repeated squaring.
 *
 * Requirements:
 *   - A must be square.
 *   - k must be a non-negative safe integer.
 *
 * Special case:
 *   A^0 = I.
 *
 * @param {number[][]} matrix
 * @param {number} exponent
 * @returns {number[][]}
 */
export function power(matrix, exponent) {
    validateSquareMatrix(matrix);

    if (
        !Number.isSafeInteger(exponent) ||
        exponent < 0
    ) {
        throw new Error(
            "The matrix exponent must be a non-negative integer."
        );
    }

    const n = matrix.length;

    let result = identityMatrix(n);
    let base = cloneMatrix(matrix);
    let k = exponent;

    while (k > 0) {
        if (k % 2 === 1) {
            result = multiply(result, base);
        }

        k = Math.floor(k / 2);

        if (k > 0) {
            base = multiply(base, base);
        }
    }

    return result.map(
        row => row.map(cleanNumber)
    );
}


/* ============================================================
   10. MODULAR ARITHMETIC
   ============================================================ */

/**
 * Returns the least non-negative residue modulo m.
 *
 * @param {number} value
 * @param {number} modulus
 * @returns {number}
 */
export function mod(value, modulus) {
    validateModulus(modulus);

    return ((value % modulus) + modulus) % modulus;
}


/**
 * Validates the modulus.
 *
 * @param {number} modulus
 */
export function validateModulus(modulus) {
    if (!Number.isSafeInteger(modulus) || modulus < 2) {
        throw new Error("The modulus must be an integer greater than or equal to 2.");
    }
}


/**
 * Applies modular reduction to every matrix entry.
 *
 * @param {number[][]} matrix
 * @param {number} modulus
 * @returns {number[][]}
 */
export function modulo(matrix, modulus) {
    validateMatrix(matrix);
    validateModulus(modulus);

    return matrix.map(
        row => row.map(
            value => mod(value, modulus)
        )
    );
}


/**
 * Computes A + B modulo m.
 *
 * @param {number[][]} A
 * @param {number[][]} B
 * @param {number} modulus
 * @returns {number[][]}
 */
export function addMod(A, B, modulus) {
    validateModulus(modulus);

    return modulo(
        add(A, B),
        modulus
    );
}


/**
 * Computes A - B modulo m.
 *
 * @param {number[][]} A
 * @param {number[][]} B
 * @param {number} modulus
 * @returns {number[][]}
 */
export function subtractMod(A, B, modulus) {
    validateModulus(modulus);

    return modulo(
        subtract(A, B),
        modulus
    );
}


/**
 * Computes A × B modulo m.
 *
 * @param {number[][]} A
 * @param {number[][]} B
 * @param {number} modulus
 * @returns {number[][]}
 */
export function multiplyMod(A, B, modulus) {
    validateModulus(modulus);

    return modulo(
        multiply(A, B),
        modulus
    );
}


/**
 * Computes A^k modulo m.
 *
 * Reduces intermediate results to help limit numerical growth.
 *
 * @param {number[][]} matrix
 * @param {number} exponent
 * @param {number} modulus
 * @returns {number[][]}
 */
export function powerMod(matrix, exponent, modulus) {
    validateSquareMatrix(matrix);
    validateModulus(modulus);

    if (
        !Number.isSafeInteger(exponent) ||
        exponent < 0
    ) {
        throw new Error(
            "The matrix exponent must be a non-negative integer."
        );
    }

    const n = matrix.length;

    let result = identityMatrix(n);
    let base = modulo(matrix, modulus);
    let k = exponent;

    result = modulo(result, modulus);

    while (k > 0) {
        if (k % 2 === 1) {
            result = multiplyMod(
                result,
                base,
                modulus
            );
        }

        k = Math.floor(k / 2);

        if (k > 0) {
            base = multiplyMod(
                base,
                base,
                modulus
            );
        }
    }

    return result;
}


/* ============================================================
   11. NUMERICAL CLEANUP
   ============================================================ */

/**
 * Removes insignificant floating-point noise.
 *
 * This is a display-oriented numerical cleanup, not an exact
 * arithmetic guarantee.
 *
 * @param {number} value
 * @returns {number}
 */
export function cleanNumber(value) {
    if (!Number.isFinite(value)) {
        throw new Error(
            "A calculation produced a non-finite numerical result."
        );
    }

    if (Math.abs(value) < 1e-12) {
        return 0;
    }

    const nearestInteger = Math.round(value);

    if (
        Math.abs(value - nearestInteger) < 1e-10
    ) {
        return nearestInteger;
    }

    return Number(value.toPrecision(12));
}
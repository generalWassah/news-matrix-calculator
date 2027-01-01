/*
 * ============================================================
 * NEWS MATRIX CALCULATOR
 * File: js/news.js
 *
 * Purpose:
 *   Generate North, East, West and South NEWS matrices.
 *
 * Exported functions:
 *   - north(n)
 *   - east(n)
 *   - west(n)
 *   - south(n)
 *   - generateNEWS(mode, n)
 *
 * Dependencies:
 *   None.
 *
 * Compatibility:
 *   Uses JavaScript ES modules.
 *
 * IMPORTANT:
 *   NEWS matrix generation is kept separate from general
 *   matrix operations and odd-dimensional substitution.
 * ============================================================
 */


/* ============================================================
   1. DIMENSION VALIDATION
   ============================================================ */

/**
 * Validate a NEWS matrix dimension.
 *
 * @param {number} n
 * @returns {number}
 */
function validateDimension(n) {
    if (
        !Number.isSafeInteger(n) ||
        n < 1
    ) {
        throw new Error(
            "NEWS matrix dimension must be a positive integer."
        );
    }

    return n;
}


/* ============================================================
   2. NORTH NEWS MATRIX
   ============================================================ */

/**
 * Generate an n × n North NEWS matrix.
 *
 * Pattern:
 *
 *   N[i][j] =  0   when i = j
 *   N[i][j] =  1   when i < j
 *   N[i][j] = -1   when i > j
 *
 * Thus, the diagonal is zero, entries above the diagonal
 * are +1, and entries below the diagonal are -1.
 *
 * @param {number} n
 * @returns {number[][]}
 */
export function north(n) {
    validateDimension(n);

    return Array.from(
        { length: n },
        (_, i) =>
            Array.from(
                { length: n },
                (_, j) => {
                    if (i === j) {
                        return 0;
                    }

                    return i < j ? 1 : -1;
                }
            )
    );
}


/* ============================================================
   3. EAST NEWS MATRIX
   ============================================================ */

/**
 * Generate an n × n East NEWS matrix.
 *
 * Pattern:
 *
 *   E[i][j] =  0   when i = j
 *   E[i][j] = -1   when i < j
 *   E[i][j] =  1   when i > j
 *
 * East has the opposite off-diagonal signs to North.
 *
 * @param {number} n
 * @returns {number[][]}
 */
export function east(n) {
    validateDimension(n);

    return Array.from(
        { length: n },
        (_, i) =>
            Array.from(
                { length: n },
                (_, j) => {
                    if (i === j) {
                        return 0;
                    }

                    return i < j ? -1 : 1;
                }
            )
    );
}


/* ============================================================
   4. WEST NEWS MATRIX
   ============================================================ */

/**
 * Generate an n × n West NEWS matrix.
 *
 * Pattern:
 *
 *   W[i][i] = 0
 *
 *   For i < j:
 *       W[i][j] = +1 when (j - i) is odd
 *       W[i][j] = -1 when (j - i) is even
 *
 *   For i > j:
 *       W[i][j] = -W[j][i]
 *
 * The off-diagonal signs alternate with the distance
 * from the main diagonal.
 *
 * @param {number} n
 * @returns {number[][]}
 */
export function west(n) {
    validateDimension(n);

    return Array.from(
        { length: n },
        (_, i) =>
            Array.from(
                { length: n },
                (_, j) => {
                    if (i === j) {
                        return 0;
                    }

                    if (i < j) {
                        const distance = j - i;

                        return distance % 2 === 1
                            ? 1
                            : -1;
                    }

                    const distance = i - j;

                    return distance % 2 === 1
                        ? -1
                        : 1;
                }
            )
    );
}


/* ============================================================
   5. SOUTH NEWS MATRIX
   ============================================================ */

/**
 * Generate an n × n South NEWS matrix.
 *
 * Pattern:
 *
 *   S[i][i] = 0
 *
 *   For i < j:
 *       S[i][j] = -1 when (j - i) is odd
 *       S[i][j] = +1 when (j - i) is even
 *
 *   For i > j:
 *       S[i][j] = -S[j][i]
 *
 * South has the opposite alternating off-diagonal signs
 * to West.
 *
 * @param {number} n
 * @returns {number[][]}
 */
export function south(n) {
    validateDimension(n);

    return Array.from(
        { length: n },
        (_, i) =>
            Array.from(
                { length: n },
                (_, j) => {
                    if (i === j) {
                        return 0;
                    }

                    if (i < j) {
                        const distance = j - i;

                        return distance % 2 === 1
                            ? -1
                            : 1;
                    }

                    const distance = i - j;

                    return distance % 2 === 1
                        ? 1
                        : -1;
                }
            )
    );
}


/* ============================================================
   6. UNIFIED NEWS MATRIX GENERATOR
   ============================================================ */

/**
 * Generate a NEWS matrix using its type.
 *
 * Supported modes:
 *   "north"
 *   "east"
 *   "west"
 *   "south"
 *
 * The mode is case-insensitive.
 *
 * @param {string} mode
 * @param {number} n
 * @returns {number[][]}
 */
export function generateNEWS(mode, n) {
    validateDimension(n);

    if (typeof mode !== "string") {
        throw new Error(
            "NEWS Matrix Type must be North, East, West or South."
        );
    }

    const normalizedMode = mode.trim().toLowerCase();

    switch (normalizedMode) {
        case "north":
            return north(n);

        case "east":
            return east(n);

        case "west":
            return west(n);

        case "south":
            return south(n);

        default:
            throw new Error(
                `Unknown NEWS Matrix Type: "${mode}". ` +
                "Choose North, East, West or South."
            );
    }
}
// js/news-substitution.js
//
// Odd-dimensional NEWS matrix substitution.
//
// Supported substitution types:
//   "none"   - return the original NEWS matrix unchanged
//   "row"    - replace exactly one row
//   "column" - replace exactly one column
//
// Substitution is permitted only for odd-dimensional NEWS matrices.
//
// IMPORTANT:
// Every substitution begins with a fresh copy of the original matrix.
// This prevents cumulative modifications when the user changes the
// substitution type or selects another row or column.

import { cloneMatrix, validateMatrix } from "./matrix.js";


/**
 * Construct the substitution vector for a NEWS matrix.
 *
 * The patterns follow the directional arrays used in the original
 * NEWS Matrix Calculator:
 *
 * North: [ 1,  1,  1,  1, ...]
 * East:  [-1, -1, -1, -1, ...]
 * West:  [-1,  1, -1,  1, ...]
 * South: [ 1, -1,  1, -1, ...]
 *
 * @param {string} mode - north, east, west, or south.
 * @param {number} n - Matrix dimension.
 * @returns {number[]} The substitution vector.
 */
export function getNEWSSubstitutionVector(mode, n) {
    const validModes = ["north", "east", "west", "south"];

    if (!validModes.includes(mode)) {
        throw new Error(
            `Invalid NEWS matrix type: ${mode}. ` +
            "Choose North, East, West, or South."
        );
    }

    if (!Number.isInteger(n) || n < 1) {
        throw new Error(
            "The matrix dimension must be a positive integer."
        );
    }

    const vector = new Array(n);

    for (let i = 0; i < n; i++) {
        switch (mode) {
            case "north":
                vector[i] = 1;
                break;

            case "east":
                vector[i] = -1;
                break;

            case "west":
                vector[i] = i % 2 === 0 ? 1 : -1;
                break;

            case "south":
                vector[i] = i % 2 === 0 ? 1 : -1;
                break;
        }
    }

    return vector;
}


/**
 * Apply one row or column substitution to a NEWS matrix.
 *
 * @param {number[][]} originalMatrix - The original generated NEWS matrix.
 * @param {string} mode - north, east, west, or south.
 * @param {string} substitutionType - none, row, or column.
 * @param {number|null} index - Zero-based row or column index.
 * @returns {number[][]} A new matrix containing the requested substitution.
 */
export function applyNEWSSubstitution(
    originalMatrix,
    mode,
    substitutionType = "none",
    index = null
) {
    validateMatrix(originalMatrix);

    const validModes = ["north", "east", "west", "south"];
    const validTypes = ["none", "row", "column"];

    if (!validModes.includes(mode)) {
        throw new Error(
            `Invalid NEWS matrix type: ${mode}.`
        );
    }

    if (!validTypes.includes(substitutionType)) {
        throw new Error(
            `Invalid substitution type: ${substitutionType}.`
        );
    }

    // Always begin with a fresh copy of the original matrix.
    const result = cloneMatrix(originalMatrix);

    // No substitution requested.
    if (substitutionType === "none") {
        return result;
    }

    const n = result.length;

    // NEWS matrices are square.
    if (result.some(row => row.length !== n)) {
        throw new Error(
            "NEWS substitution requires a square matrix."
        );
    }

    // Substitution is restricted to odd dimensions.
    if (n % 2 === 0) {
        throw new Error(
            "Row or column substitution is available only " +
            "for odd-dimensional NEWS matrices."
        );
    }

    // Validate the selected row or column.
    if (!Number.isInteger(index) || index < 0 || index >= n) {
        throw new Error(
            `The selected ${substitutionType} index must be ` +
            `between 0 and ${n - 1}.`
        );
    }

    const vector = getNEWSSubstitutionVector(mode, n);

    if (substitutionType === "row") {
        // Replace exactly one row.
        result[index] = [...vector];
    } else {
        // Replace exactly one column.
        for (let i = 0; i < n; i++) {
            result[i][index] = vector[i];
        }
    }

    return result;
}


/**
 * Convenience function to restore an unchanged copy of the original
 * NEWS matrix.
 *
 * Use this when the user selects "None" or changes the substitution
 * settings and the original matrix needs to be restored.
 *
 * @param {number[][]} originalMatrix - The original generated NEWS matrix.
 * @returns {number[][]} A new copy of the original matrix.
 */
export function restoreOriginalNEWSMatrix(originalMatrix) {
    validateMatrix(originalMatrix);

    return cloneMatrix(originalMatrix);
}
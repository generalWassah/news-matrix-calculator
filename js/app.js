// js/app.js

import {
    isMatrix,
    validateMatrix,
    cloneMatrix,
    rows,
    cols,
    isSquare,
    zeroMatrix,
    add,
    subtract,
    multiply,
    transpose,
    determinant,
    inverse,
    rank,
    power,
    validateModulus,
    addMod,
    subtractMod,
    multiplyMod,
    powerMod,
    cleanNumber
} from "./matrix.js";

import { generateNEWS } from "./news.js";

import {
    applyNEWSSubstitution,
    getNEWSSubstitutionVector
} from "./news-substitution.js";

import {
    renderEditableMatrix,
    renderReadOnlyMatrix,
    renderResult,
    renderMatrixInformation,
    renderHistoryEntry,
    clearHistoryDisplay,
    renderMessage,
    formatMatrixValue
} from "./renderer.js";


/* =========================================================
   APPLICATION STATE
   ========================================================= */

const state = {
    matrices: {
        A: null,
        B: null
    },

    // Immutable originals of generated NEWS matrices.
    originals: {
        A: null,
        B: null
    },

    metadata: {
        A: null,
        B: null
    },

    result: null,
    resultType: null,

    history: []
};


/* =========================================================
   GENERAL DOM HELPERS
   ========================================================= */

function getElement(id) {
    return document.getElementById(id);
}


function getValue(id) {
    const element = getElement(id);

    return element ? element.value : "";
}


function setText(id, text) {
    const element = getElement(id);

    if (element) {
        element.textContent = text;
    }
}


function setVisible(id, visible) {
    const element = getElement(id);

    if (element) {
        element.hidden = !visible;
    }
}


function setDisabled(id, disabled) {
    const element = getElement(id);

    if (element) {
        element.disabled = disabled;
    }
}


function showMessage(message, type = "info") {
    const container = getElement("app-message");

    if (container) {
        renderMessage(container, message, type);
    }
}


function clearMessage() {
    const container = getElement("app-message");

    if (container) {
        container.replaceChildren();
        container.className = "app-message";
    }
}


function requireElement(id) {
    const element = getElement(id);

    if (!element) {
        throw new Error(`Required interface element "${id}" was not found.`);
    }

    return element;
}


function parsePositiveInteger(value, label, minimum = 1) {
    const number = Number(value);

    if (
        !Number.isInteger(number) ||
        number < minimum
    ) {
        throw new Error(
            `${label} must be an integer greater than or equal to ${minimum}.`
        );
    }

    return number;
}


function parseNonNegativeInteger(value, label) {
    const number = Number(value);

    if (
        !Number.isInteger(number) ||
        number < 0
    ) {
        throw new Error(`${label} must be a non-negative integer.`);
    }

    return number;
}


function sameDimensions(matrixA, matrixB) {
    return (
        isMatrix(matrixA) &&
        isMatrix(matrixB) &&
        rows(matrixA) === rows(matrixB) &&
        cols(matrixA) === cols(matrixB)
    );
}


function clearContainer(id) {
    const element = getElement(id);

    if (element) {
        element.replaceChildren();
    }
}


/* =========================================================
   MATRIX DISPLAY AND METADATA
   ========================================================= */

function getMatrixLabel(slot) {
    const metadata = state.metadata[slot];

    if (!metadata) {
        return `Matrix ${slot}`;
    }

    if (metadata.kind === "news") {
        const direction = metadata.newsType
            ? metadata.newsType.toUpperCase()
            : "NEWS";

        return `${direction} NEWS Matrix ${slot}`;
    }

    return `Normal Matrix ${slot}`;
}


function updateMatrixInformation(slot) {
    const matrix = state.matrices[slot];
    const container = getElement(`matrix-info-${slot.toLowerCase()}`);

    if (!container) {
        return;
    }

    if (!matrix) {
        container.textContent = "No matrix generated or entered.";
        return;
    }

    const metadata = state.metadata[slot];

    const label = metadata && metadata.kind === "news"
        ? `${metadata.newsType.toUpperCase()} NEWS Matrix`
        : "Normal Matrix";

    container.textContent =
        `${label}: ${rows(matrix)} × ${cols(matrix)}`;
}


function renderInputMatrix(slot) {
    const container = getElement(`matrix-${slot.toLowerCase()}`);

    if (!container) {
        return;
    }

    const matrix = state.matrices[slot];

    if (!matrix) {
        container.replaceChildren();

        const message = document.createElement("p");
        message.textContent = "Generate or enter a matrix to begin.";
        container.appendChild(message);

        updateMatrixInformation(slot);
        updateCopyButtonStates();

        return;
    }

    renderEditableMatrix(
        container,
        matrix,
        `input-${slot.toLowerCase()}`,
        ({ row, column, value, valid }) => {
            handleCellEdit(
                slot,
                row,
                column,
                valid ? value : ""
            );
        }
    );

    updateMatrixInformation(slot);
    updateCopyButtonStates();
}


function handleCellEdit(slot, rowIndex, columnIndex, rawValue) {
    const matrix = state.matrices[slot];

    if (!matrix) {
        return;
    }

    const trimmedValue = String(rawValue).trim();

    if (trimmedValue === "") {
        matrix[rowIndex][columnIndex] = Number.NaN;
    } else {
        const numericValue = Number(trimmedValue);

        matrix[rowIndex][columnIndex] = Number.isFinite(numericValue)
            ? numericValue
            : Number.NaN;
    }

    /*
     * Editing a generated NEWS matrix changes its values manually.
     * It must no longer be treated as an untouched generated NEWS
     * matrix, and its original substitution source is discarded.
     */
    state.originals[slot] = null;

    state.metadata[slot] = {
        kind: "normal",
        manuallyEdited: true
    };

    updateMatrixInformation(slot);
    updateCopyButtonStates();
}


/* =========================================================
   INPUT CONTROL VISIBILITY
   ========================================================= */

function updateInputControls(slot) {

    const suffix = slot.toLowerCase();

    const matrixType = getValue(`type-${suffix}`);
    const newsMode = getValue(`news-type-${suffix}`);

    const dimensionValue = getValue(`dimension-${suffix}`);
    const dimension = Number(dimensionValue);

    const isNEWS = matrixType === "news";

    setVisible(`news-controls-${suffix}`, isNEWS);
    setVisible(`normal-controls-${suffix}`, !isNEWS);

    const isOddNEWS =
        isNEWS &&
        Number.isInteger(dimension) &&
        dimension > 0 &&
        dimension % 2 === 1;

    setVisible(`substitution-controls-${suffix}`, isOddNEWS);

    setVisible(
        `apply-substitution-${suffix}`,
        isOddNEWS
    );

    const substitutionType = getValue(
        `substitution-type-${suffix}`
    );

    const needsIndex =
        isOddNEWS &&
        (
            substitutionType === "row" ||
            substitutionType === "column"
        );

    setVisible(`substitution-index-group-${suffix}`, needsIndex);

    const indexInput = getElement(`substitution-index-${suffix}`);

    if (indexInput && Number.isInteger(dimension) && dimension > 0) {
        indexInput.min = "0";
        indexInput.max = String(dimension - 1);
    }

    /*
     * Substitution controls are meaningful only for odd-dimensional
     * NEWS matrices. The actual matrix is updated when the user
     * generates the matrix or changes a substitution setting.
     */
    setDisabled(
        `apply-substitution-${suffix}`,
        !isOddNEWS || !state.originals[slot]
    );

    if (isNEWS && newsMode) {
        setText(
            `matrix-info-${suffix}`,
            "Choose the NEWS dimension and generate the matrix."
        );
    }
}


/* =========================================================
   MATRIX GENERATION
   ========================================================= */

function generateInputMatrix(slot) {
    clearMessage();

    const suffix = slot.toLowerCase();
    const matrixType = getValue(`type-${suffix}`);

    try {
        if (matrixType === "news") {
            generateNEWSInput(slot);
        } else {
            generateNormalInput(slot);
        }

        renderInputMatrix(slot);
        updateInputControls(slot);
        updateCopyButtonStates();

        showMessage(
            `Matrix ${slot} generated successfully.`,
            "success"
        );
    } catch (error) {
        showMessage(error.message, "error");
    }
}


function generateNEWSInput(slot) {
    const suffix = slot.toLowerCase();

    const mode = getValue(`news-type-${suffix}`);

    const dimension = parsePositiveInteger(
        getValue(`dimension-${suffix}`),
        `NEWS dimension`
    );

    if (!["north", "east", "west", "south"].includes(mode)) {
        throw new Error("Select a valid NEWS matrix direction.");
    }

    /*
     * Generate and retain the original matrix separately.
     * Substitution always starts from this original matrix instead
     * of repeatedly modifying an already-substituted matrix.
     */
    const original = generateNEWS(mode, dimension);

    validateMatrix(original);

    if (
        rows(original) !== dimension ||
        cols(original) !== dimension
    ) {
        throw new Error(
            "The generated NEWS matrix does not match the requested dimension."
        );
    }

    state.originals[slot] = cloneMatrix(original);

    state.metadata[slot] = {
        kind: "news",
        newsType: mode,
        dimension,
        substitutionType: "none",
        substitutionIndex: null
    };

    const substitutionType = getValue(
        `substitution-type-${suffix}`
    ) || "none";

    const substitutionIndex = getValue(
        `substitution-index-${suffix}`
    );

    state.matrices[slot] = buildSubstitutedNEWSMatrix(
        slot,
        substitutionType,
        substitutionIndex
    );
}


function buildSubstitutedNEWSMatrix(
    slot,
    substitutionType,
    substitutionIndex
) {
    const original = state.originals[slot];
    const metadata = state.metadata[slot];

    if (!original || !metadata || metadata.kind !== "news") {
        throw new Error(
            `Generate a NEWS matrix for ${slot} before applying substitution.`
        );
    }

    const dimension = rows(original);

    if (dimension % 2 === 0 && substitutionType !== "none") {
        throw new Error(
            "Odd-dimensional NEWS substitution is available only for odd dimensions."
        );
    }

    let index = null;

    if (
        substitutionType === "row" ||
        substitutionType === "column"
    ) {
        index = parseNonNegativeInteger(
            substitutionIndex,
            "Substitution index"
        );

        if (index >= dimension) {
            throw new Error(
                `The substitution index must be between 0 and ${dimension - 1}.`
            );
        }
    } else if (substitutionType !== "none") {
        throw new Error("Select none, row, or column substitution.");
    }

    /*
     * applyNEWSSubstitution receives the immutable original.
     * It must return a new matrix rather than modifying original.
     */
    const substituted = applyNEWSSubstitution(
        cloneMatrix(original),
        metadata.newsType,
        substitutionType,
        index
    );

    validateMatrix(substituted);

    metadata.substitutionType = substitutionType;
    metadata.substitutionIndex = index;

    return substituted;
}


function applySubstitutionFromControls(slot) {
    clearMessage();

    const suffix = slot.toLowerCase();

    try {
        const metadata = state.metadata[slot];

        if (
            !metadata ||
            metadata.kind !== "news" ||
            !state.originals[slot]
        ) {
            throw new Error(
                `Generate a NEWS matrix for ${slot} before applying substitution.`
            );
        }

        const currentMode = getValue(`news-type-${suffix}`);

        const currentDimension = parsePositiveInteger(
            getValue(`dimension-${suffix}`),
            "NEWS dimension"
        );

        /*
         * If the user changed the NEWS direction or dimension after
         * generating the matrix, generate a fresh original first.
         */
        if (
            currentMode !== metadata.newsType ||
            currentDimension !== metadata.dimension
        ) {
            generateNEWSInput(slot);
        } else {
            state.matrices[slot] = buildSubstitutedNEWSMatrix(
                slot,
                getValue(`substitution-type-${suffix}`) || "none",
                getValue(`substitution-index-${suffix}`)
            );
        }

        renderInputMatrix(slot);
        updateInputControls(slot);
        updateCopyButtonStates();

        showMessage(
            `Substitution settings applied to Matrix ${slot}.`,
            "success"
        );
    } catch (error) {
        showMessage(error.message, "error");
    }
}


function generateNormalInput(slot) {
    const suffix = slot.toLowerCase();

    const rowCount = parsePositiveInteger(
        getValue(`rows-${suffix}`),
        `Matrix ${slot} row count`
    );

    const columnCount = parsePositiveInteger(
        getValue(`cols-${suffix}`),
        `Matrix ${slot} column count`
    );

    state.matrices[slot] = zeroMatrix(rowCount, columnCount);

    state.originals[slot] = null;

    state.metadata[slot] = {
        kind: "normal",
        manuallyEdited: false
    };
}


/* =========================================================
   INPUT CLEARING
   ========================================================= */

function clearInputMatrix(slot) {
    state.matrices[slot] = null;
    state.originals[slot] = null;
    state.metadata[slot] = null;

    renderInputMatrix(slot);
    updateInputControls(slot);
    updateCopyButtonStates();

    showMessage(`Matrix ${slot} cleared.`, "info");
}


/* =========================================================
   COPYING MATRICES BETWEEN INPUTS
   ========================================================= */

function copyMatrixToInput(source, destination) {
    clearMessage();

    try {
        const sourceMatrix = state.matrices[source];

        if (!sourceMatrix) {
            throw new Error(`Matrix ${source} is not available.`);
        }

        validateMatrix(sourceMatrix);

        const destinationMatrix = state.matrices[destination];

        if (!destinationMatrix) {
            throw new Error(
                `Generate Matrix ${destination} first so its dimensions can be checked.`
            );
        }

        if (!sameDimensions(sourceMatrix, destinationMatrix)) {
            throw new Error(
                `Cannot copy Matrix ${source} to Matrix ${destination}: ` +
                "their dimensions must match exactly."
            );
        }

        state.matrices[destination] = cloneMatrix(sourceMatrix);

        /*
         * A copied matrix is a normal matrix. It is not represented
         * as a freshly generated NEWS matrix, even if the source
         * originally came from NEWS generation.
         */
        state.originals[destination] = null;

        state.metadata[destination] = {
            kind: "normal",
            copiedFrom: source
        };

        renderInputMatrix(destination);
        updateInputControls(destination);
        updateCopyButtonStates();

        showMessage(
            `Matrix ${source} copied to Matrix ${destination}.`,
            "success"
        );
    } catch (error) {
        showMessage(error.message, "error");
    }
}


function copyResultToInput(destination) {
    clearMessage();

    try {
        if (state.result === null) {
            throw new Error("There is no result to copy.");
        }

        if (state.resultType !== "matrix" || !isMatrix(state.result)) {
            throw new Error(
                "The current result is a scalar, not a matrix. " +
                "Only matrix results can be copied into Matrix A or B."
            );
        }

        validateMatrix(state.result);

        const destinationMatrix = state.matrices[destination];

        if (!destinationMatrix) {
            throw new Error(
                `Generate Matrix ${destination} first so its dimensions can be checked.`
            );
        }

        if (!sameDimensions(state.result, destinationMatrix)) {
            throw new Error(
                `Cannot copy the result to Matrix ${destination}: ` +
                "their dimensions must match exactly."
            );
        }

        state.matrices[destination] = cloneMatrix(state.result);

        state.originals[destination] = null;

        state.metadata[destination] = {
            kind: "normal",
            copiedFrom: "R"
        };

        renderInputMatrix(destination);
        updateInputControls(destination);
        updateCopyButtonStates();

        showMessage(
            `The result was copied to Matrix ${destination}.`,
            "success"
        );
    } catch (error) {
        showMessage(error.message, "error");
    }
}


function updateCopyButtonStates() {
    const matrixA = state.matrices.A;
    const matrixB = state.matrices.B;

    const aToBEnabled =
        matrixA !== null &&
        matrixB !== null &&
        sameDimensions(matrixA, matrixB);

    const bToAEnabled =
        matrixA !== null &&
        matrixB !== null &&
        sameDimensions(matrixA, matrixB);

    setDisabled("copy-a-to-b", !aToBEnabled);
    setDisabled("copy-b-to-a", !bToAEnabled);

    const resultIsMatrix =
        state.resultType === "matrix" &&
        isMatrix(state.result);

    setDisabled(
        "copy-result-to-a",
        !resultIsMatrix ||
        !matrixA ||
        !sameDimensions(state.result, matrixA)
    );

    setDisabled(
        "copy-result-to-b",
        !resultIsMatrix ||
        !matrixB ||
        !sameDimensions(state.result, matrixB)
    );

    setDisabled("copy-result", state.result === null);
    setDisabled("download-result", state.result === null);
}


/* =========================================================
   OPERAND SELECTION
   ========================================================= */

function getOperand(operandName) {
    if (operandName === "A" || operandName === "B") {
        const matrix = state.matrices[operandName];

        if (!matrix) {
            throw new Error(`Matrix ${operandName} has not been generated.`);
        }

        validateMatrix(matrix);

        return {
            name: operandName,
            type: "matrix",
            value: matrix
        };
    }

    if (operandName === "R") {
        if (state.result === null) {
            throw new Error("There is no previous result R to use.");
        }

        if (
            state.resultType === "matrix" &&
            isMatrix(state.result)
        ) {
            validateMatrix(state.result);

            return {
                name: "R",
                type: "matrix",
                value: state.result
            };
        }

        return {
            name: "R",
            type: "scalar",
            value: state.result
        };
    }

    throw new Error(`Unknown operand "${operandName}".`);
}


/* =========================================================
   OPERATION CONTROLS AND GUIDANCE
   ========================================================= */

const operationGuidance = {
    add:
        "Addition requires two matrices with identical dimensions.",

    subtract:
        "Subtraction requires two matrices with identical dimensions.",

    multiply:
        "Multiplication requires the number of columns in the first matrix " +
        "to equal the number of rows in the second matrix.",

    transpose:
        "Transpose interchanges the rows and columns of the selected matrix.",

    determinant:
        "The determinant is defined only for square matrices.",

    inverse:
        "The inverse is defined only for square, nonsingular matrices.",

    rank:
        "Rank can be calculated for square and rectangular matrices.",

    power:
        "Power requires a square matrix and a non-negative integer exponent. " +
        "A matrix raised to the power zero gives the identity matrix."
};


function updateOperationControls() {
    const operation = getValue("operation");

    const isPower = operation === "power";

    const supportsModulus = [
        "add",
        "subtract",
        "multiply",
        "power"
    ].includes(operation);

    setVisible("exponent-group", isPower);
    setVisible("modulus-group", supportsModulus);

    const isBinary = [
        "add",
        "subtract",
        "multiply"
    ].includes(operation);

    setDisabled("operand-b", !isBinary);

    setText(
        "operation-guidance",
        operationGuidance[operation] || "Select an operation."
    );
}


/* =========================================================
   MATRIX OPERATIONS
   ========================================================= */

function calculateOperation() {
    clearMessage();

    try {
        const operation = getValue("operation");

        if (!operation) {
            throw new Error("Select an operation first.");
        }

        const operandA = getOperand(getValue("operand-a") || "A");

        const binaryOperations = [
            "add",
            "subtract",
            "multiply"
        ];

        let operandB = null;

        if (binaryOperations.includes(operation)) {
            operandB = getOperand(getValue("operand-b") || "B");
        }

        const modulusText = getValue("modulus").trim();

        let modulus = null;

        const modulusSupported = [
            "add",
            "subtract",
            "multiply",
            "power"
        ].includes(operation);

        if (modulusText !== "" && modulusSupported) {
            modulus = Number(modulusText);
            validateModulus(modulus);
        }

        let result;
        let resultType = "matrix";
        let expression;
        let summary;

        switch (operation) {
            case "add": {
                requireMatrixOperand(operandA);
                requireMatrixOperand(operandB);

                result = modulus === null
                    ? add(operandA.value, operandB.value)
                    : addMod(operandA.value, operandB.value, modulus);

                expression =
                    `${operandA.name} + ${operandB.name}` +
                    (modulus === null ? "" : ` (mod ${modulus})`);

                summary = describeMatrixResult(result);
                break;
            }

            case "subtract": {
                requireMatrixOperand(operandA);
                requireMatrixOperand(operandB);

                result = modulus === null
                    ? subtract(operandA.value, operandB.value)
                    : subtractMod(operandA.value, operandB.value, modulus);

                expression =
                    `${operandA.name} - ${operandB.name}` +
                    (modulus === null ? "" : ` (mod ${modulus})`);

                summary = describeMatrixResult(result);
                break;
            }

            case "multiply": {
                requireMatrixOperand(operandA);
                requireMatrixOperand(operandB);

                result = modulus === null
                    ? multiply(operandA.value, operandB.value)
                    : multiplyMod(operandA.value, operandB.value, modulus);

                expression =
                    `${operandA.name} × ${operandB.name}` +
                    (modulus === null ? "" : ` (mod ${modulus})`);

                summary = describeMatrixResult(result);
                break;
            }

            case "transpose": {
                requireMatrixOperand(operandA);

                result = transpose(operandA.value);

                expression = `Transpose(${operandA.name})`;
                summary = describeMatrixResult(result);
                break;
            }

            case "determinant": {
                requireMatrixOperand(operandA);

                result = determinant(operandA.value);
                result = cleanNumber(result);

                resultType = "scalar";
                expression = `det(${operandA.name})`;
                summary = `Determinant = ${formatMatrixValue(result)}`;
                break;
            }

            case "inverse": {
                requireMatrixOperand(operandA);

                result = inverse(operandA.value);

                expression = `${operandA.name}⁻¹`;
                summary = describeMatrixResult(result);
                break;
            }

            case "rank": {
                requireMatrixOperand(operandA);

                result = rank(operandA.value);
                result = cleanNumber(result);

                resultType = "scalar";
                expression = `rank(${operandA.name})`;
                summary = `Rank = ${formatMatrixValue(result)}`;
                break;
            }

            case "power": {
                requireMatrixOperand(operandA);

                const exponent = parseNonNegativeInteger(
                    getValue("matrix-exponent"),
                    "Matrix exponent"
                );

                result = modulus === null
                    ? power(operandA.value, exponent)
                    : powerMod(operandA.value, exponent, modulus);

                expression =
                    `${operandA.name}^${exponent}` +
                    (modulus === null ? "" : ` (mod ${modulus})`);

                summary = describeMatrixResult(result);
                break;
            }

            default:
                throw new Error(`Unsupported operation "${operation}".`);
        }

        if (resultType === "matrix") {
            validateMatrix(result);
        }

        state.result = cloneResult(result);
        state.resultType = resultType;

        displayResult(result, resultType);

        addHistoryEntry({
            operation: getOperationLabel(operation),
            expression,
            summary
        });

        updateCopyButtonStates();

        showMessage("Operation completed successfully.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}


function requireMatrixOperand(operand) {
    if (!operand || operand.type !== "matrix" || !isMatrix(operand.value)) {
        throw new Error(
            `Operand ${operand ? operand.name : ""} is a scalar. ` +
            "This operation requires a matrix."
        );
    }

    validateMatrix(operand.value);
}


function cloneResult(result) {
    if (isMatrix(result)) {
        return cloneMatrix(result);
    }

    return result;
}


function describeMatrixResult(matrix) {
    return `Result: ${rows(matrix)} × ${cols(matrix)} matrix`;
}


function getOperationLabel(operation) {
    const labels = {
        add: "Addition",
        subtract: "Subtraction",
        multiply: "Multiplication",
        transpose: "Transpose",
        determinant: "Determinant",
        inverse: "Inverse",
        rank: "Rank",
        power: "Matrix Power"
    };

    return labels[operation] || operation;
}


/* =========================================================
   RESULT DISPLAY
   ========================================================= */

function displayResult(result, resultType) {
    const resultContainer = document.getElementById("result");
    const information = document.getElementById("result-information");

    if (!resultContainer) {
        console.error('Result container "#result" was not found.');
        showMessage(
            'Cannot display the result: the result container is missing from index.html.',
            "error"
        );
        return;
    }

    // Remove any previous result.
    resultContainer.replaceChildren();

    // Display a scalar result, such as a determinant or rank.
    if (resultType === "scalar") {
        const output = document.createElement("p");

        output.className = "scalar-result";
        output.textContent = String(result);

        resultContainer.appendChild(output);

        if (information) {
            information.textContent = `Scalar result: ${result}`;
        }

        return;
    }

    // Display a matrix result.
    if (!Array.isArray(result) || result.length === 0) {
        throw new Error("The calculation produced an invalid matrix result.");
    }

    const table = document.createElement("table");

    table.className = "result-matrix";
    table.style.borderCollapse = "collapse";
    table.style.margin = "10px auto";
    table.style.maxWidth = "100%";

    for (const row of result) {
        const tableRow = document.createElement("tr");

        for (const value of row) {
            const cell = document.createElement("td");

            cell.textContent = String(value);

            cell.style.border = "1px solid #888";
            cell.style.padding = "8px 12px";
            cell.style.textAlign = "center";
            cell.style.fontWeight = "bold";
            cell.style.overflowWrap = "anywhere";

            tableRow.appendChild(cell);
        }

        table.appendChild(tableRow);
    }

    resultContainer.appendChild(table);

    if (information) {
        information.textContent =
            `Matrix result: ${result.length} × ${result[0].length}`;
    }
}


function clearResult() {
    state.result = null;
    state.resultType = null;

    clearContainer("result");
    setText("result-information", "No result available.");

    updateCopyButtonStates();

    showMessage("Result cleared.", "info");
}


/* =========================================================
   OPERATION HISTORY
   ========================================================= */

function addHistoryEntry(entry) {
    state.history.unshift({
        ...entry,
        timestamp: new Date().toLocaleString()
    });

    const historyContainer = getElement("operation-history");

    if (!historyContainer) {
        return;
    }

    historyContainer.replaceChildren();

    for (const item of state.history) {
        renderHistoryEntry(historyContainer, {
            operation: `${item.operation} — ${item.timestamp}`,
            expression: item.expression,
            summary: item.summary
        });
    }
}


function clearHistory() {
    state.history = [];

    const historyContainer = getElement("operation-history");

    if (historyContainer) {
        clearHistoryDisplay(historyContainer);
    }

    showMessage("Operation history cleared.", "info");
}


/* =========================================================
   COPY RESULT TO CLIPBOARD
   ========================================================= */

function resultToText() {
    if (state.result === null) {
        throw new Error("There is no result to copy.");
    }

    if (state.resultType === "scalar") {
        return String(state.result);
    }

    if (!isMatrix(state.result)) {
        throw new Error("The current result is not a valid matrix.");
    }

    return state.result
        .map(row => row.map(value => String(value)).join("\t"))
        .join("\n");
}


async function copyResultToClipboard() {
    clearMessage();

    try {
        const text = resultToText();

        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
        } else {
            fallbackCopyText(text);
        }

        showMessage("Result copied to the clipboard.", "success");
    } catch (error) {
        showMessage(
            `Could not copy the result: ${error.message}`,
            "error"
        );
    }
}


function fallbackCopyText(text) {
    const textArea = document.createElement("textarea");

    textArea.value = text;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";

    document.body.appendChild(textArea);

    textArea.select();

    const copied = document.execCommand("copy");

    textArea.remove();

    if (!copied) {
        throw new Error(
            "Clipboard access is unavailable in this browser."
        );
    }
}


/* =========================================================
   DOWNLOAD RESULT
   ========================================================= */

function downloadResult() {
    clearMessage();

    try {
        const text = resultToText();

        const mimeType = state.resultType === "matrix"
            ? "text/csv;charset=utf-8;"
            : "text/plain;charset=utf-8;";

        const extension = state.resultType === "matrix"
            ? "csv"
            : "txt";

        const blob = new Blob([text], { type: mimeType });
        const objectURL = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = objectURL;
        link.download = `matrix-result.${extension}`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(objectURL);

        showMessage("Result downloaded successfully.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}


/* =========================================================
   EVENT LISTENERS
   ========================================================= */

function bindInputEvents(slot) {
    const suffix = slot.toLowerCase();

    const typeSelect = getElement(`type-${suffix}`);
    const newsTypeSelect = getElement(`news-type-${suffix}`);
    const dimensionInput = getElement(`dimension-${suffix}`);

    const substitutionTypeSelect = getElement(
        `substitution-type-${suffix}`
    );

    const substitutionIndexInput = getElement(
        `substitution-index-${suffix}`
    );

    const generateButton = getElement(`generate-${suffix}`);
    const clearButton = getElement(`clear-${suffix}`);
    const applyButton = getElement(`apply-substitution-${suffix}`);

    if (typeSelect) {
        typeSelect.addEventListener("change", () => {
            updateInputControls(slot);
        });
    }

    if (newsTypeSelect) {
        newsTypeSelect.addEventListener("change", () => {
            updateInputControls(slot);
        });
    }

    if (dimensionInput) {
        dimensionInput.addEventListener("input", () => {
            updateInputControls(slot);
        });
    }

    /*
     * Changing substitution settings automatically reapplies them
     * from the stored original, when a suitable NEWS matrix exists.
     */
    if (substitutionTypeSelect) {
        substitutionTypeSelect.addEventListener("change", () => {
            updateInputControls(slot);

            if (
                state.originals[slot] &&
                state.metadata[slot] &&
                state.metadata[slot].kind === "news"
            ) {
                applySubstitutionFromControls(slot);
            }
        });
    }

    if (substitutionIndexInput) {
        substitutionIndexInput.addEventListener("change", () => {
            if (
                state.originals[slot] &&
                state.metadata[slot] &&
                state.metadata[slot].kind === "news"
            ) {
                applySubstitutionFromControls(slot);
            }
        });
    }

    if (generateButton) {
        generateButton.addEventListener("click", () => {
            generateInputMatrix(slot);
        });
    }

    if (clearButton) {
        clearButton.addEventListener("click", () => {
            clearInputMatrix(slot);
        });
    }

    if (applyButton) {
        applyButton.addEventListener("click", () => {
            applySubstitutionFromControls(slot);
        });
    }
}


function bindCopyEvents() {
    const copyBToA = getElement("copy-b-to-a");
    const copyAToB = getElement("copy-a-to-b");

    const copyResultToAButton = getElement("copy-result-to-a");
    const copyResultToBButton = getElement("copy-result-to-b");

    if (copyBToA) {
        copyBToA.addEventListener("click", () => {
            copyMatrixToInput("B", "A");
        });
    }

    if (copyAToB) {
        copyAToB.addEventListener("click", () => {
            copyMatrixToInput("A", "B");
        });
    }

    if (copyResultToAButton) {
        copyResultToAButton.addEventListener("click", () => {
            copyResultToInput("A");
        });
    }

    if (copyResultToBButton) {
        copyResultToBButton.addEventListener("click", () => {
            copyResultToInput("B");
        });
    }
}


function bindOperationEvents() {
    const operationSelect = getElement("operation");
    const calculateButton = getElement("calculate");
    const clearResultButton = getElement("clear-result");
    const clearHistoryButton = getElement("clear-history");
    const copyResultButton = getElement("copy-result");
    const downloadResultButton = getElement("download-result");

    if (operationSelect) {
        operationSelect.addEventListener("change", () => {
            updateOperationControls();
        });
    }

    if (calculateButton) {
        calculateButton.addEventListener("click", () => {
            calculateOperation();
        });
    }

    if (clearResultButton) {
        clearResultButton.addEventListener("click", () => {
            clearResult();
        });
    }

    if (clearHistoryButton) {
        clearHistoryButton.addEventListener("click", () => {
            clearHistory();
        });
    }

    if (copyResultButton) {
        copyResultButton.addEventListener("click", () => {
            copyResultToClipboard();
        });
    }

    if (downloadResultButton) {
        downloadResultButton.addEventListener("click", () => {
            downloadResult();
        });
    }
}


/* =========================================================
   INITIALIZATION
   ========================================================= */

function initializeApplication() {
    bindInputEvents("A");
    bindInputEvents("B");

    bindCopyEvents();
    bindOperationEvents();

    updateInputControls("A");
    updateInputControls("B");
    updateOperationControls();

    renderInputMatrix("A");
    renderInputMatrix("B");

    clearResult();

    updateCopyButtonStates();

    showMessage(
        "NEWS Matrix Calculator is ready.",
        "info"
    );
}


if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeApplication,
        { once: true }
    );
} else {
    initializeApplication();
}

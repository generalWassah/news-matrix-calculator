// js/renderer.js
//
// Rendering utilities for the NEWS Matrix Calculator.
//
// Responsibilities:
//   - Render editable input matrices A and B.
//   - Render read-only matrices and column vectors.
//   - Render scalar results.
//   - Display matrix dimensions and descriptions.
//   - Format numerical values for display.
//
// This module handles presentation only. Matrix calculations are
// performed by matrix.js and NEWS matrix generation is handled by news.js.


/**
 * Format a number for display.
 *
 * @param {number|string} value
 * @returns {string}
 */
export function formatMatrixValue(value) {
    if (typeof value === "string" && value.trim() === "") {
        return "";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return String(value);
    }

    if (Object.is(number, -0) || Math.abs(number) < 1e-12) {
        return "0";
    }

    if (Number.isInteger(number)) {
        return String(number);
    }

    return Number(number.toPrecision(12)).toString();
}


/**
 * Validate that a value is a nonempty rectangular matrix.
 *
 * This is a rendering-level check. The matrix.js module remains
 * responsible for mathematical validation.
 *
 * @param {Array<Array<number|string>>} matrix
 * @returns {boolean}
 */
function isRenderableMatrix(matrix) {
    if (!Array.isArray(matrix) || matrix.length === 0) {
        return false;
    }

    if (!Array.isArray(matrix[0]) || matrix[0].length === 0) {
        return false;
    }

    const columnCount = matrix[0].length;

    return matrix.every(
        row => Array.isArray(row) && row.length === columnCount
    );
}


/**
 * Obtain the dimensions of a matrix.
 *
 * @param {Array<Array<unknown>>} matrix
 * @returns {{rows: number, columns: number}}
 */
export function getMatrixDimensions(matrix) {
    if (!isRenderableMatrix(matrix)) {
        throw new Error(
            "Cannot determine dimensions of an invalid matrix."
        );
    }

    return {
        rows: matrix.length,
        columns: matrix[0].length
    };
}


/**
 * Render a matrix using the CSS classes defined in styles.css.
 *
 * @param {HTMLElement|string} target - Container element or element ID.
 * @param {Array<Array<number|string>>} matrix - Matrix data.
 * @param {object} options - Rendering options.
 * @param {boolean} options.editable - Whether cells are editable.
 * @param {string} options.inputPrefix - Prefix used for input IDs.
 * @param {string} options.label - Accessible matrix label.
 * @param {Function|null} options.onCellChange - Cell-change callback.
 * @returns {HTMLElement} The rendered matrix container.
 */
export function renderMatrix(
    target,
    matrix,
    {
        editable = false,
        inputPrefix = "matrix",
        label = "Matrix",
        onCellChange = null
    } = {}
) {
    const container = resolveContainer(target);

    container.replaceChildren();

    if (!isRenderableMatrix(matrix)) {
        container.textContent = "No matrix to display.";
        return container;
    }

    const { rows, columns } = getMatrixDimensions(matrix);

    const wrapper = document.createElement("div");
    wrapper.className = "matrix-brackets";
    wrapper.setAttribute("role", "group");
    wrapper.setAttribute(
        "aria-label",
        `${label}, ${rows} rows by ${columns} columns`
    );

    const leftBracket = document.createElement("span");
    leftBracket.className = "matrix-bracket matrix-bracket-left";
    leftBracket.textContent = "[";
    leftBracket.setAttribute("aria-hidden", "true");

    const grid = document.createElement("div");
    grid.className = "matrix-grid";
    grid.style.gridTemplateColumns = `repeat(${columns}, minmax(48px, 1fr))`;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < columns; j++) {
            const cell = document.createElement("div");
            cell.className = "matrix-cell";

            if (editable) {
                const input = document.createElement("input");

                input.type = "number";
                input.step = "any";
                input.inputMode = "decimal";
                input.id = `${inputPrefix}-${i}-${j}`;
                input.value = formatMatrixValue(matrix[i][j]);
                input.setAttribute(
                    "aria-label",
                    `${label}, row ${i + 1}, column ${j + 1}`
                );

                input.addEventListener("change", event => {
                    const rawValue = event.currentTarget.value.trim();

                    if (rawValue === "") {
                        if (typeof onCellChange === "function") {
                            onCellChange({
                                row: i,
                                column: j,
                                value: null,
                                valid: false
                            });
                        }

                        return;
                    }

                    const value = Number(rawValue);
                    const valid = Number.isFinite(value);

                    if (typeof onCellChange === "function") {
                        onCellChange({
                            row: i,
                            column: j,
                            value: valid ? value : null,
                            valid
                        });
                    }
                });

                cell.appendChild(input);
            } else {
                const value = document.createElement("span");

                value.className = "matrix-value";
                value.textContent = formatMatrixValue(matrix[i][j]);
                value.setAttribute("role", "text");
                value.setAttribute(
                    "aria-label",
                    `Row ${i + 1}, column ${j + 1}: ` +
                    formatMatrixValue(matrix[i][j])
                );

                cell.appendChild(value);
            }

            grid.appendChild(cell);
        }
    }

    const rightBracket = document.createElement("span");
    rightBracket.className = "matrix-bracket matrix-bracket-right";
    rightBracket.textContent = "]";
    rightBracket.setAttribute("aria-hidden", "true");

    wrapper.append(leftBracket, grid, rightBracket);
    container.appendChild(wrapper);

    return container;
}


/**
 * Render an editable input matrix into a container.
 *
 * @param {HTMLElement|string} target
 * @param {Array<Array<number|string>>} matrix
 * @param {string} inputPrefix
 * @param {Function|null} onCellChange
 * @returns {HTMLElement}
 */
export function renderEditableMatrix(
    target,
    matrix,
    inputPrefix,
    onCellChange = null
) {
    return renderMatrix(target, matrix, {
        editable: true,
        inputPrefix,
        label: inputPrefix,
        onCellChange
    });
}


/**
 * Render a read-only matrix.
 *
 * @param {HTMLElement|string} target
 * @param {Array<Array<number|string>>} matrix
 * @param {string} label
 * @returns {HTMLElement}
 */
export function renderReadOnlyMatrix(
    target,
    matrix,
    label = "Matrix"
) {
    return renderMatrix(target, matrix, {
        editable: false,
        label
    });
}


/**
 * Render a scalar result.
 *
 * @param {HTMLElement|string} target
 * @param {number|string} value
 * @param {string} label
 * @returns {HTMLElement}
 */
export function renderScalar(target, value, label = "Scalar result") {
    const container = resolveContainer(target);

    container.replaceChildren();

    const scalar = document.createElement("div");
    scalar.className = "matrix-value scalar-result";
    scalar.setAttribute("role", "status");
    scalar.setAttribute("aria-label", label);
    scalar.textContent = formatMatrixValue(value);

    container.appendChild(scalar);

    return container;
}


/**
 * Render either a matrix or a scalar result.
 *
 * @param {HTMLElement|string} target
 * @param {Array<Array<number|string>>|number|string} result
 * @param {string} label
 * @returns {HTMLElement}
 */
export function renderResult(target, result, label = "Result") {
    if (Array.isArray(result)) {
        return renderReadOnlyMatrix(target, result, label);
    }

    if (
        typeof result === "number" ||
        typeof result === "string"
    ) {
        return renderScalar(target, result, label);
    }

    const container = resolveContainer(target);

    container.replaceChildren();
    container.textContent = "No result to display.";

    return container;
}


/**
 * Display matrix information in a separate information element.
 *
 * @param {HTMLElement|string} target
 * @param {Array<Array<unknown>>} matrix
 * @param {string} label
 * @param {object} options
 * @param {string|null} options.type
 * @param {string|null} options.newsType
 * @param {string|null} options.substitution
 * @returns {HTMLElement}
 */
export function renderMatrixInformation(
    target,
    matrix,
    label,
    {
        type = null,
        newsType = null,
        substitution = null
    } = {}
) {
    const container = resolveContainer(target);

    if (!isRenderableMatrix(matrix)) {
        container.textContent = `${label}: no matrix generated.`;
        return container;
    }

    const { rows, columns } = getMatrixDimensions(matrix);
    const details = [`${rows} × ${columns}`];

    if (type) {
        details.push(type);
    }

    if (newsType) {
        details.push(`${newsType.toUpperCase()} NEWS`);
    }

    if (substitution && substitution !== "none") {
        details.push(`${substitution} substitution`);
    }

    container.textContent = `${label}: ${details.join(" · ")}`;

    return container;
}


/**
 * Render a history entry.
 *
 * @param {HTMLElement|string} target
 * @param {object} entry
 * @param {string} entry.operation
 * @param {string} entry.expression
 * @param {string} entry.summary
 * @returns {HTMLElement}
 */
export function renderHistoryEntry(
    target,
    {
        operation,
        expression,
        summary
    }
) {
    const container = resolveContainer(target);

    const item = document.createElement("div");
    item.className = "history-entry";

    const heading = document.createElement("strong");
    heading.className = "history-operation";
    heading.textContent = operation || "Operation";

    const expressionElement = document.createElement("div");
    expressionElement.className = "history-expression";
    expressionElement.textContent = expression || "";

    const summaryElement = document.createElement("div");
    summaryElement.className = "history-summary";
    summaryElement.textContent = summary || "";

    item.append(heading, expressionElement, summaryElement);

    container.prepend(item);

    return item;
}


/**
 * Clear the history display.
 *
 * @param {HTMLElement|string} target
 */
export function clearHistoryDisplay(target) {
    resolveContainer(target).replaceChildren();
}


/**
 * Display an application message.
 *
 * @param {HTMLElement|string} target
 * @param {string} message
 * @param {"info"|"success"|"warning"|"error"} type
 */
export function renderMessage(target, message, type = "info") {
    const container = resolveContainer(target);

    container.textContent = message;
    container.className = `app-message message-${type}`;
    container.setAttribute("role", type === "error" ? "alert" : "status");
}


/**
 * Resolve a container element or its ID.
 *
 * @param {HTMLElement|string} target
 * @returns {HTMLElement}
 */
function resolveContainer(target) {
    const container = typeof target === "string"
        ? document.getElementById(target)
        : target;

    if (!(container instanceof HTMLElement)) {
        throw new Error(
            `The rendering container "${String(target)}" was not found.`
        );
    }

    return container;
}
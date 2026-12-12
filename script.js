const get = id => document.getElementById(id);
const format = n => Number(n.toFixed(6)).toString();

function run(resultId, calculation) {
    try {
        get(resultId).textContent = calculation();
    } catch (error) {
        get(resultId).textContent = error.message;
    }
}

function number(id) {
    const value = get(id).value.trim();

    if (value === "" || !Number.isFinite(Number(value))) {
        throw new Error("Please enter a valid number.");
    }

    return Number(value);
}

function point(id) {
    const values = get(id).value.trim()
        .split(/[\s,]+/).filter(Boolean).map(Number);

    if (values.length !== 2 ||
        values.some(v => !Number.isFinite(v))) {
        throw new Error("Enter two valid coordinates.");
    }

    return values;
}

function matrix(id) {
    const text = get(id).value.trim();

    if (!text) {
        throw new Error("Enter a matrix.");
    }

    const rows = text.split(/\n+/).map(row =>
        row.trim().split(/[\s,]+/).map(Number)
    );

    if (rows.length > 5 || rows[0].length > 5 ||
        rows.some(row => row.length !== rows[0].length ||
        row.some(v => !Number.isFinite(v)))) {
        throw new Error("Enter a valid matrix up to 5 × 5.");
    }

    return rows;
}

// 1. Matrix Multiplication

function calculateMatrix() {
    run("matrixResult", () => {
        const A = matrix("matrixA");
        const B = matrix("matrixB");

        if (A[0].length !== B.length) {
            throw new Error("Matrix dimensions are incompatible.");
        }

        const C = A.map(row =>
            B[0].map((_, j) =>
                row.reduce((sum, value, k) =>
                    sum + value * B[k][j], 0)
            )
        );

        return "Result Matrix:\n" +
            C.map(row => row.map(format).join("    ")).join("\n");
    });
}

// 2. Coordinate Transformation

function transformCoordinates() {
    run("transformResult", () => {
        const [x1, y1] = point("source1");
        const [x2, y2] = point("source2");
        const [X1, Y1] = point("target1");
        const [X2, Y2] = point("target2");
        const [x, y] = point("newPoint");

        const dx = x2 - x1;
        const dy = y2 - y1;
        const dX = X2 - X1;
        const dY = Y2 - Y1;

        const denominator = dx * dx + dy * dy;

        if (denominator === 0 || (dX === 0 && dY === 0)) {
            throw new Error("Common points must be distinct.");
        }

        const a = (dx * dX + dy * dY) / denominator;
        const b = (dx * dY - dy * dX) / denominator;

        const tx = X1 - a * x1 + b * y1;
        const ty = Y1 - b * x1 - a * y1;

        const X = tx + a * x - b * y;
        const Y = ty + b * x + a * y;

        const scale = Math.hypot(a, b);
        const rotation = Math.atan2(b, a) * 180 / Math.PI;

        return "Transformed X: " + format(X) +
            "\nTransformed Y: " + format(Y) +
            "\nScale: " + format(scale) +
            "\nRotation: " + format(rotation) + "°";
    });
}

// 3A. Direct Surveying Calculation

function directCalculation() {
    run("directResult", () => {
        const [x, y] = point("pointA");
        const distance = number("distance");
        const azimuth = number("azimuth") * Math.PI / 180;

        if (distance < 0) {
            throw new Error("Distance cannot be negative.");
        }

        const X = x + distance * Math.cos(azimuth);
        const Y = y + distance * Math.sin(azimuth);

        return "Point B\nX: " + format(X) +
            "\nY: " + format(Y);
    });
}

// 3B. Inverse Surveying Calculation

function inverseCalculation() {
    run("inverseResult", () => {
        const [x1, y1] = point("inverseA");
        const [x2, y2] = point("inverseB");

        const dx = x2 - x1;
        const dy = y2 - y1;
        const distance = Math.hypot(dx, dy);

        if (distance === 0) {
            return "Distance: 0 m\nAzimuth: Undefined";
        }

        const azimuth =
            (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;

        return "Distance: " + format(distance) + " m" +
            "\nAzimuth: " + format(azimuth) + "°" +
            "\nAzimuth in grad: " + format(azimuth * 10 / 9);
    });
}

// 4. Trigonometric Calculations

function calculateTrig() {
    try {
        let html = `<table>
            <tr>
                <th>Unit</th>
                <th>Angle</th>
                <th>Sin</th>
                <th>Cos</th>
                <th>Tan</th>
            </tr>`;

        for (let i = 1; i <= 4; i++) {
            const degree = number("angle" + i);
            const grad = degree * 10 / 9;

            const values = [
                ["Degree", degree, degree * Math.PI / 180],
                ["Grad", grad, grad * Math.PI / 200]
            ];

            for (const [unit, angle, rad] of values) {
                const sin = Math.sin(rad);
                const cos = Math.cos(rad);
                const tan = Math.abs(cos) < 1e-12
                    ? "Undefined" : format(Math.tan(rad));

                html += `<tr>
                    <td>${unit}</td>
                    <td>${format(angle)}</td>
                    <td>${format(sin)}</td>
                    <td>${format(cos)}</td>
                    <td>${tan}</td>
                </tr>`;
            }
        }

        get("trigResult").innerHTML = html + "</table>";

    } catch (error) {
        get("trigResult").textContent = error.message;
    }
}
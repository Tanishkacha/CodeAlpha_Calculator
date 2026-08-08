const display = document.getElementById("display");
const history = document.getElementById("history");
const buttons = document.querySelectorAll("button");

let expression = "";
let justCalculated = false;

function updateDisplay(value = expression || "0") {
    display.textContent = value;
}

function isOperator(char) {
    return ["+", "-", "×", "÷"].includes(char);
}

function appendValue(value) {
    if (justCalculated && !isOperator(value)) {
        expression = "";
        history.textContent = "";
        justCalculated = false;
    }

    if (value === ".") {
        const currentNumber = expression.split(/[+\-×÷]/).pop();
        if (currentNumber.includes(".")) return;
        if (currentNumber === "") expression += "0";
    }

    if (isOperator(value)) {
        if (expression === "") {
            if (value === "-") expression = "-";
            else return;
        } else if (isOperator(expression.slice(-1))) {
            expression = expression.slice(0, -1) + value;
        }
    }

    expression += value;
    updateDisplay();
}

function calculate() {
    if (!expression || isOperator(expression.slice(-1))) return;

    try {
        const safeExpression = expression
            .replace(/×/g, "*")
            .replace(/÷/g, "/");

        // Arithmetic is evaluated only after the expression has been
        // constructed from calculator buttons / validated keyboard input.
        const result = Function('"use strict"; return (' + safeExpression + ')')();

        if (!Number.isFinite(result)) {
            throw new Error("Invalid result");
        }

        const rounded = Number.isInteger(result)
            ? result
            : Number(result.toFixed(10));

        history.textContent = expression + " =";
        expression = String(rounded);
        updateDisplay();
        justCalculated = true;
    } catch {
        display.textContent = "Error";
        expression = "";
        justCalculated = true;
    }
}

function clearCalculator() {
    expression = "";
    history.textContent = "";
    justCalculated = false;
    updateDisplay();
}

function backspace() {
    if (justCalculated) {
        clearCalculator();
        return;
    }
    expression = expression.slice(0, -1);
    updateDisplay();
}

function percent() {
    if (!expression) return;

    const match = expression.match(/(\d*\.?\d+)$/);
    if (!match) return;

    const number = parseFloat(match[1]);
    const percentage = number / 100;

    expression =
        expression.slice(0, match.index) + String(percentage);

    updateDisplay();
}

buttons.forEach(button => {
    button.addEventListener("click", () => {
        const value = button.dataset.value;
        const action = button.dataset.action;

        if (value !== undefined) appendValue(value);

        if (action === "clear") clearCalculator();
        if (action === "backspace") backspace();
        if (action === "percent") percent();
        if (action === "equals") calculate();
    });
});

document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) appendValue(key);
    else if (key === "+") appendValue("+");
    else if (key === "-") appendValue("-");
    else if (key === "*") appendValue("×");
    else if (key === "/") {
        event.preventDefault();
        appendValue("÷");
    }
    else if (key === "%") percent();
    else if (key === "Enter" || key === "=") calculate();
    else if (key === "Backspace") backspace();
    else if (key === "Escape") clearCalculator();
});

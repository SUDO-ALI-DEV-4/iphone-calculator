
const currentDisplay = document.getElementById("current");
const previousDisplay = document.getElementById("previous");
const buttons = document.querySelector(".buttons");

let currentInput = "0";
let previousInput = "";
let operator = null;
let waitingForOperand = false;

function updateDisplay() {
    currentDisplay.textContent = currentInput;

    previousDisplay.textContent =
        previousInput && operator
            ? `${previousInput} ${operator}`
            : "";

    document.querySelectorAll(".operator").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.operator === operator && waitingForOperand
        );
    });
}

function inputNumber(number) {
    if (currentInput === "Error") {
        currentInput = number;
        waitingForOperand = false;
    } else if (waitingForOperand) {
        currentInput = number;
        waitingForOperand = false;
    } else {
        currentInput = currentInput === "0"
            ? number
            : currentInput + number;
    }

    updateDisplay();
}

function inputDecimal() {
    if (currentInput === "Error") {
        currentInput = "0";
    }

    if (waitingForOperand) {
        currentInput = "0.";
        waitingForOperand = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

function calculate(a, b, op) {
    switch (op) {
        case "+":
            return a + b;

        case "−":
            return a - b;

        case "×":
            return a * b;

        case "÷":
            return b === 0 ? null : a / b;

        default:
            return b;
    }
}

function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return String(Number(number.toPrecision(12)));
}

function chooseOperator(nextOperator) {
    if (currentInput === "Error") return;

    const inputValue = Number(currentInput);

    if (operator && !waitingForOperand) {
        const result = calculate(
            Number(previousInput),
            inputValue,
            operator
        );

        if (result === null) {
            currentInput = "Error";
            previousInput = "";
            operator = null;
            waitingForOperand = true;
            updateDisplay();
            return;
        }

        currentInput = formatResult(result);
    }

    previousInput = currentInput;
    operator = nextOperator;
    waitingForOperand = true;

    updateDisplay();
}

function showResult() {
    if (!operator || waitingForOperand) return;

    const result = calculate(
        Number(previousInput),
        Number(currentInput),
        operator
    );

    currentInput = result === null
        ? "Error"
        : formatResult(result);

    previousInput = "";
    operator = null;
    waitingForOperand = true;

    updateDisplay();
}

function clearCalculator() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    waitingForOperand = false;

    updateDisplay();
}

function toggleSign() {
    if (currentInput === "Error" || Number(currentInput) === 0) return;

    currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;

    updateDisplay();
}

function calculatePercentage() {
    if (currentInput === "Error") return;

    currentInput = formatResult(Number(currentInput) / 100);
    waitingForOperand = false;

    updateDisplay();
}

function deleteLastDigit() {
    if (currentInput === "Error" || waitingForOperand) return;

    currentInput = currentInput.length > 1
        ? currentInput.slice(0, -1)
        : "0";

    if (currentInput === "-") currentInput = "0";

    updateDisplay();
}

// Handle all calculator buttons
buttons.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) return;

    if (button.dataset.number !== undefined) {
        inputNumber(button.dataset.number);
    } else if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    } else {
        switch (button.dataset.action) {
            case "clear":
                clearCalculator();
                break;

            case "sign":
                toggleSign();
                break;

            case "percent":
                calculatePercentage();
                break;

            case "decimal":
                inputDecimal();
                break;

            case "equals":
                showResult();
                break;

            case "delete":
                deleteLastDigit();
                break;
        }
    }
});

// Keyboard support
document.addEventListener("keydown", (event) => {
    if (/^[0-9]$/.test(event.key)) {
        inputNumber(event.key);
    } else if (event.key === ".") {
        inputDecimal();
    } else if (event.key === "+") {
        chooseOperator("+");
    } else if (event.key === "-") {
        chooseOperator("−");
    } else if (event.key === "*") {
        chooseOperator("×");
    } else if (event.key === "/") {
        event.preventDefault();
        chooseOperator("÷");
    } else if (event.key === "Enter" || event.key === "=") {
        showResult();
    } else if (event.key === "Escape") {
        clearCalculator();
    } else if (event.key === "Backspace") {
        deleteLastDigit();
    } else if (event.key === "%") {
        calculatePercentage();
    }
});

updateDisplay();

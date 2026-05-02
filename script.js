const display = document.querySelector(".calculator-display")
const keypad = document.querySelector(".calculator-keypad")
const historyList = document.getElementById("history-list")
const clearHistoryBtn = document.getElementById("clear-history")

if (!display) {
    throw new Error("No se encontró el display de la calculadora")
}

if (!keypad) {
    throw new Error("No se encontró el keypad de la calculadora")
}

const calculatorState = {
    currentValue: "0",
    previousValue: null,
    operator: null
}

let historyData = JSON.parse(localStorage.getItem("calculatorHistory")) || []

function saveHistory() {
    localStorage.setItem("calculatorHistory", JSON.stringify(historyData))
}

function renderHistory() {
    if (!historyList) return;
    historyList.innerHTML = "";
    
    // Usamos slice().reverse() para mostrar los más recientes arriba
    historyData.slice().reverse().forEach((item, index) => {
        const li = document.createElement("li");
        li.classList.add("history-item");
        // Ajustamos el index al original del array
        const originalIndex = historyData.length - 1 - index;
        li.dataset.index = originalIndex;
        
        li.innerHTML = `
            <span class="history-operation">${item.previous} ${item.operator} ${item.current} =</span>
            <span class="history-result">${item.result}</span>
        `;
        historyList.appendChild(li);
    });
}

function addHistoryItem(previous, current, operator, result) {
    historyData.push({ previous, current, operator, result });
    saveHistory();
    renderHistory();
}

if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
        historyData = [];
        saveHistory();
        renderHistory();
    });
}

if (historyList) {
    historyList.addEventListener("click", (event) => {
        const item = event.target.closest(".history-item");
        if (!item) return;
        
        const index = item.dataset.index;
        const historyItem = historyData[index];
        
        if (historyItem) {
            calculatorState.currentValue = historyItem.result;
            calculatorState.previousValue = null;
            calculatorState.operator = null;
            renderDisplay();
        }
    });
}

// Inicializar el renderizado del historial
renderHistory();

const buttons = [
    { label: "7", type: "number" },
    { label: "8", type: "number" },
    { label: "9", type: "number" },
    { label: "/", type: "operator" },
    { label: "4", type: "number" },
    { label: "5", type: "number" },
    { label: "6", type: "number" },
    { label: "*", type: "operator" },
    { label: "1", type: "number" },
    { label: "2", type: "number" },
    { label: "3", type: "number" },
    { label: "-", type: "operator" },
    { label: "0", type: "number" },
    { label: "C", type: "clear" },
    { label: "=", type: "equals" },
    { label: "+", type: "operator" }
]

function renderDisplay() {
    display.textContent = calculatorState.currentValue
}

function createButton() {
    const button = document.createElement("button")
    return button
}

buttons.forEach(function (buttonConfig) {
    const button = createButton()

    button.textContent = buttonConfig.label
    button.dataset.type = buttonConfig.type
    button.dataset.value = buttonConfig.label
    button.classList.add("calculator-button")

    if (buttonConfig.type === "operator") {
        button.classList.add("operator")
    }

    keypad.append(button)
})

function handleNumber(value) {
    if (calculatorState.currentValue === "0") {
        calculatorState.currentValue = value
        return
    }

    calculatorState.currentValue += value
}

function handleOperator(operator) {
    calculatorState.previousValue = calculatorState.currentValue
    calculatorState.operator = operator
    calculatorState.currentValue = "0"
}

function clearCalculator() {
    calculatorState.currentValue = "0"
    calculatorState.previousValue = null
    calculatorState.operator = null
}

function calculateResult() {
    if (calculatorState.previousValue === null || calculatorState.operator === null) {
        return
    }

    const previous = Number(calculatorState.previousValue)
    const current = Number(calculatorState.currentValue)
    let result = 0

    if (calculatorState.operator === "+") {
        result = previous + current
    }

    if (calculatorState.operator === "-") {
        result = previous - current
    }

    if (calculatorState.operator === "*") {
        result = previous * current
    }

    if (calculatorState.operator === "/") {
        result = previous / current
    }

    addHistoryItem(calculatorState.previousValue, calculatorState.currentValue, calculatorState.operator, String(result))

    calculatorState.currentValue = String(result)
    calculatorState.previousValue = null
    calculatorState.operator = null
}

function buttonPress(event) {
    const button = event.target.closest("button")

    if (!button) {
        return
    }

    const type = button.dataset.type
    const value = button.dataset.value

    console.log("Button clicked:", type, value)

    if (type === "number") {
        handleNumber(value)
    }

    if (type === "operator") {
        handleOperator(value)
    }

    if (type === "clear") {
        clearCalculator()
    }

    if (type === "equals") {
        calculateResult()
    }

    renderDisplay()
}

keypad.addEventListener("click", buttonPress)
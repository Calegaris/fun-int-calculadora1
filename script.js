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
    currentInput: "0",
    expression: []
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
        
        const operationText = item.operation || `${item.previous} ${item.operator} ${item.current}`;
        li.innerHTML = `
            <span class="history-operation">${operationText} =</span>
            <span class="history-result">${item.result}</span>
        `;
        historyList.appendChild(li);
    });
}

function addHistoryItem(operationText, result) {
    historyData.push({ operation: operationText, result: result });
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
            calculatorState.currentInput = historyItem.result;
            calculatorState.expression = [];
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
    if (calculatorState.expression.length === 0) {
        display.textContent = calculatorState.currentInput
    } else {
        display.textContent = calculatorState.expression.join(" ") + " " + calculatorState.currentInput
    }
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
    if (calculatorState.currentInput === "0") {
        calculatorState.currentInput = value
        return
    }

    calculatorState.currentInput += value
}

function handleOperator(operator) {
    if (calculatorState.currentInput === "" && calculatorState.expression.length > 0) {
        calculatorState.expression[calculatorState.expression.length - 1] = operator
        return
    }
    
    if (calculatorState.currentInput !== "") {
        calculatorState.expression.push(calculatorState.currentInput)
        calculatorState.expression.push(operator)
        calculatorState.currentInput = ""
    }
}

function clearCalculator() {
    calculatorState.currentInput = "0"
    calculatorState.expression = []
}

function calculateResult() {
    if (calculatorState.expression.length === 0) return

    if (calculatorState.currentInput !== "") {
        calculatorState.expression.push(calculatorState.currentInput)
    } else {
        calculatorState.expression.pop()
    }

    const expressionString = calculatorState.expression.join(" ")
    let result = 0
    
    try {
        result = new Function('return ' + expressionString)()
        if (!Number.isInteger(result)) {
            result = Math.round(result * 100000000) / 100000000
        }
    } catch (e) {
        result = "Error"
    }

    addHistoryItem(expressionString, String(result))

    calculatorState.currentInput = String(result)
    calculatorState.expression = []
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
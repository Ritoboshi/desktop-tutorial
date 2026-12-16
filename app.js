(function () {
  "use strict";

  const engine = window.CalculatorEngine;
  const themeButton = document.querySelector("#theme-toggle");
  const themeKey = "light-calc-theme";

  function setTheme(dark) {
    document.documentElement.classList.toggle("dark", dark);
    themeButton.textContent = dark ? "☀ 浅色模式" : "☾ 深色模式";
    themeButton.setAttribute("aria-label", dark ? "切换到浅色模式" : "切换到深色模式");
  }

  try {
    setTheme(localStorage.getItem(themeKey) === "dark");
  } catch {
    setTheme(false);
  }
  themeButton.addEventListener("click", () => {
    const dark = !document.documentElement.classList.contains("dark");
    setTheme(dark);
    try {
      localStorage.setItem(themeKey, dark ? "dark" : "light");
    } catch {
      return;
    }
  });
  const STORAGE_KEY = "light-calc-history-v1";
  const MAX_HISTORY_ITEMS = 8;

  const display = document.querySelector("#display");
  const expression = document.querySelector("#expression");
  const keypad = document.querySelector("#keypad");
  const historyList = document.querySelector("#history-list");
  const historyEmpty = document.querySelector("#history-empty");
  const clearHistoryButton = document.querySelector("#clear-history");
  const operatorButtons = Array.from(document.querySelectorAll("[data-action='operator']"));

  let state = engine.initialState();
  let history = loadHistory();

  function loadHistory() {
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(stored) ? stored.slice(0, MAX_HISTORY_ITEMS) : [];
    } catch (error) {
      return [];
    }
  }

  function saveHistory() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      // The calculator still works when browser storage is unavailable.
    }
  }

  function renderHistory() {
    historyList.replaceChildren();
    historyEmpty.hidden = history.length > 0;
    historyList.classList.toggle("is-visible", history.length > 0);

    history.forEach((item) => {
      const listItem = document.createElement("li");
      const calculation = document.createElement("p");
      const result = document.createElement("strong");

      listItem.className = "history-item";
      calculation.textContent = item.expression;
      result.textContent = `= ${item.result}`;
      listItem.append(calculation, result);
      historyList.append(listItem);
    });
  }

  function render() {
    display.textContent = engine.formatNumber(state.current);
    expression.textContent = state.expression;

    const clearButton = keypad.querySelector("[data-action='clear']");
    clearButton.textContent =
      !state.error && state.current === "0" && state.previous === null ? "AC" : "C";

    operatorButtons.forEach((button) => {
      const active = state.waitingForOperand && state.operator === button.dataset.value;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function applyAction(action, value) {
    switch (action) {
      case "digit":
        state = engine.inputDigit(state, value);
        break;
      case "decimal":
        state = engine.inputDecimal(state);
        break;
      case "sign":
        state = engine.toggleSign(state);
        break;
      case "percent":
        state = engine.percent(state);
        break;
      case "backspace":
        state = engine.backspace(state);
        break;
      case "clear":
        state = engine.initialState();
        break;
      case "operator":
        state = engine.chooseOperator(state, value);
        break;
      case "equals":
        state = engine.calculate(state);
        if (state.lastCalculation) {
          history = [state.lastCalculation, ...history].slice(0, MAX_HISTORY_ITEMS);
          saveHistory();
          renderHistory();
        }
        break;
      default:
        return;
    }

    render();
  }

  keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    applyAction(button.dataset.action, button.dataset.value);
  });

  clearHistoryButton.addEventListener("click", () => {
    history = [];
    saveHistory();
    renderHistory();
  });

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey ||
        (event.key === "Enter" && event.target === themeButton)) {
      return;
    }

    const key = event.key;
    let handled = true;

    if (/^\d$/.test(key)) {
      applyAction("digit", key);
    } else if (key === "." || key === ",") {
      applyAction("decimal");
    } else if (["+", "-", "*", "/"].includes(key)) {
      applyAction("operator", key);
    } else if (key === "Enter" || key === "=") {
      applyAction("equals");
    } else if (key === "Backspace") {
      applyAction("backspace");
    } else if (key === "Escape" || key === "Delete") {
      applyAction("clear");
    } else if (key === "%") {
      applyAction("percent");
    } else {
      handled = false;
    }

    if (handled) {
      event.preventDefault();
    }
  });

  renderHistory();
  render();
})();

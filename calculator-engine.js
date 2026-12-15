(function (root, factory) {
  const engine = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = engine;
  }

  root.CalculatorEngine = engine;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_INPUT_DIGITS = 12;
  const OPERATOR_SYMBOLS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
  };

  function initialState() {
    return {
      current: "0",
      previous: null,
      operator: null,
      waitingForOperand: false,
      expression: "准备计算",
      justCalculated: false,
      error: false,
    };
  }

  function normalize(value) {
    if (!Number.isFinite(value)) {
      return null;
    }

    const rounded = Number.parseFloat(value.toPrecision(12));
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === "错误") {
      return "错误";
    }

    const number = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(number)) {
      return "错误";
    }

    const normalized = normalize(number);
    const absolute = Math.abs(normalized);

    if (absolute >= 1e12 || (absolute > 0 && absolute < 1e-9)) {
      return normalized
        .toExponential(8)
        .replace(/(\.\d*?[1-9])0+e/, "$1e")
        .replace(/\.0+e/, "e");
    }

    const raw = String(normalized);
    const [integerPart, decimalPart] = raw.split(".");
    const sign = integerPart.startsWith("-") ? "-" : "";
    const digits = sign ? integerPart.slice(1) : integerPart;
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    return `${sign}${grouped}${decimalPart === undefined ? "" : `.${decimalPart}`}`;
  }

  function countDigits(text) {
    return text.replace(/[^0-9]/g, "").length;
  }

  function inputDigit(state, digit) {
    if (!/^\d$/.test(digit)) {
      return state;
    }

    const next = { ...state };

    if (next.error || next.justCalculated) {
      return {
        ...initialState(),
        current: digit,
        expression: "准备计算",
      };
    }

    if (next.waitingForOperand) {
      next.current = digit;
      next.waitingForOperand = false;
      return next;
    }

    if (countDigits(next.current) >= MAX_INPUT_DIGITS) {
      return next;
    }

    next.current = next.current === "0" ? digit : `${next.current}${digit}`;
    return next;
  }

  function inputDecimal(state) {
    const next = { ...state };

    if (next.error || next.justCalculated) {
      return {
        ...initialState(),
        current: "0.",
        expression: "准备计算",
      };
    }

    if (next.waitingForOperand) {
      next.current = "0.";
      next.waitingForOperand = false;
      return next;
    }

    if (!next.current.includes(".")) {
      next.current = `${next.current}.`;
    }

    return next;
  }

  function toggleSign(state) {
    const next = { ...state };

    if (next.error || next.current === "0") {
      return next;
    }

    next.current = next.current.startsWith("-")
      ? next.current.slice(1)
      : `-${next.current}`;
    next.justCalculated = false;
    return next;
  }

  function percent(state) {
    const next = { ...state };

    if (next.error) {
      return initialState();
    }

    next.current = String(normalize(Number(next.current) / 100));
    next.waitingForOperand = false;
    next.justCalculated = false;
    return next;
  }

  function backspace(state) {
    const next = { ...state };

    if (next.error) {
      return initialState();
    }

    if (next.justCalculated || next.waitingForOperand) {
      return {
        ...initialState(),
        previous: next.previous,
        operator: next.operator,
        waitingForOperand: next.waitingForOperand,
        expression: next.expression,
      };
    }

    if (next.current.length <= 1 || (next.current.startsWith("-") && next.current.length === 2)) {
      next.current = "0";
    } else {
      next.current = next.current.slice(0, -1);
    }

    return next;
  }

  function performOperation(left, operator, right) {
    let result;

    switch (operator) {
      case "+":
        result = left + right;
        break;
      case "-":
        result = left - right;
        break;
      case "*":
        result = left * right;
        break;
      case "/":
        if (right === 0) {
          return null;
        }
        result = left / right;
        break;
      default:
        return right;
    }

    return normalize(result);
  }

  function chooseOperator(state, operator) {
    if (!Object.prototype.hasOwnProperty.call(OPERATOR_SYMBOLS, operator)) {
      return state;
    }

    if (state.error) {
      return initialState();
    }

    const next = { ...state };

    if (next.operator && next.waitingForOperand) {
      next.operator = operator;
      next.expression = `${formatNumber(next.previous)} ${OPERATOR_SYMBOLS[operator]}`;
      return next;
    }

    if (next.operator && next.previous !== null) {
      const result = performOperation(
        Number(next.previous),
        next.operator,
        Number(next.current),
      );

      if (result === null) {
        return divisionByZeroState();
      }

      next.current = String(result);
      next.previous = String(result);
    } else {
      next.previous = next.current;
    }

    next.operator = operator;
    next.waitingForOperand = true;
    next.justCalculated = false;
    next.expression = `${formatNumber(next.previous)} ${OPERATOR_SYMBOLS[operator]}`;
    return next;
  }

  function divisionByZeroState() {
    return {
      ...initialState(),
      current: "错误",
      expression: "除数不能为 0",
      error: true,
    };
  }

  function calculate(state) {
    if (state.error) {
      return initialState();
    }

    if (!state.operator || state.previous === null) {
      return {
        ...state,
        expression: `${formatNumber(state.current)} =`,
        justCalculated: true,
        waitingForOperand: false,
      };
    }

    const left = Number(state.previous);
    const right = Number(state.current);
    const result = performOperation(left, state.operator, right);

    if (result === null) {
      return divisionByZeroState();
    }

    const record = {
      expression: `${formatNumber(left)} ${OPERATOR_SYMBOLS[state.operator]} ${formatNumber(right)}`,
      result: formatNumber(result),
    };

    return {
      ...initialState(),
      current: String(result),
      expression: `${record.expression} =`,
      justCalculated: true,
      lastCalculation: record,
    };
  }

  return {
    OPERATOR_SYMBOLS,
    backspace,
    calculate,
    chooseOperator,
    formatNumber,
    initialState,
    inputDecimal,
    inputDigit,
    percent,
    toggleSign,
  };
});

"use strict";

const assert = require("node:assert/strict");
const engine = require("../calculator-engine.js");

function inputDigits(state, digits) {
  return Array.from(digits).reduce(
    (current, digit) => engine.inputDigit(current, digit),
    state,
  );
}

const tests = [
  {
    name: "adds two numbers",
    run() {
      let state = inputDigits(engine.initialState(), "12");
      state = engine.chooseOperator(state, "+");
      state = inputDigits(state, "8");
      state = engine.calculate(state);
      assert.equal(state.current, "20");
      assert.equal(state.lastCalculation.expression, "12 + 8");
    },
  },
  {
    name: "evaluates a chained expression from left to right",
    run() {
      let state = inputDigits(engine.initialState(), "9");
      state = engine.chooseOperator(state, "-");
      state = inputDigits(state, "4");
      state = engine.chooseOperator(state, "*");
      assert.equal(state.current, "5");
      state = inputDigits(state, "3");
      state = engine.calculate(state);
      assert.equal(state.current, "15");
    },
  },
  {
    name: "formats large results with separators",
    run() {
      let state = inputDigits(engine.initialState(), "999999");
      state = engine.chooseOperator(state, "*");
      state = inputDigits(state, "999999");
      state = engine.calculate(state);
      assert.equal(engine.formatNumber(state.current), "999,998,000,001");
    },
  },
  {
    name: "handles division by zero",
    run() {
      let state = inputDigits(engine.initialState(), "8");
      state = engine.chooseOperator(state, "/");
      state = inputDigits(state, "0");
      state = engine.calculate(state);
      assert.equal(state.error, true);
      assert.equal(state.current, "错误");
    },
  },
  {
    name: "supports decimals and percentages",
    run() {
      let state = inputDigits(engine.initialState(), "2");
      state = engine.inputDecimal(state);
      state = inputDigits(state, "5");
      state = engine.percent(state);
      assert.equal(state.current, "0.025");
    },
  },
  {
    name: "replaces a pending operator",
    run() {
      let state = inputDigits(engine.initialState(), "7");
      state = engine.chooseOperator(state, "+");
      state = engine.chooseOperator(state, "/");
      assert.equal(state.operator, "/");
      assert.equal(state.previous, "7");
    },
  },
  {
    name: "normalizes floating-point noise",
    run() {
      let state = inputDigits(engine.initialState(), "0");
      state = engine.inputDecimal(state);
      state = inputDigits(state, "1");
      state = engine.chooseOperator(state, "+");
      state = engine.inputDigit(state, "0");
      state = engine.inputDecimal(state);
      state = inputDigits(state, "2");
      state = engine.calculate(state);
      assert.equal(state.current, "0.3");
    },
  },
  {
    name: "continues calculating from the previous result",
    run() {
      let state = inputDigits(engine.initialState(), "6");
      state = engine.chooseOperator(state, "*");
      state = inputDigits(state, "7");
      state = engine.calculate(state);
      state = engine.chooseOperator(state, "+");
      state = inputDigits(state, "8");
      state = engine.calculate(state);
      assert.equal(state.current, "50");
    },
  },
];

let passed = 0;

for (const test of tests) {
  try {
    test.run();
    passed += 1;
    console.log(`PASS ${test.name}`);
  } catch (error) {
    console.error(`FAIL ${test.name}`);
    throw error;
  }
}

console.log(`\n${passed}/${tests.length} tests passed`);

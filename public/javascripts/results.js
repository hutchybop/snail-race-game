(() => {
  // Returns calculator script for views/results.ejs.
  const calculator = document.getElementById("returnsCalculator");
  if (!calculator) return;

  const stakeInput = document.getElementById("returnsStake");
  const calculateBtn = document.getElementById("returnsCalculateBtn");
  const outputBox = document.getElementById("returnsOutputBox");
  const returnsAmountEl = document.getElementById("returnsAmount");
  const oddsTypeSelect = document.getElementById("returnsOddsType");

  const startingOdds = Number(calculator.dataset.startingOdds);
  const currentOddsRaw = calculator.dataset.currentOdds;
  const currentOdds = Number(currentOddsRaw);
  const hasDifferentCurrentOdds =
    calculator.dataset.hasDifferentCurrentOdds === "true" &&
    currentOddsRaw !== "" &&
    Number.isFinite(currentOdds);

  // Use current odds only when the page provided a valid second odds value.
  const getSelectedOdds = () => {
    if (hasDifferentCurrentOdds && oddsTypeSelect && oddsTypeSelect.value === "current") {
      return currentOdds;
    }
    return startingOdds;
  };

  const toCurrency = (value) => `£${value.toFixed(2)}`;

  // Returns = stake + (stake * decimal odds), then rounded to nearest £1.
  const calculateReturns = () => {
    const stake = Number(stakeInput.value);
    const odds = getSelectedOdds();

    if (!Number.isFinite(stake) || stake <= 0 || !Number.isFinite(odds)) {
      outputBox.classList.add("d-none");
      return;
    }

    const calculated = stake * odds + stake;
    const rounded = Math.round(calculated);

    returnsAmountEl.textContent = toCurrency(rounded);
    outputBox.classList.remove("d-none");
  };

  // Recalculate live when odds mode or stake changes after first calculation.
  if (oddsTypeSelect) {
    oddsTypeSelect.addEventListener("change", () => {
      if (!outputBox.classList.contains("d-none")) {
        calculateReturns();
      }
    });
  }

  stakeInput.addEventListener("input", () => {
    if (!outputBox.classList.contains("d-none")) {
      calculateReturns();
    }
  });

  calculateBtn.addEventListener("click", calculateReturns);
})();

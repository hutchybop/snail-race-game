(() => {
  // Shared print button handler for the relationship modal partial.
  const printBtn = document.getElementById("relationshipPrintBtn");
  if (!printBtn) return;

  printBtn.addEventListener("click", () => {
    window.print();
  });
})();

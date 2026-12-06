(() => {
  const form = document.getElementById("hostSelectorForm");
  const playerCountInput = document.getElementById("playerCount");
  const resultWrap = document.getElementById("hostSelectorResult");
  const hostNumberResult = document.getElementById("hostNumberResult");
  const hostSloganResult = document.getElementById("hostSloganResult");

  if (!form || !playerCountInput || !resultWrap || !hostNumberResult || !hostSloganResult) {
    return;
  }

  const slogans = [
    "All hail the shell boss!",
    "Destiny has spoken... host mode activated.",
    "The slime crown chooses you.",
    "Congrats! You are tonight's Snailmaster General.",
    "One number to host them all.",
    "You got picked — no take-backs, captain!",
    "The stable demands your leadership.",
  ];

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const players = Number.parseInt(playerCountInput.value, 10);
    if (!Number.isFinite(players) || players < 1) {
      playerCountInput.focus();
      return;
    }

    const hostNumber = Math.floor(Math.random() * players) + 1;
    const slogan = slogans[Math.floor(Math.random() * slogans.length)];

    hostNumberResult.textContent = String(hostNumber);
    hostSloganResult.textContent = slogan;
    resultWrap.classList.remove("d-none");
  });
})();

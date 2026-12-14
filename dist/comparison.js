const runButtons = [...document.querySelectorAll('[data-run-button]')];
const runSections = [...document.querySelectorAll('[data-run]')];
const selectRun = (run) => {
  for (const button of runButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.runButton === run));
  }
  for (const section of runSections) {
    section.hidden = section.dataset.run !== run;
  }
};
for (const button of runButtons) {
  button.addEventListener('click', () => selectRun(button.dataset.runButton));
}

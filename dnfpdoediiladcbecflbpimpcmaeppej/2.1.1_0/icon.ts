let shouldToggle = true;
window.addEventListener("click", () => {
  if (shouldToggle) {
    window.top?.postMessage({ action: "toggle" }, "*");
    shouldToggle = false;
    setTimeout(() => {
      shouldToggle = true;
    }, 300);
  }
});

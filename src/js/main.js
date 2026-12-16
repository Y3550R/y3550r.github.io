(function () {
  "use strict";

  if (!navigator.clipboard) {
    return;
  }

  document.querySelectorAll("pre").forEach(function (pre) {
    if (pre.closest(".code-block")) {
      return;
    }

    var wrapper = document.createElement("div");
    wrapper.className = "code-block";
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    var button = document.createElement("button");
    button.type = "button";
    button.className = "copy-button";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code to clipboard");

    function resetButton() {
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy code to clipboard");
    }

    button.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = (code || pre).textContent;

      navigator.clipboard.writeText(text).then(function () {
        button.textContent = "Copied";
        button.setAttribute("aria-label", "Code copied to clipboard");
        window.setTimeout(resetButton, 2000);
      }).catch(function () {
        button.textContent = "Failed";
        button.setAttribute("aria-label", "Could not copy code");
        window.setTimeout(resetButton, 2000);
      });
    });

    wrapper.appendChild(button);
  });
})();

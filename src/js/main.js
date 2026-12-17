(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");
  var heroCompact = Boolean(hero && window.scrollY > 0);
  var heroAnimating = false;
  var heroTimer = null;
  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var heroAnimationTimeout = prefersReducedMotion ? 50 : 800;

  function finishHeroAnimation() {
    if (!heroAnimating) {
      return;
    }
    heroAnimating = false;
    if (heroTimer) {
      window.clearTimeout(heroTimer);
      heroTimer = null;
    }
  }

  function setHeroCompact(compact) {
    if (!hero) {
      return;
    }
    if (heroCompact === compact && !heroAnimating) {
      return;
    }
    heroCompact = compact;
    heroAnimating = true;
    hero.classList.toggle("is-compact", compact);
    if (heroTimer) {
      window.clearTimeout(heroTimer);
    }
    heroTimer = window.setTimeout(finishHeroAnimation, heroAnimationTimeout);
  }

  function pinToTop() {
    var root = document.documentElement;
    var previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previousBehavior;
  }

  if (hero) {
    hero.classList.toggle("is-compact", heroCompact);
    hero.addEventListener("transitionend", function (event) {
      if (event.target === hero && event.propertyName === "min-height") {
        finishHeroAnimation();
      }
    });
  }

  if (header || hero) {
    var ticking = false;

    var updateOnScroll = function () {
      if (header) {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      }

      if (hero) {
        if (heroAnimating) {
          if (window.scrollY > 0) {
            pinToTop();
          }
        } else if (heroCompact) {
          if (window.scrollY <= 0) {
            setHeroCompact(false);
          }
        } else if (window.scrollY > 0) {
          setHeroCompact(true);
          pinToTop();
        }
      }

      ticking = false;
    };

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    }, { passive: true });

    if (hero) {
      window.addEventListener("wheel", function (event) {
        if (event.deltaY <= 0) {
          return;
        }
        if (!heroCompact) {
          event.preventDefault();
          setHeroCompact(true);
        } else if (heroAnimating) {
          event.preventDefault();
        }
      }, { passive: false });

      var touchStartY = null;

      window.addEventListener("touchstart", function (event) {
        if (event.touches.length === 1) {
          touchStartY = event.touches[0].clientY;
        }
      }, { passive: true });

      window.addEventListener("touchmove", function (event) {
        if (touchStartY === null || event.touches.length !== 1) {
          return;
        }

        var deltaY = touchStartY - event.touches[0].clientY;

        if (deltaY > 8) {
          if (!heroCompact) {
            event.preventDefault();
            touchStartY = event.touches[0].clientY;
            setHeroCompact(true);
          } else if (heroAnimating) {
            event.preventDefault();
          }
        } else if (heroAnimating) {
          event.preventDefault();
        }
      }, { passive: false });

      window.addEventListener("touchend", function () {
        touchStartY = null;
      }, { passive: true });

      window.addEventListener("touchcancel", function () {
        touchStartY = null;
      }, { passive: true });
    }

    if (header && "ResizeObserver" in window) {
      var headerObserver = new ResizeObserver(function () {
        if (!header.classList.contains("is-scrolled")) {
          document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
        }
      });
      headerObserver.observe(header);
    }

    updateOnScroll();
  }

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

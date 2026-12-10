(() => {
  const ROOT_FILM_PATH_REGEX = /^\/film\/[^\/]+\/?$/;
  const COMPARISON_ID = "lrr-rating-comparison";

  if (!ROOT_FILM_PATH_REGEX.test(window.location.pathname)) {
    return;
  }

  let processed = false;
  let observer = null;

  function findGlobalRatingsSection() {
    const sections = document.querySelectorAll("section.ratings-histogram-chart");
    for (const section of sections) {
      const avgRatingsLink = section.querySelector('a.averagerating[href$="/ratings/"]');
      const headerRatingsLink = section.querySelector('h2 a[href$="/ratings/"]');
      if (avgRatingsLink || headerRatingsLink) {
        return section;
      }
    }
    return null;
  }

  function extractWeightedAverage(globalSection) {
    const avgLink = globalSection.querySelector("a.averagerating");
    if (!avgLink) {
      return null;
    }

    const tooltip = avgLink.getAttribute("data-original-title") || avgLink.getAttribute("title") || "";
    const match = tooltip.match(/Weighted average of (\d+\.\d{2})/i);
    if (match && match[1]) {
      return match[1];
    }

    const parsedFallback = Number.parseFloat((avgLink.textContent || "").trim());
    return Number.isFinite(parsedFallback) ? parsedFallback.toFixed(2) : null;
  }

  function parseLeadingVotes(tooltipText) {
    if (!tooltipText) {
      return 0;
    }
    const leadingToken = tooltipText.trim().split(/\s+/)[0] || "";
    const digitsOnly = leadingToken.replace(/\D/g, "");
    if (!digitsOnly) {
      return 0;
    }
    const count = Number.parseInt(digitsOnly, 10);
    return Number.isFinite(count) && count > 0 ? count : 0;
  }

  function calculateRealAverage(bars) {
    let weightedSum = 0;
    let totalVotes = 0;

    bars.forEach((bar, index) => {
      const starValue = (index + 1) * 0.5;
      const srOnlyEl = bar.querySelector("._sr-only");
      const tooltip =
        bar.getAttribute("data-original-title") ||
        bar.getAttribute("title") ||
        (srOnlyEl ? srOnlyEl.textContent : "") ||
        "";

      const votes = parseLeadingVotes(tooltip);
      weightedSum += votes * starValue;
      totalVotes += votes;
    });

    if (totalVotes === 0) {
      return null;
    }

    return (weightedSum / totalVotes).toFixed(2);
  }

  function createColumn(scoreText, scoreClass, labelText, labelClass) {
    const col = document.createElement("div");
    col.className = "lrr-metric-col";

    const scoreEl = document.createElement("span");
    scoreEl.className = scoreClass;
    scoreEl.textContent = scoreText;

    const labelEl = document.createElement("span");
    labelEl.className = labelClass;
    labelEl.textContent = labelText;

    col.appendChild(scoreEl);
    col.appendChild(labelEl);
    return col;
  }

  function injectComparison(globalSection, weightedAverage, realAverage) {
    if (document.getElementById(COMPARISON_ID)) {
      return;
    }

    const histogramDiv = globalSection.querySelector("div.rating-histogram");
    if (!histogramDiv) {
      return;
    }

    const container = document.createElement("div");
    container.id = COMPARISON_ID;

    const weightedCol = createColumn(
      weightedAverage,
      "lrr-weighted-score",
      "WEIGHTED AVERAGE",
      "lrr-weighted-label"
    );

    const divider = document.createElement("div");
    divider.className = "lrr-divider";

    const realCol = createColumn(
      realAverage,
      "lrr-real-score",
      "REAL AVERAGE",
      "lrr-real-label"
    );

    container.appendChild(weightedCol);
    container.appendChild(divider);
    container.appendChild(realCol);

    histogramDiv.insertAdjacentElement("afterend", container);
  }

  function tryRun() {
    if (processed || document.getElementById(COMPARISON_ID)) {
      return true;
    }

    const globalSection = findGlobalRatingsSection();
    if (!globalSection) {
      return false;
    }

    const bars = globalSection.querySelectorAll("table.chart tbody.plot a.barcolumn");
    if (bars.length !== 10) {
      return false;
    }

    const realAverage = calculateRealAverage(bars);
    if (realAverage === null) {
      return false;
    }

    const weightedAverage = extractWeightedAverage(globalSection);
    if (!weightedAverage) {
      return false;
    }

    processed = true;
    injectComparison(globalSection, weightedAverage, realAverage);

    if (observer) {
      observer.disconnect();
      observer = null;
    }

    return true;
  }

  if (tryRun()) {
    return;
  }

  if (!document.body) {
    return;
  }

  observer = new MutationObserver(() => {
    tryRun();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();
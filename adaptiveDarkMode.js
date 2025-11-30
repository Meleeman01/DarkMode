// -----------------------
// BACKGROUND IMAGE CHECK
// -----------------------
function hasBackgroundImage(el) {
  const bg = getComputedStyle(el).backgroundImage;
  return bg && bg !== "none";
}

function shouldInvert(el) {
  const tag = el.tagName;

  if (["IMG", "VIDEO", "PICTURE", "CANVAS", "SVG"].includes(tag))
    return false;

  if (hasBackgroundImage(el))
    return false;

  return true;
}

// -----------------------
// WALK DOM AND TAG ELEMENTS
// -----------------------
function walk(node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return;

  if (shouldInvert(node)) {
    node.classList.add("invertable");
  } else {
    node.classList.add("noinvert");
  }

  for (const child of node.children) walk(child);
}

// -----------------------
// BRIGHTNESS ESTIMATION
// -----------------------
function averagePageBrightness() {
  let total = 0;
  let count = 0;

  const elements = [...document.querySelectorAll('*')];

  for (let el of elements) {
    const style = getComputedStyle(el);

    // Skip invisible / tiny elements
    const rect = el.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 10) continue;

    const bg = style.backgroundColor;
    if (!bg || bg === "transparent") continue;

    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!m) continue;

    const r = parseInt(m[1]);
    const g = parseInt(m[2]);
    const b = parseInt(m[3]);

    // luminance formula
    const brightness = 0.2126*r + 0.7152*g + 0.0722*b;
    total += brightness;
    count++;
  }

  if (count === 0) return 255; // fallback: assume bright page
  return total / count;
}

// -----------------------
// MAIN LOGIC
// -----------------------
function applyAdaptiveDarkMode() {
  const brightness = averagePageBrightness();
  const threshold = 150; // tweak this to taste

  if (brightness > threshold) {
    // Page is bright → enable darkmode inversion
    document.documentElement.classList.add("darkmode");
  } else {
    // Page already dark → leave it alone
    document.documentElement.classList.remove("darkmode");
  }
}

// Process entire DOM for invert/noinvert tagging
walk(document.documentElement);

// Apply dark mode decision
applyAdaptiveDarkMode();

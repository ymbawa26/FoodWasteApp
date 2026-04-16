const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const temperatureInput = document.getElementById("temperature-input");
const mealsInput = document.getElementById("meals-input");
const dayInput = document.getElementById("day-input");
const eventToggle = document.getElementById("event-toggle");

const temperatureValue = document.getElementById("temperature-value");
const mealsValue = document.getElementById("meals-value");
const dayValue = document.getElementById("day-value");
const predictionNumber = document.getElementById("prediction-number");
const predictionSummary = document.getElementById("prediction-summary");

const chartLine = document.getElementById("chart-line");
const gridLines = document.getElementById("grid-lines");
const axisLabels = document.getElementById("axis-labels");

let specialEvent = 0;

function deterministicWaste({ temperature_c, meals_served, day_of_week, special_event }) {
  const baseWaste = meals_served * 0.12;
  const weekendFactor = day_of_week >= 5 ? baseWaste * 0.2 : 0;
  const spoilage = temperature_c > 30 ? (temperature_c - 30) * 2 : 0;
  const eventWaste = special_event ? meals_served * 0.08 : 0;
  return Math.max(baseWaste + weekendFactor + spoilage + eventWaste, 5);
}

function generateHistoricalSeries() {
  return Array.from({ length: 20 }, (_, index) => {
    const day_of_week = index % 7;
    const temperature_c = 15 + (index % 5) * 3 + (day_of_week >= 5 ? 2 : 0);
    const meals_served = 620 + index * 24 + (day_of_week >= 5 ? 90 : 0);
    const special_event = index === 6 || index === 14 ? 1 : 0;
    const food_waste_kg = deterministicWaste({
      temperature_c,
      meals_served,
      day_of_week,
      special_event,
    });

    return {
      label: `Day ${index + 1}`,
      day_of_week,
      food_waste_kg,
    };
  });
}

function renderChart(series) {
  const width = 720;
  const height = 280;
  const padding = { top: 24, right: 24, bottom: 36, left: 44 };
  const minValue = Math.min(...series.map((entry) => entry.food_waste_kg));
  const maxValue = Math.max(...series.map((entry) => entry.food_waste_kg));
  const valueRange = Math.max(maxValue - minValue, 1);

  gridLines.innerHTML = "";
  axisLabels.innerHTML = "";

  for (let step = 0; step < 4; step += 1) {
    const y = padding.top + ((height - padding.top - padding.bottom) / 3) * step;
    const value = maxValue - (valueRange / 3) * step;

    gridLines.insertAdjacentHTML(
      "beforeend",
      `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}"></line>`
    );

    axisLabels.insertAdjacentHTML(
      "beforeend",
      `<text x="8" y="${y + 4}">${value.toFixed(0)} kg</text>`
    );
  }

  const points = series
    .map((entry, index) => {
      const x =
        padding.left +
        (index / Math.max(series.length - 1, 1)) * (width - padding.left - padding.right);
      const y =
        padding.top +
        ((maxValue - entry.food_waste_kg) / valueRange) * (height - padding.top - padding.bottom);

      if (index % 4 === 0 || index === series.length - 1) {
        axisLabels.insertAdjacentHTML(
          "beforeend",
          `<text x="${x - 8}" y="${height - 10}">${entry.label}</text>`
        );
      }

      return `${x},${y}`;
    })
    .join(" ");

  chartLine.setAttribute("points", points);
}

function updatePrediction() {
  const input = {
    temperature_c: Number(temperatureInput.value),
    meals_served: Number(mealsInput.value),
    day_of_week: Number(dayInput.value),
    special_event: specialEvent,
  };

  const prediction = deterministicWaste(input);

  temperatureValue.textContent = `${input.temperature_c}°C`;
  mealsValue.textContent = String(input.meals_served);
  dayValue.textContent = days[input.day_of_week];
  predictionNumber.textContent = prediction.toFixed(1);

  const drivers = [];
  if (input.meals_served >= 1000) drivers.push("high meal volume");
  if (input.day_of_week >= 5) drivers.push("weekend service");
  if (input.temperature_c > 30) drivers.push("spoilage pressure");
  if (specialEvent) drivers.push("special-event overpreparation");

  predictionSummary.textContent = drivers.length
    ? `This estimate is being pushed up mainly by ${drivers.join(", ")}.`
    : "This estimate reflects a lower-pressure operating day with no extra waste drivers active.";
}

temperatureInput.addEventListener("input", updatePrediction);
mealsInput.addEventListener("input", updatePrediction);
dayInput.addEventListener("input", updatePrediction);

eventToggle.addEventListener("click", () => {
  specialEvent = specialEvent ? 0 : 1;
  eventToggle.classList.toggle("active", Boolean(specialEvent));
  eventToggle.setAttribute("aria-pressed", String(Boolean(specialEvent)));
  eventToggle.textContent = specialEvent ? "Yes" : "No";
  updatePrediction();
});

renderChart(generateHistoricalSeries());
updatePrediction();

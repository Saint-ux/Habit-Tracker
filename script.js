let habits = [];
let habitNames = new Set();
let chart;

// Habit Constructor with full fields
function Habit(name, description, deadline) {
  this.name = name; 
  this.description = description; 
  this.deadline = deadline 
  this.streak = 0; 
  this.completedCount
  this.lastCompletedDate = null; 
  this.status = "pending"; 

}

// Get title based on streak
const levels = new Map([
  [0, "Starter"],
  [5, "Committed"],
  [10, "Focused"],
  [20, "Disciplined"],
  [30, "Master"]
]);

function getLevel(streak) {
  let title = "Starter";
  for (const [threshold, name] of levels) {
    if (streak >= threshold) {
      title = name;
    }
  }
  return title;}
// Save to localStorage
function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

// Load from localStorage
function loadHabits() {
  const stored = localStorage.getItem("habits");
  if (stored) {
    const parsed = JSON.parse(stored);
    habits = parsed.map(h => Object.assign(new Habit(), h));
    habitNames = new Set(habits.map(h => h.name.toLowerCase()));
    renderTaskTable();
    updateStats();
    updateChart();
  }
}

// Add habit from form
function addHabit() {
  const name = document.getElementById("habitName").value.trim();
  const desc = document.getElementById("habitDesc").value.trim();
  const deadline = document.getElementById("habitDeadline").value;

  if (!name || habitNames.has(name.toLowerCase())) return;

  const habit = new Habit(name, desc, deadline);
  habits.push(habit);
  habitNames.add(name.toLowerCase());
  saveHabits();
  renderTaskTable();
  updateStats();
  updateChart();

  document.getElementById("habitName").value = "";
  document.getElementById("habitDesc").value = "";
  document.getElementById("habitDeadline").value = "";
}

// Mark a habit as completed
function completeHabit(index) {
  const habit = habits[index];
  const today = new Date().toDateString();

  if (habit.lastCompletedDate !== today) {
    habit.streak++;
    habit.lastCompletedDate = today;
  }

  habit.completedCount++;
  habit.status = "completed";

  saveHabits();
  renderTaskTable();
  updateStats();
  updateChart();
}

// Delete habit
function deleteHabit(index) {
  const name = habits[index].name.toLowerCase();
  habits.splice(index, 1);
  habitNames.delete(name);
  saveHabits();
  renderTaskTable();
  updateStats();
  updateChart();
}

// Render Table
function renderTaskTable() {
  const tableBody = document.querySelector("#taskTable tbody");
  tableBody.innerHTML = "";

  habits.forEach((habit, index) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${habit.name}</td>
      <td>${habit.description}</td>
      <td>${habit.deadline || "—"}</td>
      <td>${habit.streak} (${getLevel(habit.streak)})</td>
      <td>${habit.status}</td>
      <td>
        <button onclick="completeHabit(${index})">✅</button>
        <button onclick="deleteHabit(${index})">❌</button>
      </td>
    `;

    tableBody.appendChild(row);
  });
}

// Update top stats
function updateStats() {
  const total = habits.length;
  const completed = habits.filter(h => h.status === "completed").length;
  const pending = total - completed;
  const streak = habits.reduce((acc, h) => acc + h.streak, 0);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("pendingTasks").textContent = pending;
  document.getElementById("streakBadge").textContent = `🔥 Streak: ${streak} days`;
}

// Chart.js Doughnut Chart
function updateChart() {
  const labels = habits.map(h => h.name);
  const data = habits.map(h => h.streak);

  const config = {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        label: "Streaks",
        data,
        backgroundColor: ["#4CAF50", "#FF9800", "#2196F3", "#E91E63", "#9C27B0",
          "#00BCD4", "#8BC34A", "#FFC107", "#F44336", "#3F51B5"],
        borderWidth: 1
      }]
    },
    options: {
      plugins: {
        legend: { position: "right" },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.label}: ${ctx.parsed} streaks`
          }
        }
      }
    }
  };

  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.update();
  } else {
    const ctx = document.getElementById("habitChart").getContext("2d");
    chart = new Chart(ctx, config);
  }
}

// Page switching
function showPage(pageId) {
  const sections = ["dashboard", "stats", "more"];
  sections.forEach(id => {
    document.getElementById(id).style.display = id === pageId ? "block" : "none";
  });
}

// Quotes
const customQuotes = [
  { quote: "Small steps lead to big wins.", author: "Unknown" },
  { quote: "Habits shape futures.", author: "Smart Habit Tracker" },
  { quote: "Discipline beats motivation.", author: "Anonymous" }
];

function loadQuote() {
  fetch("https://api.api-ninjas.com/v1/quotes", {
    method: "GET",
    headers: {
      "X-Api-Key": "3b/9yH+icZTT+EVhqWSaXg==ldbeEIPmvKjKkg7U"
    }
  })
    .then(res => res.json())
    .then(data => {
      const q = data[0]?.quote.toLowerCase();
      const k = ["habit", "discipline", "growth", "motivation"];
      const valid = k.some(word => q?.includes(word));
      const display = valid ? data[0] : customQuotes[Math.floor(Math.random() * customQuotes.length)];
      document.getElementById("quote").textContent = `"${display.quote}" — ${display.author}`;
    })
    .catch(() => {
      const fallback = customQuotes[Math.floor(Math.random() * customQuotes.length)];
      document.getElementById("quote").textContent = `"${fallback.quote}" — ${fallback.author}`;
    });
}

// Boot up
document.getElementById("addHabitBtn").addEventListener("click", addHabit);

document.addEventListener("DOMContentLoaded", () => {
  loadQuote();
  loadHabits();
  const username = localStorage.getItem("username");
  if (username) {
    document.getElementById("welcomeUser").textContent = `Welcome, ${username}!`;
    showPage("dashboard");
  } else {
    document.getElementById("welcomeUser").textContent = "Welcome, Tracker!";
    showPage("dashboard");
  }
});
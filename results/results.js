// Scores below this get the "low" progress bar colour
const LOW_SCORE = 70

// ---------- Show the data on the page ----------

// The student who logged in: "user" holds only their email, the details are in the "student" list
function findLoggedInStudent() {
  try {
    const email = JSON.parse(localStorage.getItem("user"))?.email
    const students = JSON.parse(localStorage.getItem("student"))
    if (!Array.isArray(students)) return null
    return students.find((account) => account.email === email) || null
  } catch {
    return null
  }
}

const student = findLoggedInStudent()

// This student's submissions (saved by examdashboard.js), newest first
function readMyResults() {
  if (!student) return []

  let submissions = []
  try {
    submissions = JSON.parse(localStorage.getItem("submissions"))
  } catch {
    return []
  }
  if (!Array.isArray(submissions)) return []

  return submissions
    .filter((item) => item.studentEmail === student.email)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)) // sort before the date becomes "28 Nov 2026"
    .map((item) => ({
      subject: item.subject,
      exam: item.examTitle,
      date: new Date(item.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
      marks: `${item.score} / ${item.totalMarks}`,
      score: Math.round((item.score / item.totalMarks) * 100)
    }))
}

const results = readMyResults()

// Each subject and exam title once, for the table and the filter
const subjects = [...new Set(results.map((item) => item.subject))]
const examTypes = [...new Set(results.map((item) => item.exam))]

// Text typed by a teacher is escaped before it goes into innerHTML.
// Quotes are escaped too, because titles are also used inside data-label="..."
function escapeHTML(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML.replaceAll('"', "&quot;")
}

function average(items) {
  return Math.round(items.reduce((total, item) => total + item.score, 0) / items.length)
}

function scoreBar(score) {
  return `
    <div class="score">
      <div class="progress"><span class="${score < LOW_SCORE ? "low" : ""}" style="width: ${score}%"></span></div>
      <strong>${score}%</strong>
    </div>
  `
}

function showStudent() {
  const initials = student.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()

  document.getElementById("avatar").innerText = initials
  if (student.photo) {
    document.getElementById("avatar").innerHTML = `<img src="${student.photo}" alt="">`
  }
  document.getElementById("studentName").innerText = student.name
  document.getElementById("studentRole").innerText = `${student.rollNo} · ${student.branch}, Year ${student.year}`
}

function showStats() {
  // With no results there is nothing to average, so the cards show a dash
  const scores = results.map((item) => item.score)
  const hasResults = results.length > 0

  const stats = [
    { label: "Average score", value: hasResults ? `${average(results)}%` : "—", icon: "bx-trending-up", color: "orange" },
    { label: "Highest score", value: hasResults ? `${Math.max(...scores)}%` : "—", icon: "bx-star", color: "green" },
    { label: "Exams completed", value: results.length, icon: "bx-check-circle", color: "" },
    { label: "Lowest score", value: hasResults ? `${Math.min(...scores)}%` : "—", icon: "bx-trending-down", color: "red" }
  ]

  document.getElementById("stats").innerHTML = stats.map((stat) => `
    <div class="stat-card">
      <div class="stat-icon ${stat.color}"><i class="bx ${stat.icon}"></i></div>
      <div>
        <p class="label">${stat.label}</p>
        <p class="value">${stat.value}</p>
      </div>
    </div>
  `).join("")
}

function showSubjects() {
  document.getElementById("subjectHead").innerHTML =
    ["Subject", ...examTypes, "Average"].map((title) => `<th>${escapeHTML(title)}</th>`).join("")

  if (results.length === 0) {
    document.getElementById("subjectRows").innerHTML = `<tr><td colspan="2" class="muted">No results yet.</td></tr>`
    return
  }

  // Best subject first
  const rows = subjects
    .map((subject) => {
      const exams = results.filter((item) => item.subject === subject)
      return { subject, exams, average: average(exams) }
    })
    .sort((a, b) => b.average - a.average)

  document.getElementById("subjectRows").innerHTML = rows.map((row) => `
    <tr>
      <td data-label="Subject"><strong>${escapeHTML(row.subject)}</strong></td>
      ${examTypes.map((type) => {
        const result = row.exams.find((item) => item.exam === type)
        return `<td data-label="${escapeHTML(type)}">${result ? `${result.score}%` : `<span class="muted">—</span>`}</td>`
      }).join("")}
      <td data-label="Average">${scoreBar(row.average)}</td>
    </tr>
  `).join("")
}

function showSubjectFilter() {
  document.getElementById("subjectFilter").innerHTML =
    `<option value="">All subjects</option>` + subjects.map((subject) => `<option value="${escapeHTML(subject)}">${escapeHTML(subject)}</option>`).join("")
}

function showResults() {
  if (results.length === 0) {
    document.getElementById("resultRows").innerHTML =
      `<tr><td colspan="5" class="muted">No results yet. Your scores appear here after you submit an exam.</td></tr>`
    return
  }

  const subject = document.getElementById("subjectFilter").value
  const sortBy = document.getElementById("sortBy").value

  // filter() makes a copy, so sorting does not change the newest-first list
  const matches = results.filter((item) => subject === "" || item.subject === subject)
  if (sortBy === "highest") matches.sort((a, b) => b.score - a.score)
  if (sortBy === "lowest") matches.sort((a, b) => a.score - b.score)

  document.getElementById("resultRows").innerHTML = matches.map((item) => `
    <tr>
      <td data-label="Subject"><strong>${escapeHTML(item.subject)}</strong></td>
      <td data-label="Exam">${escapeHTML(item.exam)}</td>
      <td data-label="Submitted">${item.date}</td>
      <td data-label="Marks">${item.marks}</td>
      <td data-label="Percentage">${scoreBar(item.score)}</td>
    </tr>
  `).join("")
}

// ---------- Events ----------

document.getElementById("subjectFilter").addEventListener("change", showResults)
document.getElementById("sortBy").addEventListener("change", showResults)

// Only a logged-in student can see this page
if (!student || student.role !== "student") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showStudent()
  showStats()
  showSubjects()
  showSubjectFilter()
  showResults()
}

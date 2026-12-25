// ---------- Data from localStorage ----------

// The teacher who logged in (saved by login.js)
// Broken data counts as logged out, so the page goes to login instead of crashing.
function readLoggedInUser() {
  try {
    return JSON.parse(localStorage.getItem("user"))
  } catch {
    return null
  }
}

const teacher = readLoggedInUser()

// Scores below this get the "low" progress bar colour
const LOW_SCORE = 60

const yearNames = { 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "4th year" }

function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Only the exams this teacher created, latest start time first
function readMyExams() {
  if (!teacher) return []
  return readList("exams")
    .filter((exam) => exam.createdBy === teacher.email)
    .sort((a, b) => b.startTime.localeCompare(a.startTime))
}

const myExams = readMyExams()

// Every submission for one exam (saved by examdashboard.js), with the score as a percentage
function readSubmissions(examId) {
  return readList("submissions")
    .filter((item) => item.examId === examId)
    .map((item) => ({ ...item, percent: Math.round((item.score / item.totalMarks) * 100) }))
}

// ---------- Helpers ----------

// Names and titles are typed by users, so they are escaped before they go into innerHTML
function escapeHTML(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML.replaceAll('"', "&quot;")
}

function getInitials(name) {
  return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()
}

// "16 Dec 2026, 10:00 am"
function formatDateTime(time) {
  return new Date(time).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"
  })
}

// ---------- Show the data on the page ----------

function showTeacher() {
  document.getElementById("avatar").innerText = getInitials(teacher.name)
  document.getElementById("teacherName").innerText = teacher.name
  document.getElementById("teacherRole").innerText = `Teacher · ${teacher.department}`
}

function showExamPicker() {
  document.getElementById("examSelect").innerHTML = myExams.map((exam) => `
    <option value="${escapeHTML(exam.id)}">${escapeHTML(exam.subject)} — ${escapeHTML(exam.title)}</option>
  `).join("")
}

function showExamInfo(exam) {
  document.getElementById("examInfo").innerText =
    `${exam.branch} · ${yearNames[exam.year] || exam.year} · ${formatDateTime(exam.startTime)} · ${exam.duration} min · ${exam.totalMarks} marks`
}

function showStats(submissions) {
  // With no submissions there is nothing to average, so the cards show a dash
  const percents = submissions.map((item) => item.percent)
  const hasAny = percents.length > 0
  const average = Math.round(percents.reduce((total, percent) => total + percent, 0) / percents.length)

  const stats = [
    { label: "Submissions", value: percents.length, icon: "bx-file", color: "" },
    { label: "Class average", value: hasAny ? `${average}%` : "—", icon: "bx-line-chart", color: "orange" },
    { label: "Highest score", value: hasAny ? `${Math.max(...percents)}%` : "—", icon: "bx-trending-up", color: "green" },
    { label: "Lowest score", value: hasAny ? `${Math.min(...percents)}%` : "—", icon: "bx-trending-down", color: "red" }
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

function showSubmissions(submissions) {
  const sortBy = document.getElementById("sortBy").value

  if (sortBy === "newest") submissions.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  if (sortBy === "highest") submissions.sort((a, b) => b.percent - a.percent)
  if (sortBy === "lowest") submissions.sort((a, b) => a.percent - b.percent)
  if (sortBy === "name") submissions.sort((a, b) => a.studentName.localeCompare(b.studentName))

  document.querySelector(".table-wrap").hidden = submissions.length === 0
  document.getElementById("noSubmissions").hidden = submissions.length > 0

  document.getElementById("submissionRows").innerHTML = submissions.map((item) => `
    <tr>
      <td data-label="Student">
        <div class="person">
          <span class="avatar sm">${escapeHTML(getInitials(item.studentName))}</span>
          <strong>${escapeHTML(item.studentName)}</strong>
        </div>
      </td>
      <td data-label="Roll no">${escapeHTML(item.rollNo)}</td>
      <td data-label="Submitted">
        <div>
          ${formatDateTime(item.submittedAt)}
          ${item.autoSubmitted ? `<span class="badge warning">Time ran out</span>` : ""}
        </div>
      </td>
      <td data-label="Marks">${item.score} / ${item.totalMarks}</td>
      <td data-label="Score">
        <div class="score">
          <div class="progress"><span class="${item.percent < LOW_SCORE ? "low" : ""}" style="width: ${item.percent}%"></span></div>
          <strong>${item.percent}%</strong>
        </div>
      </td>
    </tr>
  `).join("")
}

// Draws the chosen exam. Runs again when the exam or the sort order changes.
function showSelectedExam() {
  const exam = myExams.find((item) => item.id === document.getElementById("examSelect").value)
  const submissions = readSubmissions(exam.id)

  showExamInfo(exam)
  showStats(submissions)
  showSubmissions(submissions)
}

// ---------- Start ----------

// Only a logged-in teacher can see this page
if (!teacher || teacher.role !== "teacher") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showTeacher()
  document.getElementById("noExams").hidden = myExams.length > 0
  document.getElementById("examResults").hidden = myExams.length === 0

  if (myExams.length > 0) {
    showExamPicker()
    showSelectedExam()
    document.getElementById("examSelect").addEventListener("change", showSelectedExam)
    document.getElementById("sortBy").addEventListener("change", showSelectedExam)
  }
}

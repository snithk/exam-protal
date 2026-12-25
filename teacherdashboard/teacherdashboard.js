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

function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Exams saved by createexam.js, only the ones this teacher created
function readMyExams() {
  if (!teacher) return []
  return readList("exams")
    .filter((exam) => exam.createdBy === teacher.email)
    .sort((a, b) => a.startTime.localeCompare(b.startTime)) // soonest first
}

const myExams = readMyExams()

// Submissions for this teacher's exams (saved by examdashboard.js), newest first.
// Each one also gets its exam (for the class) and its score as a percentage.
function readMySubmissions() {
  return readList("submissions")
    .map((item) => ({
      ...item,
      exam: myExams.find((exam) => exam.id === item.examId),
      percent: Math.round((item.score / item.totalMarks) * 100)
    }))
    .filter((item) => item.exam)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}

const submissions = readMySubmissions()

// Registered students in a branch and year this teacher has made an exam for
function countMyStudents() {
  return readList("student").filter((student) =>
    myExams.some((exam) => String(exam.branch) === String(student.branch) && String(exam.year) === String(student.year))
  ).length
}

function average(items) {
  return Math.round(items.reduce((total, item) => total + item.percent, 0) / items.length)
}

const stats = [
  { label: "Exams created", value: myExams.length, icon: "bx-file", color: "" },
  { label: "My students", value: countMyStudents(), icon: "bx-group", color: "green" },
  { label: "Submissions", value: submissions.length, icon: "bx-check-circle", color: "orange" },
  { label: "Average score", value: submissions.length > 0 ? `${average(submissions)}%` : "—", icon: "bx-line-chart", color: "red" }
]

// Badge colour for each exam status
const statusBadge = {
  Scheduled: "info",
  Live: "success",
  Completed: ""
}

const yearNames = { 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "4th year" }

const quickActions = [
  { label: "New exam", icon: "bx-plus-circle", link: "../createexam/createexam.html" },
  { label: "Add questions", icon: "bx-list-plus" },
  { label: "Grade papers", icon: "bx-edit" },
  { label: "Export results", icon: "bx-export" }
]

// How many submissions the dashboard shows (the rest are on the Results page)
const RECENT_LIMIT = 5

// Averages below this get the "low" progress bar colour
const LOW_AVERAGE = 60

// ---------- Show the data on the page ----------

function getInitials(name) {
  return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()
}

function showTeacher() {
  document.getElementById("welcome").innerText = `Welcome, ${teacher.name}`
  document.getElementById("summary").innerText = `${teacher.department} · ${teacher.subject}`
  document.getElementById("avatar").innerText = getInitials(teacher.name)
  document.getElementById("teacherName").innerText = teacher.name
  document.getElementById("teacherRole").innerText = `Teacher · ${teacher.department}`
}

function showStats() {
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

// Text typed by a teacher is escaped before it goes into innerHTML,
// so a title like "<b>Quiz</b>" shows as text instead of becoming HTML
function escapeHTML(text) {
  const div = document.createElement("div")
  div.innerText = text
  return div.innerHTML
}

// Scheduled before the start time, Live until start + duration, then Completed
function getExamStatus(exam) {
  const start = new Date(exam.startTime).getTime()
  const end = start + exam.duration * 60 * 1000
  const now = Date.now()
  if (now < start) return "Scheduled"
  if (now < end) return "Live"
  return "Completed"
}

// "2026-12-16T10:00" → "16 Dec 2026, 10:00 am"
function formatStart(startTime) {
  return new Date(startTime).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"
  })
}

function showExams() {
  document.getElementById("noExams").hidden = myExams.length > 0
  document.querySelector("#examRows").closest(".table-wrap").hidden = myExams.length === 0

  document.getElementById("examRows").innerHTML = myExams.map((exam) => {
    const status = getExamStatus(exam)

    return `
      <tr>
        <td data-label="Exam" class="exam-cell">
          <strong>${escapeHTML(exam.title)}</strong>
          <span class="muted exam-subject">${escapeHTML(exam.subject)}</span>
        </td>
        <td data-label="Class">${escapeHTML(exam.branch)} · ${yearNames[exam.year] || exam.year}</td>
        <td data-label="Starts">
          ${formatStart(exam.startTime)}
          <span class="muted exam-subject">${exam.duration} min</span>
        </td>
        <td data-label="Questions">${exam.questions.length}</td>
        <td data-label="Status"><span class="badge ${statusBadge[status]}">${status}</span></td>
      </tr>
    `
  }).join("")
}

function showQuickActions() {
  document.getElementById("quickActions").innerHTML = quickActions.map((action) => `
    <a href="${action.link || "#"}" class="action">
      <i class="bx ${action.icon}"></i>
      <span>${action.label}</span>
    </a>
  `).join("")
}

function showSubmissions() {
  document.getElementById("noSubmissions").hidden = submissions.length > 0
  document.querySelector("#submissionRows").closest(".table-wrap").hidden = submissions.length === 0

  document.getElementById("submissionRows").innerHTML = submissions.slice(0, RECENT_LIMIT).map((item) => `
    <tr>
      <td data-label="Student"><div class="person"><span class="avatar sm">${escapeHTML(getInitials(item.studentName))}</span>${escapeHTML(item.studentName)}</div></td>
      <td data-label="Exam" class="exam-cell">
        <div>
          ${escapeHTML(item.examTitle)}
          <span class="muted exam-subject">${escapeHTML(item.subject)}</span>
        </div>
      </td>
      <td data-label="Submitted" class="muted">${formatStart(item.submittedAt)}</td>
      <td data-label="Score"><strong>${item.score} / ${item.totalMarks}</strong></td>
    </tr>
  `).join("")
}

// One bar per class (branch and year), best average first
function showClassPerformance() {
  const className = (item) => `${item.exam.branch} · ${yearNames[item.exam.year] || item.exam.year}`
  const classNames = [...new Set(submissions.map(className))]

  const classes = classNames
    .map((name) => ({ name, average: average(submissions.filter((item) => className(item) === name)) }))
    .sort((a, b) => b.average - a.average)

  document.getElementById("classBars").innerHTML = classes.map((item) => `
    <div class="bar-row">
      <div class="bar-top"><span>${escapeHTML(item.name)}</span><strong>${item.average}%</strong></div>
      <div class="progress"><span class="${item.average < LOW_AVERAGE ? "low" : ""}" style="width: ${item.average}%"></span></div>
    </div>
  `).join("") || `<p class="muted empty-exams">No results yet.</p>`
}

// Only a logged-in teacher can see this page
if (!teacher || teacher.role !== "teacher") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showTeacher()
  showStats()
  showExams()
  showQuickActions()
  showSubmissions()
  showClassPerformance()
}

// ---------- Static data ----------



const stats = [
  { label: "Upcoming exams", value: "3", icon: "bx-calendar-event", color: "" },
  { label: "Completed", value: "12", icon: "bx-check-circle", color: "green" },
  { label: "Average score", value: "82%", icon: "bx-trending-up", color: "orange" },
  { label: "Class rank", value: "#5", icon: "bx-trophy", color: "red" }
]

// How many upcoming exams the dashboard table shows (the rest are on My Exams)
const UPCOMING_LIMIT = 5

const notices = [
  { title: "Semester-end exam syllabus released", time: "2 hours ago", icon: "bx-info-circle", color: "" },
  { title: "Operating Systems Mid-2 starts at 10:00 AM", time: "Today", icon: "bx-time-five", color: "orange" },
  { title: "DBMS lab internal results published", time: "Yesterday", icon: "bx-check", color: "green" }
]

const results = [
  { subject: "Compiler Design", exam: "Mid-1", score: 91 },
  { subject: "Software Engineering", exam: "Online Quiz", score: 78 },
  { subject: "Database Management Systems", exam: "Lab Internal", score: 88 },
  { subject: "Computer Networks", exam: "Mid-1", score: 64 }
]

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
function showStudent() {
  const names = student.name.split(" ")
  const initials = names.map((word) => word[0]).join("").slice(0, 2).toUpperCase()

  document.getElementById("welcome").innerText = `Welcome back, ${names[0]} 👋`
  document.getElementById("avatar").innerText = initials
  if (student.photo) {
    document.getElementById("avatar").innerHTML = `<img src="${student.photo}" alt="">`
  }
  document.getElementById("studentName").innerText = student.name
  document.getElementById("studentRole").innerText = `${student.rollNo} · ${student.branch}, Year ${student.year}`
}

// ---------- Real exams from localStorage ----------

// Every exam created by every teacher (saved by createexam.js)
function readExams() {
  try {
    const data = JSON.parse(localStorage.getItem("exams"))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Scheduled before the start time, Live until start + duration, then Completed
function getExamStatus(exam) {
  const now = new Date()
  const start = new Date(exam.startTime)
  const end = new Date(start.getTime() + exam.duration * 60 * 1000)

  if (now < start) return "Scheduled"
  if (now < end) return "Live"
  return "Completed"
}

// Live and scheduled exams for this student's branch and year, soonest first
function getUpcomingExams() {
  return readExams()
    .filter((exam) => String(exam.branch) === String(student.branch) && String(exam.year) === String(student.year))
    .filter((exam) => getExamStatus(exam) !== "Completed")
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
}

// True when this student already submitted the exam (saved by examdashboard.js)
function hasSubmitted(exam) {
  try {
    const submissions = JSON.parse(localStorage.getItem("submissions")) || []
    return submissions.some((item) => item.examId === exam.id && item.studentEmail === student.email)
  } catch {
    return false
  }
}

// Text typed by a teacher is escaped before it goes into innerHTML
function escapeHTML(text) {
  const div = document.createElement("div")
  div.innerText = text
  return div.innerHTML
}

// "16 Dec, 10:00 am"
function formatStart(startTime) {
  return new Date(startTime).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
}

function showStats() {
  // the first card counts the real upcoming exams
  stats[0].value = getUpcomingExams().length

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

function showUpcomingExams() {
  const upcomingExams = getUpcomingExams().slice(0, UPCOMING_LIMIT)

  if (upcomingExams.length === 0) {
    document.getElementById("examRows").innerHTML = `
      <tr><td colspan="6" class="muted no-upcoming">No upcoming exams for your branch and year.</td></tr>
    `
    return
  }

  document.getElementById("examRows").innerHTML = upcomingExams.map((exam) => {
    const status = getExamStatus(exam)
    const isLive = status === "Live"
    const badge = isLive ? "success" : "info"
    // Only a live exam can be started; a scheduled one links to My Exams for details
    let button = `<a href="../myexams/myexams.html" class="btn small outline">Details</a>`
    if (isLive && hasSubmitted(exam)) {
      button = `<span class="badge success">Submitted</span>`
    } else if (isLive) {
      button = `<a href="../examdashboard/examdashboard.html?id=${encodeURIComponent(exam.id)}" class="btn small">Start</a>`
    }

    return `
      <tr>
        <td data-label="Exam"><strong>${escapeHTML(exam.title)}</strong></td>
        <td data-label="Subject">${escapeHTML(exam.subject)}</td>
        <td data-label="Date">${formatStart(exam.startTime)}</td>
        <td data-label="Duration">${exam.duration} min</td>
        <td data-label="Status"><span class="badge ${badge}">${status}</span></td>
        <td>${button}</td>
      </tr>
    `
  }).join("")
}

function showNotices() {
  document.getElementById("noticeList").innerHTML = notices.map((notice) => `
    <li>
      <span class="notice-icon ${notice.color}"><i class="bx ${notice.icon}"></i></span>
      <div>
        <p class="notice-title">${notice.title}</p>
        <p class="muted">${notice.time}</p>
      </div>
    </li>
  `).join("")
}

function showResults() {
  document.getElementById("results").innerHTML = results.map((result) => `
    <div class="result">
      <div class="result-top">
        <span>${result.subject} — ${result.exam}</span>
        <strong>${result.score}%</strong>
      </div>
      <div class="progress"><span class="${result.score < LOW_SCORE ? "low" : ""}" style="width: ${result.score}%"></span></div>
    </div>
  `).join("")
}

// Only a logged-in student can see this page
if (!student || student.role !== "student") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showStudent()
  showStats()
  showUpcomingExams()
  // redraw every 30 seconds so a scheduled exam turns Live (with a Start button) on its own
  setInterval(() => { showStats(); showUpcomingExams() }, 30 * 1000)
  showNotices()
  showResults()
}


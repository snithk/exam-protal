// ---------- Settings ----------

let today = new Date()

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

// Badge colour for each exam status
const statusBadge = { Live: "success", Scheduled: "info", Completed: "neutral" }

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

// ---------- Exams from localStorage ----------

function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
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

// Exams for this student's branch and year (saved by createexam.js), soonest first.
// Each one also gets its day, its status and whether the student already submitted it.
function readMyExams() {
  if (!student) return []
  const submissions = readList("submissions")

  return readList("exams")
    .filter((exam) => String(exam.branch) === String(student.branch) && String(exam.year) === String(student.year))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((exam) => ({
      ...exam,
      date: exam.startTime.slice(0, 10), // "2026-12-16T10:00" -> "2026-12-16"
      status: getExamStatus(exam),
      submitted: submissions.some((item) => item.examId === exam.id && item.studentEmail === student.email)
    }))
}

let exams = readMyExams()

// Text typed by a teacher is escaped before it goes into innerHTML.
// Quotes are escaped too, because titles are also used inside title="..."
function escapeHTML(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML.replaceAll('"', "&quot;")
}

// "10:00 am"
function formatTime(startTime) {
  return new Date(startTime).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
}

// First day of the month on screen
let month = new Date(today.getFullYear(), today.getMonth(), 1)

// Date -> "2026-12-14", the format used in the exams list
function dateKey(date) {
  const twoDigits = (number) => String(number).padStart(2, "0")
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`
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

function showSummary() {
  const count = (status) => exams.filter((item) => item.status === status).length
  document.getElementById("summary").innerText = `${count("Live")} live now · ${count("Scheduled")} coming up`
}

function showCalendar() {
  const year = month.getFullYear()
  const daysInMonth = new Date(year, month.getMonth() + 1, 0).getDate()
  // getDay() starts at Sunday, the calendar starts at Monday
  const emptyDays = (month.getDay() + 6) % 7

  document.getElementById("monthTitle").innerText =
    month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })

  let days = `<div class="day empty-day"></div>`.repeat(emptyDays)

  for (let number = 1; number <= daysInMonth; number++) {
    const key = dateKey(new Date(year, month.getMonth(), number))
    const dayExams = exams.filter((item) => item.date === key)

    days += `
      <div class="day ${key === dateKey(today) ? "today" : ""}">
        <span class="day-number">${number}</span>
        ${dayExams.map((item) => `
          <span class="event ${item.status.toLowerCase()}" title="${escapeHTML(item.subject)} — ${escapeHTML(item.title)}"><span>${escapeHTML(item.subject)}</span></span>
        `).join("")}
      </div>
    `
  }

  document.getElementById("calendar").innerHTML = days
}

function showAgenda() {
  // exams is already sorted, soonest first
  const monthExams = exams.filter((item) => item.date.startsWith(dateKey(month).slice(0, 7)))

  document.getElementById("agenda").innerHTML = monthExams.map((item) => {
    const info = `${escapeHTML(item.title)} · ${formatTime(item.startTime)} · ${item.duration} min`

    // Only a live exam that is not submitted yet can be started
    let action = ""
    if (item.submitted) {
      action = `<span class="badge success">Submitted</span>`
    } else if (item.status === "Live") {
      action = `<a href="../examdashboard/examdashboard.html?id=${encodeURIComponent(item.id)}" class="btn small">Start</a>`
    }

    return `
      <li>
        <div class="date-tile"><strong>${Number(item.date.slice(8))}</strong><span>${month.toLocaleDateString("en-US", { month: "short" })}</span></div>
        <div class="agenda-text">
          <h3>${escapeHTML(item.subject)}</h3>
          <p class="muted">${info}</p>
          <span class="badge ${statusBadge[item.status]}">${item.status}</span>
        </div>
        ${action}
      </li>
    `
  }).join("") || `<li class="empty">No exams this month.</li>`
}

function showMonth(year, monthIndex) {
  month = new Date(year, monthIndex, 1)
  showCalendar()
  showAgenda()
}

// Reads the exams again and redraws the month on screen, so a scheduled exam
// turns Live (with a Start button) without refreshing the page
function refresh() {
  today = new Date()
  exams = readMyExams()
  showSummary()
  showCalendar()
  showAgenda()
}

// ---------- Events ----------

document.getElementById("previousMonth").addEventListener("click", () => showMonth(month.getFullYear(), month.getMonth() - 1))
document.getElementById("nextMonth").addEventListener("click", () => showMonth(month.getFullYear(), month.getMonth() + 1))
document.getElementById("todayBtn").addEventListener("click", () => showMonth(today.getFullYear(), today.getMonth()))

// Only a logged-in student can see this page
if (!student || student.role !== "student") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showStudent()
  showSummary()
  document.getElementById("weekdays").innerHTML = weekdays.map((day) => `<span>${day}</span>`).join("")
  showMonth(today.getFullYear(), today.getMonth())
  setInterval(refresh, 30 * 1000)
}

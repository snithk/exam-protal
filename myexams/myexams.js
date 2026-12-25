// ---------- Exams from localStorage ----------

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

const yearNames = { 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "4th year" }

// Every exam created by every teacher (saved by createexam.js)
function readExams() {
  try {
    const data = JSON.parse(localStorage.getItem("exams"))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Only the exams for this student's branch and year.
// Both come from the same <select> values ("CSE", "3"), so they can be compared directly.
function getMyExams() {
  return readExams().filter((exam) =>
    String(exam.branch) === String(student.branch) &&
    String(exam.year) === String(student.year)
  )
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

// ---------- Exam status from the clock ----------

// Scheduled before the start time, Live until start + duration, then Completed
function getExamStatus(exam) {
  const now = new Date()
  const start = new Date(exam.startTime)
  const end = getEndTime(exam)

  if (now < start) return "Scheduled"
  if (now < end) return "Live"
  return "Completed"
}

function getEndTime(exam) {
  return new Date(new Date(exam.startTime).getTime() + exam.duration * 60 * 1000)
}

// ---------- Formatting ----------

// Text typed by a teacher is escaped before it goes into innerHTML
function escapeHTML(text) {
  const div = document.createElement("div")
  div.innerText = text
  return div.innerHTML
}

// "16 Dec 2026"
function formatDate(date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

// "10:00 am"
function formatTime(date) {
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
}

// The exam page, with this exam's id in the address (read by examdashboard.js in Step 3b)
function examLink(exam) {
  return `../examdashboard/examdashboard.html?id=${encodeURIComponent(exam.id)}`
}

// ---------- Show the data on the page ----------

function showStudent() {
  const initials = student.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()

  document.getElementById("avatar").innerText = initials
  if (student.photo) {
    document.getElementById("avatar").innerHTML = `<img src="${student.photo}" alt="">`
  }
  document.getElementById("studentName").innerText = student.name
  document.getElementById("studentRole").innerText = `${student.rollNo} · ${student.branch}, Year ${student.year}`
}

// Sorts the student's exams into the three sections
function groupExams() {
  const groups = { Live: [], Scheduled: [], Completed: [] }
  getMyExams().forEach((exam) => groups[getExamStatus(exam)].push(exam))

  // soonest first for live and scheduled, newest first for completed
  const byStart = (a, b) => a.startTime.localeCompare(b.startTime)
  groups.Live.sort(byStart)
  groups.Scheduled.sort(byStart)
  groups.Completed.sort((a, b) => byStart(b, a))
  return groups
}

function showSummary(groups) {
  document.getElementById("summary").innerText =
    `${groups.Live.length} live now · ${groups.Scheduled.length} coming up · ${groups.Completed.length} completed`
}

// Live exams: the only ones with an active Start button
function showLiveExams(liveExams, hasAnyExam) {
  const section = document.getElementById("liveExams")

  if (!hasAnyExam) {
    section.innerHTML = `
      <div class="card no-exams">
        <i class="bx bx-calendar-x"></i>
        <p>No exams available for your branch and year.</p>
        <p class="muted">Exams for ${escapeHTML(student.branch)}, ${yearNames[student.year] || "Year " + student.year} will appear here when a teacher creates them.</p>
      </div>
    `
    return
  }

  section.innerHTML = liveExams.map((exam) => `
    <article class="live-exam">
      <div>
        <p class="live-label"><span class="live-dot"></span>Live now, ends at ${formatTime(getEndTime(exam))}</p>
        <h2>${escapeHTML(exam.subject)} — <span class="exam-name">${escapeHTML(exam.title)}</span></h2>
        <p class="live-info">${exam.duration} min · ${exam.questions.length} questions · ${exam.totalMarks} marks</p>
      </div>
      ${hasSubmitted(exam)
        ? `<span class="btn submitted"><i class="bx bx-check"></i>Submitted</span>`
        : `<a href="${examLink(exam)}" class="btn">Start exam<i class="bx bx-right-arrow-alt"></i></a>`}
    </article>
  `).join("")
}

// Scheduled exams: a Details button, no Start button
function showScheduledExams(scheduledExams) {
  document.getElementById("scheduledExams").innerHTML = scheduledExams.map((exam) => {
    const start = new Date(exam.startTime)

    return `
      <article class="card exam-card">
        <div class="date-tile">
          <strong>${start.getDate()}</strong>
          <span>${start.toLocaleDateString("en-GB", { month: "short" })}</span>
        </div>
        <div class="exam-card-text">
          <h3>${escapeHTML(exam.subject)}</h3>
          <p class="muted">${escapeHTML(exam.title)} · ${formatTime(start)} · ${exam.duration} min</p>
          <span class="badge info">Scheduled</span>
        </div>
        <button type="button" class="btn small outline" data-id="${escapeHTML(exam.id)}" aria-label="Details for ${escapeHTML(exam.subject)} ${escapeHTML(exam.title)}">Details</button>
      </article>
    `
  }).join("") || `<p class="empty">No exams are scheduled right now.</p>`
}

// The type filter lists the exam titles the student has (e.g. "Mid-1", "Unit Test")
function showTypeFilter(completedExams) {
  const filter = document.getElementById("typeFilter")
  const selected = filter.value
  const types = [...new Set(completedExams.map((exam) => exam.title))]

  filter.innerHTML = `<option value="">All types</option>` +
    types.map((type) => `<option value="${escapeHTML(type)}">${escapeHTML(type)}</option>`).join("")

  // keep the student's choice when the list is redrawn
  if (types.includes(selected)) filter.value = selected
}

// Completed exams, filtered by the search box and the type filter. No Start button.
function showCompletedExams() {
  const completedExams = groupExams().Completed
  const search = document.getElementById("searchInput").value.trim().toLowerCase()
  const type = document.getElementById("typeFilter").value

  const matches = completedExams.filter((exam) =>
    (exam.subject.toLowerCase().includes(search) || exam.title.toLowerCase().includes(search)) &&
    (type === "" || exam.title === type)
  )

  document.getElementById("completedRows").innerHTML = matches.map((exam) => `
    <tr>
      <td data-label="Subject"><strong>${escapeHTML(exam.subject)}</strong></td>
      <td data-label="Exam">${escapeHTML(exam.title)}</td>
      <td data-label="Date">${formatDate(new Date(exam.startTime))}</td>
      <td data-label="Duration">${exam.duration} min</td>
      <td data-label="Questions">${exam.questions.length}</td>
      <td data-label="Marks">${exam.totalMarks}</td>
      <td data-label="Status"><span class="badge neutral">Completed</span></td>
    </tr>
  `).join("")

  const emptyMessage = document.getElementById("emptyMessage")
  emptyMessage.innerText = completedExams.length === 0
    ? "No completed exams yet."
    : "No completed exams match your search."
  document.querySelector(".table-wrap").hidden = matches.length === 0
  emptyMessage.hidden = matches.length > 0
}

function openDetails(exam) {
  const start = new Date(exam.startTime)

  document.getElementById("dialogTitle").innerText = `${exam.subject} — ${exam.title}`
  document.getElementById("dialogDate").innerText = `${formatDate(start)}, ${formatTime(start)} to ${formatTime(getEndTime(exam))}`
  document.getElementById("dialogFacts").innerHTML = `
    <div><dt>Duration</dt><dd>${exam.duration} min</dd></div>
    <div><dt>Questions</dt><dd>${exam.questions.length}</dd></div>
    <div><dt>Marks</dt><dd>${exam.totalMarks}</dd></div>
    <div><dt>Branch</dt><dd>${escapeHTML(exam.branch)}</dd></div>
    <div><dt>Year</dt><dd>${yearNames[exam.year] || exam.year}</dd></div>
    <div><dt>Status</dt><dd>${getExamStatus(exam)}</dd></div>
  `
  document.getElementById("examDialog").showModal()
}

// Draws every section again. Also runs every 30 seconds, so an exam moves from
// Coming up to Live (and gets its Start button) without refreshing the page.
function showExams() {
  const groups = groupExams()
  const total = groups.Live.length + groups.Scheduled.length + groups.Completed.length

  showSummary(groups)
  showLiveExams(groups.Live, total > 0)
  showScheduledExams(groups.Scheduled)
  showTypeFilter(groups.Completed)
  showCompletedExams()
}

// ---------- Events ----------

document.getElementById("searchInput").addEventListener("input", showCompletedExams)
document.getElementById("typeFilter").addEventListener("change", showCompletedExams)

document.getElementById("scheduledExams").addEventListener("click", (event) => {
  const button = event.target.closest("button")
  if (!button) return
  const exam = getMyExams().find((item) => item.id === button.dataset.id)
  if (exam) openDetails(exam)
})

// A click on the dark area around the dialog closes it
document.getElementById("examDialog").addEventListener("click", (event) => {
  const box = event.currentTarget.getBoundingClientRect()
  const inside = event.clientX >= box.left && event.clientX <= box.right &&
    event.clientY >= box.top && event.clientY <= box.bottom
  // keyboard "clicks" on the close button report 0,0 and are handled by the form
  if (event.target === event.currentTarget && !inside) {
    event.currentTarget.close()
  }
})

// Only a logged-in student can see this page
if (!student || student.role !== "student") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showStudent()
  showExams()
  setInterval(showExams, 30 * 1000)
}

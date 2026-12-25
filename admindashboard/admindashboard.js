// ---------- Data from localStorage ----------

// Reads a saved list. Missing or broken data gives an empty list instead of an error.
function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(data)) return data
    return data ? [data] : []
  } catch {
    return []
  }
}

// The admin who logged in (saved by login.js)
const adminProfile = readList("user")[0]

// This page only reads these lists, it never saves to them
const students = readList("student")       // saved by register.js
const teachers = readList("teacher")       // saved by teacherregistration.js
const exams = readList("exams")            // saved by createexam.js
const submissions = readList("submissions") // saved by examdashboard.js

const RECENT_LIMIT = 6

const yearNames = { 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "4th year" }

// Labels for the values saved by the registration forms
const branchNames = { MECH: "Mechanical", CIVIL: "Civil", CHEM: "Chemical", AIDS: "AI & DS" }
const qualificationNames = { btech: "B.Tech / B.E.", mtech: "M.Tech / M.E.", mca: "MCA / M.Sc", phd: "PhD" }

// Badge colour for each exam status
const statusBadge = { Live: "success", Scheduled: "info", Completed: "" }

// ---------- Helpers ----------

// Names and titles are typed by users, so they are escaped before they go into innerHTML.
// A detail that was never filled in shows as a dash.
function escapeHTML(text) {
  const div = document.createElement("div")
  div.textContent = text || "—"
  return div.innerHTML.replaceAll('"', "&quot;")
}

function getInitials(name) {
  return (name || "?").split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()
}

function branchName(branch) {
  return branchNames[branch] || branch
}

function yearName(year) {
  return yearNames[year] || year
}

// "16 Dec 2026, 10:00 am"
function formatDateTime(time) {
  return new Date(time).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"
  })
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

// An exam only stores its teacher's email, the name is in the "teacher" list
function teacherName(exam) {
  return teachers.find((teacher) => teacher.email === exam.createdBy)?.name || exam.createdBy
}

// True when any of the values contains the search text
function matchesSearch(values) {
  const search = document.getElementById("searchInput").value.trim().toLowerCase()
  return values.some((value) => String(value ?? "").toLowerCase().includes(search))
}

// ---------- Show the data on the page ----------

function showAdmin() {
  document.getElementById("avatar").innerText = getInitials(adminProfile.name)
  document.getElementById("adminName").innerText = adminProfile.name
  document.getElementById("adminRole").innerText = "Administrator"
}

function showStats() {
  const stats = [
    { label: "Total students", value: students.length, icon: "bx-group", color: "" },
    { label: "Total teachers", value: teachers.length, icon: "bx-chalkboard", color: "green" },
    { label: "Total exams", value: exams.length, icon: "bx-file", color: "orange" },
    { label: "Total submissions", value: submissions.length, icon: "bx-check-circle", color: "red" }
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

// Fills one of the three tables. Their ids all start with its name, e.g. "students":
// studentsRows, studentsCount and studentsEmpty.
function showTable(name, total, rows) {
  const empty = document.getElementById(`${name}Empty`)

  document.getElementById(`${name}Rows`).innerHTML = rows.join("")
  document.getElementById(`${name}Count`).innerText = rows.length === total ? `(${total})` : `(${rows.length} of ${total})`
  document.getElementById(`${name}Rows`).closest(".table-wrap").hidden = rows.length === 0
  empty.innerText = total === 0 ? `No ${name} yet.` : `No ${name} match your search.`
  empty.hidden = rows.length > 0
}

function personCell(person) {
  return `
    <td>
      <div class="person">
        <span class="avatar sm">${escapeHTML(getInitials(person.name))}</span>
        <div>
          <strong>${escapeHTML(person.name)}</strong>
          <p class="muted">${escapeHTML(person.email)}</p>
        </div>
      </div>
    </td>
  `
}

function showStudents() {
  const rows = students
    .filter((student) => matchesSearch([
      student.name, student.email, student.rollNo, branchName(student.branch), yearName(student.year)
    ]))
    .map((student) => `
      <tr>
        ${personCell(student)}
        <td data-label="Roll no">${escapeHTML(student.rollNo)}</td>
        <td data-label="Branch">${escapeHTML(branchName(student.branch))}</td>
        <td data-label="Year">${escapeHTML(yearName(student.year))}</td>
        <td data-label="Submissions">${submissions.filter((item) => item.studentEmail === student.email).length}</td>
      </tr>
    `)

  showTable("students", students.length, rows)
}

function showTeachers() {
  const rows = teachers
    .filter((teacher) => matchesSearch([
      teacher.name, teacher.email, teacher.employeeId, branchName(teacher.department), teacher.subject
    ]))
    .map((teacher) => `
      <tr>
        ${personCell(teacher)}
        <td data-label="Employee ID">${escapeHTML(teacher.employeeId)}</td>
        <td data-label="Branch">${escapeHTML(branchName(teacher.department))}</td>
        <td data-label="Subject">${escapeHTML(teacher.subject)}</td>
        <td data-label="Qualification">${escapeHTML(qualificationNames[teacher.qualification] || teacher.qualification)}</td>
        <td data-label="Exams">${exams.filter((exam) => exam.createdBy === teacher.email).length}</td>
      </tr>
    `)

  showTable("teachers", teachers.length, rows)
}

function showExams() {
  const rows = exams
    .filter((exam) => matchesSearch([
      exam.title, exam.subject, teacherName(exam), branchName(exam.branch), yearName(exam.year)
    ]))
    .sort((a, b) => b.startTime.localeCompare(a.startTime)) // latest first
    .map((exam) => {
      const status = getExamStatus(exam)

      return `
        <tr>
          <td data-label="Exam" class="exam-cell">
            <div>
              <strong>${escapeHTML(exam.title)}</strong>
              <span class="muted exam-subject">${escapeHTML(exam.subject)}</span>
            </div>
          </td>
          <td data-label="Teacher">${escapeHTML(teacherName(exam))}</td>
          <td data-label="Class">${escapeHTML(branchName(exam.branch))} · ${escapeHTML(yearName(exam.year))}</td>
          <td data-label="Starts">${formatDateTime(exam.startTime)}</td>
          <td data-label="Submissions">${submissions.filter((item) => item.examId === exam.id).length}</td>
          <td data-label="Status"><span class="badge ${statusBadge[status]}">${status}</span></td>
        </tr>
      `
    })

  showTable("exams", exams.length, rows)
}

function showDepartments() {
  // How many students each branch has, biggest first
  const branches = [...new Set(students.map((student) => student.branch))]
    .map((branch) => ({ branch, count: students.filter((student) => student.branch === branch).length }))
    .sort((a, b) => b.count - a.count)

  // The biggest branch fills the bar, the others are relative to it
  document.getElementById("departmentBars").innerHTML = branches.map((item) => `
    <div class="bar-row">
      <div class="bar-top"><span>${escapeHTML(branchName(item.branch))}</span><strong>${item.count}</strong></div>
      <div class="progress"><span style="width: ${Math.round((item.count / branches[0].count) * 100)}%"></span></div>
    </div>
  `).join("") || `<p class="muted empty">No students yet.</p>`
}

function showActivities() {
  const latest = [...submissions] // a copy, so sorting does not change the original list
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, RECENT_LIMIT)

  document.getElementById("activityList").innerHTML = latest.map((item) => `
    <li>
      <span class="activity-dot green"></span>
      <div>
        <p><strong>${escapeHTML(item.studentName)}</strong> submitted ${escapeHTML(item.subject)} — ${escapeHTML(item.examTitle)}</p>
        <p class="muted">${formatDateTime(item.submittedAt)}</p>
      </div>
    </li>
  `).join("") || `<li class="muted empty">No submissions yet.</li>`
}

function showTables() {
  showStudents()
  showTeachers()
  showExams()
}

// ---------- Start ----------

// Only a logged-in admin can see this page
if (!adminProfile || adminProfile.role !== "admin") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showAdmin()
  showStats()
  showTables()
  showDepartments()
  showActivities()
  document.getElementById("searchInput").addEventListener("input", showTables)
}

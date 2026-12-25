// ---------- Static data ----------

// Full name for each code used on the teacher registration page
const branchNames = {
  CSE: "Computer Science (CSE)",
  IT: "Information Technology (IT)",
  ECE: "Electronics & Communication (ECE)",
  EEE: "Electrical & Electronics (EEE)",
  MECH: "Mechanical (MECH)",
  CIVIL: "Civil (CIVIL)",
  CHEM: "Chemical (CHEM)",
  AIDS: "AI & Data Science (AI&DS)"
}

const qualificationNames = { btech: "B.Tech / B.E.", mtech: "M.Tech / M.E.", mca: "MCA / M.Sc", phd: "PhD" }

// Same rules as the registration page
const nameRegex = /^(?=.{3,30}$)[a-zA-Z'-]+( [a-zA-Z'-]+)*$/
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/
const phoneRegex = /^\d{10}$/

// ---------- Reading and saving ----------

// All teacher accounts, the list the login page checks
function readAccounts() {
  try {
    const data = JSON.parse(localStorage.getItem("teacher"))
    if (Array.isArray(data)) return data
    return data ? [data] : []
  } catch {
    return []
  }
}

// The account of the teacher who logged in, or null
function findLoggedInTeacher() {
  try {
    const user = JSON.parse(localStorage.getItem("user"))
    if (user?.role !== "teacher") return null
    return readAccounts().find((account) => account.email === user.email) || null
  } catch {
    return null
  }
}

let teacher = findLoggedInTeacher()

// Saves the changes to the teacher's account. The email is never changed:
// it links the teacher to their login and to the exams they created.
// Returns false when the browser could not store it.
function saveTeacher(changes) {
  const accounts = readAccounts()
  const account = accounts.find((item) => item.email === teacher.email)
  if (!account) return false

  const before = localStorage.getItem("teacher")
  Object.assign(account, changes)

  // "user" is a copy of the account without the password (see login.js).
  // The other teacher pages read the name and subject from it, so it is updated too.
  const { password: _, ...details } = account
  try {
    localStorage.setItem("teacher", JSON.stringify(accounts))
    localStorage.setItem("user", JSON.stringify({ ...details, role: "teacher" }))
  } catch {
    // Put the old list back, so the two never disagree
    localStorage.setItem("teacher", before)
    return false
  }

  teacher = account
  showProfile()
  return true
}

// ---------- Show the data on the page ----------

function showTeacher() {
  const initials = teacher.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()

  document.getElementById("avatar").innerText = initials
  document.getElementById("teacherName").innerText = teacher.name
  document.getElementById("teacherRole").innerText = `Teacher · ${teacher.department}`

  document.getElementById("bannerAvatar").innerText = initials
  document.getElementById("bannerName").innerText = teacher.name
  document.getElementById("bannerInfo").innerText = ["Teacher", teacher.employeeId].filter(Boolean).join(" · ")
}

// Uses innerText, so details typed by the teacher are never read as HTML
function showDetails(id, details) {
  const list = document.getElementById(id)
  list.innerHTML = ""

  details.forEach(([label, value]) => {
    const row = document.createElement("div")
    const term = document.createElement("dt")
    const description = document.createElement("dd")
    term.innerText = label
    description.innerText = value || "Not provided"
    row.append(term, description)
    list.append(row)
  })
}

function showProfile() {
  const years = teacher.experience

  showTeacher()
  showDetails("personalDetails", [
    ["Full name", teacher.name],
    ["Email", teacher.email],
    ["Phone number", teacher.phonenumber],
    ["Employee ID", teacher.employeeId]
  ])
  showDetails("teachingDetails", [
    ["Branch", branchNames[teacher.department] || teacher.department],
    ["Subject", teacher.subject],
    ["Qualification", qualificationNames[teacher.qualification] || teacher.qualification],
    ["Experience", years ? `${years} ${Number(years) === 1 ? "year" : "years"}` : ""]
  ])
}

function showMessage(text, isError) {
  const message = document.getElementById("message")
  message.innerText = text
  message.classList.toggle("message-error", Boolean(isError))
}

function showError(input, text) {
  input.closest(".field").querySelector(".error").innerText = text
  input.classList.toggle("invalid", text !== "")
  input.setAttribute("aria-invalid", text !== "")
}

function openDialog(id) {
  const dialog = document.getElementById(id)
  dialog.querySelector("form").reset()
  dialog.querySelectorAll("input, select").forEach((input) => showError(input, ""))
  showMessage("")
  dialog.showModal()
}

// ---------- Edit details ----------

document.getElementById("editBtn").addEventListener("click", () => {
  openDialog("detailsDialog")
  document.getElementById("nameInput").value = teacher.name
  document.getElementById("phoneInput").value = teacher.phonenumber || ""
  document.getElementById("subjectInput").value = teacher.subject || ""
  document.getElementById("qualificationInput").value = teacher.qualification || ""
  document.getElementById("experienceInput").value = teacher.experience || ""
})

document.getElementById("detailsForm").addEventListener("submit", (event) => {
  event.preventDefault()
  const nameInput = document.getElementById("nameInput")
  const phoneInput = document.getElementById("phoneInput")
  const subjectInput = document.getElementById("subjectInput")
  const qualificationInput = document.getElementById("qualificationInput")
  const experienceInput = document.getElementById("experienceInput")

  const name = nameInput.value.trim()
  const phonenumber = phoneInput.value.trim()
  const subject = subjectInput.value.trim()
  const qualification = qualificationInput.value
  const experience = experienceInput.value
  const years = Number(experience)

  // One entry per field: the input, whether it is correct, and the message if it is not
  const checks = [
    [nameInput, nameRegex.test(name), "Enter a valid name (3–30 letters)"],
    [phoneInput, phoneRegex.test(phonenumber), "Enter a 10-digit phone number"],
    [subjectInput, subject !== "", "Enter your subject"],
    [qualificationInput, qualification !== "", "Select your qualification"],
    [experienceInput, experience !== "" && Number.isInteger(years) && years >= 0 && years <= 50, "Enter whole years, from 0 to 50"]
  ]
  checks.forEach(([input, isCorrect, text]) => showError(input, isCorrect ? "" : text))
  if (checks.some(([, isCorrect]) => !isCorrect)) return

  const saved = saveTeacher({ name, phonenumber, subject, qualification, experience })
  document.getElementById("detailsDialog").close()
  showMessage(saved ? "Details updated." : "Your details could not be saved.", !saved)
})

// ---------- Password ----------

document.getElementById("passwordBtn").addEventListener("click", () => openDialog("passwordDialog"))

document.getElementById("passwordForm").addEventListener("submit", (event) => {
  event.preventDefault()
  const currentInput = document.getElementById("currentPassword")
  const newInput = document.getElementById("newPassword")
  const confirmInput = document.getElementById("confirmPassword")

  const currentError = currentInput.value === teacher.password ? "" : "Current password is wrong"

  let newError = ""
  if (!passwordRegex.test(newInput.value)) {
    newError = "Min 8 characters with upper, lower, number and symbol (@$!%*?&)"
  } else if (newInput.value === currentInput.value) {
    newError = "Choose a password different from the current one"
  }

  const confirmError = confirmInput.value === newInput.value ? "" : "Passwords do not match"

  showError(currentInput, currentError)
  showError(newInput, newError)
  showError(confirmInput, confirmError)
  if (currentError || newError || confirmError) return

  const saved = saveTeacher({ password: newInput.value })
  document.getElementById("passwordDialog").close()
  showMessage(saved ? "Password changed." : "Your password could not be saved.", !saved)
})

// ---------- Start ----------

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close())
})

// Only a logged-in teacher can see this page
if (!teacher) {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showProfile()
}

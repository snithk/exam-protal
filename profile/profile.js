// ---------- Static data ----------

// Full name for each branch code used on the registration page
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

const yearNames = { 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "4th year" }

// Same rules as the registration page
const nameRegex = /^(?=.{3,30}$)[a-zA-Z'-]+( [a-zA-Z'-]+)*$/
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/

// Photos are shrunk to this many pixels so they fit in localStorage
const PHOTO_SIZE = 256

// ---------- Saving ----------

// All student accounts, the list the login page checks
function readAccounts() {
  try {
    const data = JSON.parse(localStorage.getItem("student"))
    if (Array.isArray(data)) return data
    return data ? [data] : []
  } catch {
    return []
  }
}

// The student who logged in: "user" holds only their email, the details are in the "student" list
function findLoggedInStudent() {
  try {
    const email = JSON.parse(localStorage.getItem("user"))?.email
    return readAccounts().find((account) => account.email === email) || null
  } catch {
    return null
  }
}

let student = findLoggedInStudent()

function findAccount(accounts) {
  return accounts.find((account) => account.email === student.email)
}

// Saves to the student's account in the "student" list, the only place their details are kept.
// The email is never changed: it links the student to their login and their results.
// Returns false when the browser could not store it.
function saveStudent(changes) {
  const accounts = readAccounts()
  const account = findAccount(accounts)
  if (!account) return false

  Object.assign(account, changes)
  try {
    localStorage.setItem("student", JSON.stringify(accounts))
  } catch {
    return false
  }

  student = account
  showProfile()
  return true
}

// ---------- Show the data on the page ----------

function showStudent() {
  const initials = student.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()

  for (const id of ["avatar", "bannerAvatar"]) {
    document.getElementById(id).innerText = initials
    if (student.photo) {
      document.getElementById(id).innerHTML = `<img src="${student.photo}" alt="">`
    }
  }
  document.getElementById("studentName").innerText = student.name
  document.getElementById("studentRole").innerText = `${student.rollNo} · ${student.branch}, Year ${student.year}`

  document.getElementById("bannerName").innerText = student.name
  document.getElementById("bannerInfo").innerText = `Student · ${student.rollNo}`
  document.getElementById("photoBtn").innerText = student.photo ? "Change photo" : "Add photo"
  document.getElementById("removePhotoBtn").hidden = !student.photo
}

function showDetails(id, details) {
  const list = document.getElementById(id)
  list.innerHTML = ""

  details.forEach(([label, value]) => {
    // Students who registered themselves have no course, class or section
    if (!value) return

    const row = document.createElement("div")
    const term = document.createElement("dt")
    const description = document.createElement("dd")
    term.innerText = label
    description.innerText = value
    row.append(term, description)
    list.append(row)
  })
}

function showProfile() {
  showStudent()
  showDetails("personalDetails", [
    ["Full name", student.name],
    ["Email", student.email],
    ["Roll number", student.rollNo]
  ])
  showDetails("academicDetails", [
    ["Course", student.course],
    ["Branch", branchNames[student.branch] || student.branch],
    ["Year", yearNames[student.year] || student.year],
    ["Section", student.section],
    ["Class", student.className]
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
  dialog.querySelectorAll("input").forEach((input) => showError(input, ""))
  showMessage("")
  dialog.showModal()
}

// ---------- Photo ----------

// Crops the middle square of the picture and shrinks it
async function shrinkPhoto(file) {
  const picture = await createImageBitmap(file)
  const side = Math.min(picture.width, picture.height)
  const canvas = document.createElement("canvas")
  canvas.width = PHOTO_SIZE
  canvas.height = PHOTO_SIZE

  const context = canvas.getContext("2d")
  // JPEG has no transparency, so give see-through pictures a white background
  context.fillStyle = "#fff"
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE)
  context.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE)
  return canvas.toDataURL("image/jpeg", 0.85)
}

document.getElementById("photoBtn").addEventListener("click", () => document.getElementById("photoInput").click())

document.getElementById("photoInput").addEventListener("change", async (event) => {
  const input = event.target//input file  id = photo button
  const file = input.files[0]//file inside the image
  if (!file) return

  try {
    const photo = await shrinkPhoto(file)
    const saved = saveStudent({ photo })
    showMessage(saved ? "Photo updated." : "The photo could not be saved. Browser storage is full.", !saved)
  } catch {
    showMessage("That file could not be opened as a picture. Try a JPG or PNG.", true)
  }
  // lets the same file be chosen again
  input.value = ""
})

document.getElementById("removePhotoBtn").addEventListener("click", () => {
  const saved = saveStudent({ photo: "" })
  showMessage(saved ? "Photo removed." : "The photo could not be removed.", !saved)
})

// ---------- Name ----------

document.getElementById("editBtn").addEventListener("click", () => {
  openDialog("detailsDialog")
  document.getElementById("nameInput").value = student.name
})

document.getElementById("detailsForm").addEventListener("submit", (event) => {
  event.preventDefault()
  const nameInput = document.getElementById("nameInput")
  const name = nameInput.value.trim()

  const nameError = nameRegex.test(name) ? "" : "Enter a valid name (3–30 letters)"
  showError(nameInput, nameError)
  if (nameError) return

  const saved = saveStudent({ name })
  document.getElementById("detailsDialog").close()
  showMessage(saved ? "Name updated." : "Your name could not be saved.", !saved)
})

// ---------- Password ----------

document.getElementById("passwordBtn").addEventListener("click", () => openDialog("passwordDialog"))

document.getElementById("passwordForm").addEventListener("submit", (event) => {
  event.preventDefault()
  const currentInput = document.getElementById("currentPassword")
  const newInput = document.getElementById("newPassword")
  const confirmInput = document.getElementById("confirmPassword")

  const accounts = readAccounts()
  const account = findAccount(accounts)

  let currentError = ""
  if (!account) {
    currentError = "Your login account was not found, so the password cannot be changed"
  } else if (currentInput.value !== account.password) {
    currentError = "Current password is wrong"
  }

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

  // Only the login account holds the password, never the logged-in user
  account.password = newInput.value
  let saved = true
  try {
    localStorage.setItem("student", JSON.stringify(accounts))
  } catch {
    saved = false
  }
  document.getElementById("passwordDialog").close()
  showMessage(saved ? "Password changed." : "Your password could not be saved.", !saved)
})

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close())
})

// Only a logged-in student can see this page
if (!student || student.role !== "student") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showProfile()
}

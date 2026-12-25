

function showError(input, message) {
  const small = input.closest(".field").querySelector(".error")
  small.innerText = message
  input.classList.add("invalid")
}

function clearError(input) {
  const small = input.closest(".field").querySelector(".error")
  small.innerText = ""
  input.classList.remove("invalid")
}

function register() {
  const nameInput = document.getElementById("name")
  const emailInput = document.getElementById("email")
  const passwordInput = document.getElementById("password")
  const confirmInput = document.getElementById("confirmPassword")
  const termsInput = document.getElementById("terms")
  const rollInput = document.getElementById("rollNo")
  const branchInput = document.getElementById("branch")
  const yearInput = document.getElementById("year")

  const name = nameInput.value.trim()
  const email = emailInput.value.trim()
  const rollNo = rollInput.value.trim().toUpperCase()
  const branch = branchInput.value
  const year = yearInput.value
  const password = passwordInput.value
  const confirmation = confirmInput.value

  const usernameRegex = /^(?=.{3,30}$)[a-zA-Z'-]+( [a-zA-Z'-]+)*$/
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  const studentEmailRegex = /^[a-zA-Z0-9._%+-]+@student(?:\.[a-zA-Z0-9-]+)+$/
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/

  let valid = true

  if (name === "") {
    showError(nameInput, "Name must be 3–30 letters")
    valid = false
  } else if (!usernameRegex.test(name)) {
    showError(nameInput, "Enter a valid name (3–30 letters)")
    valid = false
  } else {
    clearError(nameInput)
  }

  if (!emailRegex.test(email) || email === "") {
    showError(emailInput, "Enter a valid email address")
    valid = false
  } else if (!studentEmailRegex.test(email)) {
    showError(emailInput, "Only @student email addresses are allowed")
    valid = false
  } else {
    clearError(emailInput)
  }

  if (!/^[A-Z0-9]{5,15}$/.test(rollNo)) {
    showError(rollInput, "Enter a valid roll number (5–15 letters/digits)")
    valid = false
  } else {
    clearError(rollInput)
  }

  if (branch === "") {
    showError(branchInput, "Select your branch")
    valid = false
  } else {
    clearError(branchInput)
  }

  if (year === "") {
    showError(yearInput, "Select your year")
    valid = false
  } else {
    clearError(yearInput)
  }

  if (!passwordRegex.test(password) || password === "") {
    showError(passwordInput, "Min 8 characters with upper, lower, number and symbol (@$!%*?&)")
    valid = false
  } else {
    clearError(passwordInput)
  }

  if (confirmation === "" || password !== confirmation) {
    showError(confirmInput, "Passwords do not match")
    valid = false
  } else {
    clearError(confirmInput)
  }



  if (!valid) {
    return
  }

  let users = []
  try {
    users = JSON.parse(localStorage.getItem("student")) || []
  } catch {
    users = []
  }

  const existingUser = users.find((user) => user.email === email)
  if (existingUser) {
    showError(emailInput, "User already exists")
    return
  }

  if (users.find((user) => user.rollNo === rollNo)) {
    showError(rollInput, "Roll number already registered")
    return
  }

  // Only @student emails get this far (checked above), so the role is "student"
  const role = studentEmailRegex.test(email) ? "student" : ""
  users.push({ name, email, rollNo, branch, year, password, role })
  // localStorage stores string values as key-value pairs.
  localStorage.setItem("student", JSON.stringify(users))
   window.location.assign("./login.html")
}

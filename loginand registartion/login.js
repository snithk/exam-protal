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

function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(data)) return data
    return data ? [data] : []
  } catch {
    return []
  }
}

// Create the admin account once, the first time the login page opens
if (readList("admin").length === 0) {
  localStorage.setItem("admin", JSON.stringify({
    name: "Snithik Loka",
    email: "snithikloka@admin.in",
    password: "Snithik@123"
  }))
}

function login() {
  const emailInput = document.getElementById("email")
  const passwordInput = document.getElementById("password")
  const message = document.getElementById("loginMessage")
  const email = emailInput.value.trim()
  const password = passwordInput.value

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  const studentEmailRegex = /^[a-zA-Z0-9._%+-]+@student(?:\.[a-zA-Z0-9-]+)+$/
  const teacherEmailRegex = /^[a-zA-Z0-9._%+-]+@teacher(?:\.[a-zA-Z0-9-]+)+$/
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/

  message.innerText = ""

  // Admin login: checked against the stored admin before the @student rule
  const admin = readList("admin")[0]
  if (admin && email === admin.email && password === admin.password) {
      clearError(emailInput)
      clearError(passwordInput)
      const { password: _, ...adminDetails } = admin
      localStorage.setItem("user", JSON.stringify({ ...adminDetails, role: "admin" }))
      alert("admin login successful")
      window.location.assign('../admindashboard/admindashboard.html')
      return
  }


  let valid = true

  if (email === "" || !emailRegex.test(email)) {
    showError(emailInput, "Enter a valid email address")
    valid = false
  }  else {
    clearError(emailInput)
  }

  if (password === "" || !passwordRegex.test(password)) {
    showError(passwordInput, "Min 8 characters with upper, lower, number and symbol (@$!%*?&)")
    valid = false
  } else {
    clearError(passwordInput)
  }

  if (!valid) {
    return
  }

 if (studentEmailRegex.test(email)) {
    const users = readList("student")
  const details = users.find((user) => user.email === email)

  if (details && details.password === password) {
    // Remember only who logged in; each student page finds the details in the "student" list
    localStorage.setItem("user", JSON.stringify({ email: details.email }))
    alert("student login  successful")
    window.location.assign('../studentdashboard/studentdashboard.html')
  } else {
    message.innerText = "Wrong email or password"
    message.className = "login-message login-message-error"
  }
} else if(teacherEmailRegex.test(email)){
    const users = readList("teacher")
  const details = users.find((user) => user.email === email)

  if (details && details.password === password) {
    // Same as the student: remember the teacher, without the password
    const { password: _, ...teacherDetails } = details
    localStorage.setItem("user", JSON.stringify({ ...teacherDetails, role: "teacher" }))
    alert(" teacher Login successful")
    window.location.assign('../teacherdashboard/teacherdashboard.html')
  } else {
    message.innerText = "Wrong email or password"
    message.className = "login-message login-message-error"
  }
} else {
    // Not a student, teacher or admin email
    message.innerText = "Wrong email or password"
    message.className = "login-message login-message-error"
}

  }

  
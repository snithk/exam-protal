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
function rigister(){
  const  nameInput=document.getElementById('teacherName')
  const emailInput=document.getElementById('teacherEmail')
  const employeeId=document.getElementById('employeeId').value
  const phonenumber=document.getElementById('phone').value
  const department=document.getElementById('department').value.trim()
  const qualification=document.getElementById('qualification').value
  const experience=document.getElementById('experience').value
  const teacherPassword=document.getElementById('teacherPassword')
  const subject=document.getElementById('subject').value
  const teacherConfirmPassword=document.getElementById('teacherConfirmPassword')
  const termsInput=document.getElementById("terms")
  const name = nameInput.value.trim()
  const email = emailInput.value.trim()
  const password = teacherPassword.value
  const confirmation = teacherConfirmPassword.value
  const usernameRegex = /^(?=.{3,30}$)[a-zA-Z'-]+( [a-zA-Z'-]+)*$/
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  const teacherEmailRegex = /^[a-zA-Z0-9._%+-]+@teacher(?:\.[a-zA-Z0-9-]+)+$/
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
  } else if (!teacherEmailRegex.test(email)) {
    showError(emailInput, "Only @teacher email addresses are allowed")
    valid = false
  } else {
    clearError(emailInput)
  }
  if (!passwordRegex.test(password) || password === "") {
    showError(teacherPassword, "Min 8 characters with upper, lower, number and symbol (@$!%*?&)")
    valid = false
  } else {
    clearError(teacherPassword)
  }
  if (confirmation === "" || password !== confirmation) {
    showError(teacherConfirmPassword, "Passwords do not match")
    valid = false
  } else {
    clearError(teacherConfirmPassword)

  }

  const msg = document.getElementById("registerMessage")
  if (!termsInput.checked) {
    msg.innerText = "Please confirm your details are correct"
    msg.className = "register-message register-message-error"
    valid = false
  } else {
    msg.innerText = ""
    msg.className = "register-message"
  }

  if (!valid) {
    return
  }

  let teacher = []
  try {
    teacher = JSON.parse(localStorage.getItem('teacher')) || []
  } catch {
    teacher = []
  }

  const existingteacher = teacher.find((cv) => cv.email === email)
  if (existingteacher) {
    showError(emailInput, "User already exists")
    return
  }

  teacher.push({ employeeId, phonenumber, name, email, password, department, qualification, experience, subject })
  localStorage.setItem('teacher', JSON.stringify(teacher))
  window.location.assign("./login.html")
}
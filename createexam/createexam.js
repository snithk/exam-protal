// ---------- Login check ----------

// The teacher who logged in (saved by login.js, without the password)
// Broken data counts as logged out, so the page goes to login instead of crashing.
function readLoggedInUser() {
  try {
    return JSON.parse(localStorage.getItem("user"))
  } catch {
    return null
  }
}

const teacher = readLoggedInUser()

// Letters shown next to the four options
const OPTION_LETTERS = ["A", "B", "C", "D"]

// ---------- Saving and reading exams ----------

// All exams from every teacher. Always returns an array.
function readExams() {
  try {
    const data = JSON.parse(localStorage.getItem("exams"))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Adds one exam to the list without touching the exams already saved
function saveExam(exam) {
  const exams = readExams()
  exams.push(exam)
  localStorage.setItem("exams", JSON.stringify(exams))
}

// A different id every time, e.g. "exam-1765891200000-k3j9x"
function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

// ---------- Error messages ----------

// Shows a message under a field and outlines it in red
function showError(input, message) {
  input.classList.add("invalid")
  const small = input.closest(".field").querySelector(".error")
  if (small) small.innerText = message
}

// Removes every error message and red outline on the page
function clearErrors() {
  document.querySelectorAll(".invalid").forEach((input) => input.classList.remove("invalid"))
  document.querySelectorAll(".error").forEach((small) => { small.innerText = "" })
  document.querySelectorAll(".question-card.has-error").forEach((card) => card.classList.remove("has-error"))
  showFormMessage("")
}

function showFormMessage(text, type) {
  const message = document.getElementById("formMessage")
  message.innerText = text
  message.className = "form-message" + (type ? ` ${type}-text` : "")
}

// ---------- Teacher details in the top bar ----------

function getInitials(name) {
  return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()
}

function showTeacher() {
  document.getElementById("avatar").innerText = getInitials(teacher.name)
  document.getElementById("teacherName").innerText = teacher.name
  document.getElementById("teacherRole").innerText = `Teacher · ${teacher.department}`
}

// ---------- Questions ----------

const questionList = document.getElementById("questionList")

// Builds one empty question card. Each card gets its own id, which is also the
// name of its four radio buttons, so ticking an answer in one question never
// un-ticks another question.
function createQuestionCard() {
  const questionId = makeId("q")
  const card = document.createElement("div")
  card.className = "question-card"
  card.dataset.id = questionId

  const optionRows = OPTION_LETTERS.map((letter, index) => `
    <div class="option-row">
      <input type="radio" name="${questionId}" value="${index}" aria-label="Option ${letter} is the correct answer">
      <span class="option-letter">${letter}</span>
      <input type="text" class="option-input" placeholder="Option ${letter}" aria-label="Option ${letter}">
    </div>
  `).join("")

  card.innerHTML = `
    <div class="question-head">
      <h3 class="question-title">Question</h3>
      <button type="button" class="btn small danger-outline remove-btn"><i class="bx bx-trash"></i>Remove</button>
    </div>

    <div class="field">
      <label>Question</label>
      <textarea class="question-text" placeholder="Type the question"></textarea>
      <small class="error"></small>
    </div>

    <div class="field">
      <label>Options <span class="muted">(tick the correct answer)</span></label>
      <div class="options">${optionRows}</div>
      <small class="error options-error"></small>
    </div>

    <div class="field marks-field">
      <label>Marks</label>
      <input type="number" class="marks-input" min="1" step="1" value="1">
      <small class="error"></small>
    </div>
  `
  return card
}

// shouldFocus: put the cursor in the new question (not when the page first opens)
function addQuestion(shouldFocus = true) {
  const card = createQuestionCard()
  questionList.append(card)
  updateQuestions()
  if (shouldFocus) card.querySelector(".question-text").focus()
}

function removeQuestion(card) {
  card.remove()
  updateQuestions()
}

// Renumbers the cards and updates the question count and total marks
function updateQuestions() {
  const cards = questionList.querySelectorAll(".question-card")

  cards.forEach((card, index) => {
    card.querySelector(".question-title").innerText = `Question ${index + 1}`
  })

  document.getElementById("questionCount").innerText = cards.length

  // Message when every question has been removed
  let empty = questionList.querySelector(".empty-questions")
  if (cards.length === 0 && !empty) {
    empty = document.createElement("p")
    empty.className = "empty-questions"
    empty.innerText = "No questions yet. Click “Add question” to add one."
    questionList.append(empty)
  } else if (cards.length > 0 && empty) {
    empty.remove()
  }

  updateTotalMarks()
}

function updateTotalMarks() {
  let total = 0
  questionList.querySelectorAll(".marks-input").forEach((input) => {
    const marks = Number(input.value)
    if (marks > 0) total += marks
  })
  document.getElementById("totalMarks").value = total
}

// ---------- Checking the form ----------

// Today's date as "2026-12-15", used as the earliest date in the date picker
function todayKey() {
  const now = new Date()
  const twoDigits = (number) => String(number).padStart(2, "0")
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`
}

// Checks the exam details. Returns them, or null if something is wrong.
function readExamDetails() {
  const titleInput = document.getElementById("title")
  const subjectInput = document.getElementById("subject")
  const branchInput = document.getElementById("branch")
  const yearInput = document.getElementById("year")
  const dateInput = document.getElementById("examDate")
  const timeInput = document.getElementById("startTime")
  const durationInput = document.getElementById("duration")
  
  const title = titleInput.value.trim()
  const subject = subjectInput.value.trim()
  const branch = branchInput.value
  const year = yearInput.value
  const date = dateInput.value
  const time = timeInput.value
  const duration = Number(durationInput.value)

  let valid = true

  if (title === "") {
    showError(titleInput, "Enter the exam title")
    valid = false
  }

  if (subject === "") {
    showError(subjectInput, "Enter the subject")
    valid = false
  }

  if (branch === "") {
    showError(branchInput, "Select a branch")
    valid = false
  }

  if (year === "") {
    showError(yearInput, "Select a year")
    valid = false
  }

  if (date === "") {
    showError(dateInput, "Choose the exam date")
    valid = false
  }

  if (time === "") {
    showError(timeInput, "Choose the start time")
    valid = false
  }

  // "2026-12-16" + "10:00" → "2026-12-16T10:00", the format from Step 0
  const startTime = `${date}T${time}`
  if (date !== "" && time !== "") {
    const start = new Date(startTime).getTime()
    if (Number.isNaN(start)) {
      showError(dateInput, "Enter a valid date")
      valid = false
    } else if (start <= Date.now()) {
      showError(timeInput, "The start time must be in the future")
      valid = false
    }
  }

  if (!Number.isInteger(duration) || duration <= 0) {
    showError(durationInput, "Duration must be a whole number of minutes, more than 0")
    valid = false
  }

  return valid ? { title, subject, branch, year, startTime, duration } : null
}

// Checks every question. Returns the list of questions, or null if something is wrong.
function readQuestions() {
  const cards = questionList.querySelectorAll(".question-card")
  const questions = []
  let valid = true

  if (cards.length === 0) {
    document.getElementById("questionsError").innerText = "Add at least one question"
    return null
  }

  cards.forEach((card) => {
    let cardValid = true

    const textInput = card.querySelector(".question-text")
    const optionInputs = card.querySelectorAll(".option-input")
    const checked = card.querySelector('input[type="radio"]:checked')
    const marksInput = card.querySelector(".marks-input")
    const optionsError = card.querySelector(".options-error")

    const question = textInput.value.trim()
    const options = [...optionInputs].map((input) => input.value.trim())
    const marks = Number(marksInput.value)

    if (question === "") {
      showError(textInput, "Type the question")
      cardValid = false
    }

    // Outline every empty option, then one message under the options
    const optionMessages = []
    optionInputs.forEach((input) => {
      if (input.value.trim() === "") input.classList.add("invalid")
    })
    if (options.some((option) => option === "")) {
      optionMessages.push("Fill in all four options")
    }
    if (!checked) {
      optionMessages.push("Tick the correct answer")
    }
    if (optionMessages.length > 0) {
      optionsError.innerText = optionMessages.join(" · ")
      cardValid = false
    }

    if (!Number.isInteger(marks) || marks <= 0) {
      showError(marksInput, "Marks must be a whole number, more than 0")
      cardValid = false
    }

    if (cardValid) {
      questions.push({
        id: card.dataset.id,
        question,
        options,
        correctAnswer: Number(checked.value), // 0 = A, 1 = B, 2 = C, 3 = D
        marks
      })
    } else {
      card.classList.add("has-error")
      valid = false
    }
  })

  return valid ? questions : null
}

// ---------- Saving ----------

function handleSubmit(event) {
  event.preventDefault()
  clearErrors()

  // Run both checks so every mistake is shown at once
  const details = readExamDetails()
  const questions = readQuestions()

  if (!details || !questions) {
    showFormMessage("Please fix the fields marked in red.", "error")
    const firstProblem = document.querySelector(".invalid, .question-card.has-error, #questionsError:not(:empty)")
    if (firstProblem) firstProblem.scrollIntoView({ behavior: "smooth", block: "center" })
    return
  }

  const exam = {
    id: makeId("exam"),
    ...details,
    totalMarks: questions.reduce((total, question) => total + question.marks, 0),
    questions,
    createdBy: teacher.email, // only the email, never the password
    createdAt: new Date().toISOString()
  }

  try {
    saveExam(exam)
  } catch {
    showFormMessage("The exam could not be saved. Browser storage may be full.", "error")
    return
  }

  // Stop double-saving, then go back to the dashboard
  document.getElementById("saveBtn").disabled = true
  showFormMessage(`“${exam.title}” saved with ${questions.length} question(s). Going back to the dashboard…`, "success")
  setTimeout(() => {
    window.location.assign("../teacherdashboard/teacherdashboard.html")
  }, 1500)
}

// ---------- Events ----------

document.getElementById("addQuestionBtn").addEventListener("click", addQuestion)
document.getElementById("addQuestionBottomBtn").addEventListener("click", addQuestion)
document.getElementById("examForm").addEventListener("submit", handleSubmit)

// One listener for every Remove button, even on cards added later
questionList.addEventListener("click", (event) => {
  const removeBtn = event.target.closest(".remove-btn")
  if (removeBtn) removeQuestion(removeBtn.closest(".question-card"))
})

// Keep the total marks up to date while typing
questionList.addEventListener("input", (event) => {
  if (event.target.classList.contains("marks-input")) updateTotalMarks()
})

// ---------- Start ----------

// Only a logged-in teacher can create exams
if (!teacher || teacher.role !== "teacher") {
  window.location.replace("../loginand%20registartion/login.html")
} else {
  showTeacher()
  document.getElementById("examDate").min = todayKey()
  addQuestion(false) // start with one empty question
}

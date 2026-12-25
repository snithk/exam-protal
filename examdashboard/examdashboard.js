// ---------- Who is taking which exam ----------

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

// The exam id from the address, e.g. examdashboard.html?id=exam-1765891200000-k3j9x
const examId = new URLSearchParams(window.location.search).get("id")

const LETTERS = ["A", "B", "C", "D"]
const yearNames = { 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "4th year" }

// ---------- Exam state ----------

let exam = null          // the exam being taken
let currentIndex = 0     // question on screen (0 = first)
let answers = []         // answers[i] = chosen option 0–3, or null if not answered
let reviewFlags = []     // reviewFlags[i] = true when marked for review
let visited = []         // visited[i] = true once the question has been opened
let timerId = null       // setInterval id of the countdown
let isSubmitted = false  // stops a second submit (button + timer at the same moment)

// ---------- localStorage ----------

function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function findExam(id) {
  return readList("exams").find((item) => item.id === id)
}

// This student's submission for this exam, if there is one
function findMySubmission() {
  return readList("submissions").find((item) =>
    item.examId === examId && item.studentEmail === student.email
  )
}

// Adds a submission without touching the ones already saved
function saveSubmission(submission) {
  const submissions = readList("submissions")
  submissions.push(submission)
  localStorage.setItem("submissions", JSON.stringify(submissions))
}

// Answers in progress are kept under "examProgress", one entry per student per exam,
// so a page refresh in the middle of the exam does not lose them.
// The entry is deleted when the exam is submitted.
function progressKey() {
  return `${examId}|${student.email}`
}

function readAllProgress() {
  try {
    return JSON.parse(localStorage.getItem("examProgress")) || {}
  } catch {
    return {}
  }
}

function saveProgress() {
  const all = readAllProgress()
  all[progressKey()] = { answers, reviewFlags, visited, currentIndex }
  localStorage.setItem("examProgress", JSON.stringify(all))
}

function loadProgress() {
  return readAllProgress()[progressKey()] || null
}

function clearProgress() {
  const all = readAllProgress()
  delete all[progressKey()]
  localStorage.setItem("examProgress", JSON.stringify(all))
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

// ---------- Time ----------

function getStartTime() {
  return new Date(exam.startTime).getTime()
}

function getEndTime() {
  return getStartTime() + exam.duration * 60 * 1000
}

function formatDateTime(time) {
  return new Date(time).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"
  })
}

// 125 seconds → "02:05", over an hour → "1:02:05"
function formatCountdown(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const twoDigits = (number) => String(number).padStart(2, "0")
  return hours > 0
    ? `${hours}:${twoDigits(minutes)}:${twoDigits(seconds)}`
    : `${twoDigits(minutes)}:${twoDigits(seconds)}`
}

// ---------- Messages instead of the exam ----------

// type: "info" | "success" | "warning" | "danger"
function showMessage(title, text, type = "info", icon = "bx-info-circle") {
  document.getElementById("examArea").hidden = true
  document.getElementById("headerRight").hidden = true

  const iconBox = document.getElementById("messageIcon")
  iconBox.className = `message-icon ${type}`
  iconBox.innerHTML = `<i class="bx ${icon}"></i>`
  document.getElementById("messageTitle").innerText = title
  document.getElementById("messageText").innerText = text
  document.getElementById("messageScore").hidden = true
  document.getElementById("examMessage").hidden = false
}

function showScore(submission) {
  const score = document.getElementById("messageScore")
  score.innerHTML = `${submission.score} / ${submission.totalMarks}<small>${submission.correctCount} of ${submission.answers.length} questions correct</small>`
  score.hidden = false
}

function showExamHeader() {
  document.title = `Exam Portal — ${exam.subject} ${exam.title}`
  document.getElementById("examTitle").innerText = `${exam.subject} — ${exam.title}`
  document.getElementById("examInfo").innerText =
    `${exam.branch} · ${yearNames[exam.year] || exam.year} · ${exam.questions.length} questions · ${exam.totalMarks} marks`
}

// ---------- Can this student take this exam now? ----------

// Returns true when the exam can start. Otherwise shows the reason and returns false.
function checkAccess() {
  if (!examId) {
    showMessage("No exam selected", "Open an exam from My Exams to start it.", "warning", "bx-error")
    return false
  }

  exam = findExam(examId)
  if (!exam) {
    showMessage("Exam not found", "This exam does not exist or was removed by the teacher.", "danger", "bx-error-circle")
    return false
  }

  showExamHeader()

  if (!Array.isArray(exam.questions) || exam.questions.length === 0) {
    showMessage("No questions", "This exam has no questions yet. Please contact your teacher.", "warning", "bx-error")
    return false
  }

  if (String(exam.branch) !== String(student.branch) || String(exam.year) !== String(student.year)) {
    showMessage("Not your exam", "This exam is for a different branch or year.", "danger", "bx-block")
    return false
  }

  // Already submitted: never allow a second attempt
  const submission = findMySubmission()
  if (submission) {
    showMessage("Already submitted",
      `You submitted this exam on ${formatDateTime(submission.submittedAt)}. Each exam can only be taken once.`,
      "success", "bx-check-circle")
    showScore(submission)
    return false
  }

  const now = Date.now()

  if (now < getStartTime()) {
    showMessage("Not started yet",
      `This exam starts on ${formatDateTime(getStartTime())}. The Start button on My Exams appears at that time.`,
      "info", "bx-time-five")
    return false
  }

  if (now >= getEndTime()) {
    // The student started, then left before the end: submit what they had saved
    if (loadProgress()) {
      restoreProgress()
      submitExam(true)
      return false
    }
    showMessage("Exam has ended",
      `This exam ended on ${formatDateTime(getEndTime())}. It can no longer be started.`,
      "warning", "bx-time")
    return false
  }

  return true
}

// ---------- Showing questions ----------

function showStudent() {
  const initials = student.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()
  document.getElementById("avatar").innerText = initials
  document.getElementById("studentName").innerText = student.name
  document.getElementById("rollNo").innerText = `Roll no. ${student.rollNo}`
}

function showQuestion() {
  const question = exam.questions[currentIndex]
  const isLast = currentIndex === exam.questions.length - 1
  visited[currentIndex] = true

  document.getElementById("questionNumber").innerText = `Question ${currentIndex + 1} of ${exam.questions.length}`
  document.getElementById("questionMarks").innerText = `${question.marks} mark${question.marks === 1 ? "" : "s"}`
  document.getElementById("questionText").innerText = question.question

  // Options are built with createElement and innerText, so teacher text is never read as HTML
  const options = document.getElementById("options")
  options.innerHTML = ""
  question.options.forEach((optionText, index) => {
    const label = document.createElement("label")
    label.className = "option"

    const radio = document.createElement("input")
    radio.type = "radio"
    radio.name = "answer"
    radio.value = index
    radio.checked = answers[currentIndex] === index

    const letter = document.createElement("span")
    letter.className = "letter"
    letter.innerText = LETTERS[index]

    const text = document.createElement("span")
    text.innerText = optionText

    label.append(radio, letter, text)
    options.append(label)
  })

  // Buttons for this question
  document.getElementById("previousBtn").classList.toggle("disabled", currentIndex === 0)
  document.getElementById("saveBtn").innerHTML = isLast
    ? `Save<i class="bx bx-check"></i>`
    : `Save &amp; next<i class="bx bx-chevron-right"></i>`
  document.getElementById("reviewBtn").innerHTML = reviewFlags[currentIndex]
    ? `<i class="bx bxs-bookmark"></i>Unmark review`
    : `<i class="bx bx-bookmark"></i>Mark for review`
}

// Palette colour for one question
function getQuestionState(index) {
  if (index === currentIndex) return "current"
  if (reviewFlags[index]) return "review"
  if (answers[index] !== null) return "answered"
  if (visited[index]) return "skipped"
  return ""
}

function showPalette() {
  document.getElementById("palette").innerHTML = exam.questions.map((question, index) => `
    <a href="#" class="${getQuestionState(index)}" data-index="${index}" aria-label="Question ${index + 1}">${index + 1}</a>
  `).join("")
}

function showLegend() {
  const total = exam.questions.length
  // Each question is counted once, using the same colour as its palette button
  // (the question on screen counts by its answer, as if it were not current)
  const count = (test) => exam.questions.filter((question, index) => test(index)).length
  const answered = count((i) => !reviewFlags[i] && answers[i] !== null)
  const review = count((i) => reviewFlags[i])
  const skipped = count((i) => !reviewFlags[i] && answers[i] === null && visited[i])
  const notVisited = count((i) => !reviewFlags[i] && answers[i] === null && !visited[i])

  const legend = [
    { label: "Answered", color: "answered", total: answered },
    { label: "Marked for review", color: "review", total: review },
    { label: "Skipped", color: "skipped", total: skipped },
    { label: "Not visited", color: "", total: notVisited }
  ]

  document.getElementById("legend").innerHTML = legend.map((item) => `
    <li><span class="box ${item.color}"></span>${item.label} <strong>${item.total}</strong></li>
  `).join("") + `<li class="muted">Total questions <strong>${total}</strong></li>`
}

function showInstructions() {
  const instructions = [
    "Each question has only one correct answer.",
    "Unanswered questions get 0 marks. There is no negative marking.",
    "Questions marked for review are still marked if you chose an answer.",
    `The exam submits automatically at ${new Date(getEndTime()).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}.`,
    "Your answers are saved if the page reloads. You can submit only once."
  ]
  document.getElementById("instructionList").innerHTML =
    instructions.map((instruction) => `<li>${instruction}</li>`).join("")
}

function refreshScreen() {
  showQuestion()
  showPalette()
  showLegend()
}

// ---------- Moving between questions ----------

function goToQuestion(index) {
  // stay inside the first and last question
  currentIndex = Math.min(Math.max(index, 0), exam.questions.length - 1)
  saveProgress()
  refreshScreen()
  window.scrollTo({ top: 0, behavior: "smooth" })
}

// The deadline has passed: stop taking answers and submit
function deadlinePassed() {
  if (Date.now() >= getEndTime()) {
    submitExam(true)
    return true
  }
  return false
}

function selectAnswer(index) {
  if (isSubmitted || deadlinePassed()) return
  answers[currentIndex] = index
  saveProgress()
  showPalette()
  showLegend()
}

function clearAnswer() {
  if (isSubmitted || deadlinePassed()) return
  answers[currentIndex] = null
  saveProgress()
  refreshScreen()
}

function toggleReview() {
  if (isSubmitted || deadlinePassed()) return
  reviewFlags[currentIndex] = !reviewFlags[currentIndex]
  saveProgress()
  refreshScreen()
}

// ---------- Timer ----------

// Counts down to the exam's end time (not from when the page opened),
// so joining late or refreshing never gives extra time.
function updateTimer() {
  const secondsLeft = Math.max(0, Math.ceil((getEndTime() - Date.now()) / 1000))
  document.getElementById("timeLeft").innerText = formatCountdown(secondsLeft)
  document.getElementById("timer").classList.toggle("low", secondsLeft <= 60)

  if (secondsLeft === 0) {
    submitExam(true)
  }
}

function startTimer() {
  updateTimer()
  timerId = setInterval(updateTimer, 1000)
}

// ---------- Submitting ----------

// Compares every answer with the question's correctAnswer and adds up the marks
function calculateResult() {
  let score = 0
  let correctCount = 0

  const details = exam.questions.map((question, index) => {
    const selectedAnswer = answers[index] // null when not answered
    const isCorrect = selectedAnswer !== null && selectedAnswer === Number(question.correctAnswer)
    const marksAwarded = isCorrect ? Number(question.marks) : 0

    score += marksAwarded
    if (isCorrect) correctCount++

    return { questionId: question.id, selectedAnswer, isCorrect, marksAwarded }
  })

  const totalMarks = exam.questions.reduce((total, question) => total + Number(question.marks), 0)
  return { details, score, correctCount, totalMarks }
}

function openConfirm() {
  if (isSubmitted || deadlinePassed()) return
  const answered = answers.filter((answer) => answer !== null).length
  const unanswered = exam.questions.length - answered
  document.getElementById("confirmText").innerText = unanswered > 0
    ? `You answered ${answered} of ${exam.questions.length} questions. ${unanswered} unanswered question(s) will get 0 marks.`
    : `You answered all ${exam.questions.length} questions.`
  document.getElementById("confirmDialog").showModal()
}

// isAutomatic: true when the timer ran out (or the deadline passed)
function submitExam(isAutomatic) {
  if (isSubmitted) return
  isSubmitted = true
  clearInterval(timerId)

  const dialog = document.getElementById("confirmDialog")
  if (dialog.open) dialog.close()

  // Another tab may have submitted already: never save a second submission
  const existing = findMySubmission()
  if (existing) {
    clearProgress()
    showMessage("Already submitted", "This exam was already submitted. Each exam can only be taken once.", "success", "bx-check-circle")
    showScore(existing)
    return
  }

  const result = calculateResult()
  const submission = {
    id: makeId("sub"),
    examId: exam.id,
    examTitle: exam.title,
    subject: exam.subject,
    studentName: student.name,
    studentEmail: student.email,
    rollNo: student.rollNo,
    answers: result.details,
    score: result.score,
    totalMarks: result.totalMarks,
    correctCount: result.correctCount,
    autoSubmitted: Boolean(isAutomatic),
    submittedAt: new Date().toISOString()
  }

  try {
    saveSubmission(submission)
  } catch {
    isSubmitted = false
    showMessage("Could not submit", "Your answers could not be saved. Browser storage may be full. Do not close this page; ask your teacher for help.", "danger", "bx-error-circle")
    return
  }

  clearProgress()
  showMessage(
    isAutomatic ? "Time is up — exam submitted" : "Exam submitted",
    isAutomatic
      ? "The exam ended, so your answers were submitted automatically."
      : "Your answers have been saved. You can close this page.",
    "success", "bx-check-circle"
  )
  showScore(submission)
}

// ---------- Events ----------

function setupEvents() {
  document.getElementById("options").addEventListener("change", (event) => {
    if (event.target.name === "answer") selectAnswer(Number(event.target.value))
  })

  document.getElementById("previousBtn").addEventListener("click", (event) => {
    event.preventDefault()
    goToQuestion(currentIndex - 1)
  })

  document.getElementById("saveBtn").addEventListener("click", (event) => {
    event.preventDefault()
    if (currentIndex === exam.questions.length - 1) {
      // last question: stay here, the student submits with the Submit button
      saveProgress()
      refreshScreen()
      document.getElementById("submitBtn").focus()
    } else {
      goToQuestion(currentIndex + 1)
    }
  })

  document.getElementById("clearBtn").addEventListener("click", (event) => {
    event.preventDefault()
    clearAnswer()
  })

  document.getElementById("reviewBtn").addEventListener("click", (event) => {
    event.preventDefault()
    toggleReview()
  })

  document.getElementById("palette").addEventListener("click", (event) => {
    event.preventDefault()
    const link = event.target.closest("a")
    if (link) goToQuestion(Number(link.dataset.index))
  })

  document.getElementById("submitBtn").addEventListener("click", openConfirm)
  document.getElementById("cancelSubmitBtn").addEventListener("click", () => document.getElementById("confirmDialog").close())
  document.getElementById("confirmSubmitBtn").addEventListener("click", () => submitExam(false))
}

// ---------- Start ----------

// Puts back answers saved before a refresh
function restoreProgress() {
  const count = exam.questions.length
  const saved = loadProgress()

  answers = Array(count).fill(null)
  reviewFlags = Array(count).fill(false)
  visited = Array(count).fill(false)
  currentIndex = 0

  if (saved) {
    for (let i = 0; i < count; i++) {
      const answer = saved.answers?.[i]
      answers[i] = Number.isInteger(answer) && answer >= 0 && answer <= 3 ? answer : null
      reviewFlags[i] = Boolean(saved.reviewFlags?.[i])
      visited[i] = Boolean(saved.visited?.[i])
    }
    if (Number.isInteger(saved.currentIndex) && saved.currentIndex < count) currentIndex = saved.currentIndex
  }
}

function startExam() {
  restoreProgress()
  showStudent()
  showInstructions()
  setupEvents()

  document.getElementById("examMessage").hidden = true
  document.getElementById("examArea").hidden = false
  document.getElementById("headerRight").hidden = false

  refreshScreen()
  saveProgress()
  startTimer()
}

// Only a logged-in student can take an exam
if (!student || student.role !== "student") {
  window.location.replace("../loginand%20registartion/login.html")
} else if (checkAccess()) {
  startExam()
}

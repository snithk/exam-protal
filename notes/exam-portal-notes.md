# Exam Portal: Notes

Each folder has three parts:

- **Events**: what the user does, and which function runs
- **Functions**: what each function does
- **Why this line**: why the important lines are used

# Data flow

Everything is stored in the browser, in `localStorage`.

| Key | What is inside | Saved by | Read by |
|---|---|---|---|
| `student` | all student accounts | register.js, profile.js | login, all student pages, teacher dashboard, admin |
| `teacher` | all teacher accounts | teacherregistration.js, teacherprofile.js | login, teacher profile, admin |
| `admin` | the admin account | login.js | login |
| `user` | who is logged in now | login.js, teacherprofile.js | every page after login |
| `exams` | all exams | createexam.js | student, teacher and admin pages |
| `submissions` | finished exams with scores | examdashboard.js | results, teacher and admin pages |
| `examProgress` | answers of an unfinished exam | examdashboard.js | examdashboard.js |

**Order:** register → login → teacher creates exam → student takes exam → results are shown.

# Common functions (used in many folders)

1. **readLoggedInUser()** → gets the logged-in user's details from `localStorage` key `user`.
2. **findLoggedInStudent()** → gets the email from `user`, then finds the full details in the `student` list.
3. **readList(key)** → gets a saved list. If there is no data, it gives an empty list `[]`.
4. **showError(input, message)** → makes the input red and writes the message under it.
5. **clearError(input)** → removes the red and the message from one input.
6. **getInitials(name)** → "Ravi Kumar" becomes "RK", for the round avatar.
7. **escapeHTML(text)** → makes typed text safe, so `<b>` shows as text and does not become HTML.
8. **getExamStatus(exam)** → gives "Scheduled", "Live" or "Completed" from the clock.
9. **formatDate()**, **formatTime()**, **formatDateTime()** → make a date or time easy to read, like "16 Dec 2026, 10:00 am".

| Line | Why this line is used |
|---|---|
| `JSON.parse(...)` | localStorage keeps only text. This turns the text back into data. |
| `JSON.stringify(...)` | Turns data into text, so it can be saved. |
| `try { } catch { }` | If the saved data is broken, the page does not crash. |
| `list.map(...).join("")` | Makes HTML for each item, then joins it into one text. |
| `list.filter(...)` | Keeps only the items that match. |
| `list.find(...)` | Gives the first item that matches. |
| `window.location.replace(login)` | Sends a user who is not allowed to the login page. |

**Logout** on every page: `onclick` → `localStorage.removeItem('user')` → the user is logged out.

# 1. loginand registartion

## login.js

| Event | Where | Function called |
|---|---|---|
| `onclick` | Sign in button | `login()` |
| page opens | no event | creates the admin account if there is none |

1. **readList(key)** → gets the admin, student or teacher list.
2. **login()** → checks the email and password, saves the user, and opens the right dashboard.

| Line | Why this line is used |
|---|---|
| `emailInput.value.trim()` | Gets the typed email and removes extra spaces. |
| `emailRegex.test(email)` | Checks that the email is written correctly. |
| `studentEmailRegex.test(email)` | Checks for `@student`, so it looks in the student list. |
| `teacherEmailRegex.test(email)` | Checks for `@teacher`, so it looks in the teacher list. |
| `users.find((user) => user.email === email)` | Finds the account with this email. |
| `details.password === password` | Checks that the password is correct. |
| `const { password: _, ...teacherDetails } = details` | Takes out the password, so it is not saved in `user`. |
| `localStorage.setItem("user", ...)` | Remembers who logged in. |
| `window.location.assign(...)` | Opens the dashboard. |

## register.js (student)

| Event | Where | Function called |
|---|---|---|
| `onclick` | Create account button | `register()` |

1. **register()** → checks every field, then adds the student to the `student` list and opens login.

| Line | Why this line is used |
|---|---|
| `let valid = true` | Becomes `false` if any field is wrong. |
| `.toUpperCase()` | Saves the roll number in capital letters. |
| `password !== confirmation` | Checks that both passwords are the same. |
| `if (!valid) return` | Stops here, so wrong details are not saved. |
| `users.find(...)` | Checks if the email or roll number is already registered. |
| `users.push({...})` | Adds the new student to the list. |

## teacherregistration.js

| Event | Where | Function called |
|---|---|---|
| `onclick` | Register as teacher button | `rigister()` |

1. **rigister()** → checks name, email, password and the tick box, then adds the teacher to the `teacher` list.

| Line | Why this line is used |
|---|---|
| `teacherEmailRegex.test(email)` | Only `@teacher` emails are allowed. |
| `!termsInput.checked` | Shows a message if the box is not ticked. |
| `teacher.find((cv) => cv.email === email)` | Stops the same email registering twice. |

# 2. createexam

| Event | Where | Function called |
|---|---|---|
| `click` | Add question (top and bottom) | `addQuestion()` |
| `click` | Remove button on a card | `removeQuestion(card)` |
| `input` | Marks box | `updateTotalMarks()` |
| `submit` | Save exam | `handleSubmit(event)` |
| page opens | no event | `showTeacher()`, `todayKey()`, `addQuestion(false)` |

1. **readLoggedInUser()** → gets the logged-in user's details from localStorage.
2. **teacher** variable → holds the answer of `readLoggedInUser()`.
3. **readExams()** → gets all the exams from the `exams` key.
4. **saveExam(exam)** → adds the new exam to the list and saves the list in localStorage.
5. **makeId(prefix)** → makes a different id each time, like `exam-1765891200000-k3j9x`.
6. **showError(input, message)** → makes the input red and shows the message under it.
7. **clearErrors()** → removes all the errors from the page.
8. **showFormMessage(text, type)** → shows one message for the whole form.
9. **showTeacher()** → shows the teacher's name, initials and department at the top.
10. **createQuestionCard()** → makes one empty question card.
11. **addQuestion()** → calls `createQuestionCard()` and puts the card on the page.
12. **removeQuestion(card)** → removes that card from the page.
13. **updateQuestions()** → numbers the cards again and updates the count.
14. **updateTotalMarks()** → adds the marks of all the questions.
15. **todayKey()** → gives today's date, like `2026-12-20`.
16. **readExamDetails()** → checks title, subject, date and so on. Gives the details, or `null` if wrong.
17. **readQuestions()** → checks every question. Gives the list, or `null` if wrong.
18. **handleSubmit(event)** → checks everything, makes the exam, saves it and opens the dashboard.

| Line | Why this line is used |
|---|---|
| `${prefix}-...` | Puts the value of `prefix` ("exam" or "q") at the start of the id. |
| `Date.now()` | Gives the time now in milliseconds, so the id changes each time. |
| `Math.random().toString(36).slice(2, 7)` | Makes up to 5 random characters from 0 to 9 and a to z. |
| `input.closest(".field")` | Goes up from the input to the nearest `.field` box. |
| `.querySelector(".error")` | Looks down inside that box for the error text. |
| `card.dataset.id = questionId` | Keeps the id on the card, so it can be read when saving. |
| `name="${questionId}"` | Makes the 4 radio buttons of one question a group. |
| `event.target.closest(".remove-btn")` | Finds the Remove button, even if the icon was clicked. |
| `String(number).padStart(2, "0")` | Makes 5 into "05" for the date. |
| `new Date(startTime).getTime()` | Turns the date into a number, to compare with now. |
| `start <= Date.now()` | Checks if the time has already passed. |
| `event.preventDefault()` | Stops the form from reloading the page. |
| `Number(checked.value)` | The ticked answer as a number: 0 = A, 1 = B, 2 = C, 3 = D. |
| `...details` | Copies all the exam details into the exam. |
| `questions.reduce(...)` | Adds all the marks together. |
| `createdBy: teacher.email` | Remembers which teacher made the exam. |
| `setTimeout(..., 1500)` | Waits 1.5 seconds, then opens the dashboard. |

# 3. studentdashboard

| Event | Where | Function called |
|---|---|---|
| page opens | no event | `showStudent()`, `showStats()`, `showUpcomingExams()`, `showNotices()`, `showResults()` |
| every 30 seconds | `setInterval` | `showStats()`, `showUpcomingExams()` |

1. **showStudent()** → shows the name, photo, roll number, branch and year.
2. **getUpcomingExams()** → gets live and scheduled exams for this student's branch and year.
3. **hasSubmitted(exam)** → gives `true` if the student already finished this exam.
4. **formatStart(startTime)** → makes the date easy to read.
5. **showStats()** → shows the four boxes at the top.
6. **showUpcomingExams()** → fills the exam table, with a Start button only for live exams.
7. **showNotices()** → shows the notices.
8. **showResults()** → shows the result bars.

| Line | Why this line is used |
|---|---|
| `.slice(0, UPCOMING_LIMIT)` | Shows only the first 5 exams. |
| `.sort((a, b) => a.startTime.localeCompare(b.startTime))` | Puts the soonest exam first. |
| `?id=${encodeURIComponent(exam.id)}` | Sends the exam id to the exam page in the link. |
| `setInterval(..., 30 * 1000)` | Runs again every 30 seconds, so an exam becomes Live by itself. |

**Remember:** only the "Upcoming exams" number and the exam table are real. The other three boxes, the notices and the results are sample data written in the file.

# 4. myexams

| Event | Where | Function called |
|---|---|---|
| `input` | Search box | `showCompletedExams()` |
| `change` | Type filter | `showCompletedExams()` |
| `click` | Details button | `openDetails(exam)` |
| `click` | Dark area outside the dialog | closes the dialog |
| page opens | no event | `showStudent()`, `showExams()` |
| every 30 seconds | `setInterval` | `showExams()` |

1. **getMyExams()** → gets exams for this student's branch and year.
2. **getEndTime(exam)** → start time + duration.
3. **groupExams()** → puts the exams into Live, Scheduled and Completed.
4. **showSummary(groups)** → shows how many are in each group.
5. **showLiveExams()** → shows live exams with a Start button, or "Submitted".
6. **showScheduledExams()** → shows coming exams with a Details button.
7. **showTypeFilter()** → fills the filter with the exam titles.
8. **showCompletedExams()** → shows finished exams that match the search and filter.
9. **openDetails(exam)** → opens the dialog with the exam details.
10. **showExams()** → calls all the functions above to draw the page again.
11. **examLink(exam)** → makes the link to the exam page, with the exam id in it.

| Line | Why this line is used |
|---|---|
| `exam.duration * 60 * 1000` | Changes minutes to milliseconds. |
| `groups[getExamStatus(exam)].push(exam)` | Puts the exam in the correct group. |
| `[...new Set(titles)]` | Removes repeated titles. |
| `.toLowerCase().includes(search)` | Searches without caring about capital letters. |
| `button.dataset.id` | Reads which exam the button belongs to. |
| `.showModal()` | Opens the dialog. |

# 5. schedule

| Event | Where | Function called |
|---|---|---|
| `click` | Previous month | `showMonth(year, month - 1)` |
| `click` | Next month | `showMonth(year, month + 1)` |
| `click` | Today | `showMonth(this year, this month)` |
| page opens | no event | `showStudent()`, `showSummary()`, `showMonth()` |
| every 30 seconds | `setInterval` | `refresh()` |

1. **readMyExams()** → gets the student's exams and adds the date, status and submitted.
2. **dateKey(date)** → makes a date into text like `2026-12-14`.
3. **showSummary()** → shows how many are live and coming up.
4. **showCalendar()** → draws the days of the month and the exams on them.
5. **showAgenda()** → shows the list of exams in this month.
6. **showMonth(year, monthIndex)** → changes the month, then calls `showCalendar()` and `showAgenda()`.
7. **refresh()** → reads the exams again and draws the page again.

| Line | Why this line is used |
|---|---|
| `new Date(year, month + 1, 0).getDate()` | Day 0 of the next month is the last day of this month, so it gives the number of days. |
| `(month.getDay() + 6) % 7` | Finds how many empty boxes come before day 1. The week starts on Monday. |
| `.repeat(emptyDays)` | Makes that many empty boxes. |
| `exam.startTime.slice(0, 10)` | Takes only the date part of the start time. |

# 6. examdashboard (taking the exam)

| Event | Where | Function called |
|---|---|---|
| `change` | Choosing an option | `selectAnswer(index)` |
| `click` | Previous | `goToQuestion(currentIndex - 1)` |
| `click` | Save & next | `goToQuestion(currentIndex + 1)` |
| `click` | Clear | `clearAnswer()` |
| `click` | Mark for review | `toggleReview()` |
| `click` | Question number | `goToQuestion(index)` |
| `click` | Submit | `openConfirm()` |
| `click` | Cancel in the dialog | closes the dialog |
| `click` | Confirm in the dialog | `submitExam(false)` |
| every 1 second | `setInterval` | `updateTimer()` |
| page opens | no event | `checkAccess()`, then `startExam()` |

1. **findExam(id)** → finds the exam with the id in the link.
2. **findMySubmission()** → checks if the student already submitted this exam.
3. **saveSubmission()** → adds the finished exam to `submissions`.
4. **progressKey()** → makes a separate key for each exam and student.
5. **readAllProgress()**, **saveProgress()** → read all saved progress, and save the answers, so a refresh does not lose them.
6. **loadProgress()**, **restoreProgress()** → bring the saved answers back.
7. **clearProgress()** → deletes the saved progress after submitting.
8. **formatCountdown(seconds)** → makes 125 into "02:05".
9. **showMessage()** → shows a message in place of the exam.
10. **showScore()** → shows the marks after submitting.
11. **checkAccess()** → checks the exam exists, is for this student, is not submitted, and is live now.
12. **showQuestion()** → shows the question and its options.
13. **getQuestionState(index)** → gives the colour name for a question number.
14. **showPalette()**, **showLegend()** → show the question numbers and the counts.
15. **showInstructions()** → shows the exam rules.
16. **refreshScreen()** → calls `showQuestion()`, `showPalette()` and `showLegend()`.
17. **goToQuestion(index)** → opens another question.
18. **deadlinePassed()** → submits the exam if the time is over.
19. **selectAnswer()**, **clearAnswer()**, **toggleReview()** → change the answer or review mark.
20. **updateTimer()**, **startTimer()** → run the countdown.
21. **openConfirm()** → asks before submitting.
22. **calculateResult()** → compares the answers and adds the marks.
23. **submitExam(isAutomatic)** → saves the result and shows the score.
24. **setupEvents()** → connects all the events above.
25. **startExam()** → brings back progress, shows the exam and starts the timer.
26. **getStartTime()**, **getEndTime()** → give the exam's start and end time as a number.
27. **showExamHeader()** → shows the exam's name, class, questions and marks at the top.

| Line | Why this line is used |
|---|---|
| `new URLSearchParams(window.location.search).get("id")` | Reads the exam id from the link. |
| `answers = Array(count).fill(null)` | Makes one empty place for each question. `null` means not answered. |
| `Math.min(Math.max(index, 0), last)` | Stops going before the first or after the last question. |
| `getEndTime() - Date.now()` | Time left. It uses the exam's end time, so a refresh gives no extra time. |
| `selectedAnswer === Number(question.correctAnswer)` | Checks if the answer is correct. |
| `if (isSubmitted) return` | Stops the exam being submitted twice. |
| `clearInterval(timerId)` | Stops the timer. |

# 7. results (student)

| Event | Where | Function called |
|---|---|---|
| `change` | Subject filter | `showResults()` |
| `change` | Sort by | `showResults()` |
| page opens | no event | `showStudent()`, `showStats()`, `showSubjects()`, `showSubjectFilter()`, `showResults()` |

1. **readMyResults()** → gets this student's submissions, newest first.
2. **average(items)** → finds the average score.
3. **scoreBar(score)** → makes the HTML for one score bar.
4. **showStats()** → shows the average, highest, lowest and number of exams.
5. **showSubjects()** → shows the marks for each subject, best first.
6. **showSubjectFilter()** → fills the subject filter.
7. **showResults()** → shows the results table, filtered and sorted.

| Line | Why this line is used |
|---|---|
| `item.studentEmail === student.email` | Shows only this student's results. |
| `Math.round((score / totalMarks) * 100)` | Changes marks to a percentage. |
| `Math.max(...scores)` | Finds the highest score. |
| `score < LOW_SCORE ? "low" : ""` | Gives low scores (below 70) a different colour. |

# 8. profile (student)

| Event | Where | Function called |
|---|---|---|
| `click` | Add / Change photo | opens the file chooser |
| `change` | Photo file chosen | `shrinkPhoto()`, then `saveStudent()` |
| `click` | Remove photo | `saveStudent({ photo: "" })` |
| `click` | Edit | `openDialog("detailsDialog")` |
| `submit` | Name form | `saveStudent({ name })` |
| `click` | Change password | `openDialog("passwordDialog")` |
| `submit` | Password form | checks and saves the new password |
| `click` | Close buttons | closes the dialog |
| page opens | no event | `showProfile()` |

1. **readAccounts()** → gets all the student accounts.
2. **findAccount(accounts)** → finds this student's account.
3. **saveStudent(changes)** → saves the changes and shows the profile again.
4. **showStudent()**, **showDetails()**, **showProfile()** → show the details on the page.
5. **showMessage(text, isError)** → shows "saved" or an error message.
6. **openDialog(id)** → clears the form and opens the dialog.
7. **shrinkPhoto(file)** → cuts the photo to a square and makes it small.

| Line | Why this line is used |
|---|---|
| `Object.assign(account, changes)` | Puts the new values into the account. |
| `async` / `await` | Waits for the photo to be ready before going on. |
| `canvas.toDataURL("image/jpeg", 0.85)` | Turns the photo into text, so localStorage can keep it. |
| `input.value = ""` | Lets the same photo be chosen again. |
| `currentInput.value !== account.password` | Checks the old password before changing it. |

# 9. teacherdashboard

| Event | Where | Function called |
|---|---|---|
| page opens | no event | `showTeacher()`, `showStats()`, `showExams()`, `showQuickActions()`, `showSubmissions()`, `showClassPerformance()` |

1. **readMyExams()** → gets only the exams this teacher made.
2. **readMySubmissions()** → gets the submissions for those exams, newest first.
3. **countMyStudents()** → counts students in the classes the teacher made exams for.
4. **average(items)** → finds the average percentage.
5. **showStats()** → shows the four boxes.
6. **showExams()** → fills the exam table.
7. **showQuickActions()** → shows the shortcut buttons. Only "New exam" has a link now.
8. **showSubmissions()** → shows the latest 5 submissions.
9. **showClassPerformance()** → shows the average of each class.

| Line | Why this line is used |
|---|---|
| `exam.createdBy === teacher.email` | Shows only this teacher's exams. |
| `myExams.some(...)` | Checks if at least one exam is for the student's class. |
| `.hidden = myExams.length > 0` | Hides the "no exams" message when there are exams. |

# 10. teacherresults

| Event | Where | Function called |
|---|---|---|
| `change` | Exam list | `showSelectedExam()` |
| `change` | Sort by | `showSelectedExam()` |
| page opens | no event | `showTeacher()`, `showExamPicker()`, `showSelectedExam()` |

1. **readMyExams()** → gets this teacher's exams, latest first.
2. **readSubmissions(examId)** → gets all submissions for one exam.
3. **showExamPicker()** → fills the exam list.
4. **showExamInfo(exam)** → shows the class, date, duration and marks.
5. **showStats(submissions)** → shows the average, highest and lowest.
6. **showSubmissions(submissions)** → sorts and shows the students' marks.
7. **showSelectedExam()** → finds the chosen exam, then calls functions 2, 4, 5 and 6.

| Line | Why this line is used |
|---|---|
| `submissions.sort((a, b) => b.percent - a.percent)` | Puts the highest score first. |
| `item.autoSubmitted ? ... : ""` | Shows "Time ran out" if the timer submitted the exam. |

# 11. teacherprofile

| Event | Where | Function called |
|---|---|---|
| `click` | Edit | `openDialog("detailsDialog")` |
| `submit` | Details form | `saveTeacher({...})` |
| `click` | Change password | `openDialog("passwordDialog")` |
| `submit` | Password form | `saveTeacher({ password })` |
| `click` | Close buttons | closes the dialog |
| page opens | no event | `showProfile()` |

1. **findLoggedInTeacher()** → finds the logged-in teacher's full account.
2. **saveTeacher(changes)** → saves the changes in both `teacher` and `user`.
3. **showTeacher()**, **showDetails()**, **showProfile()** → show the details on the page.
4. **openDialog(id)**, **showMessage()**, **showError()** → same work as in the student profile.

| Line | Why this line is used |
|---|---|
| `localStorage.setItem("user", ...)` | Other teacher pages read the name from `user`, so it must change too. |
| `localStorage.setItem("teacher", before)` | If saving fails, puts the old data back. |
| `checks.forEach(...)` | Checks all the fields with one loop. |
| `checks.some(([, isCorrect]) => !isCorrect)` | Stops if any field is wrong. |

# 12. admindashboard

| Event | Where | Function called |
|---|---|---|
| `input` | Search box | `showTables()` |
| page opens | no event | `showAdmin()`, `showStats()`, `showTables()`, `showDepartments()`, `showActivities()` |

1. **branchName()**, **yearName()** → change a code to a full name.
2. **teacherName(exam)** → finds the teacher's name from the email in the exam.
3. **matchesSearch(values)** → checks if any value has the search text.
4. **showAdmin()**, **showStats()** → show the admin's name and the totals.
5. **showTable(name, total, rows)** → fills one table and its count.
6. **personCell(person)** → makes the cell with the avatar, name and email.
7. **showStudents()**, **showTeachers()**, **showExams()** → make the rows and call `showTable()`.
8. **showDepartments()** → shows how many students are in each branch.
9. **showActivities()** → shows the latest 6 submissions.
10. **showTables()** → calls the three functions in number 7.

| Line | Why this line is used |
|---|---|
| `readList("user")[0]` | Gets the logged-in admin. |
| `values.some(...)` | One match is enough to show the row. |
| `[...submissions]` | Makes a copy, so the first list does not change when sorting. |

# 13. quizapp (practice project)

| Event | Where | Function called |
|---|---|---|
| `click` | Start | shows the rules box |
| `click` | Exit | hides the rules box |
| `click` | Continue | `showQuestions(0)`, `queCounter(1)`, `startTimer()`, `startTimerLine()` |
| `click` | An option | `optionSelected(div)` |
| `click` | Next | next question, or `showResult()` after the last one |
| `click` | Restart | starts again from question 1 |
| every 1 second | `setInterval` | counts down the time |

1. **showQuestions(index)** → shows one question and its options.
2. **queCounter(number)** → shows "1 of 5 Questions".
3. **optionSelected(answer)** → checks the answer and shows correct or incorrect.
4. **showResult()** → shows the score.
5. **startTimer(time)** → counts down from 15.
6. **startTimerLine(time)** → is for the moving time line.

| Line | Why this line is used |
|---|---|
| `classList.add("activeInfo")` | Adds a class, so CSS shows the box. |
| `classList.remove("activeInfo")` | Removes the class, so CSS hides the box. |
| `clearInterval(counter)` | Stops the timer when an answer is clicked. |
| `option.classList.add('disabled')` | Marks every option as disabled after one is chosen. |

# 14. date (practice calendar)

| Event | Where | Function called |
|---|---|---|
| `click` | Previous | `showMonth(year, month - 1)` |
| `click` | Next | `showMonth(year, month + 1)` |
| `click` | Today | `showMonth(this year, this month)` |
| page opens | no event | `showMonth(this year, this month)` |

1. **showMonth(year, monthIndex)** → changes the month and calls `showCalender()`.
2. **showCalender()** → draws the days of that month.

The month lines are the same as in the **schedule** folder. This is the simple version.

# 15. data

There are no functions or events here. It has only sample data:

- `students.json` → sample students
- `teachers.json` → sample teachers

No HTML or JavaScript file in the project uses these two files now.

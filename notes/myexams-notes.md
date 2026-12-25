# myexams.js: Simple Notes

**What is this file for?** It shows a student their own exams in three sections: Live, Coming up and Completed.

# Learn this first

The whole file does only 4 things:

1. **Get** the student's exams
2. **Group** them into Live, Scheduled and Completed
3. **Show** them on the page
4. **Do it again** every 30 seconds

This is the order when the page opens:

```
page opens
  is a student logged in?   no  → go to the login page
                            yes ↓
  showStudent()             name at the top
  showExams()               the main function
     groupExams()           make the 3 groups
     showSummary()          the counts
     showLiveExams()        section 1
     showScheduledExams()   section 2
     showTypeFilter()       the drop-down
     showCompletedExams()   section 3
  every 30 seconds          showExams() again
```

**The names help you:**

| Name starts with | Its job |
|---|---|
| `read`, `find`, `get` | gives you some data |
| `has` | answers true or false |
| `format` | makes it easy to read |
| `show`, `open` | puts something on the page |

**The example in these notes:** the student is **Ravi**, CSE, year 3. The time now is **20 Dec, 10:30**.

| Exam | For | Time | Length |
|---|---|---|---|
| Maths | CSE, year 3 | 20 Dec, 10:00 | 60 min |
| Java | CSE, year 3 | 22 Dec, 10:00 | 60 min |
| DBMS | CSE, year 3 | 10 Dec, 10:00 | 60 min |
| Physics | ECE, year 3 | 20 Dec, 10:00 | 60 min |

# Part 1: Get the data

These functions read from localStorage. They show nothing on the page.

## 1. findLoggedInStudent()

- **What it does:** Finds the student who logged in.
- **Why it is made:** The page must know who is using it. `user` has only the email, so this finds the full details in the `student` list.
- **Who calls it:** the top of the file, one time. The answer is kept in `student`.
- **Example:** email `ravi@student.in` → Ravi, CSE, year 3

## 2. readExams()

- **What it does:** Gets all the exams of all teachers.
- **Why it is made:** Exams are saved as text. This turns them into a list. If there are none, it gives `[]`, so the page does not crash.
- **Who calls it:** `getMyExams()`
- **Example:** → Maths, Java, DBMS, Physics

## 3. getMyExams()

- **What it does:** Keeps only the exams for this student's branch and year.
- **Why it is made:** Ravi is in CSE, year 3. He should not see ECE exams.
- **Who calls it:** `groupExams()` and the Details click
- **Example:** Physics is for ECE, so it is left out → Maths, Java, DBMS

## 4. hasSubmitted(exam)

- **What it does:** Says `true` if this student already submitted the exam.
- **Why it is made:** A student can take an exam only once. The page must know whether to show Start or Submitted.
- **Who calls it:** `showLiveExams()`
- **Example:** Ravi did not submit Maths → `false`

# Part 2: Small helpers

Each one does one small job for the other functions.

## 5. getEndTime(exam)

- **What it does:** Gives the time when the exam ends.
- **Why it is made:** Only the start time and duration are saved. The end time must be worked out.
- **Who calls it:** `getExamStatus()`, `showLiveExams()`, `openDetails()`
- **Example:** 10:00 + 60 min → 11:00

## 6. getExamStatus(exam)

- **What it does:** Says Scheduled, Live or Completed.
- **Why it is made:** The status changes with the clock, so it is checked each time and never saved.
- **Who calls it:** `groupExams()`, `openDetails()`
- **Example:** now is 10:30, Maths is 10:00 to 11:00 → Live

## 7. escapeHTML(text)

- **What it does:** Makes typed text safe to show.
- **Why it is made:** A teacher may type `<b>` in a title. It should show as words and not work as HTML.
- **Who calls it:** all the functions that put typed text in `innerHTML`
- **Example:** `<b>` → `&lt;b&gt;`

## 8. formatDate(date)

- **What it does:** Makes a date easy to read.
- **Why it is made:** The saved date looks like `2026-12-20T10:00`. That is hard to read.
- **Who calls it:** `showCompletedExams()`, `openDetails()`
- **Example:** → 20 Dec 2026

## 9. formatTime(date)

- **What it does:** Makes a time easy to read.
- **Why it is made:** The same reason, but for the time.
- **Who calls it:** `showLiveExams()`, `showScheduledExams()`, `openDetails()`
- **Example:** → 10:00 am

## 10. examLink(exam)

- **What it does:** Makes the link to the exam page.
- **Why it is made:** The exam page must know which exam to open, so the id goes in the link.
- **Who calls it:** `showLiveExams()`
- **Example:** → `examdashboard.html?id=exam-111`

# Part 3: Put the exams in groups

## 11. groupExams()

- **What it does:** Puts the exams in three lists, Live, Scheduled and Completed, and sorts them by time.
- **Why it is made:** The page has three sections. Each section needs its own list.
- **Who calls it:** `showExams()`, `showCompletedExams()`
- **Example:** Live: Maths. Scheduled: Java. Completed: DBMS

# Part 4: Show it on the page

Each function fills one part of the page.

## 12. showStudent()

- **What it does:** Shows the name, photo, roll number, branch and year at the top.
- **Why it is made:** The student can see whose account is open.
- **Who calls it:** the start code, one time
- **Example:** Ravi Kumar → RK in the round avatar

## 13. showSummary(groups)

- **What it does:** Shows how many exams are in each group.
- **Why it is made:** The student sees the counts quickly.
- **Who calls it:** `showExams()`
- **Example:** 1 live now · 1 coming up · 1 completed

## 14. showLiveExams(liveExams, hasAnyExam)

- **What it does:** Shows the live exams. If the student has no exams at all, it shows a message.
- **Why it is made:** Only live exams can have a Start button.
- **Who calls it:** `showExams()`
- **Example:** Maths with a Start exam button

## 15. showScheduledExams(scheduledExams)

- **What it does:** Shows the coming exams with a Details button.
- **Why it is made:** These cannot start yet, so there is no Start button.
- **Who calls it:** `showExams()`
- **Example:** Java, 22 Dec, Details

## 16. showTypeFilter(completedExams)

- **What it does:** Fills the type drop-down with the exam titles.
- **Why it is made:** The titles come from the real exams, so they cannot be fixed in the HTML.
- **Who calls it:** `showExams()`
- **Example:** All types, Mid-1, Unit Test

## 17. showCompletedExams()

- **What it does:** Shows the finished exams that match the search box and the drop-down.
- **Why it is made:** The list must change when the student types or chooses a type.
- **Who calls it:** `showExams()`, the search box and the drop-down
- **Example:** type db → only DBMS is shown

## 18. openDetails(exam)

- **What it does:** Opens a box with all the details of one exam.
- **Why it is made:** The card is small, so the other details are shown in a box.
- **Who calls it:** a click on a Details button
- **Example:** click Details on Java → date, duration, marks

# Part 5: The main function

## 19. showExams()

- **What it does:** Calls `groupExams()`, and then five show functions to fill the page.
- **Why it is made:** One call draws all the exam sections, so it can run again every 30 seconds.
- **Who calls it:** the start code, and then `setInterval`
- **Example:** Java starts → it moves to Live by itself

# Events

| Event | Where | What runs |
|---|---|---|
| `input` | search box | `showCompletedExams()` |
| `change` | type drop-down | `showCompletedExams()` |
| `click` | Details button | `openDetails(exam)` |
| `click` | dark area outside the box | closes the box |

# Words used many times

| Word | Simple meaning |
|---|---|
| `forEach` | do this for every item |
| `filter` | keep only the items that match |
| `find` | give the first item that matches |
| `some` | is there at least one match? true or false |
| `map` | change every item into something new |
| `join("")` | stick all the pieces together |
| `sort` | put in order |
| `.length` | how many items |
| `a ? b : c` | if a is true use b, if not use c |
| `return` | give the answer back and stop |

# How to study this file

1. Read `showExams()` first. It is the main function.
2. Then read `groupExams()`.
3. Then read `getMyExams()` and `getExamStatus()`.
4. Then read one show function, like `showSummary()`. It is the smallest.
5. Leave `showCompletedExams()` for last. It is the hardest.

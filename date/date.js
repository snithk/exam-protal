const date=new Date()
let month=new Date(date.getFullYear(),date.getMonth(),1)
const weekdays= ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

let week=document.getElementById('weekdays')
week.innerHTML=''
for(let i of weekdays){
    week.innerHTML+= `<div>${i}</div>`
}
function showCalender(){
    let a=document.getElementById('month-title')
    a.innerText=month.toLocaleDateString('en-GB',{month:'long',year:"numeric"})
    const year=month.getFullYear()
    const monthIndex=month.getMonth()
    const daysinmonth=new Date(year,monthIndex+1,0).getDate()
    const emptyDays = (month.getDay()+6)%7
    let days="<div class='empty'></div>".repeat(emptyDays)
    for(let nums=1; nums<=daysinmonth;nums++){
        days+=`<div class="${nums===date.getDate() && monthIndex=== date.getMonth() && year==date.getFullYear()?'today':"" }">${nums}</div>`
    }
    document.getElementById('calendar').innerHTML = days
}
function showMonth(year,monthIndex){
    month=new Date(year,monthIndex,1)
showCalender()
}
showMonth(date.getFullYear(), date.getMonth())
document.getElementById('previousMonth').addEventListener('click', () => showMonth(month.getFullYear(),month.getMonth()-1))
document.getElementById('nextMonth').addEventListener('click',()=>showMonth(month.getFullYear(),month.getMonth()+1))
document.getElementById('todayBtn').addEventListener('click',()=>showMonth(date.getFullYear(),date.getMonth()))


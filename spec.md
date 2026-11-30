# Scheduling Web App

## Purpose
The purpose of our scheduling web app is to help employers schedule large scale projects which will include tasks, task assignments to employees based off hours, and tell the user if they are going over budget.

## Inputs
- Employee name, experience level, capabilities, available hours, hourly wage, and actual hours worked for each selected week
- Project name, start and end dates, project phases and their durations, estimated cost for each phase, and predetermined project budget
- Task status, priority, start and end dates, labor-hour requirements, dependencies, subtasks, assigned employees, and task-splitting settings
- Add a user manual to ensure inputs are compatible.
- Every value the user can enter or change, with units, reasonable ranges,
and the control used to enter it (number box, slider, dropdown, button).
- Employee information and budget can be entered with a text box.
- Project start and end dates can be selected using an interactive calendar.

## Calculations
- Use an 8-hour workday, Monday through Friday, excluding U.S. federal government holidays. Do not schedule work on excluded days.
- Do not include overtime. An employee may be assigned no more than their available hours in each workday, up to 8 hours.
- Allow tasks to be split across employee-days according to the user's task settings. The schedule must respect those settings, employee capabilities and availability, and any task dependencies entered by the user.
- Calculate each task's labor hours as the sum of hours assigned to that task across employees and workdays. Do not count the same employee hours more than once.
- Calculate the earliest project finish date that satisfies the task requirements, dependencies, employee availability, and work calendar above.
- Calculate labor cost as the sum of each employee's hours assigned to tasks multiplied by that employee's hourly rate.
- Calculate total project cost as labor cost plus entered delivery costs. Compare this total with the predetermined budget, but do not create or change the budget.
- Show assigned employee hours, task and project dates, labor cost, delivery cost, and total project cost. Label displayed numbers with their units.

The user-entered task split settings determine how work can be distributed across employee-days.

## Outputs
- **Summary:** Show tasks updated during the previous 7 days and tasks due during the next 7 days. Include a task-status graph for done, in-progress, and to-do tasks; task-completion graphs for the current day and week; a priority breakdown of tasks still to be done; and a table of important tasks that could affect project completion.
- **Project and task breakdown:** Show projects, tasks, and subtasks with assigned employees.
- **Project schedule:** Show a Gantt chart with each task's name, assigned employees, start date, finish date, duration in workdays, and dependencies. Distinguish completed, in-progress, and upcoming tasks. Show the project start date and projected finish date using the work calendar defined in Calculations.
- **Daily and calendar views:** Let users view tasks in a daily view, calendar, or grouped by assigned employee.
- **Employee workload:** Show each employee's assigned hours by task and total assigned hours. Compare actual hours worked with scheduled hours for the selected week, and flag assignments that exceed employee availability or the 8-hour workday limit.
- **Cost summary and budget:** Show labor cost, delivery cost, and total project cost separately. Show entered phase cost estimates separately from the calculated project total, and compare the calculated project cost with the predetermined budget.
- **Adjustments:** Let users adjust tasks and employee assignments from the summary. When users request schedule adjustments, show feasible alternatives and their effects on project finish date, employee hours, and total cost; identify changed assumptions.
- **Project tabs:** Provide a separate tab for each project, with subtabs for its task list, a calendar of task start and end dates, and a Gantt chart.
- **Employees tab:** Let users add and open a tab for each employee, showing the employee's name, hourly wage, experience level, capabilities, and actual and scheduled hours for the selected week.
- **Downloads:** Let users download the schedule and cost summary as a spreadsheet-friendly table, and download or print the Gantt chart.
- **Units and dates:** Label every displayed number with its unit, such as hours, workdays, or dollars. Display dates consistently and identify the applicable work calendar.
- **Missing information and conflicts:** Explain what information is missing when a schedule or cost cannot be calculated. Identify conflicting availability, task requirements, or dependencies when no feasible schedule can be produced.

## Look and feel
- Use blue and green accents, readable text, and clear labels; do not rely on color alone to communicate task status or priority.
- Open to a summary dashboard with recent changes, upcoming due dates, status and priority graphs, project and task assignments, team workload, and budget information.
- Keep project tabs and their task-list, calendar, and timeline subtabs distinct and easy to navigate. Provide a separate Employees tab with an individual tab for each employee.
- Make task and employee-assignment adjustments easy to find from the summary page.
- Keep the dashboard, graphs, project views, and employee information readable on phones by adapting the layout to smaller screens.

## Validation (three cases)
1. Amount of hours works out to total hours 
2. Total cost matches with our calculation
3. Start and end date matches

At least one test case you have worked by hand: the exact inputs,
and the outputs the app must produce.

## Out of scope
Will not create a budget for the project. 

Things the app will NOT do, so the agent doesn't add them.

## Building Stages 

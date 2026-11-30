# Scheduling Web App

## Purpose
The purpose of our scheduling web app is to help employers schedule large scale projects which will include tasks, task assignments to employees based off hours, and tell the user if they are going over budget.

## Inputs
- Employee names, capabilities, hours 
- Project name, start and end date
- Project phases, and the lengths of them
- how much each phase will cost
- predetermined budget

** Add a user manual essentially to ensure inputs are compatabile 

Every value the user can enter or change, with units, reasonable ranges,
and the control used to enter it (number box, slider, dropdown, button).

- Employee information and budget can be entered with a text box
- Project input should include a interative calendar allowing the user to click start dates, end dates, etc.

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
- **Project schedule:** Show a Gantt chart with each task's name, assigned employees, start date, finish date, and duration in workdays. Show task dependencies and distinguish completed, in-progress, and upcoming tasks.
- **Daily and calendar views:** Let users view tasks as widgets in a daily view, in a calendar, or grouped by assigned employee.
- **Task completion:** Show graphs summarizing task completion for the current day and week.
- **Important tasks:** Show a simple table of tasks that have a large effect on project completion.
- **Employee workload:** Show each employee's assigned hours by task and total assigned hours. Flag assignments that exceed an employee's availability or the 8-hour workday limit.
- **Project dates:** Show the project start date and projected finish date, using the work calendar defined in Calculations.
- **Cost summary:** Show labor cost, delivery cost, and total project cost separately. If a predetermined budget is entered, show the budget and whether the calculated total is within it.
- **Schedule options:** When the user requests adjustments, show feasible alternatives, such as changing employee assignments or task timing, and their effects on the project finish date, employee hours, and total cost. Identify which assumptions changed.
- **Downloads:** Let users download the schedule and cost summary as a spreadsheet-friendly table, and download or print the Gantt chart.
- **Units and dates:** Label every number with its unit, such as hours, workdays, or dollars. Display dates in a consistent format and identify the applicable work calendar.
- **Missing information and conflicts:** Explain what information is missing when a schedule or cost cannot be calculated. Identify conflicting availability, task requirements, or dependencies when no feasible schedule can be produced.

What the app shows: numbers (with units), tables, plots, diagrams,
colors, animations.

## Look and feel
- Blue and green accents 
- User friendly and easily readable 

How the app looks and is laid out, what it shows when it first opens,
and how it works on a phone.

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

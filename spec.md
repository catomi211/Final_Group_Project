# Scheduling Web App

## Purpose
The purpose of our scheduling web app is to help employers schedule large scale projects which will include tasks, task assignments to employees based off hours, and tell the user if they are going over budget.

## Inputs
- Employee name, experience level, capabilities, available hours, hourly wage, and actual hours worked for each selected week
- Project name, start and end dates, project phases and their durations, estimated cost for each phase, and predetermined project budget
- Task status, percent complete (0–100%), priority, start and end dates, labor-hour requirements, dependencies, subtasks, one or more assigned employees, and task-splitting settings
- Add a user manual to ensure inputs are compatible.
- Every value the user can enter or change, with units, reasonable ranges,
and the control used to enter it (number box, slider, dropdown, button).
- Let users adjust task progress with a 0–100% slider directly in each task card, without opening the task editor. Stretch the slider across the full width of the task card.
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

## Outputs
- **Summary:** Show past-due tasks, tasks updated during the previous 7 days, and tasks due during the next 7 days. Include a task-status graph for done, in-progress, and to-do tasks; task-completion graphs for the current day and week; a priority breakdown of tasks still to be done; and a table of important tasks that could affect project completion.
- **Project and task breakdown:** Show projects, tasks, and subtasks with assigned employees.
- **Project schedule:** Show a Gantt chart with each task's name, assigned employees, start date, finish date, duration in workdays, dependencies, and percent complete. Use a transparency gradient and percentage label on each task bar. Distinguish completed, in-progress, and upcoming tasks. Show the project start date and projected finish date using the work calendar defined in Calculations.
- **Daily and calendar views:** Let users view tasks in a daily view, calendar, or grouped by assigned employee.
- **Employee workload:** Show each employee's assigned hours by task and total assigned hours. Compare actual hours worked with scheduled hours for the selected week, and flag assignments that exceed employee availability or the 8-hour workday limit.
- **Cost summary and budget:** Show labor cost, delivery cost, and total project cost separately. Show entered phase cost estimates separately from the calculated project total, and compare the calculated project cost with the predetermined budget.
- **Adjustments:** Let users adjust tasks and employee assignments from the summary. When users request schedule adjustments, show feasible alternatives and their effects on project finish date, employee hours, and total cost; identify changed assumptions.
- **Project tabs:** Provide a separate tab for each project, with subtabs for its task list (including a past-due task list), a calendar of task start and end dates, and a Gantt chart.
- **Employees tab:** Let users add and open a tab for each employee, showing the employee's name, hourly wage, experience level, capabilities, and actual and scheduled hours for the selected week.
- **Downloads:** Let users download the schedule and cost summary as a spreadsheet-friendly table, and download or print the Gantt chart.
- **Units and dates:** Label every displayed number with its unit, such as hours, workdays, or dollars. Display dates consistently and identify the applicable work calendar.
- **Missing information and conflicts:** Explain what information is missing when a schedule or cost cannot be calculated. Identify conflicting availability, task requirements, or dependencies when no feasible schedule can be produced.

## Look and feel
- Use blue and green accents, readable text, and clear labels; do not rely on color alone to communicate task status or priority.
- Open to a summary dashboard with past-due tasks, recent changes, upcoming due dates, status and priority graphs, project and task assignments, team workload, and budget information.
- Keep project tabs and their task-list, calendar, and timeline subtabs distinct and easy to navigate. Provide a separate Employees tab with an individual tab for each employee.
- Make task and employee-assignment adjustments easy to find from the summary page.
- Keep the dashboard, graphs, project views, and employee information readable on phones by adapting the layout to smaller screens.

## Design Review

The following design questions remain unresolved:

- **Scheduling availability:** Inputs describe employee available hours for a selected week, while calculations enforce daily limits. Define daily availability, how weekly totals constrain it, whether employees can work on multiple tasks in a day, and how to select among schedules with the same earliest finish date.
- Clarify that 8 hours is the max per day

- **Task splitting and dependencies:** Define permitted split sizes and dependency rules. Specify how dependency cycles and unschedulable tasks are reported.
- Tasks may be assigned to more than one employee.
- When user inputs task, ask for specifications on if it can be split up

- **Cost model:** Add delivery costs to the inputs. Clarify whether budget comparisons use scheduled or actual labor hours, how phase estimates relate to the calculated total, and the currency and rounding rules.
- Just used scheduled hours for budget, ignore other suggestions

- **Reproducible validation cases:** Some cases lack exact dates, availability, or other scheduling inputs. Give every case all inputs needed to reproduce its schedule and expected outputs.
- Once inputs are established we will create validation cases

- **Dashboard definitions:** Define what makes a task important, how completion graphs are calculated, and the timezone and inclusive boundaries for recent and upcoming date windows.
- ignore suggestion

- **Invalid and boundary inputs:** Specify behavior for zero or negative hours, missing hourly rates, invalid date ranges, weekend or holiday start dates, conflicting availability, tasks with no qualified employees, and costs at or over budget.
- do not allow negative hours, add conflicting availability and tasks with no qualified employees

- **Team handoffs:** Define the deliverables, dependencies, and acceptance owner for each stage, including final integration and review.
- ignore this

## Validation (eight cases)

The following hand-worked cases define exact inputs and expected outputs.

1. **Labor-hour reconciliation:** Task A requires 12 labor hours. Assign 8 hours to Employee A and 4 hours to Employee B, both of whom have the required capabilities and availability. The task and project totals must each be 12 labor hours, with no hours double-counted.
2. **Project cost and budget:** Employee A works 8 hours at US$20 per hour, and Employee B works 4 hours at US$30 per hour. Delivery costs are US$50, the predetermined budget is US$350, and the entered phase cost estimate is US$400. Labor cost must be US$280, total project cost must be US$330, the project must show as US$20 under budget, and the phase estimate must be displayed separately without changing the total.
3. **Project dates and dependencies:** The project starts Monday, December 7, 2026. One employee is available for 8 hours per workday. Task A requires 16 labor hours; Task B requires 8 labor hours and depends on Task A. Task A must run December 7–8, Task B must run December 9, and the project must finish December 9.
4. **Weekends and federal holidays:** A task requires 16 labor hours, starts Thursday, December 24, 2026, and is assigned to an employee available for 8 hours per workday. The schedule must include work on December 24 and December 28, skip the federal holiday on December 25 and the weekend, and finish December 28.
5. **Availability and task splitting:** An 8-hour task permits splitting across employees. Employee A has 5 available hours and Employee B has 3 available hours on the workday. The schedule must assign 5 hours to Employee A and 3 hours to Employee B without exceeding either employee's availability.
6. **Summary dashboard windows and graphs:** For this test, the reference date is December 14, 2026. The previous 7 complete calendar dates are December 7–13, and the next 7 dates include December 14–20. Provide these tasks:
   - Task A: done, high priority, updated December 7, due December 10.
   - Task B: in progress, medium priority, updated December 6, due December 14.
   - Task C: to do, high priority, updated December 13, due December 20.
   - Task D: to do, low priority, updated November 30, due December 21.

   The recent-updates list must contain Tasks A and C. The upcoming-due list must contain Tasks B and C. The status graph must show 1 task done, 1 task in progress, and 2 tasks to do. The priority breakdown must include only the 3 unfinished tasks: 1 high-priority task, 1 medium-priority task, and 1 low-priority task.
7. **Weekly employee workload:** For the selected week, Employee A has 12 actual hours worked and 16 scheduled hours assigned across tasks. The employee view and workload monitor must show 12 actual hours and 16 scheduled hours separately, and the scheduled total must equal the sum of that employee's task assignments for the week.
8. **View and download consistency:** Create an in-progress task named “Deliver draft,” assigned to Employee A, starting December 7 and finishing December 8, 2026, with 60% complete. The task card's progress slider and percentage, calendar, both Gantt charts, and downloaded schedule must show the same task name, status, employee, dates, and progress percentage; moving the slider must immediately update the task card and both Gantt bars, whose gradients must reflect that percentage.

## Out of scope
- The app must not calculate or create a budget for a project; users provide the predetermined budget.
- The app must not change a project's budget automatically.
- The app must not approve expenses, make purchases, or move money on behalf of the user.

## Building Stages 

1. **Inputs and project data:** Define project, phase, task, subtask, and employee records. Build forms for project dates, phase durations and cost estimates, predetermined budgets, employee details and weekly hours, task priorities, status, percent complete, dependencies, assignments, and task-splitting settings. Include input guidance and the interactive date calendar.
2. **Scheduling engine:** Implement the weekday and federal-holiday work calendar, employee availability and capability checks, task splitting, dependency handling, earliest-finish scheduling, and conflict reporting. Validate labor-hour totals, dependencies, holiday handling, and availability.
3. **Cost and budget monitoring:** Calculate labor and delivery costs, display phase estimates separately, and compare project cost with the user-entered budget. Do not create or change budgets or approve expenses. Validate cost totals and budget comparisons.
4. **Project workspaces:** Build project tabs with task lists and past-due task lists, daily and calendar views, Gantt timelines, employee-grouped schedules, task editing, and schedule downloads. Verify that task details are consistent across views and exports.
5. **Dashboard and employee workload:** Build the summary page, past-due, recent, and upcoming task lists, status and priority graphs, important-task list, employee profiles, weekly actual-versus-scheduled hours, workload monitors, and dashboard task and assignment editing.
6. **Integration and final validation:** Run all eight validation cases. Complete the user manual, missing-input and conflict messages, units and date formatting, accessible status and priority indicators, and responsive phone layouts.

## Team Workflow
- Building Stages 1 and 2 - Brittney
- Building Stages 3 and 4 - Naomi
- Building Stages 5 and 6 - Kyson
- Finishing touches and revisions - everybody

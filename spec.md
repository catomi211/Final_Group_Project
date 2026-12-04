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
- Show task progress as a non-interactive, full-width indicator in read-only task cards. Let users change progress only through the task edit form.
- Employee information and budget can be entered with a text box.
- Project start and end dates can be selected using an interactive calendar.

## Calculations
- Use an 8-hour workday, Monday through Friday, excluding U.S. federal government holidays. Do not schedule work on excluded days.
- Do not include overtime. An employee may be assigned no more than their daily availability, up to 8 hours, or their weekly availability, whichever limit is reached first. Reset the weekly limit each Monday; employees may work on multiple tasks in a day.
- Treat a task's start date as its earliest allowed start and its end date as a hard, inclusive deadline. Project start and end dates bound the schedule. Schedule only the selected employees assigned to each task.
- Schedule only the remaining labor requirement: entered labor hours multiplied by (1 − percent complete / 100). A task marked done or 100% complete has no remaining work.
- Allow tasks to be split across employee-days according to the user's task settings. Apply the maximum split as a limit on each employee's contribution to a task per day. "Split across employee-days" may use multiple employees on a day; "Keep on one employee" uses one employee for the entire task; "Do not split within a day" uses at most one employee per task per day. The schedule must respect employee capabilities and availability, and any task dependencies entered by the user.
- Start dependent work on the next workday after all its dependencies finish. Report missing dependencies, dependency cycles, capability mismatches, and work that cannot fit before its deadline as schedule conflicts.
- When several tasks are ready on the same day, schedule higher-priority tasks first, then earlier deadlines, then original task order.
- Calculate each task's labor hours as the sum of hours assigned to that task across employees and workdays. Do not count the same employee hours more than once.
- Schedule ready tasks on the earliest available workdays and report the resulting projected finish date; this deterministic list-scheduling heuristic does not guarantee a globally optimal finish date.
- Calculate labor cost as the sum of each employee's scheduled hours assigned to tasks multiplied by that employee's hourly rate. Display monetary values in US dollars rounded to the nearest cent. If a scheduled employee has a missing or invalid hourly rate, explain why cost is unavailable without hiding a valid schedule.
- Calculate total project cost as labor cost plus entered delivery costs. Compare this total with the predetermined budget, but do not create or change the budget. Display entered phase cost estimates separately and do not include them in the project total.
- Calculate employee weekly pay from actual hours worked multiplied by the hourly wage for the employee's selected week. Show pay based on scheduled hours separately as an estimate.
- Show assigned employee hours, task and project dates, labor cost, delivery cost, and total project cost. Label displayed numbers with their units.

## Outputs
- **Summary:** Show past-due tasks, tasks updated during the previous 7 days, and tasks due during the next 7 days. Include a task-status graph for done, in-progress, and to-do tasks; task-completion graphs for the current day and week; a priority breakdown of tasks still to be done; a table of important tasks that could affect project completion; and employee task date overlaps across projects. Place the cost summary and budget widget below the all-project calendar.
- **Project and task breakdown:** Show projects, tasks, and subtasks with assigned employees.
- **Project schedule:** Show every project task with valid dates in its Gantt chart. Use the earliest task start and latest task finish as the dynamically calculated chart range, and use each project's assigned color consistently across cards, lists, dashboards, Gantt bars, and exports. Show each task's name, assigned employees, start date, finish date, duration in workdays, dependencies, and percent complete. Use a transparency gradient and percentage label on each task bar. Distinguish completed, in-progress, and upcoming tasks. Show the project start date and projected finish date using the work calendar defined in Calculations.
- **Daily and calendar views:** Let users view tasks in a daily view, calendar, or grouped by assigned employee.
- **Employee workload:** Show each employee's assigned hours by task and total assigned hours. Compare actual hours worked with scheduled hours for the selected week, calculate employee weekly pay from actual hours and hourly wage, and show scheduled pay as a separate estimate. Flag assignments that exceed employee availability or the 8-hour workday limit. Include an employee-specific Gantt chart of assigned tasks across all projects; visibly mark tasks whose inclusive planned date ranges overlap. The Summary must list each employee and overlapping task pair. This date-range check is not an hour-by-hour conflict check.
- **Cost summary and budget:** Show labor cost, delivery cost, and total project cost separately. Show entered phase cost estimates separately from the calculated project total, and compare the calculated project cost with the predetermined budget.
- **Adjustments:** Let users adjust tasks and employee assignments from the summary. When users request schedule adjustments, show feasible alternatives and their effects on project finish date, employee hours, and total cost; identify changed assumptions.
- **Project tabs:** Provide a separate tab for each project, with subtabs for its task list (including a past-due task list), a calendar of task start and end dates, and a Gantt chart. Task cards and the task edit form must reflow without overlap at desktop, tablet, and phone sizes; long labels and values must wrap, and read-only progress indicators must not accept interaction.
- **Employees tab:** Provide separate Employee profiles, Employee weekly pay, and Workload Gantt subtabs. Let users add and open a tab for each employee, showing the employee's name, hourly wage, experience level, capabilities, actual and scheduled hours for the selected week, and calculated employee weekly pay.
- **Downloads:** Let users download a project PDF with a project summary, cost and budget callout, additional cost estimates, and an embedded task Gantt on US Letter pages. The Project Summary and Task Schedule PDF pages use landscape orientation. The summary keeps its project information, cost summary, budget status, cost rows, and additional estimates within proper margins. The project PDF Gantt includes every project task with valid dates, dynamically uses the earliest task start and latest task finish as its range, styles bars with the assigned project color, and does not add text labels for completion percentages. The Gantt fills the available page width and height, remains centered horizontally, starts at the top margin, and stays on one page without clipping or overflow. The All-project Gantt PDF export must use self-contained SVG shapes/text without foreignObject HTML or external assets before canvas rasterization. Each project's Timeline view also provides a downloadable, single-page landscape PDF of that project's Gantt, using every task's entered dates so schedule conflicts do not block export, with the project name and dynamically calculated task date range, styled project-colored bars, and 48-point margins. The Excel workbook export uses separate styled worksheets for Project Summary, Additional Estimates, and Task Schedule; includes header styling, filters, alternating row shading, auto-fit widths, concise headers, MM/DD/YY dates, two-decimal currency, percentage formats, and consistent text/numeric alignment. The Task Schedule worksheet includes every project task and its duration in workdays. The Project Summary worksheet also contains a consolidated task table with task name, priority, assigned employee, start date, end date, and progress, formatted like the cost summary table. Users can also download the Gantt chart.
- **Units and dates:** Label every displayed number with its unit, such as hours, workdays, or dollars. Display dates consistently and identify the applicable work calendar.
- **Header appearance:** The sticky top navigation banner must use a fully opaque solid background, with no alpha transparency, backdrop filter, blur, or glassmorphism effect. It must remain opaque while page content scrolls beneath it at every responsive size.
- **Header controls:** Buttons in the main ribbon must size to their labels and normal padding; do not force extra minimum width.
- **Error messages:** Errors and unavailable-state messages, including cost and scheduled-pay notices, use danger red rather than orange or project colors.
- **Missing information and conflicts:** Explain what information is missing when a schedule or cost cannot be calculated. For cost errors, show a concise message with an expandable list of specific causes. Identify conflicting availability, task requirements, or dependencies when no feasible schedule can be produced.

## Look and feel
- Use blue and green accents, readable text, and clear labels; do not rely on color alone to communicate task status or priority.
- Open to a summary dashboard with past-due tasks, recent changes, upcoming due dates, status and priority graphs, project and task assignments, team workload, and budget information.
- Highlight only the current global navigation item or the actively viewed project in the left sidebar. Selected project state must not highlight a project while Summary, Employees, or another global view is open.
- Keep project tabs and their task-list, calendar, and timeline subtabs distinct and easy to navigate. Provide a separate Employees tab with an individual tab for each employee.
- Make task and employee-assignment adjustments easy to find from the summary page.
- Keep the dashboard, graphs, project views, and employee information readable on phones by adapting the layout to smaller screens.

## Design Review

The following decisions and unresolved questions document the design review:

- **Scheduling availability — Stage 2 decisions:** Enter availability separately for Monday through Friday. Each daily limit is capped at 8 hours; the weekly limit constrains total assigned hours and resets each Monday. Employees can work on multiple tasks in a day. Ready tasks are ordered by priority, deadline, and original task order.

- **Task splitting and dependencies — Stage 2 decisions:** A task can have multiple selected employees. Its splitting setting controls whether work can be shared across employees on a day, locked to one employee for the task, or limited to one employee per day. Dependencies must name tasks in the same project and must finish before the next workday's assignments begin. Missing dependencies, cycles, capability mismatches, and unschedulable work are reported as conflicts.

- **Task dates and progress — Stage 2 decisions:** A task's start date is its earliest allowed start; its end date is a hard, inclusive deadline. Only remaining work is scheduled, calculated from labor hours and percent complete. Project dates bound the schedule.

- **Cost model — Stage 3 decisions:** Calculate labor cost from scheduled employee hours multiplied by each assigned employee's hourly wage; add delivery costs to produce total project cost. Compare that total with the user-entered predetermined budget. Display monetary values in US dollars rounded to the nearest cent. Show entered phase cost estimates separately; do not include them in total project cost. A missing or invalid hourly wage for an employee with scheduled hours prevents cost calculation, but does not hide a valid schedule. A wage of US$0 per hour is valid.

- **Reproducible validation cases:** Some cases lack exact dates, availability, or other scheduling inputs. Give every case all inputs needed to reproduce its schedule and expected outputs.
- Once inputs are established we will create validation cases

- **Dashboard definitions — Stage 5 decisions:** Use the browser's local calendar date. Recent updates include the previous 7 complete calendar dates, excluding today; upcoming due tasks include today through the next 6 calendar dates, inclusive. The status graph counts all tasks. The priority breakdown counts unfinished tasks only (not done and below 100% complete). Daily and weekly completion graphs show the average progress percentage of tasks due on the selected date and during the current Monday–Sunday week, respectively; a task marked done counts as 100% complete. Tasks with invalid due dates are excluded from due-date windows and completion graphs. An important task is unfinished and either overdue, high priority, or a dependency of another unfinished task in the same project. Show every applicable reason; this heuristic is not a critical-path calculation.
- **Shared dashboard and employee-week data — Stage 5 decisions:** Derive dashboard task lists, graphs, and tables from task records. Derive each employee's scheduled weekly hours by summing that employee's task-schedule allocations across projects within the selected 7-day period; do not treat a manually entered scheduled-hours value as authoritative. Use the same calculated employee-week data in the team workload and employee pay views. Keep actual hours and wages as employee inputs; calculate actual pay and scheduled pay estimates separately. If an assigned project cannot be scheduled, mark that employee's scheduled hours and estimate unavailable and expose the project conflicts. Flag weekly and daily availability overruns across project schedules.

- **Invalid and boundary inputs:** Do not allow negative hours or costs. Explain missing or invalid hourly wages when project cost cannot be calculated, while keeping a valid schedule visible. Report invalid date ranges, conflicting availability, and tasks with no qualified employees. Show costs at, under, or over the predetermined budget without changing it.

- **Team handoffs:** Define the deliverables, dependencies, and acceptance owner for each stage, including final integration and review.
- ignore this

## Validation (fourteen cases)

The following hand-worked cases define exact inputs and expected outputs.

1. **Labor-hour reconciliation:** Task A requires 12 labor hours. Assign 8 hours to Employee A and 4 hours to Employee B, both of whom have the required capabilities and availability. The task and project totals must each be 12 labor hours, with no hours double-counted.
2. **Project cost and budget:** Employee A works 8 hours at US$20 per hour, and Employee B works 4 hours at US$30 per hour. Delivery costs are US$50, the predetermined budget is US$350, and the entered phase cost estimate is US$400. Labor cost must be US$280, total project cost must be US$330, the project must show as US$20 under budget, and the phase estimate must be displayed separately without changing the total.
3. **Project dates and dependencies:** The project starts Monday, December 7, 2026. One employee is available for 8 hours per workday. Task A requires 16 labor hours; Task B requires 8 labor hours and depends on Task A. Task A must run December 7–8, Task B must run December 9, and the project must finish December 9.
4. **Weekends and federal holidays:** A task requires 16 labor hours, starts Thursday, December 24, 2026, and is assigned to an employee available for 8 hours per workday. The schedule must include work on December 24 and December 28, skip the federal holiday on December 25 and the weekend, and finish December 28.
5. **Availability and task splitting:** An 8-hour task permits splitting across employees. Employee A has 5 available hours and Employee B has 3 available hours on the workday. The schedule must assign 5 hours to Employee A and 3 hours to Employee B without exceeding either employee's availability. Also verify that an employee without the required capability is not assigned, and that tasks with a missing dependency or a dependency cycle produce explicit conflicts.
6. **Summary dashboard windows and graphs:** For this test, the reference date is December 14, 2026. The previous 7 complete calendar dates are December 7–13, and the next 7 dates include December 14–20. Provide these tasks:
   - Task A: done, high priority, 100% complete, updated December 7, due December 10.
   - Task B: in progress, medium priority, 40% complete, updated December 6, due December 14.
   - Task C: to do, high priority, 20% complete, updated December 13, due December 20.
   - Task D: to do, low priority, 0% complete, updated November 30, due December 21.

   The recent-updates list must contain Tasks A and C. The upcoming-due list must contain Tasks B and C. The status graph must show 1 task done, 1 task in progress, and 2 tasks to do. The priority breakdown must include only the 3 unfinished tasks: 1 high-priority task, 1 medium-priority task, and 1 low-priority task.
   The important-task list must include Task C with the reason "High priority." The completion graph for tasks due December 14 must show 40% average progress across 1 task; the graph for tasks due during the Monday–Sunday week of December 14–20 must show 30% average progress across 2 tasks.
7. **Weekly employee workload and pay:** For the week starting December 14, 2026, Employee A earns US$25 per hour and has 12 actual hours worked. Assign Task A for 8 hours on December 14 in one project and Task B for 8 hours on December 15 in another project to Employee A, with no other assignments for that employee during the week. The employee view and workload monitor must aggregate 16 scheduled hours from both project schedules and show US$300 actual pay and a separate US$400 scheduled pay estimate. The scheduled total must equal the sum of that employee's task assignments for the week.
8. **View and download consistency:** Create an in-progress task named “Deliver draft,” assigned to Employee A, starting December 7 and finishing December 8, 2026, with 60% complete. The task card's read-only progress indicator and percentage, calendar, both Gantt charts, and downloaded schedule must show the same task name, status, employee, dates, and progress percentage. Changing progress through the task edit form must immediately update the task card and both Gantt bars, whose gradients must reflect that percentage.
9. **Employee task date overlaps:** Assign Employee A to Task A from December 14–22, 2026, and Task B from December 21–29, 2026, in different projects. The Employee Gantt must show both project-colored bars and mark them as overlapping; the Summary must list Employee A, both task names, and the shared dates December 21–22. Change Task B's start date to December 23: the overlap markers and Summary entry must disappear. Set Task B's start date to December 22: the shared single date must still count as an overlap because task date ranges are inclusive. Tasks without valid dates must not appear on the Gantt or in overlap results.
10. **Project Gantt completeness, colors, and date range:** For each project, assign one employee 8 hours per workday, 40 hours per week, and the "Project coordination" capability. Add two 8-labor-hour tasks assigned to that employee, with no dependencies and the same required capability: Riverside tasks on December 7 and December 18, 2026; Warehouse tasks on December 14 and December 29, 2026; and Clinic tasks on January 4 and January 15, 2027. Set each task's earliest start and inclusive deadline to its assigned date. Each Gantt must show both tasks, use the earliest start and latest finish as its exact date range, and use blue, orange, and purple bars respectively. Project cards, project lists, dashboards, both Gantt views, project PDFs, and workbook accents must use the same assigned color. Add a third 8-labor-hour Riverside task assigned to the same employee on December 21, 2026. Its Gantt range must extend through December 21, and its workbook and PDF must include all three tasks.
11. **Scheduling updates employee hours:** Set Gid's selected week to January 25, 2027. The Nephihah task due January 26 requires 8 labor hours at 22% complete, and the Bountiful task due January 29 requires 8 labor hours at 0% complete. Click **Schedule project** on Bountiful's Timeline. Gid's read-only scheduled-hours field and workload/pay summaries must show 14.24 hours for that week, including allocations across both projects.
12. **Summary section collapse and expand:** Every top-level Summary section must have a keyboard-accessible Collapse/Expand button with `aria-expanded` and a valid `aria-controls`. Collapse must hide only that section's body while retaining its header; expanding must restore its content without changing other sections.
13. **Task deletion:** In the task editor, canceling Delete task must leave the task and its views unchanged. Confirming deletion must remove the task from its project, Summary, calendar, Gantt, cost, and workload views. If other tasks depend on it, the confirmation must explain that those dependencies will become unresolved.
14. **Project deletion:** In Project details, canceling Delete project must leave the project unchanged. Confirming deletion must remove the project and its tasks from the sidebar, Summary, project views, and reports. The app must prevent deleting the final project.

## Out of scope
- The app must not calculate or create a budget for a project; users provide the predetermined budget.
- The app must not change a project's budget automatically.
- The app must not approve expenses, make purchases, or move money on behalf of the user.

## Building Stages 

1. **Inputs and project data:** Define project, phase, task, subtask, and employee records. Build forms for project dates, phase durations and cost estimates, predetermined budgets, employee details and weekly hours, task priorities, status, percent complete, dependencies, assignments, and task-splitting settings. Include input guidance and the interactive date calendar.
2. **Scheduling engine:** Implement the weekday and federal-holiday work calendar, employee availability and capability checks, task splitting, dependency handling, deterministic earliest-available-day list scheduling, and conflict reporting. Validate labor-hour totals, dependencies, holiday handling, and availability.
3. **Cost and budget monitoring:** Calculate labor and delivery costs, display phase estimates separately, and compare project cost with the user-entered budget. Do not create or change budgets or approve expenses. Validate cost totals and budget comparisons.
4. **Project workspaces:** Build project tabs with task lists and past-due task lists, daily and calendar views, Gantt timelines, employee-grouped schedules, task editing, and schedule downloads. Verify that task details are consistent across views and exports.
5. **Dashboard and employee workload:** Build the summary page, past-due, recent, and upcoming task lists, status and priority graphs, important-task list, employee profiles, weekly actual-versus-scheduled hours and pay, workload monitors, and dashboard task and assignment editing.
6. **Integration and final validation:** Run all validation cases. Complete the user manual, missing-input and conflict messages, units and date formatting, accessible status and priority indicators, and responsive phone layouts.

## Team Workflow
- Building Stages 1 and 2 - Brittney
- Building Stages 3 and 4 - Naomi
- Building Stages 5 and 6 - Kyson
- Finishing touches and revisions - everybody

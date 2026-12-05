# ManeFrame Engineers

ManeFrame Engineers is a browser-based project scheduling and workload mockup for the Nephite Fortification Program. It helps users organize projects, assign employees to tasks, review schedules, compare actual and scheduled workload, estimate labor costs, and export project reports.

## Open the app

The app is a self-contained HTML prototype. Open `index.html` in a modern browser.

For a local web-server URL, run from the repository directory:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/` in a browser.

## Prototype behavior

- Edits remain in memory for the current browser session.
- Refreshing the page restores the sample data.
- Projects created with **+ Add project** remain available until the page is refreshed.
- The app does not use an account, database, or server-side save.
- The app never creates or changes a project's predetermined budget.

## Start with Summary
![alt text](image.png)
The Summary is the default view. It includes:

- Project cards for opening project details
- Past-due tasks across all projects
- Tasks updated during the previous 7 complete calendar days
- Tasks due today or during the next 6 calendar days
- Task status and unfinished-task priority graphs
- Daily and weekly progress summaries
- Important tasks that may affect project completion
- A cross-project calendar and Gantt chart
- Project cost and budget summaries
- Team workload and employee task-date overlaps
- A Tasks across all projects table

Use **Collapse** or **Expand** to control Summary sections. Use **Edit** in the task table or **Edit task** on a project task card to change a task. Progress changes must be saved in the task edit form; read-only cards, calendars, and Gantt charts then reflect the saved percentage.

In Team workload, choose **Choose week** to apply a Monday-starting week to every employee profile and pay view. Use **Hide completed tasks** to filter completed rows out of the Tasks across all projects table.

## Manage projects
![alt text](image-1.png)

Choose **+ Add project** to enter:

- Project name
- Project description
- Start date
- End date
- Predetermined budget in US dollars
- Delivery cost in US dollars

Select a project in the left sidebar to open it. The project workspace contains:

- **Project details** - edit project information, delivery cost, budget, and phase estimates
- **Task list** - add, edit, delete, and review tasks
- **Daily** - review assignments for a selected date
- **By employee** - review assignments grouped by employee
- **Calendar** - review task start and end dates
- **Timeline** - schedule the project and view or download its Gantt chart

Deleting a project removes that project's tasks. The app keeps at least one project and requires confirmation before deletion.

## Manage tasks
![alt text](image-2.png)
![alt text](image-3.png)

Use **+ Add task** or **Edit task** to enter the following values:

| Input | Control | Units or range |
| --- | --- | --- |
| Task name | Text field | Text |
| Status | Dropdown | To do, In progress, or Done |
| Priority | Dropdown | Low, Medium, or High |
| Start date | Date picker | Earliest allowed start |
| End date | Date picker | Hard, inclusive deadline |
| Labor requirement | Number field | 0 hours or more, in 0.5-hour steps |
| Progress complete | Number field or edit-form control | 0-100% |
| Assigned employees | Checkboxes | Select all applicable employees |
| Dependencies | Text field | Task names in the same project |
| Required capability | Text field | Employee capability name |
| Permitted task splitting | Dropdown | Split across employee-days, Keep on one employee, or Do not split within a day |
| Maximum split | Number field | 0.5-8 hours per employee per task per day |
| Updated date | Date picker | Calendar date |

Dependencies must name tasks in the same project. Assigned employees must have the required capability and enough availability. Task progress reduces the remaining labor-hours requirement.

## Schedule a project
![alt text](image-4.png)

Open a project's **Timeline** tab and choose **Schedule project**.

The schedule uses:

- Monday through Friday workdays
- U.S. federal holidays excluded
- 8 hours or fewer per employee per workday
- Daily and weekly employee availability limits
- Required task capabilities
- Remaining labor hours based on task progress
- Task dependencies and deadline boundaries
- Priority, deadline, and original task order for ready tasks

The schedule is retained while navigating views and projects. Editing project, task, or employee details invalidates saved schedules. Choose **Clear schedule** to hide a saved schedule.

Review schedule conflicts for missing dependencies, dependency cycles, capability mismatches, invalid dates, availability limits, or work that cannot finish before its deadline. Use the **Daily** and **By employee** tabs to review assignments.

## Understand costs

Project cost is calculated from scheduled employee hours and hourly wages:

- Labor cost = scheduled task hours multiplied by each employee's hourly wage
- Total project cost = labor cost plus delivery cost
- Predetermined budget = a user-entered limit used only for comparison
- Phase cost estimates = displayed separately and excluded from total project cost

Costs are shown in US dollars and rounded to the nearest cent. Missing or invalid hourly wages can make labor cost unavailable while preserving a valid schedule. Review the displayed error and expandable causes to identify the missing information.

## Manage employees
![alt text](image-5.png)

Choose **Employees** to view, add, edit, or delete employee profiles.

Employee inputs include:

| Input | Control | Units or range |
| --- | --- | --- |
| Employee name | Text field | Text |
| Hourly wage | Number field | Nonnegative US dollars per hour |
| Experience level | Dropdown | Entry, Intermediate, Advanced, or Expert |
| Capabilities | Text field | One or more capability names |
| Monday-Friday availability | Number fields | 0-8 hours per day, in 0.5-hour steps |
| Weekly availability | Number field | 0-168 hours per week |
| Selected week | Date picker | Date normalized to Monday for shared workload views |
| Actual hours worked | Number field | 0-168 hours for the selected week |

Scheduled hours are calculated from task allocations across projects and are read-only. Actual pay is actual hours multiplied by hourly wage. Scheduled pay is a separate estimate.

The **Workload Gantt** shows assigned task date ranges across projects. A red overlap marker means that two inclusive planned date ranges share at least one date; it does not detect hour-by-hour schedule collisions.

## Downloads

The page header provides:

- **Excel** - downloads a formatted workbook with project summary, additional estimates, and task schedule worksheets
- **PDF** - downloads the selected project's PDF report

The Summary provides **Download PDF** for the All-project Gantt chart. A project's **Timeline** tab provides **Download Gantt PDF** for that project's Gantt chart.

Dates are presented consistently in calendar format, and labor, availability, duration, progress, and currency values include their units.

## Input reminders

- Do not enter negative hours or costs.
- Use 0.5-hour steps for labor and employee-hour fields.
- Use date pickers for project and task dates.
- Keep dependencies within the same project.
- Use the task edit form to change progress.
- Recalculate schedules after changing project, task, or employee information.

## Repository files

- `index.html` - application interface and client-side behavior
- `cost-engine.js` - project cost calculations
- `scheduling-engine.js` - scheduling engine
- `stage-six-validation.js` - browser validation cases
- `spec.md` - product specification and validation requirements

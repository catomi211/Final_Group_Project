# Scheduling Web App

## Purpose
The purpose of our scheduling web app is to help employers schedule large scale projects including tasks, employee hours, and deliveries. 

## Inputs
- Employee names, capabilities, hours 
- Project name, start and end date
- Project phases and timelines
- predetermined budget

** Ad a user manual essentially to ensure inputs are compatabile 

Every value the user can enter or change, with units, reasonable ranges,
and the control used to enter it (number box, slider, dropdown, button).

## Calculations
- Use an 8-hour workday, Monday through Friday, excluding U.S. federal government holidays. Do not schedule work on excluded days.
- Do not include overtime. An employee may be assigned no more than their available hours in each workday, up to 8 hours.
- Allow tasks to be split across employee-days according to the user's task settings. The schedule must respect those settings, employee capabilities and availability, and any task dependencies entered by the user.
- Calculate each task's labor hours as the sum of hours assigned to that task across employees and workdays. Do not count the same employee hours more than once.
- Calculate the earliest project finish date that satisfies the task requirements, dependencies, employee availability, and work calendar above.
- Calculate labor cost as the sum of each employee's hours assigned to tasks multiplied by that employee's hourly rate.
- Calculate total project cost as labor cost plus entered delivery costs. Compare this total with the predetermined budget, but do not create or change the budget.
- Show assigned employee hours, task and project dates, labor cost, delivery cost, and total project cost. Label displayed numbers with their units.

Define the inputs used by these calculations, including employee availability and hourly rates, task labor-hour requirements, task split settings, dependencies, and delivery costs. The user-entered task split settings determine how work can be distributed across employee-days.

## Outputs
- Gnatt chart with visual timeline
- Total cost 
- Possible options for adjustment 
- Downloadable feature of gnatt chart or other table info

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

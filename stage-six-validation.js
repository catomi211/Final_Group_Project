(function (global) {
  "use strict";

  // Load in the index.html browser context, then await window.runStageSixValidation().
  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function employee(name, options = {}) {
    return {
      name,
      hourlyWage: options.wage ?? 25,
      weeklyAvailableHours: options.weekly ?? 40,
      dailyAvailabilityHours: options.daily ?? {
        monday: 8, tuesday: 8, wednesday: 8, thursday: 8, friday: 8
      },
      capabilities: options.capabilities ?? ["Project coordination"]
    };
  }

  function task(name, hours, assignedEmployees, options = {}) {
    return {
      name,
      status: options.status ?? "To do",
      priority: options.priority ?? "Medium",
      requiredHours: hours,
      progressPercent: options.progress ?? 0,
      earliestStartDate: options.start ?? "2026-12-07",
      deadlineDate: options.end ?? "2026-12-31",
      assignedEmployees,
      requiredCapability: options.capability ?? "Project coordination",
      dependencies: options.dependencies ?? "None",
      splittingMode: options.splitting ?? "Split across employee-days",
      maxSplitHours: options.maxSplit ?? 8
    };
  }

  function schedule(employees, tasks, start = "2026-12-07", end = "2026-12-31") {
    return global.SchedulingEngine.scheduleProject({
      projectStartDate: start,
      projectEndDate: end,
      employees,
      tasks
    });
  }

  function makeTaskCard(project, name, status, priority, progress, start, end, assignee, hours = 8, updated = "2026-12-13") {
    const card = document.createElement("article");
    card.className = `task-display-card project-${project.toLowerCase()}`;
    Object.assign(card.dataset, {
      taskName: name,
      taskStatus: status,
      taskPriority: priority,
      taskProgress: String(progress),
      taskStart: start,
      taskEnd: end,
      taskHours: String(hours),
      taskMaxSplit: "8",
      taskAssignees: assignee,
      taskDependency: "None",
      taskCapability: "Project coordination",
      taskSplitting: "Split across employee-days",
      taskUpdated: updated
    });
    card.innerHTML = `
      <header><div><h3>${name}</h3><span class="status">${status}</span></div><button class="btn secondary edit-task" type="button">Edit task</button></header>
      <div class="display-grid">
        <div class="display-value"><span>Priority</span><strong>${priority}</strong></div>
        <div class="display-value"><span>Schedule</span><strong>${start}–${end}</strong></div>
        <div class="display-value"><span>Labor requirement</span><strong>${hours} hours</strong></div>
        <div class="display-value task-progress-display"><span>Progress complete (%)</span><progress class="task-progress-meter" max="100" value="${progress}" aria-label="Progress complete for ${name}" aria-valuetext="${progress}% complete"></progress><strong class="task-progress-output">${progress}%</strong></div>
        <div class="display-value"><span>Assigned employees</span><strong>${assignee}</strong></div>
        <div class="display-value"><span>Dependencies</span><strong>None</strong></div>
        <div class="display-value"><span>Task splitting</span><strong>Split across employee-days</strong></div>
      </div>
      <p>Required capability: Project coordination · Updated ${updated}</p>`;
    return card;
  }

  function captureTaskCards() {
    return Array.from(document.querySelectorAll(".task-display-card")).map((node) => ({
      node,
      parent: node.parentNode,
      next: node.nextSibling
    }));
  }

  function replaceTaskCards(cards) {
    document.querySelectorAll(".task-display-card").forEach((card) => card.remove());
    const root = document.getElementById("taskRows");
    cards.forEach((card) => root.appendChild(card));
  }

  function restoreTaskCards(savedCards) {
    document.querySelectorAll(".task-display-card").forEach((card) => card.remove());
    for (let index = savedCards.length - 1; index >= 0; index -= 1) {
      const { node, parent, next } = savedCards[index];
      parent.insertBefore(node, next && next.parentNode === parent ? next : null);
    }
  }

  function captureEmployeeForms() {
    return Array.from(document.querySelectorAll(".employee-card")).map((card) => {
      const form = card.querySelector(".employee-edit-form");
      const fields = Array.from(form.querySelectorAll("input, select, textarea")).map((field) => ({
        field,
        value: field.value,
        checked: field.checked,
        readOnly: field.readOnly
      }));
      const scheduledLabel = form.elements.namedItem("scheduled").closest(".field").querySelector("label");
      return {
        card,
        datasetScheduled: card.dataset.scheduledHours,
        datasetEmployeeName: card.dataset.employeeName,
        headingText: card.querySelector("h3").textContent,
        fields,
        scheduledLabel,
        scheduledLabelText: scheduledLabel.textContent
      };
    });
  }

  function restoreEmployeeForms(savedForms) {
    savedForms.forEach(({ card, datasetScheduled, datasetEmployeeName, headingText, fields, scheduledLabel, scheduledLabelText }) => {
      fields.forEach(({ field, value, checked, readOnly }) => {
        field.value = value;
        field.checked = checked;
        field.readOnly = readOnly;
      });
      card.dataset.scheduledHours = datasetScheduled ?? "";
      card.dataset.employeeName = datasetEmployeeName ?? "";
      card.querySelector("h3").textContent = headingText;
      scheduledLabel.textContent = scheduledLabelText;
    });
  }

  async function runStageSixValidation() {
    const results = {};
    const savedCards = captureTaskCards();
    const savedForms = captureEmployeeForms();
    const activeView = document.querySelector(".view.active")?.id || "summary";
    const activeProject = document.querySelector(".project-button.active")?.dataset.project || "Moroni";
    const savedMoroniEndDate = projectInfo.Moroni.end;
    const activeProjectSubview = document.querySelector(".subtab.active[data-project-subview]")?.dataset.projectSubview;
    const activeEmployeeSubview = document.querySelector(".subtab.active[data-employee-subview]")?.dataset.employeeSubview;
    const ganttRange = document.getElementById("summaryGanttRange").value;
    const employees = Array.from(document.querySelectorAll(".employee-card"));
    const primaryEmployee = employees.find((card) =>
      card.querySelector(".employee-edit-form").elements.namedItem("name").value === "Captain Moroni"
    );
    const employeeForm = primaryEmployee.querySelector(".employee-edit-form");

    try {
      assert(
        document.querySelectorAll(".project-button.active").length === 0
          && document.querySelector(".nav-button.active")?.dataset.view === "summary",
        "Sidebar: Summary must be active with no project highlighted."
      );
      document.querySelector('.nav-button[data-view="employees"]').click();
      assert(
        document.querySelectorAll(".project-button.active").length === 0
          && document.querySelector(".nav-button.active")?.dataset.view === "employees"
          && document.querySelectorAll(".nav-button.active, .project-button.active").length === 1,
        "Sidebar: Employees must be active with no project highlighted."
      );
      document.querySelector('.nav-button[data-view="summary"]').click();
      document.querySelector('.project-button[data-project="Moroni"]').click();
      assert(
        document.querySelectorAll(".project-button.active").length === 1
          && document.querySelector(".project-button.active")?.dataset.project === "Moroni"
          && document.querySelectorAll(".nav-button.active").length === 0,
        "Sidebar: only the viewed project may be highlighted."
      );
      if (activeView === "projects") {
        document.querySelector(`.project-button[data-project="${activeProject}"]`)?.click();
        if (activeProjectSubview) {
          document.querySelector(`[data-project-subview="${activeProjectSubview}"]`)?.click();
        }
      } else {
        document.querySelector(`.nav-button[data-view="${activeView}"]`)?.click();
      }

      const gidEmployee = employees.find((card) =>
        card.querySelector(".employee-edit-form").elements.namedItem("name").value === "Gid"
      );
      const gidForm = gidEmployee.querySelector(".employee-edit-form");
      const originalGidWeek = gidForm.elements.namedItem("week").value;
      try {
        gidForm.elements.namedItem("week").value = "2027-01-25";
        document.querySelector('.project-button[data-project="Bountiful"]').click();
        document.querySelector('[data-project-subview="ganttView"]').click();
        document.getElementById("calculateProjectSchedule").click();
        const gidWorkloadCard = Array.from(document.querySelectorAll("#teamWorkload .team-workload-card"))
          .find((card) => card.querySelector("strong")?.textContent === "Gid");
        const gidPayCard = Array.from(document.querySelectorAll("#employeeWeeklyPayResults .employee-weekly-pay-card"))
          .find((card) => card.querySelector("h3")?.textContent === "Gid");
        assert(
          !document.getElementById("schedulingResults").hidden
            && gidForm.elements.namedItem("scheduled").value === "14.24"
            && gidEmployee.dataset.scheduledHours === "14.24"
            && gidWorkloadCard?.textContent.includes("Scheduled: 14.24 hours")
            && gidWorkloadCard.textContent.includes("US$1,352.80")
            && gidPayCard?.textContent.includes("14.24 hours")
            && gidPayCard.textContent.includes("US$1,352.80")
            && document.getElementById("calculateProjectSchedule").textContent === "Clear schedule",
          "Case 11: scheduling Bountiful must refresh Gid's weekly hours from allocations across projects."
        );
        results.case11 = "passed";
        document.querySelector('.nav-button[data-view="summary"]').click();
        document.querySelector('.project-button[data-project="Bountiful"]').click();
        document.querySelector('[data-project-subview="ganttView"]').click();
        assert(
          !document.getElementById("schedulingResults").hidden
            && document.getElementById("calculateProjectSchedule").textContent === "Clear schedule",
          "Case 17: a scheduled project must retain its schedule and toggle state across project navigation."
        );
        document.getElementById("calculateProjectSchedule").click();
        assert(
          document.getElementById("schedulingResults").hidden
            && document.getElementById("calculateProjectSchedule").textContent === "Schedule project",
          "Case 17: clicking Clear schedule must clear the saved result and restore the schedule action."
        );
        results.case17 = "passed";
      } finally {
        gidForm.elements.namedItem("week").value = originalGidWeek;
        global.renderSummaryDashboard();
      }

      const originalTeamWeek = document.getElementById("teamWorkloadWeekDate").value;
      try {
        document.getElementById("chooseTeamWorkloadWeek").click();
        assert(
          document.getElementById("teamWorkloadWeekDialog").open,
          "Case 18: Choose week must open the team week selector."
        );
        document.getElementById("teamWorkloadWeekDate").value = "2027-01-27";
        document.getElementById("teamWorkloadWeekForm").requestSubmit();
        assert(
          !document.getElementById("teamWorkloadWeekDialog").open
            && Array.from(document.querySelectorAll(".employee-card .employee-edit-form"))
              .every((form) => form.elements.namedItem("week").value === "2027-01-25")
            && document.getElementById("teamWorkloadWeekDate").value === "2027-01-25"
            && document.getElementById("teamWorkloadWeekLabel").textContent.includes("Jan 25, 2027")
            && Array.from(document.querySelectorAll("#teamWorkload .team-workload-week"))
              .every((label) => label.textContent.includes("Jan 25, 2027"))
            && Array.from(document.querySelectorAll("#employeeWeeklyPayResults .employee-weekly-pay-card .help"))
              .every((label) => label.textContent.includes("Jan 25, 2027")),
          "Case 18: selecting a date must apply that Monday-starting week to every employee and pay view."
        );
        results.case18 = "passed";
      } finally {
        synchronizeEmployeeWeek(originalTeamWeek);
        global.renderSummaryDashboard();
      }

      const hideCompletedFilter = document.getElementById("hideCompletedSummaryTasks");
      const initialSummaryTaskCount = document.querySelectorAll("#summaryTaskRows .project-task-row").length;
      const initialCompletedTaskCount = document.querySelectorAll("#summaryTaskRows .project-task-row .status.done").length;
      const initialProjectTaskCardCount = document.querySelectorAll(".task-display-card").length;
      hideCompletedFilter.checked = true;
      hideCompletedFilter.dispatchEvent(new Event("change", { bubbles: true }));
      assert(
        initialCompletedTaskCount > 0
          && document.querySelectorAll("#summaryTaskRows .project-task-row").length
            === initialSummaryTaskCount - initialCompletedTaskCount
          && Array.from(document.querySelectorAll("#summaryTaskRows .project-task-row .status"))
            .every((status) => !status.classList.contains("done"))
          && document.querySelectorAll(".task-display-card").length === initialProjectTaskCardCount,
        "Case 19: Hide completed tasks must remove Done rows only from the all-project table."
      );
      hideCompletedFilter.checked = false;
      hideCompletedFilter.dispatchEvent(new Event("change", { bubbles: true }));
      assert(
        document.querySelectorAll("#summaryTaskRows .project-task-row").length === initialSummaryTaskCount,
        "Case 19: unchecking Hide completed tasks must restore the completed rows."
      );
      results.case19 = "passed";

      const summaryCards = Array.from(document.querySelectorAll("#overview > .grid > .card"));
      const sectionToggles = Array.from(document.querySelectorAll("#overview .summary-section-toggle"));
      assert(
        sectionToggles.length === summaryCards.length
          && sectionToggles.every((toggle) => {
            const body = document.getElementById(toggle.getAttribute("aria-controls"));
            return body && summaryCards.some((card) => card.contains(body)) && toggle.hasAttribute("aria-expanded");
          }),
        "Case 12: every top-level Summary section must have an accessible collapse control."
      );
      const sectionToggle = sectionToggles[0];
      const sectionBody = document.getElementById(sectionToggle.getAttribute("aria-controls"));
      const sectionWasExpanded = sectionToggle.getAttribute("aria-expanded") === "true";
      if (sectionWasExpanded) sectionToggle.click();
      assert(
        sectionToggle.getAttribute("aria-expanded") === "false" && sectionBody.hidden,
        "Case 12: collapsing a Summary section must hide its body."
      );
      sectionToggle.click();
      assert(
        sectionToggle.getAttribute("aria-expanded") === "true" && !sectionBody.hidden,
        "Case 12: expanding a Summary section must restore its body."
      );
      if (!sectionWasExpanded) sectionToggle.click();
      results.case12 = "passed";

      ["Recent updates and upcoming due dates", "Team workload"].forEach((headingText) => {
        const card = Array.from(document.querySelectorAll("#overview > .grid > .card"))
          .find((item) => item.querySelector(".card-header h3")?.textContent.trim() === headingText);
        const body = card?.querySelector(":scope > .card-body");
        const toggle = card?.querySelector(".summary-section-toggle");
        const otherBody = Array.from(document.querySelectorAll("#overview > .grid > .card > .card-body"))
          .find((item) => item !== body);
        assert(card && body && toggle, `Case 15: the ${headingText} section must have a body and toggle.`);
        toggle.click();
        assert(
          body.hidden
            && getComputedStyle(body).display === "none"
            && !card.querySelector(".card-header").hidden
            && (!otherBody || !otherBody.hidden),
          `Case 15: collapsing ${headingText} must hide its content while retaining its header.`
        );
        toggle.click();
        assert(
          !body.hidden && getComputedStyle(body).display !== "none",
          `Case 15: expanding ${headingText} must reveal its content.`
        );
      });
      results.case15 = "passed";

      const laborEmployees = [employee("Captain Moroni"), employee("Pahoran")];
      const laborSchedule = schedule(laborEmployees, [task("Task A", 12, ["Captain Moroni", "Pahoran"])]);
      const hoursByEmployee = Object.fromEntries(laborSchedule.employeeTotals.map((item) => [item.employeeName, item.scheduledHours]));
      assert(
        laborSchedule.ok
          && laborSchedule.taskSchedules[0].scheduledHours === 12
          && laborSchedule.totalScheduledHours === 12
          && hoursByEmployee["Captain Moroni"] === 8
          && hoursByEmployee["Pahoran"] === 4,
        "Case 1: labor hours must reconcile without double counting."
      );
      results.case1 = "passed";

      const paidEmployees = [employee("Captain Moroni", { wage: 20 }), employee("Pahoran", { wage: 30 })];
      const costSchedule = schedule(paidEmployees, [task("Task A", 12, ["Captain Moroni", "Pahoran"])]);
      const projectCost = global.CostEngine.calculateProjectCosts(costSchedule, paidEmployees, 50, 350);
      assert(
        projectCost.ok
          && projectCost.laborCost === 280
          && projectCost.totalProjectCost === 330
          && projectCost.budgetVariance === 20
          && projectCost.budgetStatus === "under",
        "Case 2: project cost and budget values must match the spec."
      );
      const invalidCost = global.CostEngine.calculateProjectCosts(
        costSchedule,
        [employee("Captain Moroni", { wage: "" }), paidEmployees[1]],
        50,
        350
      );
      const costMessage = document.createElement("div");
      global.renderCostCard(costMessage, "Moroni", invalidCost, false);
      const costUnavailable = costMessage.querySelector('[role="status"]');
      document.body.appendChild(costMessage);
      const costUnavailableStyle = getComputedStyle(costUnavailable);
      const costUnavailableIsRed =
        costUnavailableStyle.color === "rgb(189, 61, 74)"
        && costUnavailableStyle.borderLeftColor === "rgb(189, 61, 74)";
      costMessage.remove();
      assert(
        costSchedule.ok
          && !invalidCost.ok
          && costUnavailable.querySelector("details summary")?.textContent === "View specific errors"
          && costUnavailableIsRed,
        "Case 2: a cost error must explain its cause in red without hiding a valid schedule."
      );
      results.case2 = "passed";

      const dependencySchedule = schedule(
        [employee("Captain Moroni")],
        [
          task("Task A", 16, ["Captain Moroni"], { end: "2026-12-09" }),
          task("Task B", 8, ["Captain Moroni"], { end: "2026-12-09", dependencies: "Task A" })
        ],
        "2026-12-07",
        "2026-12-09"
      );
      assert(
        dependencySchedule.ok
          && dependencySchedule.taskSchedules.find((item) => item.name === "Task A").startDate === "2026-12-07"
          && dependencySchedule.taskSchedules.find((item) => item.name === "Task A").endDate === "2026-12-08"
          && dependencySchedule.taskSchedules.find((item) => item.name === "Task B").startDate === "2026-12-09"
          && dependencySchedule.projectFinishDate === "2026-12-09",
        "Case 3: dependent work must start on the next workday."
      );
      results.case3 = "passed";

      const holidaySchedule = schedule(
        [employee("Captain Moroni")],
        [task("Task A", 16, ["Captain Moroni"], { start: "2026-12-24", end: "2026-12-28" })],
        "2026-12-24",
        "2026-12-28"
      );
      const holidayDates = holidaySchedule.taskSchedules[0].allocations.map((item) => item.date);
      assert(
        holidaySchedule.ok
          && holidayDates.join(",") === "2026-12-24,2026-12-28",
        "Case 4: scheduling must skip the holiday and weekend."
      );
      results.case4 = "passed";

      const splittingSchedule = schedule(
        [
          employee("Captain Moroni", { daily: { monday: 5, tuesday: 8, wednesday: 8, thursday: 8, friday: 8 } }),
          employee("Pahoran", { daily: { monday: 3, tuesday: 8, wednesday: 8, thursday: 8, friday: 8 } }),
          employee("Unqualified", { capabilities: ["Other"] })
        ],
        [task("Task A", 8, ["Captain Moroni", "Pahoran"], { end: "2026-12-07" })]
      );
      const splitHours = Object.fromEntries(
        splittingSchedule.taskSchedules[0].allocations.map((item) => [item.employeeName, item.hours])
      );
      const capabilityConflict = schedule(
        [employee("Unqualified", { capabilities: ["Other"] })],
        [task("Capability task", 1, ["Unqualified"])]
      );
      const missingDependency = schedule(
        [employee("Captain Moroni")],
        [task("Missing task", 1, ["Captain Moroni"], { dependencies: "Absent task" })]
      );
      const dependencyCycle = schedule(
        [employee("Captain Moroni")],
        [
          task("Cycle A", 1, ["Captain Moroni"], { dependencies: "Cycle B" }),
          task("Cycle B", 1, ["Captain Moroni"], { dependencies: "Cycle A" })
        ]
      );
      assert(
        splittingSchedule.ok
          && splitHours["Captain Moroni"] === 5
          && splitHours["Pahoran"] === 3
          && !splitHours.Unqualified
          && !capabilityConflict.ok
          && capabilityConflict.taskSchedules.every((item) => item.allocations.length === 0)
          && capabilityConflict.conflicts.some((conflict) => conflict.includes("Unqualified"))
          && !missingDependency.ok
          && missingDependency.conflicts.some((conflict) => conflict.includes("Absent task"))
          && !dependencyCycle.ok,
        "Case 5: splitting, qualification, and dependency conflicts must be handled."
      );
      results.case5 = "passed";

      const noInputSchedule = schedule([], []);
      global.renderSchedulingResult(noInputSchedule);
      assert(
        !noInputSchedule.ok
          && document.querySelectorAll("#schedulingResults .schedule-conflicts li").length > 0
          && document.getElementById("schedulingAnnouncement").textContent.includes("Schedule unavailable")
          && getComputedStyle(document.querySelector("#schedulingResults .schedule-conflicts")).color === "rgb(189, 61, 74)",
        "Missing inputs must produce visible red and announced scheduling errors."
      );
      results.errors = "passed";

      const dashboardCards = [
        makeTaskCard("Moroni", "Task A", "Done", "High", 100, "2026-12-07", "2026-12-10", "Captain Moroni", 8, "2026-12-07"),
        makeTaskCard("Moroni", "Task B", "In progress", "Medium", 40, "2026-12-07", "2026-12-14", "Captain Moroni", 8, "2026-12-06"),
        makeTaskCard("Moroni", "Task C", "To do", "High", 20, "2026-12-07", "2026-12-20", "Captain Moroni", 8, "2026-12-13"),
        makeTaskCard("Moroni", "Task D", "To do", "Low", 0, "2026-12-07", "2026-12-21", "Captain Moroni", 8, "2026-11-30")
      ];
      replaceTaskCards(dashboardCards);
      const dashboard = global.getSummaryTaskEntries(new Date(2026, 11, 14));
      const average = (entries) => entries.reduce((sum, entry) => sum + entry.progress, 0) / entries.length;
      assert(
        dashboard.recent.map((entry) => entry.name).sort().join(",") === "Task A,Task C"
          && dashboard.upcoming.map((entry) => entry.name).sort().join(",") === "Task B,Task C"
          && dashboard.statusCounts.Done === 1
          && dashboard.statusCounts["In progress"] === 1
          && dashboard.statusCounts["To do"] === 2
          && dashboard.priorityCounts.High === 1
          && dashboard.priorityCounts.Medium === 1
          && dashboard.priorityCounts.Low === 1
          && dashboard.important.some((entry) => entry.name === "Task C" && entry.reasons.includes("High priority"))
          && average(dashboard.dueToday) === 40
          && average(dashboard.dueThisWeek) === 30,
        "Case 6: dashboard windows, status, priority, and completion values must match."
      );
      results.case6 = "passed";

      employeeForm.elements.namedItem("name").value = "Captain Moroni";
      primaryEmployee.dataset.employeeName = "Captain Moroni";
      primaryEmployee.querySelector("h3").textContent = "Captain Moroni";
      employeeForm.elements.namedItem("wage").value = "25";
      employeeForm.elements.namedItem("week").value = "2026-12-14";
      employeeForm.elements.namedItem("actual").value = "12";
      employeeForm.elements.namedItem("available").value = "40";
      employeeForm.querySelectorAll(".availability-grid input").forEach((input) => { input.value = "8"; });
      employeeForm.querySelector(".capability-editor input").value = "Project coordination";
      replaceTaskCards([
        makeTaskCard("Moroni", "Task A", "To do", "Medium", 0, "2026-12-14", "2026-12-14", "Captain Moroni"),
        makeTaskCard("Zarahemla", "Task B", "To do", "Medium", 0, "2026-12-15", "2026-12-15", "Captain Moroni")
      ]);
      const employeeEntries = global.getDashboardEmployeeEntries();
      const employeeEntry = employeeEntries.find((entry) => entry.name === "Captain Moroni");
      const employeePay = global.calculateEmployeeWeeklyPay(employeeEntry);
      assert(
        employeeEntry.scheduledHours === 16
          && employeePay.actual.ok
          && employeePay.actual.actualPay === 300
          && employeePay.scheduled?.scheduledPayEstimate === 400,
        "Case 7: cross-project scheduled hours and pay must aggregate."
      );
      global.renderEmployeeWeeklyPay(employeeEntries);
      const payText = document.getElementById("employeeWeeklyPayResults").textContent;
      assert(payText.includes("US$300.00") && payText.includes("US$400.00"), "Case 7: pay values must appear in the employee view.");
      const unavailablePayEntry = {
        ...employeeEntry,
        scheduledHours: null,
        scheduleErrors: ["The project schedule is unavailable."]
      };
      global.renderEmployeeWeeklyPay([unavailablePayEntry]);
      const unavailablePayWidget = document.querySelector("#employeeWeeklyPayResults .cost-unavailable");
      assert(
        unavailablePayWidget
          && unavailablePayWidget.textContent.includes("Scheduled hours and pay may be unavailable")
          && getComputedStyle(unavailablePayWidget).color === "rgb(189, 61, 74)"
          && getComputedStyle(unavailablePayWidget).borderLeftColor === "rgb(189, 61, 74)",
        "Case 7: unavailable scheduled pay must use the red error styling."
      );
      global.renderEmployeeWeeklyPay(employeeEntries);
      results.case7 = "passed";

      const projectButton = document.querySelector('.project-button[data-project="Moroni"]');
      projectButton.click();
      employeeForm.elements.namedItem("week").value = "2026-12-07";
      const taskCard = makeTaskCard("Moroni", "Deliver draft", "In progress", "Medium", 50, "2026-12-07", "2026-12-08", "Captain Moroni", 40);
      const secondTaskCard = makeTaskCard("Moroni", "Review drawings", "To do", "Low", 0, "2026-12-09", "2026-12-09", "Captain Moroni", 8);
      replaceTaskCards([taskCard, secondTaskCard]);
      const progressMeter = taskCard.querySelector(".task-progress-meter");
      assert(
        progressMeter instanceof HTMLProgressElement
          && !taskCard.querySelector('input[type="range"]')
          && getComputedStyle(progressMeter).pointerEvents === "none",
        "Case 8: read-only task cards must show a non-interactive progress indicator."
      );
      taskCard.querySelector(".edit-task").click();
      const taskEditForm = document.querySelector(".task-edit-form");
      const progressInput = taskEditForm.elements.namedItem("progress");
      assert(
        progressInput instanceof HTMLInputElement && progressInput.type === "number",
        "Case 8: task progress must be changed through the task edit form."
      );
      progressInput.value = "60";
      taskEditForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      const summaryRange = document.getElementById("summaryGanttRange");
      summaryRange.value = "1m";
      const NativeDate = global.Date;
      class FixedDate extends NativeDate {
        constructor(...args) {
          if (args.length) super(...args);
          else super(2026, 11, 2, 12, 0, 0, 0);
        }
        static now() {
          return new NativeDate(2026, 11, 2, 12, 0, 0, 0).getTime();
        }
      }
      try {
        global.Date = FixedDate;
        global.renderSummaryGantt("1m");
        global.renderMonthCalendar("summary");
        global.renderMonthCalendar("project", "Moroni");
      } finally {
        global.Date = NativeDate;
      }
      const projectBar = document.querySelector('.gantt-row.project-moroni[data-task-name="Deliver draft"] .gantt-bar');
      const summaryBar = document.querySelector('.summary-gantt-row.project-moroni[aria-label*="Deliver draft"] .summary-gantt-bar');
      const calendarEvents = Array.from(document.querySelectorAll("#projectCalendar .calendar-event"))
        .filter((event) => event.getAttribute("aria-label")?.includes("Deliver draft"));
      assert(
        taskCard.dataset.taskProgress === "60"
          && progressMeter.value === 60
          && taskCard.querySelector(".task-progress-output").textContent === "60%"
          && projectBar?.textContent.trim() === "60%"
          && projectBar.style.getPropertyValue("--task-progress") === "60%"
          && summaryBar?.textContent.trim() === "60%"
          && summaryBar.style.getPropertyValue("--task-progress") === "60%"
          && calendarEvents.length === 2
          && calendarEvents.every((event) => event.dataset.taskProgress === "60"),
        "Case 8: the edit form, read-only meter, calendar, and both Gantt views must stay consistent."
      );
      const originalCreateObjectURL = URL.createObjectURL;
      const originalRevokeObjectURL = URL.revokeObjectURL;
      let downloadedBlob = null;
      URL.createObjectURL = (blob) => {
        downloadedBlob = blob;
        return "blob:stage-six-validation";
      };
      URL.revokeObjectURL = () => {};
      let csv;
      try {
        global.downloadScheduleCsv();
        assert(downloadedBlob, "Case 8: formatted Excel workbook was not produced.");
        csv = await downloadedBlob.text();
      } finally {
        URL.createObjectURL = originalCreateObjectURL;
        URL.revokeObjectURL = originalRevokeObjectURL;
      }
      assert(
        csv.includes("Deliver draft")
          && csv.includes("Review drawings")
          && csv.includes("In progress")
          && csv.includes("Captain Moroni")
          && csv.includes("12/07/26")
          && csv.includes("12/08/26")
          && csv.includes("<x:AutoFilter")
          && csv.includes("<Style ss:ID=\"Header\"")
          && csv.includes("<Style ss:ID=\"Currency\"")
          && csv.includes("<Style ss:ID=\"Percent\"")
          && csv.includes("Duration (workdays)")
          && !csv.includes("Metric&quot;&gt;Value")
          && !csv.includes("Metric,Value"),
        "Case 8: downloaded Excel report must include formatted tables, dates, and progress."
      );
      assert(
        csv.includes("<Worksheet ss:Name=\"Project Summary\">")
          && csv.includes("<Worksheet ss:Name=\"Additional Estimates\">")
          && csv.includes("<Worksheet ss:Name=\"Task Schedule\">")
          && csv.includes("Project Cost")
          && csv.includes("Labor Cost")
          && csv.includes("Delivery Cost")
          && csv.includes("Budget")
          && csv.includes("Variance")
          && csv.includes("Hourly Rate")
          && csv.includes("Consolidated Task Table")
          && csv.includes("Assigned Employee")
          && csv.includes("Progress")
          && csv.includes("12/07/26")
          && csv.includes("12/08/26")
          && !csv.includes("Metric</Data>")
          && !csv.includes("Total Project Cost (US$)")
          && !csv.includes("Total Allocated Hours (hours)"),
        "Case 8: the Excel workbook must use concise headers and separate formatted report sections."
      );
      const reportOriginalCreateObjectURL = URL.createObjectURL;
      const reportOriginalRevokeObjectURL = URL.revokeObjectURL;
      const reportDownloadUrl = "blob:stage-six-report-pdf";
      let reportPdfBlob = null;
      URL.createObjectURL = (blob) => {
        if (blob.type === "application/pdf") {
          reportPdfBlob = blob;
          return reportDownloadUrl;
        }
        return reportOriginalCreateObjectURL.call(URL, blob);
      };
      URL.revokeObjectURL = (url) => {
        if (url !== reportDownloadUrl) reportOriginalRevokeObjectURL.call(URL, url);
      };
      let reportPdf;
      try {
        await global.downloadSchedulePdf();
        assert(reportPdfBlob, "Case 8: executive project summary PDF was not produced.");
        reportPdf = await reportPdfBlob.text();
      } finally {
        URL.createObjectURL = reportOriginalCreateObjectURL;
        URL.revokeObjectURL = reportOriginalRevokeObjectURL;
      }
      assert(
        reportPdf.startsWith("%PDF-1.4")
          && reportPdf.includes("/Count 2")
          && reportPdf.includes("/MediaBox [0 0 792 612]")
          && reportPdf.includes("/Subtype /Image")
          && reportPdf.includes("Project Summary")
          && reportPdf.includes("Project Information")
          && reportPdf.includes("Cost Summary")
          && reportPdf.includes("BUDGET STATUS")
          && reportPdf.includes("Additional Cost Estimates")
          && reportPdf.includes("Not included in total project cost")
          && reportPdf.includes("/MediaBox [0 0 792 612]")
          && !reportPdf.includes("ManeFrame Engineers")
          && !reportPdf.includes("Project schedule and cost summary"),
        "Case 8: the project summary PDF must be a two-page executive report with a Gantt image."
      );
      const ganttPdf = await global.createImagePdfDocument("data:image/jpeg;base64,/9j/2Q==", 1, 1, 10, 10).text();
      const downloadButtons = [
        ["downloadScheduleCsv", "Excel ⬇", "Download Excel"],
        ["downloadSchedulePdf", "PDF ⬇", "Download PDF"],
        ["downloadSummaryGanttPdf", "PDF ⬇", "Download PDF"],
        ["downloadProjectGanttPdf", "Download Gantt PDF ⬇", "Download project Gantt PDF"]
      ];
      assert(
        downloadButtons.every(([id, label, accessibleName]) => {
          const button = document.getElementById(id);
          return button
            && button.textContent.trim() === label
            && button.getAttribute("aria-label") === accessibleName
            && button.querySelector('[aria-hidden="true"]')?.textContent === "⬇";
        })
          && ganttPdf.startsWith("%PDF-1.4")
          && ganttPdf.includes("/Subtype /Image")
          && ganttPdf.includes("/Filter /DCTDecode"),
        "Case 8: download buttons must use consistent labels, accessible names, and a chart-image PDF."
      );
      const summaryGanttOriginalCreateObjectURL = URL.createObjectURL;
      const summaryGanttOriginalRevokeObjectURL = URL.revokeObjectURL;
      const summaryGanttPdfUrl = "blob:stage-six-summary-gantt-pdf";
      let summaryGanttPdfBlob = null;
      let summaryGanttSvgBlob = null;
      URL.createObjectURL = (blob) => {
        if (blob.type === "application/pdf") {
          summaryGanttPdfBlob = blob;
          return summaryGanttPdfUrl;
        }
        if (blob.type === "image/svg+xml;charset=utf-8") summaryGanttSvgBlob = blob;
        return summaryGanttOriginalCreateObjectURL.call(URL, blob);
      };
      URL.revokeObjectURL = (url) => {
        if (url !== summaryGanttPdfUrl) summaryGanttOriginalRevokeObjectURL.call(URL, url);
      };
      try {
        document.querySelector('.nav-button[data-view="summary"]').click();
        await global.downloadSummaryGanttPdf();
        assert(summaryGanttPdfBlob, "Case 8: All-project Gantt PDF export did not produce a PDF.");
        const summaryGanttSvg = await summaryGanttSvgBlob.text();
        assert(
          !/<foreignObject\b/i.test(summaryGanttSvg)
            && !/<image\b/i.test(summaryGanttSvg)
            && summaryGanttSvg.includes("Deliver draft"),
          "Case 8: All-project Gantt export must use self-contained SVG elements and include chart tasks."
        );
      } finally {
        URL.createObjectURL = summaryGanttOriginalCreateObjectURL;
        URL.revokeObjectURL = summaryGanttOriginalRevokeObjectURL;
      }
      const projectGanttOriginalCreateObjectURL = URL.createObjectURL;
      const projectGanttOriginalRevokeObjectURL = URL.revokeObjectURL;
      const projectGanttPdfUrl = "blob:stage-six-project-gantt-pdf";
      let projectGanttPdfBlob = null;
      let projectGanttSvgBlob = null;
      URL.createObjectURL = (blob) => {
        if (blob.type === "application/pdf") {
          projectGanttPdfBlob = blob;
          return projectGanttPdfUrl;
        }
        if (blob.type === "image/svg+xml;charset=utf-8") projectGanttSvgBlob = blob;
        return projectGanttOriginalCreateObjectURL.call(URL, blob);
      };
      URL.revokeObjectURL = (url) => {
        if (url !== projectGanttPdfUrl) projectGanttOriginalRevokeObjectURL.call(URL, url);
      };
      try {
        const projectCases = [
          {
            key: "Moroni", name: "City of Moroni", color: "#3478c8",
            start: "2026-12-14", end: "2026-12-22",
            tasks: [
              ["M-01 Survey defensive perimeter", "2026-12-14", "2026-12-18"],
              ["M-10 Stock supply depots", "2026-12-21", "2026-12-22"]
            ]
          },
          {
            key: "Nephihah", name: "City of Nephihah", color: "#c17b20",
            start: "2026-12-14", end: "2026-12-29",
            tasks: [
              ["N-01 Establish construction boundaries", "2026-12-14", "2026-12-18"],
              ["N-09 Establish warrior training grounds", "2026-12-23", "2026-12-29"]
            ]
          },
          {
            key: "Bountiful", name: "City of Bountiful", color: "#8057ad",
            start: "2027-01-18", end: "2027-02-03",
            tasks: [
              ["B-01 (details to be entered)", "2027-01-18", "2027-01-20"],
              ["B-10 (details to be entered)", "2027-02-01", "2027-02-03"]
            ]
          }
        ];
        for (const { key: projectKey, name: projectName, color, start, end, tasks } of projectCases) {
          projectGanttPdfBlob = null;
          projectGanttSvgBlob = null;
          replaceTaskCards(tasks.map(([taskName, startDate, endDate]) =>
            makeTaskCard(projectKey, taskName, "To do", "Medium", 0, startDate, endDate, "Captain Moroni")
          ));
          document.querySelector(`.project-button[data-project="${projectKey}"]`).click();
          assert(
            !document.getElementById("printProjectGantt")
              && !document.body.innerText.includes("Print Gantt"),
            `Case 8: ${projectName} Timeline must not offer a Print Gantt option.`
          );
          assert(
            document.getElementById("downloadProjectGanttPdf"),
            `Case 8: ${projectName} Timeline must retain its Gantt PDF download option.`
          );
          await global.downloadProjectGanttPdf();
          assert(projectGanttPdfBlob, `Case 8: ${projectName} Gantt PDF was not produced.`);
          const projectGanttPdf = await projectGanttPdfBlob.text();
          const projectGanttSvg = await projectGanttSvgBlob.text();
          const imageTransform = projectGanttPdf.match(/q ([\d.]+) 0 0 ([\d.]+) ([\d.]+) ([\d.]+) cm \/Chart Do Q/);
          const [, drawWidth, drawHeight, drawX, drawY] = imageTransform || [];
          assert(
            projectGanttPdf.includes("/Count 1")
              && projectGanttPdf.includes("/MediaBox [0 0 792.00 612.00]")
              && projectGanttPdf.includes("/Subtype /Image"),
            `Case 8: ${projectName} Gantt PDF must be a single-page landscape PDF with a chart image.`
          );
          assert(
            Number(drawX) >= 48
              && Number(drawY) >= 48
              && Number(drawX) + Number(drawWidth) <= 744
              && Number(drawY) + Number(drawHeight) <= 564,
            `Case 8: ${projectName} Gantt chart must fit within page margins; image transform was ${imageTransform?.[0] || "missing"}.`
          );
          assert(
            projectGanttSvg.includes(`${projectName} Gantt chart`)
              && tasks.every(([taskName]) => projectGanttSvg.includes(taskName))
              && projectGanttSvg.includes(`data-gantt-start="${start}"`)
              && projectGanttSvg.includes(`data-gantt-end="${end}"`)
              && projectGanttSvg.includes(`fill="${color}"`)
              && !/<foreignObject\b/i.test(projectGanttSvg)
              && !/<image\b/i.test(projectGanttSvg),
            `Case 8: ${projectName} Gantt PDF must contain its selected project's chart without external resources.`
          );
        }
      } finally {
        URL.createObjectURL = projectGanttOriginalCreateObjectURL;
        URL.revokeObjectURL = projectGanttOriginalRevokeObjectURL;
      }
      results.case8 = "passed";

      const overlapCards = [
        makeTaskCard("Moroni", "Task A", "To do", "High", 0, "2026-12-14", "2026-12-22", "Captain Moroni"),
        makeTaskCard("Nephihah", "Task B", "To do", "Medium", 0, "2026-12-21", "2026-12-29", "Captain Moroni")
      ];
      replaceTaskCards(overlapCards);
      global.renderEmployeeTaskViews();
      let overlapItems = Array.from(document.querySelectorAll("#summaryTaskOverlaps .task-overlap-item"));
      let overlapBars = Array.from(document.querySelectorAll("#employeeGanttCharts .employee-gantt-bar.overlap"));
      assert(
        overlapItems.length === 1
          && overlapItems[0].textContent.includes("Captain Moroni")
          && overlapItems[0].textContent.includes("Task A and Task B")
          && overlapItems[0].textContent.includes("Dec 21, 2026")
          && overlapItems[0].textContent.includes("Dec 22, 2026")
          && overlapBars.length === 2,
        "Case 9: overlapping tasks must appear in the Summary and employee Gantt."
      );
      overlapCards[1].dataset.taskStart = "2026-12-23";
      global.renderEmployeeTaskViews();
      assert(
        document.querySelectorAll("#summaryTaskOverlaps .task-overlap-item").length === 0
          && document.querySelectorAll("#employeeGanttCharts .employee-gantt-bar.overlap").length === 0,
        "Case 9: a non-overlapping date change must clear overlap indicators."
      );
      overlapCards[1].dataset.taskStart = "2026-12-22";
      global.renderEmployeeTaskViews();
      overlapItems = Array.from(document.querySelectorAll("#summaryTaskOverlaps .task-overlap-item"));
      assert(
        overlapItems.length === 1 && overlapItems[0].textContent.includes("Dec 22, 2026"),
        "Case 9: inclusive single-day overlap must remain visible."
      );
      overlapCards[1].dataset.taskStart = "not-a-date";
      global.renderEmployeeTaskViews();
      assert(
        !Array.from(document.querySelectorAll("#employeeGanttCharts .employee-gantt-task-label"))
          .some((label) => label.textContent.includes("Task B"))
          && document.querySelectorAll("#summaryTaskOverlaps .task-overlap-item").length === 0,
        "Case 9: tasks without valid dates must be excluded."
      );
      results.case9 = "passed";

      const ganttCases = [
        {
          key: "Moroni",
          color: "52, 120, 200",
          tasks: [
            { name: "M-01 Survey defensive perimeter", date: "2026-12-07" },
            { name: "M-10 Stock supply depots", date: "2026-12-18" }
          ]
        },
        {
          key: "Nephihah",
          color: "193, 123, 32",
          tasks: [
            { name: "N-01 Establish construction boundaries", date: "2026-12-14" },
            { name: "N-09 Establish warrior training grounds", date: "2026-12-29" }
          ]
        },
        {
          key: "Bountiful",
          color: "128, 87, 173",
          tasks: [
            { name: "B-01 (details to be entered)", date: "2027-01-04" },
            { name: "B-10 (details to be entered)", date: "2027-01-15" }
          ]
        }
      ];
      const ganttCards = ganttCases.flatMap(({ key, tasks }) =>
        tasks.map(({ name, date }) =>
          makeTaskCard(key, name, "To do", "Medium", 0, date, date, "Captain Moroni")
        )
      );
      replaceTaskCards(ganttCards);
      global.renderSummaryGantt("1y");
      global.renderSummaryDashboard();
      projectInfo.Moroni.end = "2026-12-21";
      for (const { key, color, tasks } of ganttCases) {
        document.querySelector(`.project-button[data-project="${key}"]`).click();
        const chart = document.querySelector("#ganttView .gantt");
        const rows = Array.from(chart.querySelectorAll(".gantt-row"));
        const expectedStart = tasks[0].date;
        const expectedEnd = tasks[tasks.length - 1].date;
        const projectButton = document.querySelector(`.project-button[data-project="${key}"]`);
        const summaryCard = document.querySelector(`[data-project-summary="${key}"]`);
        const summaryRow = document.querySelector(`#summaryGantt .summary-gantt-row.project-${key.toLowerCase()}`);
        const dashboardRow = document.querySelector(`#summaryTaskRows .project-task-row.project-${key.toLowerCase()}`);
        const taskCard = document.querySelector(`.task-display-card.project-${key.toLowerCase()}`);
        const projectColor = (element) =>
          getComputedStyle(element).getPropertyValue("--project-rgb").trim();
        assert(
          rows.length === tasks.length
            && tasks.every(({ name }) => rows.some((row) => row.dataset.taskName === name))
            && chart.dataset.ganttStart === expectedStart
            && chart.dataset.ganttEnd === expectedEnd
            && projectColor(projectButton) === color
            && projectColor(summaryCard) === color
            && summaryCard.querySelectorAll("p")[2].textContent === "0 of 2 tasks done"
            && projectColor(taskCard) === color
            && projectColor(dashboardRow) === color
            && projectColor(rows[0]) === color
            && summaryRow
            && projectColor(summaryRow) === color,
          `Case 10: ${key} Gantt must show every task, use its exact date range, and keep project colors consistent.`
        );
      }
      const moroniProject = ganttCases[0];
      ganttCards.push(
        makeTaskCard("Moroni", "M-10 Stock supply depots extension", "To do", "Medium", 0, "2026-12-21", "2026-12-21", "Captain Moroni")
      );
      replaceTaskCards(ganttCards);
      document.querySelector('.project-button[data-project="Moroni"]').click();
      const extendedChart = document.querySelector("#ganttView .gantt");
      assert(
        extendedChart.querySelectorAll(".gantt-row").length === 3
          && extendedChart.dataset.ganttStart === moroniProject.tasks[0].date
          && extendedChart.dataset.ganttEnd === "2026-12-21"
          && extendedChart.querySelector('[data-task-name="M-10 Stock supply depots extension"]')
          && document.querySelector('[data-project-summary="Moroni"] p:nth-of-type(3)').textContent === "0 of 3 tasks done",
        "Case 10: adding a dated task must expand the range and update the displayed project task count."
      );
      global.renderSummaryGantt("1y");
      global.renderSummaryDashboard();
      const moroniSummaryBars = Array.from(
        document.querySelectorAll("#summaryGantt .summary-gantt-row.project-moroni")
      );
      assert(
        moroniSummaryBars.length === 3
          && moroniSummaryBars.every((row) => getComputedStyle(row).getPropertyValue("--project-rgb").trim() === "52, 120, 200"),
        "Case 10: the All-project Gantt must retain the assigned project color for all visible tasks."
      );
      const workbookCreateObjectURL = URL.createObjectURL;
      const workbookRevokeObjectURL = URL.revokeObjectURL;
      let ganttWorkbookBlob = null;
      URL.createObjectURL = (blob) => {
        ganttWorkbookBlob = blob;
        return "blob:stage-six-gantt-workbook";
      };
      URL.revokeObjectURL = () => {};
      try {
        global.downloadScheduleCsv();
        assert(ganttWorkbookBlob, "Case 10: the complete project workbook was not produced.");
        const workbook = await ganttWorkbookBlob.text();
        assert(
          workbook.includes("M-01 Survey defensive perimeter")
            && workbook.includes("M-10 Stock supply depots")
            && workbook.includes("M-10 Stock supply depots extension")
            && workbook.includes('ss:Color="#3478C8"'),
          "Case 10: the workbook must include all project tasks and use the project's assigned color."
        );
      } finally {
        URL.createObjectURL = workbookCreateObjectURL;
        URL.revokeObjectURL = workbookRevokeObjectURL;
      }

      const ganttPdfCreateObjectURL = URL.createObjectURL;
      const ganttPdfRevokeObjectURL = URL.revokeObjectURL;
      let ganttPdfBlob = null;
      let ganttPdfSvgBlob = null;
      URL.createObjectURL = (blob) => {
        if (blob.type === "application/pdf") {
          ganttPdfBlob = blob;
          return "blob:stage-six-complete-gantt-pdf";
        }
        if (blob.type === "image/svg+xml;charset=utf-8") ganttPdfSvgBlob = blob;
        return ganttPdfCreateObjectURL.call(URL, blob);
      };
      URL.revokeObjectURL = (url) => {
        if (url !== "blob:stage-six-complete-gantt-pdf") ganttPdfRevokeObjectURL.call(URL, url);
      };
      try {
        await global.downloadProjectGanttPdf();
        assert(ganttPdfBlob && ganttPdfSvgBlob, "Case 10: the complete project Gantt PDF was not produced.");
        const ganttSvg = await ganttPdfSvgBlob.text();
        assert(
          ganttSvg.includes("M-01 Survey defensive perimeter")
            && ganttSvg.includes("M-10 Stock supply depots")
            && ganttSvg.includes("M-10 Stock supply depots extension")
            && ganttSvg.includes('data-gantt-start="2026-12-07"')
            && ganttSvg.includes('data-gantt-end="2026-12-21"')
            && ganttSvg.includes('fill="#3478c8"'),
          "Case 10: the project Gantt PDF must include every task, the exact date range, and project color."
        );
      } finally {
        URL.createObjectURL = ganttPdfCreateObjectURL;
        URL.revokeObjectURL = ganttPdfRevokeObjectURL;
      }

      ganttCards.push(makeTaskCard("Moroni", "Undated task", "To do", "Medium", 0, "", "", "Captain Moroni"));
      replaceTaskCards(ganttCards);
      document.querySelector('.project-button[data-project="Moroni"]').click();
      assert(
        document.querySelectorAll("#ganttView .gantt-row").length === 3
          && !document.querySelector('#ganttView .gantt-row[data-task-name="Undated task"]'),
        "Case 10: tasks without valid dates must stay off the project Gantt."
      );
      results.case10 = "passed";

      document.querySelector('.project-button[data-project="Moroni"]').click();
      document.querySelector('[data-project-subview="taskList"]').click();
      const taskCountBeforeDeleteTest = document.querySelectorAll(".task-display-card").length;
      document.getElementById("addTask").click();
      const taskToDelete = activeTaskCard;
      const taskToDeleteForm = taskEditorForm;
      taskToDeleteForm.elements.namedItem("name").value = "Task selected for deletion";
      taskToDeleteForm.elements.namedItem("start").value = "2026-12-21";
      taskToDeleteForm.elements.namedItem("end").value = "2026-12-21";
      taskToDeleteForm.elements.namedItem("dependency").value = "None";
      taskToDeleteForm.requestSubmit();
      const dependentTask = document.getElementById("addTask");
      dependentTask.click();
      const dependentTaskCard = activeTaskCard;
      taskEditorForm.elements.namedItem("name").value = "Task that depends on deleted task";
      taskEditorForm.elements.namedItem("start").value = "2026-12-22";
      taskEditorForm.elements.namedItem("end").value = "2026-12-22";
      taskEditorForm.elements.namedItem("dependency").value = "Task selected for deletion";
      taskEditorForm.requestSubmit();
      taskToDelete.querySelector(".edit-task").click();
      let taskDeleteConfirmation = "";
      const originalConfirm = window.confirm;
      try {
        window.confirm = (message) => {
          taskDeleteConfirmation = message;
          return false;
        };
        document.getElementById("deleteTask").click();
        assert(
          taskToDelete.isConnected
            && taskDeleteConfirmation.includes("1 dependent task will retain a missing dependency"),
          "Case 13: task deletion must be cancelable and warn when another task depends on it."
        );
        window.confirm = () => true;
        document.getElementById("deleteTask").click();
        assert(
          !taskToDelete.isConnected
            && dependentTaskCard.isConnected
            && dependentTaskCard.dataset.taskDependency === "Task selected for deletion"
            && document.querySelectorAll(".task-display-card").length === taskCountBeforeDeleteTest + 1,
          "Case 13: confirming task deletion must remove only that task and retain the dependent task."
        );
        results.case13 = "passed";
      } finally {
        window.confirm = originalConfirm;
      }

      const deleteProjectName = "Validation Delete Project";
      let deleteProjectKey = "";
      const projectCountBeforeDeleteTest = Object.keys(projectInfo).length;
      const projectDeleteConfirm = window.confirm;
      try {
        document.getElementById("addProjectButton").click();
        const addProjectForm = document.getElementById("addProjectForm");
        addProjectForm.elements.namedItem("name").value = deleteProjectName;
        addProjectForm.elements.namedItem("start").value = "2027-06-01";
        addProjectForm.elements.namedItem("end").value = "2027-06-02";
        addProjectForm.elements.namedItem("budget").value = "0";
        addProjectForm.elements.namedItem("description").value = "";
        addProjectForm.requestSubmit();
        deleteProjectKey = Object.keys(projectInfo).find((key) => projectInfo[key].name === deleteProjectName);
        assert(
          deleteProjectKey
            && document.querySelector(`.project-button[data-project="${deleteProjectKey}"]`)
            && document.querySelector(`[data-project-summary="${deleteProjectKey}"]`),
          "Case 14: the temporary project must be created before deletion is tested."
        );
        document.querySelector('[data-project-subview="taskList"]').click();
        document.getElementById("addTask").click();
        const projectTaskToDelete = activeTaskCard;
        document.querySelector(".cancel-task-edit").click();
        document.querySelector('[data-project-subview="projectDetails"]').click();
        document.querySelector(".edit-toggle").click();
        let projectDeleteConfirmation = "";
        window.confirm = (message) => {
          projectDeleteConfirmation = message;
          return false;
        };
        document.getElementById("deleteProject").click();
        assert(
          Object.prototype.hasOwnProperty.call(projectInfo, deleteProjectKey)
            && projectDeleteConfirmation.includes("and its 1 task"),
          "Case 14: project deletion must be cancelable and identify its tasks."
        );
        window.confirm = () => true;
        document.getElementById("deleteProject").click();
        assert(
          !Object.prototype.hasOwnProperty.call(projectInfo, deleteProjectKey)
            && !document.querySelector(`.project-button[data-project="${deleteProjectKey}"]`)
            && !document.querySelector(`[data-project-summary="${deleteProjectKey}"]`)
            && !projectTaskToDelete.isConnected
            && document.querySelectorAll(".project-button").length === projectCountBeforeDeleteTest
            && document.querySelector("#summary").classList.contains("active")
            && document.querySelectorAll(".project-button.active").length === 0,
          "Case 14: confirming project deletion must remove its task and navigation entries and return to Summary."
        );
        const remainingProjectEntries = Object.entries(projectInfo);
        let lastProjectConfirmationRequested = false;
        try {
          remainingProjectEntries.slice(1).forEach(([key]) => delete projectInfo[key]);
          window.confirm = () => {
            lastProjectConfirmationRequested = true;
            return true;
          };
          document.getElementById("deleteProject").click();
          assert(
            Object.keys(projectInfo).length === 1
              && Object.prototype.hasOwnProperty.call(projectInfo, remainingProjectEntries[0][0])
              && !lastProjectConfirmationRequested,
            "Case 14: deleting the final project must be blocked before confirmation."
          );
        } finally {
          Object.assign(projectInfo, Object.fromEntries(remainingProjectEntries));
        }
        results.case14 = "passed";
      } finally {
        window.confirm = projectDeleteConfirm;
        document.getElementById("addProjectDialog").close();
        const remainingDeleteProjectKey = deleteProjectKey || Object.keys(projectInfo)
          .find((key) => projectInfo[key].name === deleteProjectName);
        if (remainingDeleteProjectKey && Object.prototype.hasOwnProperty.call(projectInfo, remainingDeleteProjectKey)) {
          delete projectInfo[remainingDeleteProjectKey];
          Array.from(document.querySelectorAll(".project-button"))
            .find((button) => button.dataset.project === remainingDeleteProjectKey)
            ?.closest("li")
            ?.remove();
          Array.from(document.querySelectorAll(".project-summary-card"))
            .find((card) => card.dataset.projectSummary === remainingDeleteProjectKey)
            ?.remove();
          document.querySelectorAll(".task-display-card").forEach((card) => {
            if (card.classList.contains(`project-${remainingDeleteProjectKey.toLowerCase()}`)) card.remove();
          });
        }
      }

      const employeeCountBeforeDeleteTest = document.querySelectorAll(".employee-card").length;
      let employeeFixtureCard = null;
      let employeeTaskFixture = null;
      const employeeDeleteConfirm = window.confirm;
      try {
        document.querySelector('.nav-button[data-view="employees"]').click();
        document.getElementById("addEmployee").click();
        employeeFixtureCard = Array.from(document.querySelectorAll(".employee-card"))
          .find((card) => card.querySelector(".employee-edit-form").elements.namedItem("name").value === "New Employee");
        const employeeFixtureForm = employeeFixtureCard.querySelector(".employee-edit-form");
        employeeFixtureForm.elements.namedItem("name").value = "Validation Employee";
        employeeFixtureForm.requestSubmit();
        assert(
          employeeFixtureCard.isConnected
            && employeeFixtureCard.querySelector("h3").textContent === "Validation Employee",
          "Case 16: the temporary employee must be created before deletion is tested."
        );

        document.querySelector('.project-button[data-project="Moroni"]').click();
        document.querySelector('[data-project-subview="taskList"]').click();
        document.getElementById("addTask").click();
        employeeTaskFixture = activeTaskCard;
        taskEditorForm.elements.namedItem("name").value = "Employee deletion fixture";
        taskEditorForm.elements.namedItem("start").value = "2027-03-26";
        taskEditorForm.elements.namedItem("end").value = "2027-03-26";
        taskEditorForm.elements.namedItem("dependency").value = "None";
        const employeeAssignment = Array.from(taskEditorForm.querySelectorAll('input[name="assignees"]'))
          .find((input) => input.value === "Validation Employee");
        assert(employeeAssignment, "Case 16: the temporary employee must be assignable to a task.");
        employeeAssignment.checked = true;
        taskEditorForm.requestSubmit();
        assert(
          employeeTaskFixture.dataset.taskAssignees === "Validation Employee",
          "Case 16: the temporary task must record its employee assignment."
        );

        document.querySelector('.nav-button[data-view="employees"]').click();
        employeeFixtureCard.querySelector(".edit-employee").click();
        let employeeDeleteConfirmation = "";
        window.confirm = (message) => {
          employeeDeleteConfirmation = message;
          return false;
        };
        employeeFixtureCard.querySelector(".delete-employee").click();
        assert(
          employeeFixtureCard.isConnected
            && employeeTaskFixture.dataset.taskAssignees === "Validation Employee"
            && employeeDeleteConfirmation.includes("1 assigned task will become unassigned"),
          "Case 16: employee deletion must be cancelable and warn about assigned tasks."
        );
        window.confirm = () => true;
        employeeFixtureCard.querySelector(".delete-employee").click();
        assert(
          !employeeFixtureCard.isConnected
            && employeeTaskFixture.isConnected
            && employeeTaskFixture.dataset.taskAssignees === ""
            && employeeTaskFixture.querySelectorAll(".display-grid .display-value strong")[4].textContent === "Unassigned"
            && !Array.from(document.querySelectorAll("#teamWorkload .team-workload-card strong"))
              .some((heading) => heading.textContent === "Validation Employee")
            && !Array.from(document.querySelectorAll("#employeeWeeklyPayResults .employee-weekly-pay-card h3"))
              .some((heading) => heading.textContent === "Validation Employee")
            && document.querySelectorAll(".employee-card").length === employeeCountBeforeDeleteTest,
          "Case 16: confirming employee deletion must remove the employee and clear assigned task and workload references."
        );
        results.case16 = "passed";
      } finally {
        window.confirm = employeeDeleteConfirm;
        if (employeeTaskFixture?.isConnected) employeeTaskFixture.remove();
        if (employeeFixtureCard?.isConnected) employeeFixtureCard.remove();
        invalidateProjectSchedules();
        renderProject(selectedProject);
        renderSummaryGantt();
        renderSummaryDashboard();
        renderEmployeeTaskViews();
        renderMonthCalendar("summary");
        renderMonthCalendar("project", selectedProject);
      }

      const controls = Array.from(document.querySelectorAll("input, select, textarea"));
      const missingNames = controls.filter((control) =>
        !control.labels.length && !control.hasAttribute("aria-label") && !control.hasAttribute("aria-labelledby")
      );
      document.querySelector('.project-button[data-project="Moroni"]').click();
      const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
      const projectTabs = Array.from(document.querySelectorAll('.subtabs[aria-label="Project views"] [role="tab"]'));
      projectTabs[0].focus();
      projectTabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      assert(
        !missingNames.length
          && tabs.length > 0
          && tabs.every((tab) =>
            tab.hasAttribute("aria-selected")
            && tab.hasAttribute("aria-controls")
            && document.getElementById(tab.getAttribute("aria-controls"))?.getAttribute("aria-labelledby") === tab.id
          )
          && document.activeElement === projectTabs[1]
          && projectTabs[1].getAttribute("aria-selected") === "true"
          && document.querySelector(".task-display-card .status")?.textContent.trim()
          && Array.from(document.querySelectorAll(".task-display-card .display-value"))
            .some((value) => value.querySelector("span")?.textContent === "Priority" && value.querySelector("strong")?.textContent.trim()),
        "Form controls, tab states, and text status/priority labels must be accessible."
      );
      results.accessibility = "passed";
      return results;
    } finally {
      projectInfo.Moroni.end = savedMoroniEndDate;
      restoreTaskCards(savedCards);
      restoreEmployeeForms(savedForms);
      document.getElementById("summaryGanttRange").value = ganttRange;
      global.renderSummaryGantt(ganttRange);
      global.renderProject(activeProject);
      global.renderSummaryDashboard();
      global.renderEmployeeTaskViews();
      const originalProjectButton = document.querySelector(`.project-button[data-project="${activeProject}"]`);
      if (activeView === "projects") originalProjectButton?.click();
      if (activeProjectSubview) {
        document.querySelector(`[data-project-subview="${activeProjectSubview}"]`)?.click();
      }
      if (activeEmployeeSubview) {
        document.querySelector(`[data-employee-subview="${activeEmployeeSubview}"]`)?.click();
      }
      if (activeView !== "projects") {
        document.querySelector(`.nav-button[data-view="${activeView}"]`)?.click();
      }
    }
  }

  global.runStageSixValidation = runStageSixValidation;
})(window);

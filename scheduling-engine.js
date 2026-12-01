(function (global) {
  "use strict";

  const MAX_HOURS_PER_DAY = 8;
  const WEEKDAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const WORKDAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
  const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
  const SPLIT_MODE_ALIASES = new Map([
    ["split across employee-days", "employee-days"],
    ["employee-days", "employee-days"],
    ["keep on one employee", "one-employee"],
    ["one-employee", "one-employee"],
    ["do not split within a day", "one-employee-per-day"],
    ["one-employee-per-day", "one-employee-per-day"]
  ]);

  function toNumber(value) {
    if (value === "" || value === null || value === undefined) return NaN;
    return Number(value);
  }

  function roundHours(value) {
    return Math.round(value * 100) / 100;
  }

  function normalizeName(value) {
    return String(value || "").trim().toLocaleLowerCase("en-US");
  }

  function parseDate(value) {
    if (value instanceof Date && Number.isFinite(value.getTime())) {
      return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
    }
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    return date;
  }

  function dateKey(date) {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function addDays(date, count) {
    const result = new Date(date);
    result.setUTCDate(result.getUTCDate() + count);
    return result;
  }

  function makeDate(year, month, day) {
    return new Date(Date.UTC(year, month, day));
  }

  function nthWeekdayOfMonth(year, month, weekday, occurrence) {
    const first = makeDate(year, month, 1);
    const offset = (weekday - first.getUTCDay() + 7) % 7;
    return addDays(first, offset + (occurrence - 1) * 7);
  }

  function lastWeekdayOfMonth(year, month, weekday) {
    const last = makeDate(year, month + 1, 0);
    const offset = (last.getUTCDay() - weekday + 7) % 7;
    return addDays(last, -offset);
  }

  function getFederalHolidayDates(year) {
    const actualHolidays = [
      { date: makeDate(year, 0, 1), name: "New Year's Day" },
      { date: nthWeekdayOfMonth(year, 0, 1, 3), name: "Birthday of Martin Luther King, Jr." },
      { date: nthWeekdayOfMonth(year, 1, 1, 3), name: "Washington's Birthday" },
      { date: lastWeekdayOfMonth(year, 4, 1), name: "Memorial Day" },
      ...(year >= 2021 ? [{ date: makeDate(year, 5, 19), name: "Juneteenth National Independence Day" }] : []),
      { date: makeDate(year, 6, 4), name: "Independence Day" },
      { date: nthWeekdayOfMonth(year, 8, 1, 1), name: "Labor Day" },
      { date: nthWeekdayOfMonth(year, 9, 1, 2), name: "Columbus Day" },
      { date: makeDate(year, 10, 11), name: "Veterans Day" },
      { date: nthWeekdayOfMonth(year, 10, 4, 4), name: "Thanksgiving Day" },
      { date: makeDate(year, 11, 25), name: "Christmas Day" }
    ];
    const occurrences = [];
    actualHolidays.forEach(({ date, name }) => {
      occurrences.push({ date: dateKey(date), name, observed: false });
      if (date.getUTCDay() === 6) {
        occurrences.push({ date: dateKey(addDays(date, -1)), name, observed: true });
      } else if (date.getUTCDay() === 0) {
        occurrences.push({ date: dateKey(addDays(date, 1)), name, observed: true });
      }
    });
    return occurrences;
  }

  function createHolidaySet(startDate, endDate) {
    const holidays = new Set();
    for (let year = startDate.getUTCFullYear() - 1; year <= endDate.getUTCFullYear() + 1; year += 1) {
      getFederalHolidayDates(year).forEach((holiday) => holidays.add(holiday.date));
    }
    return holidays;
  }

  function isWorkday(dateValue, holidaySet) {
    const date = parseDate(dateValue);
    if (!date) return false;
    const weekday = date.getUTCDay();
    if (weekday === 0 || weekday === 6) return false;
    const holidays = holidaySet || createHolidaySet(date, date);
    return !holidays.has(dateKey(date));
  }

  function nextWorkdayAfter(date, holidaySet) {
    let next = addDays(date, 1);
    while (!isWorkday(next, holidaySet)) next = addDays(next, 1);
    return next;
  }

  function normalizeList(value) {
    if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
    if (typeof value !== "string") return [];
    return value.split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);
  }

  function normalizeDependencies(value) {
    return normalizeList(value).filter((name) => !["none", "n/a", "not set"].includes(normalizeName(name)));
  }

  function normalizeDailyAvailability(employee) {
    const source = employee.dailyAvailabilityHours || employee.dailyAvailability;
    const availability = {};
    for (let index = 0; index < WORKDAY_KEYS.length; index += 1) {
      const key = WORKDAY_KEYS[index];
      let value;
      if (Array.isArray(source)) value = source[index];
      else if (source && typeof source === "object") value = source[key] ?? source[key.slice(0, 3)];
      availability[key] = toNumber(value);
    }
    return availability;
  }

  function collectInputErrors(input, projectStart, projectEnd) {
    const errors = [];
    if (!Array.isArray(input.employees) || input.employees.length === 0) {
      errors.push("Add at least one employee before scheduling.");
    }
    if (!Array.isArray(input.tasks) || input.tasks.length === 0) {
      errors.push("Add at least one task before scheduling.");
    }

    const employeeByName = new Map();
    (Array.isArray(input.employees) ? input.employees : []).forEach((employee, index) => {
      const name = String(employee.name || "").trim();
      const key = normalizeName(name);
      if (!name) {
        errors.push(`Employee ${index + 1} needs a name.`);
        return;
      }
      if (employeeByName.has(key)) {
        errors.push(`Employee name "${name}" is duplicated.`);
        return;
      }
      const weeklyHours = toNumber(employee.weeklyAvailableHours);
      if (!Number.isFinite(weeklyHours) || weeklyHours < 0 || weeklyHours > 168) {
        errors.push(`${name} must have weekly availability between 0 and 168 hours.`);
      }
      const dailyAvailability = normalizeDailyAvailability(employee);
      WORKDAY_KEYS.forEach((day) => {
        const hours = dailyAvailability[day];
        if (!Number.isFinite(hours) || hours < 0 || hours > MAX_HOURS_PER_DAY) {
          errors.push(`${name} must have ${day} availability between 0 and ${MAX_HOURS_PER_DAY} hours.`);
        }
      });
      const capabilities = Array.isArray(employee.capabilities)
        ? employee.capabilities.map((capability) => String(capability).trim()).filter(Boolean)
        : [];
      employeeByName.set(key, {
        name,
        key,
        weeklyAvailableHours: weeklyHours,
        dailyAvailability,
        capabilities,
        capabilityKeys: new Set(capabilities.map(normalizeName))
      });
    });

    const taskByName = new Map();
    const normalizedTasks = (Array.isArray(input.tasks) ? input.tasks : []).map((task, index) => {
      const name = String(task.name || "").trim();
      const key = normalizeName(name);
      if (!name) {
        errors.push(`Task ${index + 1} needs a name.`);
        return null;
      }
      if (taskByName.has(key)) errors.push(`Task name "${name}" is duplicated.`);

      const requiredHours = toNumber(task.requiredHours);
      if (!Number.isFinite(requiredHours) || requiredHours < 0) {
        errors.push(`${name} must have a non-negative labor requirement in hours.`);
      }
      const progressPercent = task.progressPercent === undefined ? 0 : toNumber(task.progressPercent);
      if (!Number.isFinite(progressPercent) || progressPercent < 0 || progressPercent > 100) {
        errors.push(`${name} progress must be between 0 and 100 percent.`);
      }
      const startValue = task.earliestStartDate || dateKey(projectStart);
      const deadlineValue = task.deadlineDate || dateKey(projectEnd);
      const earliestStartDate = parseDate(startValue);
      const deadlineDate = parseDate(deadlineValue);
      if (!earliestStartDate) errors.push(`${name} needs a valid earliest start date.`);
      if (!deadlineDate) errors.push(`${name} needs a valid deadline date.`);
      if (earliestStartDate && deadlineDate && earliestStartDate > deadlineDate) {
        errors.push(`${name} starts after its deadline.`);
      }
      if (deadlineDate && deadlineDate > projectEnd) {
        errors.push(`${name} deadline is later than the project end date.`);
      }

      const dependencyNames = normalizeDependencies(task.dependencies);
      const assignedNames = normalizeList(task.assignedEmployees);
      const capability = String(task.requiredCapability || "").trim();
      const splittingMode = SPLIT_MODE_ALIASES.get(normalizeName(task.splittingMode || "Split across employee-days"));
      if (!splittingMode) errors.push(`${name} has an unsupported task-splitting setting.`);
      const maxSplitHours = task.maxSplitHours === undefined ? MAX_HOURS_PER_DAY : toNumber(task.maxSplitHours);
      if (!Number.isFinite(maxSplitHours) || maxSplitHours <= 0 || maxSplitHours > MAX_HOURS_PER_DAY) {
        errors.push(`${name} maximum split must be greater than 0 and no more than ${MAX_HOURS_PER_DAY} hours.`);
      }

      const isComplete = normalizeName(task.status) === "done" || progressPercent === 100;
      const remainingHours = Number.isFinite(requiredHours) && Number.isFinite(progressPercent)
        ? roundHours(isComplete ? 0 : requiredHours * (1 - progressPercent / 100))
        : 0;
      const qualifiedEmployees = [];
      if (remainingHours > 0) {
        if (assignedNames.length === 0) errors.push(`${name} has no selected employees.`);
        assignedNames.forEach((assignedName) => {
          const employee = employeeByName.get(normalizeName(assignedName));
          if (!employee) {
            errors.push(`${name} is assigned to employee "${assignedName}", who is not in the employee list.`);
          } else if (capability && !employee.capabilityKeys.has(normalizeName(capability))) {
            errors.push(`${assignedName} lacks the required capability "${capability}" for ${name}.`);
          } else {
            qualifiedEmployees.push(employee);
          }
        });
        if (assignedNames.length > 0 && qualifiedEmployees.length === 0) {
          errors.push(`${name} has no selected employee with the required capability and availability profile.`);
        }
      }

      const normalizedTask = {
        id: String(task.id || name),
        name,
        key,
        index,
        requiredHours,
        remainingHours,
        progressPercent,
        isComplete,
        earliestStartDate,
        deadlineDate,
        dependencyNames,
        assignedNames,
        requiredCapability: capability,
        splittingMode,
        maxSplitHours,
        priority: PRIORITY_RANK[normalizeName(task.priority)] === undefined
          ? PRIORITY_RANK.medium
          : PRIORITY_RANK[normalizeName(task.priority)],
        qualifiedEmployees,
        originalEndDate: parseDate(task.deadlineDate || "")
      };
      taskByName.set(key, normalizedTask);
      return normalizedTask;
    }).filter(Boolean);

    normalizedTasks.forEach((task) => {
      task.dependencies = [];
      task.dependencyNames.forEach((dependencyName) => {
        const dependency = taskByName.get(normalizeName(dependencyName));
        if (!dependency) {
          errors.push(`${task.name} depends on "${dependencyName}", which is not a task in this project.`);
        } else {
          task.dependencies.push(dependency);
        }
      });
    });

    return { errors, employees: Array.from(employeeByName.values()), tasks: normalizedTasks };
  }

  function findDependencyCycles(tasks) {
    const state = new Map();
    const stack = [];
    const cycles = [];
    function visit(task) {
      const currentState = state.get(task.key) || 0;
      if (currentState === 2) return;
      if (currentState === 1) {
        const start = stack.findIndex((entry) => entry.key === task.key);
        cycles.push(stack.slice(start).concat(task).map((entry) => entry.name));
        return;
      }
      state.set(task.key, 1);
      stack.push(task);
      task.dependencies.forEach(visit);
      stack.pop();
      state.set(task.key, 2);
    }
    tasks.forEach(visit);
    return cycles;
  }

  function makeEmployeeUsage() {
    return { weekKey: null, weeklyHours: 0, dayKey: null, dailyHours: 0 };
  }

  function mondayOf(date) {
    const day = date.getUTCDay();
    return addDays(date, day === 0 ? -6 : 1 - day);
  }

  function getEmployeeHoursAvailable(employee, date, usage) {
    const key = dateKey(date);
    const weekKey = dateKey(mondayOf(date));
    const weekday = WEEKDAY_KEYS[date.getUTCDay()];
    const weeklyUsed = usage.weekKey === weekKey ? usage.weeklyHours : 0;
    const dailyUsed = usage.dayKey === key ? usage.dailyHours : 0;
    const dailyLimit = Math.min(MAX_HOURS_PER_DAY, employee.dailyAvailability[weekday] || 0);
    return Math.max(0, Math.min(dailyLimit - dailyUsed, employee.weeklyAvailableHours - weeklyUsed));
  }

  function estimateEmployeeCapacity(employee, startDate, endDate, usage, holidaySet) {
    const capacityByWeek = new Map();
    for (let date = startDate; date <= endDate; date = addDays(date, 1)) {
      if (!isWorkday(date, holidaySet)) continue;
      const key = dateKey(date);
      const weekKey = dateKey(mondayOf(date));
      const weekday = WEEKDAY_KEYS[date.getUTCDay()];
      const dailyUsed = usage.dayKey === key ? usage.dailyHours : 0;
      const dailyLimit = Math.min(MAX_HOURS_PER_DAY, employee.dailyAvailability[weekday] || 0);
      const week = capacityByWeek.get(weekKey) || {
        dailyCapacity: 0,
        weeklyUsed: usage.weekKey === weekKey ? usage.weeklyHours : 0
      };
      week.dailyCapacity += Math.max(0, dailyLimit - dailyUsed);
      capacityByWeek.set(weekKey, week);
    }
    return roundHours(Array.from(capacityByWeek.values()).reduce(
      (total, week) => total + Math.min(
        week.dailyCapacity,
        Math.max(0, employee.weeklyAvailableHours - week.weeklyUsed)
      ),
      0
    ));
  }

  function recordEmployeeHours(employee, date, hours, usage) {
    const key = dateKey(date);
    const weekKey = dateKey(mondayOf(date));
    if (usage.weekKey !== weekKey) {
      usage.weekKey = weekKey;
      usage.weeklyHours = 0;
    }
    if (usage.dayKey !== key) {
      usage.dayKey = key;
      usage.dailyHours = 0;
    }
    usage.weeklyHours = roundHours(usage.weeklyHours + hours);
    usage.dailyHours = roundHours(usage.dailyHours + hours);
  }

  function getTaskReadyDate(task, scheduleByName, projectStart, holidaySet) {
    let readyDate = task.earliestStartDate > projectStart ? task.earliestStartDate : projectStart;
    for (const dependency of task.dependencies) {
      const dependencySchedule = scheduleByName.get(dependency.key);
      if (!dependencySchedule || !dependencySchedule.endDate) return null;
      const nextDate = nextWorkdayAfter(dependencySchedule.endDate, holidaySet);
      if (nextDate > readyDate) readyDate = nextDate;
    }
    return readyDate;
  }

  function createScheduleFailure(conflicts) {
    return { ok: false, conflicts, taskSchedules: [], employeeTotals: [], totalScheduledHours: 0 };
  }

  function scheduleProject(input) {
    if (!input || typeof input !== "object") {
      return createScheduleFailure(["Provide project dates, tasks, and employee availability before scheduling."]);
    }
    const projectStart = parseDate(input.projectStartDate);
    const projectEnd = parseDate(input.projectEndDate);
    const dateErrors = [];
    if (!projectStart) dateErrors.push("Enter a valid project start date.");
    if (!projectEnd) dateErrors.push("Enter a valid project end date.");
    if (projectStart && projectEnd && projectEnd < projectStart) {
      dateErrors.push("Project end date must be on or after the project start date.");
    }
    if (dateErrors.length) return createScheduleFailure(dateErrors);

    const normalized = collectInputErrors(input, projectStart, projectEnd);
    const conflicts = normalized.errors.slice();
    findDependencyCycles(normalized.tasks).forEach((cycle) => {
      conflicts.push(`Dependency cycle found: ${cycle.join(" → ")}.`);
    });
    if (conflicts.length) return createScheduleFailure(conflicts);

    const holidaySet = createHolidaySet(projectStart, projectEnd);
    const taskSchedules = normalized.tasks.map((task) => ({
      id: task.id,
      name: task.name,
      key: task.key,
      sourceIndex: task.index,
      requiredHours: task.requiredHours,
      completedHours: roundHours(task.requiredHours - task.remainingHours),
      remainingHours: task.remainingHours,
      scheduledHours: 0,
      startDate: task.isComplete ? (task.earliestStartDate || projectStart) : null,
      endDate: task.isComplete
        ? (task.originalEndDate || addDays(projectStart, -1))
        : task.remainingHours === 0 ? (task.earliestStartDate || projectStart) : null,
      allocations: [],
      dependencies: task.dependencyNames.slice(),
      assignedEmployees: [],
      _task: task,
      _lockedEmployee: null
    }));
    const scheduleByName = new Map(taskSchedules.map((schedule) => [schedule.key, schedule]));
    const employeeUsage = new Map(normalized.employees.map((employee) => [employee.key, makeEmployeeUsage()]));

    for (let currentDate = projectStart; currentDate <= projectEnd; currentDate = addDays(currentDate, 1)) {
      if (!isWorkday(currentDate, holidaySet)) continue;
      const currentKey = dateKey(currentDate);
      const readyTasks = taskSchedules.filter((schedule) => {
        if (schedule.remainingHours <= 0) return false;
        const task = schedule._task;
        const readyDate = getTaskReadyDate(task, scheduleByName, projectStart, holidaySet);
        return readyDate && currentDate >= readyDate && currentDate <= task.deadlineDate;
      }).sort((left, right) => {
        const taskOrder = left._task.priority - right._task.priority;
        if (taskOrder !== 0) return taskOrder;
        const deadlineOrder = left._task.deadlineDate - right._task.deadlineDate;
        return deadlineOrder || left.sourceIndex - right.sourceIndex;
      });

      readyTasks.forEach((schedule) => {
        if (schedule.remainingHours <= 0) return;
        const task = schedule._task;
        let candidates = task.qualifiedEmployees.slice();
        if (task.splittingMode === "one-employee" && schedule._lockedEmployee) {
          candidates = candidates.filter((employee) => employee.key === schedule._lockedEmployee);
        } else if (task.splittingMode === "one-employee" && !schedule._lockedEmployee) {
          candidates.sort((left, right) => {
            const availableDifference = estimateEmployeeCapacity(
              right, currentDate, task.deadlineDate, employeeUsage.get(right.key), holidaySet
            ) - estimateEmployeeCapacity(
              left, currentDate, task.deadlineDate, employeeUsage.get(left.key), holidaySet
            );
            return availableDifference || left.key.localeCompare(right.key);
          });
          if (candidates.length) {
            schedule._lockedEmployee = candidates[0].key;
            candidates = candidates.slice(0, 1);
          }
        }

        for (const employee of candidates) {
          if (schedule.remainingHours <= 0) break;
          const available = getEmployeeHoursAvailable(employee, currentDate, employeeUsage.get(employee.key));
          const hours = roundHours(Math.min(schedule.remainingHours, available, task.maxSplitHours));
          if (hours <= 0) continue;

          if (task.splittingMode === "one-employee" && !schedule._lockedEmployee) {
            schedule._lockedEmployee = employee.key;
          }
          recordEmployeeHours(employee, currentDate, hours, employeeUsage.get(employee.key));
          schedule.allocations.push({ date: currentKey, employeeName: employee.name, hours });
          schedule.assignedEmployees.push(employee.name);
          schedule.remainingHours = roundHours(schedule.remainingHours - hours);
          schedule.scheduledHours = roundHours(schedule.scheduledHours + hours);
          if (!schedule.startDate) schedule.startDate = currentKey;
          schedule.endDate = currentKey;

          if (task.splittingMode === "one-employee" || task.splittingMode === "one-employee-per-day") break;
        }
      });

      if (taskSchedules.every((schedule) => schedule.remainingHours <= 0)) break;
    }

    const unscheduled = taskSchedules.filter((schedule) => schedule.remainingHours > 0);
    if (unscheduled.length) {
      unscheduled.forEach((schedule) => {
        const task = schedule._task;
        const amount = `${schedule.remainingHours} ${schedule.remainingHours === 1 ? "hour" : "hours"}`;
        conflicts.push(`${schedule.name} could not schedule its remaining ${amount} by ${dateKey(task.deadlineDate)}. Check the deadline, employee availability, capabilities, dependencies, and task-splitting settings.`);
      });
      return createScheduleFailure(conflicts);
    }

    const visibleSchedules = taskSchedules.map((schedule) => {
      const { _task, _lockedEmployee, ...visible } = schedule;
      visible.assignedEmployees = Array.from(new Set(visible.assignedEmployees));
      return visible;
    });
    const employeeTotals = normalized.employees.map((employee) => ({
      employeeName: employee.name,
      scheduledHours: roundHours(taskSchedules.reduce(
        (total, schedule) => total + schedule.allocations
          .filter((allocation) => normalizeName(allocation.employeeName) === employee.key)
          .reduce((hours, allocation) => hours + allocation.hours, 0),
        0
      ))
    }));
    const totalScheduledHours = roundHours(taskSchedules.reduce((total, schedule) => total + schedule.scheduledHours, 0));
    const scheduledDates = visibleSchedules
      .map((schedule) => schedule.endDate)
      .filter(Boolean)
      .map(parseDate);
    const finishDate = scheduledDates.length
      ? dateKey(new Date(Math.max(...scheduledDates.map((date) => date.getTime()))))
      : dateKey(projectStart);

    return {
      ok: true,
      conflicts: [],
      projectStartDate: dateKey(projectStart),
      projectFinishDate: finishDate,
      taskSchedules: visibleSchedules,
      employeeTotals,
      totalScheduledHours
    };
  }

  global.SchedulingEngine = Object.freeze({
    MAX_HOURS_PER_DAY,
    getFederalHolidayDates,
    isWorkday,
    scheduleProject
  });
})(window);

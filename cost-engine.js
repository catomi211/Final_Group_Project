(function (global) {
  "use strict";

  const MAX_CURRENCY_AMOUNT = Number.MAX_SAFE_INTEGER / 100;

  function normalizeName(value) {
    return String(value || "").trim().toLocaleLowerCase("en-US");
  }

  function readNonNegativeNumber(value, label, errors) {
    if (value === "" || value === null || value === undefined) {
      errors.push(`${label} is required.`);
      return null;
    }

    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) {
      errors.push(`${label} must be a non-negative number.`);
      return null;
    }
    return number;
  }

  function readMoneyAmount(value, label, errors) {
    const amount = readNonNegativeNumber(value, label, errors);
    if (amount !== null && amount > MAX_CURRENCY_AMOUNT) {
      errors.push(`${label} exceeds the supported currency precision.`);
      return null;
    }
    return amount;
  }

  function roundToCents(value) {
    if (!Number.isFinite(value) || Math.abs(value) > MAX_CURRENCY_AMOUNT) return NaN;
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function calculateProjectCosts(schedule, employees, deliveryCost, budget) {
    const errors = [];
    if (!schedule || schedule.ok !== true) {
      errors.push("A successful schedule is required before project cost can be calculated.");
      if (schedule && Array.isArray(schedule.conflicts)) {
        errors.push(...schedule.conflicts);
      }
      return { ok: false, errors };
    }

    if (!Array.isArray(schedule.employeeTotals)) {
      return { ok: false, errors: ["Scheduled employee totals are unavailable."] };
    }
    if (!Array.isArray(employees)) {
      return { ok: false, errors: ["Employee wage information is unavailable."] };
    }

    const employeeByName = new Map();
    employees.forEach((employee) => {
      const key = normalizeName(employee && employee.name);
      if (!key) return;
      if (employeeByName.has(key)) {
        errors.push(`Employee name "${employee.name}" is duplicated; wage data is ambiguous.`);
      } else {
        employeeByName.set(key, employee);
      }
    });

    const seenScheduledNames = new Set();
    let scheduledHours = 0;
    let unroundedLaborCost = 0;
    schedule.employeeTotals.forEach((total) => {
      const employeeName = String(total && total.employeeName || "").trim();
      const key = normalizeName(employeeName);
      if (!key) {
        errors.push("A scheduled employee is missing a name.");
        return;
      }
      if (seenScheduledNames.has(key)) {
        errors.push(`Scheduled hours for ${employeeName} are duplicated.`);
        return;
      }
      seenScheduledNames.add(key);

      const hours = readNonNegativeNumber(total.scheduledHours, `${employeeName}'s scheduled hours`, errors);
      if (hours === null) return;
      scheduledHours += hours;
      if (hours === 0) return;

      const employee = employeeByName.get(key);
      if (!employee) {
        errors.push(`Employee wage information for ${employeeName} is unavailable.`);
        return;
      }
      const wage = readMoneyAmount(employee.hourlyWage, `${employeeName}'s hourly wage (US$/hour)`, errors);
      if (wage !== null) {
        const employeeLaborCost = hours * wage;
        if (!Number.isFinite(employeeLaborCost) || !Number.isFinite(unroundedLaborCost + employeeLaborCost)) {
          errors.push(`${employeeName}'s labor cost exceeds the supported numeric range.`);
        } else {
          unroundedLaborCost += employeeLaborCost;
        }
      }
    });

    const delivery = readMoneyAmount(deliveryCost, "Delivery cost (US$)", errors);
    const projectBudget = readMoneyAmount(budget, "Predetermined budget (US$)", errors);

    let taskHours = 0;
    if (!Array.isArray(schedule.taskSchedules)) {
      errors.push("Scheduled task totals are unavailable.");
    } else {
      schedule.taskSchedules.forEach((task) => {
        const hours = readNonNegativeNumber(task && task.scheduledHours, "Task scheduled hours", errors);
        if (hours !== null) taskHours += hours;
      });
    }
    if (Math.abs(taskHours - scheduledHours) > 0.01) {
      errors.push("Scheduled employee hours do not reconcile with task hours.");
    }
    const projectHours = readNonNegativeNumber(schedule.totalScheduledHours, "Project scheduled hours", errors);
    if (projectHours !== null && Math.abs(projectHours - scheduledHours) > 0.01) {
      errors.push("Scheduled employee hours do not reconcile with the project total.");
    }
    if (!Number.isFinite(roundToCents(unroundedLaborCost))) {
      errors.push("Labor cost exceeds the supported currency precision.");
    }
    if (delivery !== null && !Number.isFinite(roundToCents(unroundedLaborCost + delivery))) {
      errors.push("Total project cost exceeds the supported currency precision.");
    }
    if (errors.length) return { ok: false, errors };

    const laborCost = roundToCents(unroundedLaborCost);
    const totalProjectCost = roundToCents(laborCost + delivery);
    const budgetVariance = roundToCents(projectBudget - totalProjectCost);
    const budgetStatus = budgetVariance > 0
      ? "under"
      : budgetVariance < 0 ? "over" : "at";

    return {
      ok: true,
      laborCost,
      deliveryCost: roundToCents(delivery),
      totalProjectCost,
      budget: roundToCents(projectBudget),
      budgetVariance,
      budgetStatus
    };
  }

  function calculateWeeklyPay(hourlyWage, actualHours, scheduledHours) {
    const errors = [];
    const wage = readMoneyAmount(hourlyWage, "Hourly wage (US$/hour)", errors);
    const actual = readNonNegativeNumber(actualHours, "Actual hours (hours/week)", errors);
    const scheduled = readNonNegativeNumber(scheduledHours, "Scheduled hours (hours/week)", errors);
    if (errors.length) return { ok: false, errors };

    const actualPay = roundToCents(wage * actual);
    const scheduledPayEstimate = roundToCents(wage * scheduled);
    if (!Number.isFinite(actualPay) || !Number.isFinite(scheduledPayEstimate)) {
      return { ok: false, errors: ["Weekly pay exceeds the supported currency precision."] };
    }

    return {
      ok: true,
      hourlyWage: roundToCents(wage),
      actualHours: actual,
      scheduledHours: scheduled,
      actualPay,
      scheduledPayEstimate
    };
  }

  const api = Object.freeze({ calculateProjectCosts, calculateWeeklyPay });
  global.CostEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);

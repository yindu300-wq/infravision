/**
 * Deterministic Schedule, Cost & Risk Prediction Engine
 * Computes Planned vs Actual Progress variance, Earned Value cost projections,
 * delay forecasts, and risk factors without random or static fake numbers.
 */

export function computeExpectedPlannedProgress(project, referenceDate = new Date()) {
  if (
    project.planned_progress !== undefined &&
    project.planned_progress !== null &&
    !Number.isNaN(Number(project.planned_progress))
  ) {
    return Math.max(0, Math.min(100, Math.round(Number(project.planned_progress) * 10) / 10));
  }

  const startStr = project.start_date || project.plannedStart;
  const endStr = project.deadline || project.expected_completion_date || project.plannedEnd;
  if (!startStr || !endStr) {
    return Math.max(0, Math.min(100, Number(project.actual_progress ?? project.progress ?? 0)));
  }

  const start = new Date(startStr).getTime();
  const end = new Date(endStr).getTime();
  const now = referenceDate.getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 50;
  if (now <= start) return 0;
  if (now >= end) return 100;

  const pct = ((now - start) / (end - start)) * 100;
  return Math.round(pct * 10) / 10;
}

export function analyzeProjectPrediction(project, progressUpdates = [], activeRisks = []) {
  const actualProgress = Math.max(
    0,
    Math.min(100, Number(project.actual_progress ?? project.progress ?? 0))
  );
  const plannedProgress = computeExpectedPlannedProgress(project);
  const variance = Math.round((actualProgress - plannedProgress) * 10) / 10; // negative => behind schedule

  const budget = Math.max(0, Number(project.approved_budget ?? project.budget ?? 0));
  const spent = Math.max(0, Number(project.spent_amount ?? project.expenditure ?? 0));
  const budgetUsedPct = budget > 0 ? (spent / budget) * 100 : 0;

  // Schedule days calculation
  const startStr = project.start_date || project.plannedStart;
  const endStr = project.deadline || project.expected_completion_date || project.plannedEnd;
  const now = new Date();
  let totalDays = 365;
  let daysPastDeadline = 0;

  if (startStr && endStr) {
    const startMs = new Date(startStr).getTime();
    const endMs = new Date(endStr).getTime();
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs) {
      totalDays = Math.max(30, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));
      if (now.getTime() > endMs && actualProgress < 100) {
        daysPastDeadline = Math.ceil((now.getTime() - endMs) / (1000 * 60 * 60 * 24));
      }
    }
  }

  const recentIssuesCount = progressUpdates
    .slice(0, 5)
    .filter((u) => u.issues_delays && u.issues_delays.trim().length > 0).length;

  const unresolvedRisksCount = activeRisks.filter(
    (r) => r.status !== 'Closed' && r.status !== 'Mitigated'
  ).length;

  // Schedule lag penalty
  const scheduleLag = Math.max(0, plannedProgress - actualProgress); // positive when behind
  const costBurnMismatch = Math.max(0, budgetUsedPct - actualProgress); // spending faster than progress

  let riskScore = 18;
  riskScore += Math.min(45, scheduleLag * 1.6);
  riskScore += Math.min(20, costBurnMismatch * 0.7);
  riskScore += Math.min(15, recentIssuesCount * 7);
  riskScore += Math.min(12, unresolvedRisksCount * 4);
  if (daysPastDeadline > 0) riskScore += Math.min(20, Math.ceil(daysPastDeadline / 5));
  if (actualProgress >= 100) riskScore = Math.min(riskScore, 15);

  riskScore = Math.max(5, Math.min(98, Math.round(riskScore)));

  let riskLevel = 'Low';
  if (riskScore >= 75) riskLevel = 'Critical';
  else if (riskScore >= 55) riskLevel = 'High';
  else if (riskScore >= 35) riskLevel = 'Medium';

  // Predicted delay in days
  let predictedDelayDays = 0;
  if (actualProgress < 100) {
    const lagDays = Math.round((scheduleLag / 100) * totalDays * 0.65);
    const issueDays = recentIssuesCount * 6 + unresolvedRisksCount * 4;
    predictedDelayDays = Math.max(0, daysPastDeadline + lagDays + issueDays);
    if (scheduleLag <= 0 && recentIssuesCount === 0 && daysPastDeadline === 0) {
      predictedDelayDays = 0;
    }
  }

  // Predicted final cost (Earned Value CPI estimate)
  let predictedFinalCost = budget;
  if (budget > 0) {
    if (actualProgress > 5 && spent > 0) {
      // Estimated cost at completion = spent + remaining work adjusted by burn efficiency
      const burnRatio = budgetUsedPct / Math.max(actualProgress, 1);
      const boundedRatio = Math.max(1.0, Math.min(1.45, burnRatio));
      const delayCostFactor = 1 + Math.min(0.12, (predictedDelayDays / 365) * 0.08);
      predictedFinalCost = Math.round(budget * boundedRatio * delayCostFactor * 10) / 10;
    } else if (predictedDelayDays > 0) {
      predictedFinalCost = Math.round(budget * (1 + Math.min(0.15, predictedDelayDays / 400)) * 10) / 10;
    }
  }

  // Derive project status deterministically
  let status = project.status === 'On Hold' ? 'On Hold' : 'On Track';
  if (actualProgress >= 100) {
    status = 'Completed';
  } else if (project.status !== 'On Hold') {
    if (scheduleLag >= 15 || daysPastDeadline > 0 || riskScore >= 75) {
      status = 'Delayed';
    } else if (scheduleLag >= 5 || riskScore >= 50 || recentIssuesCount > 0) {
      status = 'At Risk';
    } else {
      status = 'On Track';
    }
  }

  const varianceLabel =
    variance < -0.5
      ? `${Math.abs(variance)}% Behind Schedule`
      : variance > 0.5
      ? `${variance}% Ahead of Schedule`
      : 'On Schedule';

  const factors = [];
  if (scheduleLag >= 5) {
    factors.push(`Schedule lag of ${Math.round(scheduleLag * 10) / 10}% (${plannedProgress}% planned vs ${actualProgress}% actual)`);
  }
  if (costBurnMismatch >= 5) {
    factors.push(`Cost burn (${Math.round(budgetUsedPct)}%) outpacing physical completion (${actualProgress}%)`);
  }
  if (recentIssuesCount > 0) {
    const latestIssue = progressUpdates.find((u) => u.issues_delays && u.issues_delays.trim());
    factors.push(`Site obstacle reported: ${latestIssue.issues_delays.slice(0, 100)}`);
  }
  if (daysPastDeadline > 0) {
    factors.push(`Project is ${daysPastDeadline} days past target deadline`);
  }
  if (factors.length === 0) {
    factors.push('Execution pace and expenditure remain aligned with baseline schedule');
  }

  let recommendation =
    'Maintain current execution cadence and conduct routine milestone verification.';
  if (status === 'Delayed' || riskLevel === 'Critical') {
    recommendation =
      'Immediate corrective intervention required: deploy additional site workforce, resolve reported bottlenecks, and review critical-path milestones with contractor.';
  } else if (status === 'At Risk' || riskLevel === 'High') {
    recommendation =
      'Increase site supervision frequency, expedite pending material/clearance items, and track weekly catch-up targets.';
  }

  return {
    plannedProgress,
    actualProgress,
    variance,
    varianceLabel,
    status,
    riskScore,
    riskLevel,
    predictedDelayDays,
    predictedFinalCost,
    budgetUsedPct: Math.round(budgetUsedPct * 10) / 10,
    factors,
    recommendation,
    analyzedAt: new Date().toISOString(),
  };
}

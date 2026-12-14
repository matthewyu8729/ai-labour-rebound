export function rebound(baseline, fixed, actual) {
  const expectedSavings = baseline - fixed;
  const actualSavings = baseline - actual;
  const recovered = actual - fixed;
  const percent = expectedSavings > 0 ? 100 * recovered / expectedSavings : null;
  let outcome = 'No initial saving';
  if (percent !== null) {
    if (percent < -1e-8) outcome = 'Below the fixed-use estimate';
    else if (Math.abs(percent) < 1e-8) outcome = 'No rebound';
    else if (Math.abs(percent - 100) < 1e-8) outcome = 'Full rebound';
    else outcome = percent > 100 ? 'Backfire' : 'Partial rebound';
  }
  return { baseline, fixed, actual, expectedSavings, actualSavings, recovered, percent,
    change: 100 * (actual - baseline) / baseline, outcome };
}

export function steam(efficiency, multiplier) {
  const perEngine = 1 - efficiency / 100;
  return { ...rebound(100, 100 * perEngine, 100 * perEngine * multiplier), perEngine,
    engines: 100 * multiplier };
}

export function quantityAtPrice(price, elasticity) {
  return 100 * price ** -elasticity;
}

export function demand(elasticity) {
  const price = 0.6;
  const quantity = quantityAtPrice(price, elasticity);
  return { ...rebound(100, 100 * price, quantity * price), price, quantity };
}

export function tellers(branches, staff) {
  return { baseline: 100 * 20, actual: branches * staff, fixed: 100 * staff };
}

const buyers = [
  { budget: 100, matters: 10 }, { budget: 90, matters: 6 },
  { budget: 80, matters: 7 }, { budget: 70, matters: 9 },
];

export function legal(passThrough) {
  const fee = 100 - 30 * passThrough / 100;
  const matters = buyers.reduce((count, group) => count + (fee <= group.budget ? group.matters : 0), 0);
  return { ...rebound(20, 14, matters * 1.4), fee, matters };
}

export const projects = [
  { name: 'Invoice reminders', work: 40, review: 6, budget: 4200, followUp: 'Check messages and delivery failures.' },
  { name: 'Customer portal', work: 70, review: 12, budget: 7200, followUp: 'Connect account and billing systems.' },
  { name: 'Accessibility checker', work: 100, review: 16, budget: 7400, followUp: 'Validate findings with human audits.' },
  { name: 'Partner integration', work: 140, review: 18, budget: 8400, followUp: 'Maintain interfaces as partners update them.' },
  { name: 'Security monitoring', work: 180, review: 23, budget: 9000, followUp: 'Review alerts and investigate incidents.' },
  { name: 'Internal search assistant', work: 220, review: 30, budget: 9450, followUp: 'Monitor access, retrieval quality and errors.' },
];

export function software(speed, substitution) {
  const remaining = (1 - substitution / 100) / speed;
  const scenarios = projects.map(project => {
    const cost = project.work * (25 + 75 * remaining);
    return { ...project, cost, viable: cost <= project.budget, hours: project.work * remaining + project.review };
  });
  const active = scenarios.filter(project => project.viable);
  return { projects: scenarios, count: active.length, hours: active.reduce((sum, project) => sum + project.hours, 0) };
}

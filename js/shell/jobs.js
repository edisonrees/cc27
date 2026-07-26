/** Background jobs / progress */

const jobs = new Map();
const listeners = new Set();

export function startJob(label, { total = 100 } = {}) {
  const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const job = { id, label, progress: 0, total, status: "running", startedAt: Date.now() };
  jobs.set(id, job);
  emit();
  return id;
}

export function updateJob(id, progress, status = "running") {
  const job = jobs.get(id);
  if (!job) return;
  job.progress = progress;
  job.status = status;
  if (status === "done" || status === "error") job.finishedAt = Date.now();
  emit();
}

export function finishJob(id, status = "done") {
  updateJob(id, 100, status);
  setTimeout(() => {
    jobs.delete(id);
    emit();
  }, 1800);
}

export function listJobs() {
  return [...jobs.values()];
}

export function onJobs(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  const snapshot = listJobs();
  listeners.forEach((fn) => fn(snapshot));
  window.dispatchEvent(new CustomEvent("gg:jobs", { detail: snapshot }));
}

/** Shared Undo/Redo stacks per scope */

const stacks = new Map();

function getStack(scope) {
  if (!stacks.has(scope)) stacks.set(scope, { undo: [], redo: [], limit: 100 });
  return stacks.get(scope);
}

export function pushUndo(scope, entry) {
  const s = getStack(scope);
  s.undo.push(entry);
  if (s.undo.length > s.limit) s.undo.shift();
  s.redo.length = 0;
}

export function canUndo(scope) {
  return getStack(scope).undo.length > 0;
}

export function canRedo(scope) {
  return getStack(scope).redo.length > 0;
}

export function undo(scope) {
  const s = getStack(scope);
  const entry = s.undo.pop();
  if (!entry) return null;
  try {
    entry.undo?.();
  } finally {
    s.redo.push(entry);
  }
  return entry;
}

export function redo(scope) {
  const s = getStack(scope);
  const entry = s.redo.pop();
  if (!entry) return null;
  try {
    entry.redo?.();
  } finally {
    s.undo.push(entry);
  }
  return entry;
}

export function clearUndo(scope) {
  stacks.delete(scope);
}

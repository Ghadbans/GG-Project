/**
 * Shared client-side helper to resolve Multi-POS Terminal access & isolation
 * from the logged-in user, their Grant Access doc, and the active POS terminals list.
 */
export function resolvePosTerminalAccess({ user, grantAccessDoc, terminals = [] }) {
  const userName = String(user?.data?.userName || '').trim();
  const userRole = String(user?.data?.role || '').trim().toUpperCase();
  const userId = String(user?.data?.id || '').trim();

  const isMaster = userName === 'GG' || userRole === 'CEO';
  const canViewAllTerminals = isMaster || Boolean(grantAccessDoc?.posViewAllTerminals === true);

  const activeTerminals = (Array.isArray(terminals) ? terminals : []).filter((t) => t && t.isActive !== false);
  const normUser = userName.toUpperCase();

  const assignedTerminal =
    activeTerminals.find((t) => userId && String(t.cashierId || '').trim() === userId) ||
    activeTerminals.find((t) => normUser && String(t.cashierName || '').trim().toUpperCase() === normUser) ||
    null;

  return {
    canViewAllTerminals,
    isLocked: !canViewAllTerminals,
    assignedTerminal,
    visibleTerminals: canViewAllTerminals ? activeTerminals : (assignedTerminal ? [assignedTerminal] : []),
  };
}

export function ticketMatchesTerminal(ticket, terminalName, isDefaultTerminal = false) {
  if (!terminalName || terminalName === 'ALL') return true;
  const target = String(terminalName).trim().toUpperCase();
  const raw = String(ticket?.posTerminalName || '').trim().toUpperCase();
  if (raw === target) return true;
  if (!raw && (isDefaultTerminal || target === 'POS ONE')) return true;
  return false;
}

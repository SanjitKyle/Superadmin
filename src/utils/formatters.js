export function formatLimit(value) {
  if (value === -1) return 'Unlimited';
  if (value === null || value === undefined) return '—';
  return Number(value).toLocaleString();
}

export function formatSmsUsage(used, limit) {
  const usedDisplay = used === null || used === undefined ? '—' : Number(used).toLocaleString();
  const limitDisplay = limit === -1 ? 'Unlimited' : limit === null || limit === undefined ? '—' : Number(limit).toLocaleString();
  if (usedDisplay === '—' && limitDisplay === '—') return '—';
  return `${usedDisplay} / ${limitDisplay}`;
}

export function getExpiryInfo(trialEndsAt, currentPeriodEnd, plan) {
  const isTrial = String(plan || '').toUpperCase() === 'TRIAL';
  const targetDateStr = isTrial
    ? trialEndsAt || currentPeriodEnd
    : currentPeriodEnd || trialEndsAt;

  if (!targetDateStr) {
    return {
      label: '—',
      countdown: null,
      isExpired: false,
      isExpiringSoon: false,
      kind: isTrial ? 'Trial' : 'Period',
    };
  }

  const targetDate = new Date(targetDateStr);
  if (Number.isNaN(targetDate.getTime())) {
    return {
      label: String(targetDateStr),
      countdown: null,
      isExpired: false,
      isExpiringSoon: false,
      kind: isTrial ? 'Trial' : 'Period',
    };
  }

  const now = new Date();
  const diffMs = targetDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let countdown;
  if (diffDays < 0) {
    countdown = `Expired ${Math.abs(diffDays)}d ago`;
  } else if (diffDays === 0) {
    countdown = 'Expires today';
  } else {
    countdown = `${diffDays}d left`;
  }

  return {
    label: targetDate.toLocaleDateString(),
    countdown,
    isExpired: diffDays < 0,
    isExpiringSoon: diffDays >= 0 && diffDays <= 7,
    kind: isTrial || (trialEndsAt && !currentPeriodEnd) ? 'Trial' : 'Period',
  };
}

export function formatCurrency(amount, currency = 'INR') {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';
  const num = Number(amount);
  const symbol = String(currency).toUpperCase() === 'USD' ? '$' : '₹';
  return `${symbol}${num.toLocaleString(String(currency).toUpperCase() === 'USD' ? 'en-US' : 'en-IN')}`;
}

export const formatCurrency = (amount) => {
  const num = Number(amount);
  if (!Number.isFinite(num)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatIndianNumber = (amount) => {
  const num = Number(amount);
  if (!Number.isFinite(num)) {
    return '0';
  }
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(num);
};

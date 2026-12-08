function getMonthName(month) {
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  if (month < 1 || month > 12) {
    return 'Invalid Month';
  } else {
    return monthNames[month - 1];
  }
}
module.exports = getMonthName;

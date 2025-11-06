export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const parseTime = (time: string): { hour: number; minute: number } => {
  const [hour, minute] = time.split(':').map(Number);
  return { hour, minute };
};

export const isTimeInRange = (time: string, startHour: number, endHour: number): boolean => {
  const { hour } = parseTime(time);
  return hour >= startHour && hour <= endHour;
};

export const addMinutes = (time: string, minutes: number): string => {
  const { hour, minute } = parseTime(time);
  const totalMinutes = hour * 60 + minute + minutes;
  const newHour = Math.floor(totalMinutes / 60) % 24;
  const newMinute = totalMinutes % 60;

  return `${newHour.toString().padStart(2, '0')}:${newMinute.toString().padStart(2, '0')}`;
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

export const calculateProRataAmount = (monthlyFee: number, bookingDate: Date): number => {
  const year = bookingDate.getFullYear();
  const month = bookingDate.getMonth() + 1;
  const daysInMonth = getDaysInMonth(year, month);

  return (monthlyFee / daysInMonth);
};

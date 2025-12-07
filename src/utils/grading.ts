export const calculateGrade = (ca: number, exam: number) => {
  const total = ca + exam;
  
  // Grading logic based on the image's "Grade Scale" at the bottom
  if (total >= 70) return { grade: 'A', remark: 'EXCELLENT', color: 'text-green-600' };
  if (total >= 60) return { grade: 'B', remark: 'VERY GOOD', color: 'text-blue-600' };
  if (total >= 50) return { grade: 'C', remark: 'GOOD', color: 'text-yellow-600' };
  if (total >= 40) return { grade: 'D', remark: 'PASS', color: 'text-orange-600' };
  if (total >= 30) return { grade: 'E', remark: 'FAIR', color: 'text-orange-800' };
  return { grade: 'F', remark: 'FAIL', color: 'text-red-600' };
};

export const calculatePosition = (currentStudentAvg: number, allClassAverages: number[]) => {
  // Sort averages in descending order
  const sorted = [...allClassAverages].sort((a, b) => b - a);
  // Find index (add 1 because arrays are 0-indexed)
  const position = sorted.indexOf(currentStudentAvg) + 1;
  
  // Add suffix (1st, 2nd, 3rd)
  const j = position % 10;
  const k = position % 100;
  if (j == 1 && k != 11) return position + "st";
  if (j == 2 && k != 12) return position + "nd";
  if (j == 3 && k != 13) return position + "rd";
  return position + "th";
};
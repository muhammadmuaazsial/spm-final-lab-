export const categories = [
  "Classroom",
  "Laboratory",
  "Furniture",
  "Electricity",
  "Internet Connectivity",
];

export const statuses = ["Pending", "In Progress", "Resolved"];

export function validRegistrationNumber(value) {
  return /^[A-Z]{2}\d{2}-[A-Z]{2,4}-\d{3}$/.test(value);
}

export function requiredText(value, maxLength) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

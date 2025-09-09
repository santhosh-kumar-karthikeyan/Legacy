// Utility to fetch department and UG/PG data
import deptData from '../components/dept.json';

// Returns array of all department names with their UG/PG type
export function getAllDepartments() {
  const result = [];
  Object.entries(deptData).forEach(([type, depts]) => {
    depts.forEach((dept) => {
      result.push({ dept, type });
    });
  });
  return result;
}

// Returns array of department names for dropdown
export function getDepartmentList() {
  return getAllDepartments().map((item) => item.dept);
}

// Returns UG/PG type for a given department name
export function getTypeByDepartment(deptName) {
  const found = getAllDepartments().find((item) => item.dept === deptName);
  return found ? found.type : '';
}

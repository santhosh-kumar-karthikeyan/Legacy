// Utility to fetch colleges data
import colleges from '../components/colleges.json';

export function getCollegesList() {
  return colleges.map((item) => item.college);
}

export function getCityByCollege(collegeName) {
  const found = colleges.find((item) => item.college === collegeName);
  return found ? found.city : '';
}

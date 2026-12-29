// Figures and samples printed on the first page. They are written out here so that the page does
// not have to load the engine and the course list; siteFacts.test.js compares them with both.
export const PROVINCE_COUNT = 63;

// One entry per semester: courses, and how many of them still wait for documents
export const COURSES_BY_SEMESTER = [
  { semester: 1, courses: 2, empty: 0 },
  { semester: 2, courses: 2, empty: 0 },
  { semester: 3, courses: 3, empty: 0 },
  { semester: 4, courses: 7, empty: 0 },
  { semester: 5, courses: 7, empty: 0 },
  { semester: 6, courses: 7, empty: 2 },
];
export const COURSE_COUNT = COURSES_BY_SEMESTER.reduce((sum, { courses }) => sum + courses, 0);
export const EMPTY_COURSE_COUNT = COURSES_BY_SEMESTER.reduce((sum, { empty }) => sum + empty, 0);

// The same place in both systems; one of the points checked against PROJ
export const CONVERSION_SAMPLE = {
  province: 'TP. Hồ Chí Minh',
  ktt: "105°45'",
  x: '1194653.787',
  y: '599077.566',
  lat: '10.80154200',
  lon: '106.65782100',
};

// A plot of 5 m by 20 m with a cut corner: [X, Y] offsets in metres
export const PARCEL_SAMPLE = {
  corners: [[0, 0], [0, 20], [4, 20], [5, 18], [5, 0]],
  sides: ['20.00', '4.00', '2.24', '18.00', '5.00'],
  area: '99.0',
};

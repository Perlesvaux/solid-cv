// A template is only configuration: the order of the sections and how each one is laid out.
// To add one, add an entry here (and its name in i18n/ui.js); style it under `.cv-<id>` in cv.css.
export const TEMPLATES = {
  minimal: {
    header: 'centered',
    rows: 'inline',   // "Phone: 123" on one line, "role | company | years" with bullets
    sections: ['contact', 'summary', 'skills', 'experience', 'education', 'references'],
  },
  classic: {
    header: 'left',
    rows: 'columns',  // label on the left, value on the right
    sections: ['contact', 'experience', 'skills', 'education', 'summary', 'references'],
  },
  compact: {
    header: 'summary', // the summary sits beside the name
    rows: 'columns',
    sections: ['contact', 'experience', 'skills', 'education', 'references'],
  },
}

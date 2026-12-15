// A template is only configuration: which variant of each block it uses and in what order
// the sections go. To add one, add an entry here (and its name in i18n/ui.js); style it
// under `.cv-<id>` in styles/cv.css.
//
// Every template is ATS friendly by construction: a single column, real text in reading
// order, standard section headings, and icons that are drawings (never text).
export const TEMPLATES = {
  minimal: {
    margin: 14,           // mm
    header: 'centered',
    contact: 'rows',      // its own "Contact" section, "Phone: 123" per line
    skills: 'list',       // one per line, with icon
    experience: 'pipes',  // "role | company | years", then bullets
    education: 'grouped', // "Institution: degree, degree."
    sep: ' | ',
    sections: ['contact', 'summary', 'skills', 'experience', 'education', 'references'],
  },
  classic: {
    margin: 13,
    header: 'masthead',   // centered name, formal double rule
    contact: 'line',      // phone | e-mail | links, one line under the name
    skills: 'inline',     // a single comma-separated paragraph
    experience: 'split',  // role, company ........ dates
    education: 'lines',
    sep: ', ',
    sections: ['summary', 'experience', 'education', 'skills', 'references'],
  },
  modern: {
    margin: 11,
    header: 'profile',    // photo and name side by side, contact chips below
    contact: 'items',     // icon + text, wrapping
    skills: 'chips',
    experience: 'split',  // with a timeline
    education: 'lines',
    sep: ' · ',
    sections: ['summary', 'experience', 'skills', 'education', 'references'],
  },
}

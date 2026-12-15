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
    refsPerRow: 3,
    sep: ' | ',
    sections: ['contact', 'summary', 'skills', 'experience', 'education', 'references'],
  },
  classic: {
    margin: 13,
    header: 'masthead',   // centered name, formal double rule
    contact: 'line',      // phone | e-mail | links, one line under the name
    skills: 'lines',      // one per line (it lives in a narrow column)
    experience: 'split',  // role, company ........ dates
    education: 'byInstitution', // degrees, then the institution
    refsPerRow: 1,
    sep: ', ',
    // Two columns under the masthead. The main column is listed first so that a parser
    // reads the same order as in a single-column CV; the side column is drawn on the left.
    columns: { main: ['summary', 'experience'], side: ['education', 'skills', 'references'] },
  },
  modern: {
    margin: 11,
    header: 'profile',    // photo and name side by side, contact chips below
    contact: 'items',     // icon + text, wrapping
    skills: 'chips',
    experience: 'split',  // with a timeline
    education: 'byInstitution', // "degree, degree · Institution"
    refsPerRow: 3,
    sep: ' · ',
    sections: ['summary', 'experience', 'skills', 'education', 'references'],
  },
}

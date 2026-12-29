'use strict';

/* =========================================================
   IIST Study Hub data. Edit this file to add material.
   ========================================================= */

/* semesters: how many semester cards the branch shows.
   To extend Dual Degree to Sem 10, change its "semesters: 8" to "semesters: 10". */
const CATALOG = {
  ug: {
    code: 'UG',
    name: 'Undergraduate',
    subtitle: 'B.Tech & Dual Degree Programs • 8 to 10 Semesters',
    branches: {
      aerospace: { name: 'Aerospace', label: 'Aerospace Engineering', semesters: 8 },
      avionics: { name: 'Avionics', label: 'Avionics', semesters: 8 },
      'dual-degree': { name: 'Dual Degree', label: 'Dual Degree (B.Tech + M.S./M.Tech)', semesters: 8 }
    }
  },
  pg: {
    code: 'PG',
    name: 'Postgraduate',
    subtitle: 'M.Tech Specializations • 4 Semesters',
    branches: {
      aerodynamics: { name: 'Aerodynamics and Flight Mechanics', label: 'Aerodynamics and Flight Mechanics', semesters: 4 },
      'thermal-propulsion': { name: 'Thermal and Propulsion', label: 'Thermal and Propulsion', semesters: 4 },
      'control-systems': { name: 'Control Systems', label: 'Control Systems', semesters: 4 },
      'ml-computing': { name: 'Machine Learning and Computing', label: 'Machine Learning and Computing', semesters: 4 }
    }
  }
};

/* program: "UG" or "PG"
   branch: a "name" from CATALOG, or "Common" to show in every branch of that program
   type: "Notes", "Mid-Sem PYQ", "End-Sem PYQ", "Test" or "Syllabus"
   year: "YYYY" (exam year, or the year the notes/syllabus belong to), or null if unknown
   subject: should match a name in SUBJECTS below
   driveLink: Google Drive file link, or "sample" for a dummy entry
   addedAt: "YYYY-MM-DD", or "" if unknown */
const RESOURCES = [
    // PASTE NEW ENTRIES BELOW THIS LINE
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Maths', title: 'Maths End-Sem Paper', type: 'End-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/1WG4DzrvgZkJe1SHsW637ol2PS8Rpa1ZS/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Maths', title: 'Maths Mid-Sem Paper', type: 'Mid-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/1fG-NggGXZ5UYTRhWLaDawzr7531jpGji/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Maths', title: 'Maths Class Test-4', type: 'Test', year: '2026', driveLink: 'https://drive.google.com/file/d/1Hl7RaCORmsIqrSRo48-Ee_ghyFCgW24C/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Maths', title: 'Maths Class Test-3', type: 'Test', year: '2026', driveLink: 'https://drive.google.com/file/d/19bjYRydlqezlt6xAOC11an2S1fnNtez-/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Maths', title: 'Maths Class Test-2', type: 'Test', year: '2026', driveLink: 'https://drive.google.com/file/d/1lD_vWeGn0SRP6MqsXWLeh3DJV8pic_hm/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Maths', title: 'Maths Class Test-1', type: 'Test', year: '2026', driveLink: 'https://drive.google.com/file/d/19RZof7apWzWBGD9Tl8fkYmkgPEWIpUJ3/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Aerodynamics', title: 'Aerodynamics End-Sem Paper', type: 'End-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/1jL5grP8tt5TmZyvNtKi9GSBYnxSq7O84/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Aerodynamics', title: 'Aerodynamics Mid-Sem Paper', type: 'Mid-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/1Vr9yHDF4ehDseEqe6sHTddVsk3_REYFe/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Flight Dynamics', title: 'Flight Dynamics End-Sem Paper', type: 'End-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/1xhWma8fpopWonpNFNDJXIZ1jbgNEtjZ2/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Flight Dynamics', title: 'Flight Dynamics Mid-Sem Paper', type: 'Mid-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/15GTiUa9YuPokN98g8EwjXdny_rcMiNjN/view?usp=sharing', addedAt: '2026-12-29' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Compressible Flow', title: 'Compressible Flow Mid-Sem Paper', type: 'Mid-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/1Nl5X0cwG03IYRDWinEs4xP5yr4B6QOz-/view?usp=sharing', addedAt: '2026-12-28' },
  { program: 'PG', branch: 'Aerodynamics and Flight Mechanics', semester: 1, subject: 'Compressible Flow', title: 'Compressible Flow End-Sem Paper', type: 'End-Sem PYQ', year: '2026', driveLink: 'https://drive.google.com/file/d/1jR661AIR2DgcCmj1ifzQ5hegZs4Mf6sG/view?usp=sharing', addedAt: '2026-12-28' },
  { program: 'UG', branch: 'Aerospace', semester: 3, subject: 'Fluid Mechanics', title: 'Fluid Mechanics Unit 1 Notes', type: 'Notes', year: '2024', driveLink: 'sample', addedAt: '2026-12-28' },
  { program: 'UG', branch: 'Aerospace', semester: 5, subject: 'Orbital Mechanics', title: 'Orbital Mechanics End-Sem Paper', type: 'End-Sem PYQ', year: '2025', driveLink: 'sample', addedAt: '2026-12-27' },
  { program: 'UG', branch: 'Avionics', semester: 3, subject: 'Signals and Systems', title: 'Signals and Systems Mid-Sem Paper', type: 'Mid-Sem PYQ', year: '2025', driveLink: 'sample', addedAt: '2026-12-26' },
  { program: 'UG', branch: 'Dual Degree', semester: 1, subject: 'Mathematics I', title: 'Mathematics I Syllabus', type: 'Syllabus', year: '2024', driveLink: 'sample', addedAt: '2026-12-25' },
  { program: 'PG', branch: 'Control Systems', semester: 1, subject: 'Control Theory', title: 'Control Theory Lecture Notes', type: 'Notes', year: '2023', driveLink: 'sample', addedAt: '2026-12-24' },
  { program: 'PG', branch: 'Thermal and Propulsion', semester: 2, subject: 'Rocket Propulsion', title: 'Rocket Propulsion End-Sem Paper', type: 'End-Sem PYQ', year: '2024', driveLink: 'sample', addedAt: '2026-12-23' },
  { program: 'UG', branch: 'Common', semester: 8, subject: 'Aerospace', title: 'Gate Syllabus', type: 'Syllabus', year: null, driveLink: 'https://drive.google.com/file/d/1t1Ns5k9tx1ck_HK2TC8xDvasIBuUUYFt/view?usp=drive_link', addedAt: '' }
];

/* Subjects per semester: program -> branch -> semester -> list of names.
   The keys are the ids used in the address bar (ug, aerospace, ...).
   To fill one in, remove the // and type the subject names. */
const SUBJECTS = {
  ug: {
    aerospace: {
      // 1: [],
      // 2: [],
      3: ['Fluid Mechanics', 'Solid Mechanics', 'Thermodynamics', 'Engineering Mathematics III'],
      // 4: [],
      // 5: [],
      // 6: [],
      // 7: [],
      // 8: []
    },
    avionics: {
      // 1: [],
      // 2: [],
      // 3: [],
      // 4: [],
      // 5: [],
      // 6: [],
      // 7: [],
      // 8: []
    },
    'dual-degree': {
      // 1: [],
      // 2: [],
      // 3: [],
      // 4: [],
      // 5: [],
      // 6: [],
      // 7: [],
      // 8: []
    }
  },
  pg: {
    aerodynamics: {
      1: ['Compressible Flow'],
      2: ['Flight Dynamics'],
      3: ['Aerodynamics'],
      4: ['Space Flight Mechanics'],
      5: ['Maths'],
      // 2: [],
      // 3: [],
      // 4: []
    },
    'thermal-propulsion': {
      // 1: [],
      // 2: [],
      // 3: [],
      // 4: []
    },
    'control-systems': {
      // 1: [],
      // 2: [],
      // 3: [],
      // 4: []
    },
    'ml-computing': {
      // 1: [],
      // 2: [],
      // 3: [],
      // 4: []
    }
  }
};

/* One Drive FOLDER per program + branch + semester.
   Key format (exact spacing matters): "UG - Avionics - Sem 4" */
const BULK_FOLDERS = {
  // PASTE NEW FOLDERS BELOW THIS LINE
  // "UG - Avionics - Sem 4": "https://drive.google.com/drive/folders/YOUR_FOLDER_ID",
};

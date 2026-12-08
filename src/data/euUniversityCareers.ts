export type AcademicRoleTrack =
  | 'postdoc'
  | 'phd'
  | 'assistant professor'
  | 'research scientist'
  | 'lecturer'
  | 'teaching fellow';

export interface EUUniversityCareerEntry {
  institution: string;
  domain: string;
  careerUrl: string;
  city: string;
  country: string;
  euMember: boolean;
  countryCode: string;
  focusAreas: string[];
  roles: AcademicRoleTrack[];
}

export const EU_UNIVERSITY_CAREERS: EUUniversityCareerEntry[] = [
  // ==================== GERMANY ====================
  {
    institution: 'Technical University of Munich (TUM)',
    domain: 'tum.de',
    careerUrl: 'https://jobs.tum.de/',
    city: 'Munich',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Artificial Intelligence & Robotics', 'Quantum Engineering', 'Computational Mechanics'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Ludwig Maximilian University of Munich (LMU)',
    domain: 'lmu.de',
    careerUrl: 'https://www.lmu.de/en/about-lmu/working-at-lmu/job-portal/',
    city: 'Munich',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Computational Neuroscience', 'Statistical Machine Learning', 'Life Sciences'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'Heidelberg University',
    domain: 'uni-heidelberg.de',
    careerUrl: 'https://www.uni-heidelberg.de/en/jobs',
    city: 'Heidelberg',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Biomedical Data Science', 'Astrophysics & Scientific Computing', 'Bioinformatics'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Freie Universität Berlin',
    domain: 'fu-berlin.de',
    careerUrl: 'https://www.fu-berlin.de/en/sites/karriere/index.html',
    city: 'Berlin',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Computational Social Science', 'Human-Centered AI', 'Applied Mathematics'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'Humboldt-Universität zu Berlin',
    domain: 'hu-berlin.de',
    careerUrl: 'https://www.hu-berlin.de/en/positions/jobs',
    city: 'Berlin',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Natural Language Processing', 'Theoretical Computer Science', 'Econometrics'],
    roles: ['assistant professor', 'postdoc', 'research scientist']
  },
  {
    institution: 'Technische Universität Berlin (TU Berlin)',
    domain: 'tu-berlin.de',
    careerUrl: 'https://stellenticket.tu-berlin.de/',
    city: 'Berlin',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Distributed Systems', 'Machine Learning', 'Autonomous Mobility'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'RWTH Aachen University',
    domain: 'rwth-aachen.de',
    careerUrl: 'https://www.rwth-aachen.de/cms/root/en/The-RWTH/Jobs/~bbno/Job-Portal/',
    city: 'Aachen',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Production Engineering & AI', 'High-Performance Computing', 'Embedded Control'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'Karlsruhe Institute of Technology (KIT)',
    domain: 'kit.edu',
    careerUrl: 'https://www.kit.edu/english/job_opportunities.php',
    city: 'Karlsruhe',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Autonomous Robotics', 'Energy Informatics', 'Cybersecurity & Cryptography'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'University of Bonn',
    domain: 'uni-bonn.de',
    careerUrl: 'https://www.uni-bonn.de/en/university/working-at-the-university/job-opportunities',
    city: 'Bonn',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Computer Vision & Robotics', 'Discrete Mathematics', 'Quantitative Economics'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'University of Freiburg',
    domain: 'uni-freiburg.de',
    careerUrl: 'https://portal.uni-freiburg.de/stellen',
    city: 'Freiburg',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Automated Machine Learning', 'Microsystems Engineering', 'Neurotechnology'],
    roles: ['postdoc', 'phd', 'lecturer']
  },
  {
    institution: 'University of Tübingen',
    domain: 'uni-tuebingen.de',
    careerUrl: 'https://uni-tuebingen.de/en/university/job-advertisements/',
    city: 'Tübingen',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Trustworthy Machine Learning', 'Probabilistic Inference', 'Cognitive Systems'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Göttingen',
    domain: 'uni-goettingen.de',
    careerUrl: 'https://www.uni-goettingen.de/en/job+announcements/117367.html',
    city: 'Göttingen',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Statistical Bioinformatics', 'Climate Data Modeling', 'Computational Physics'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Goethe University Frankfurt',
    domain: 'uni-frankfurt.de',
    careerUrl: 'https://www.uni-frankfurt.de/112702715/Careers_and_Jobs',
    city: 'Frankfurt am Main',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Financial Econometrics', 'Computational Life Sciences', 'Theoretical Physics'],
    roles: ['assistant professor', 'postdoc']
  },
  {
    institution: 'University of Hamburg',
    domain: 'uni-hamburg.de',
    careerUrl: 'https://www.uni-hamburg.de/en/stellenangebote.html',
    city: 'Hamburg',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Climate System Science', 'Multimodal Language Technology', 'Photonics'],
    roles: ['postdoc', 'research scientist', 'lecturer']
  },
  {
    institution: 'TUD Dresden University of Technology',
    domain: 'tu-dresden.de',
    careerUrl: 'https://tu-dresden.de/stellenausschreibungen',
    city: 'Dresden',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Tactile Internet & 6G', 'Nanoelectronics', 'Systems Biology'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'University of Cologne',
    domain: 'uni-koeln.de',
    careerUrl: 'https://portal.uni-koeln.de/en/uoc/career/job-openings',
    city: 'Cologne',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Computational Biology', 'Behavioral Economics', 'Applied Data Analytics'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'University of Münster',
    domain: 'uni-muenster.de',
    careerUrl: 'https://www.uni-muenster.de/en/valeur/jobs/index.html',
    city: 'Münster',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Geoinformatics & Spatial Data', 'Battery Chemistry', 'Applied Mathematics'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'FAU Erlangen-Nürnberg',
    domain: 'fau.de',
    careerUrl: 'https://www.jobs.fau.de/',
    city: 'Erlangen',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Medical Imaging & Deep Learning', 'Materials Simulation', 'Digital Health'],
    roles: ['research scientist', 'phd']
  },
  {
    institution: 'University of Stuttgart',
    domain: 'uni-stuttgart.de',
    careerUrl: 'https://www.uni-stuttgart.de/en/university/employer/',
    city: 'Stuttgart',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Simulation Technology', 'Aerospace Systems', 'Interactive Visualization'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Technical University of Darmstadt',
    domain: 'tu-darmstadt.de',
    careerUrl: 'https://www.career.tu-darmstadt.de/',
    city: 'Darmstadt',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Cybersecurity & Privacy', 'Robot Learning', 'Foundation Models'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Max Planck Society (MPG)',
    domain: 'mpg.de',
    careerUrl: 'https://www.mpg.de/jobs',
    city: 'Munich',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Intelligent Systems', 'Molecular Genetics', 'Quantum Optics'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'Fraunhofer-Gesellschaft',
    domain: 'fraunhofer.de',
    careerUrl: 'https://www.fraunhofer.de/en/jobs-and-career.html',
    city: 'Munich',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Applied AI & Industrial Edge', 'Optical Systems', 'Secure Software Engineering'],
    roles: ['research scientist', 'phd']
  },
  {
    institution: 'Helmholtz Association',
    domain: 'helmholtz.de',
    careerUrl: 'https://www.helmholtz.de/en/current-topics/jobs/',
    city: 'Berlin',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Earth Observation AI', 'Clean Fusion Energy', 'Translational Medicine'],
    roles: ['research scientist', 'postdoc']
  },

  // ==================== NETHERLANDS ====================
  {
    institution: 'Delft University of Technology (TU Delft)',
    domain: 'tudelft.nl',
    careerUrl: 'https://www.tudelft.nl/en/about-tu-delft/working-at-tu-delft/jobs',
    city: 'Delft',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Quantum Computing', 'Autonomous Maritime & Robotics', 'Sustainable Energy'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'University of Amsterdam (UvA)',
    domain: 'uva.nl',
    careerUrl: 'https://werkenbij.uva.nl/',
    city: 'Amsterdam',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Deep Generative Models', 'Information Retrieval', 'Complex Systems'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Utrecht University',
    domain: 'uu.nl',
    careerUrl: 'https://www.uu.nl/en/organisation/working-at-utrecht-university/jobs',
    city: 'Utrecht',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Human-Centered AI', 'Geosciences & Climate Modeling', 'Biomedical Informatics'],
    roles: ['assistant professor', 'postdoc', 'lecturer']
  },
  {
    institution: 'Leiden University',
    domain: 'universiteitleiden.nl',
    careerUrl: 'https://www.universiteitleiden.nl/en/working-at/job-vacancies',
    city: 'Leiden',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Algorithmic Optimization', 'Drug Discovery Informatics', 'International Law & Governance'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Groningen',
    domain: 'rug.nl',
    careerUrl: 'https://www.rug.nl/about-ug/work-with-us/job-opportunities',
    city: 'Groningen',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Cognitive Robotics', 'Energy Transition Systems', 'Bio-Engineering'],
    roles: ['assistant professor', 'phd', 'postdoc']
  },
  {
    institution: 'Erasmus University Rotterdam',
    domain: 'eur.nl',
    careerUrl: 'https://www.eur.nl/en/working-at/vacancies',
    city: 'Rotterdam',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Quantitative Econometrics', 'Health Economics', 'Data-Driven Management'],
    roles: ['assistant professor', 'lecturer', 'postdoc']
  },
  {
    institution: 'Eindhoven University of Technology (TU/e)',
    domain: 'tue.nl',
    careerUrl: 'https://www.tue.nl/en/working-at-tue/vacancies',
    city: 'Eindhoven',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Integrated Photonics & Semiconductors', 'Mechatronics', 'Explainable AI'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Wageningen University & Research (WUR)',
    domain: 'wur.nl',
    careerUrl: 'https://www.wur.nl/en/to-the-website/vacancies.htm',
    city: 'Wageningen',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Precision Agri-Tech & Robotics', 'Environmental Data Science', 'Computational Biology'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'Vrije Universiteit Amsterdam (VU)',
    domain: 'vu.nl',
    careerUrl: 'https://workingat.vu.nl/',
    city: 'Amsterdam',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Distributed Systems Security', 'Knowledge Graphs', 'Computational Humanities'],
    roles: ['assistant professor', 'postdoc', 'teaching fellow']
  },
  {
    institution: 'Radboud University',
    domain: 'ru.nl',
    careerUrl: 'https://www.ru.nl/en/working-at/job-opportunities',
    city: 'Nijmegen',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Neurotechnology & Brain Computing', 'Applied Cryptography', 'Linguistics AI'],
    roles: ['postdoc', 'phd', 'lecturer']
  },
  {
    institution: 'Maastricht University',
    domain: 'maastrichtuniversity.nl',
    careerUrl: 'https://jobs.maastrichtuniversity.nl/',
    city: 'Maastricht',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Knowledge Engineering & AI', 'Precision Medicine', 'European Public Policy'],
    roles: ['assistant professor', 'lecturer', 'phd']
  },
  {
    institution: 'University of Twente',
    domain: 'utwente.nl',
    careerUrl: 'https://www.utwentecareers.nl/',
    city: 'Enschede',
    country: 'Netherlands',
    euMember: true,
    countryCode: 'NL',
    focusAreas: ['Nanoelectronics & Chip Design', 'Geo-Information Science', 'Medical Robotics'],
    roles: ['postdoc', 'phd', 'assistant professor']
  },

  // ==================== FRANCE ====================
  {
    institution: 'PSL University (Université PSL)',
    domain: 'psl.eu',
    careerUrl: 'https://psl.eu/en/discover-psl/all-our-jobs',
    city: 'Paris',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Artificial Intelligence & Statistical Learning', 'Quantum Information', 'Astrophysics'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Sorbonne University',
    domain: 'sorbonne-universite.fr',
    careerUrl: 'https://recrutement.sorbonne-universite.fr/',
    city: 'Paris',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Machine Learning & Optimization', 'Marine Genomics', 'Mathematical Physics'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'Université Paris-Saclay',
    domain: 'universite-paris-saclay.fr',
    careerUrl: 'https://www.universite-paris-saclay.fr/en/job-offers-recruitment-fairs',
    city: 'Gif-sur-Yvette',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['High-Energy Physics Computing', 'Formal Verification', 'Life Sciences AI'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'Institut Polytechnique de Paris (IP Paris)',
    domain: 'ip-paris.fr',
    careerUrl: 'https://www.ip-paris.fr/en/education/career',
    city: 'Palaiseau',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Foundation Models & Vision', 'Cybersecurity', 'Applied Mathematics'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Université Paris Cité',
    domain: 'u-paris.fr',
    careerUrl: 'https://u-paris.fr/en/university/employment-opportunities/',
    city: 'Paris',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Biomedical Data Science', 'Computational Linguistics', 'Earth Sciences'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'Université Grenoble Alpes (UGA)',
    domain: 'univ-grenoble-alpes.fr',
    careerUrl: 'https://emploi.univ-grenoble-alpes.fr/',
    city: 'Grenoble',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Edge AI & Microelectronics', 'Scientific Computing', 'Climate Glaciology'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'Inria - National Institute for Research in Digital Science',
    domain: 'inria.fr',
    careerUrl: 'https://jobs.inria.fr/',
    city: 'Paris',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Trustworthy AI & Formal Methods', 'Distributed Systems', 'Computational Biology'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'CNRS - French National Centre for Scientific Research',
    domain: 'cnrs.fr',
    careerUrl: 'https://emploi.cnrs.fr/',
    city: 'Paris',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Quantum Materials', 'Algorithmic Complexity', 'Ecological Genomics'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'École Normale Supérieure de Lyon (ENS de Lyon)',
    domain: 'ens-lyon.fr',
    careerUrl: 'https://www.ens-lyon.fr/en/university/jobs',
    city: 'Lyon',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Parallel Computing', 'Theoretical Physics', 'Systems Biology'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'Sciences Po Paris',
    domain: 'sciencespo.fr',
    careerUrl: 'https://www.sciencespo.fr/en/about/working-at-sciences-po/',
    city: 'Paris',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['AI Governance & Digital Policy', 'Political Economy', 'Computational Social Science'],
    roles: ['assistant professor', 'postdoc']
  },

  // ==================== SWEDEN ====================
  {
    institution: 'Karolinska Institutet',
    domain: 'ki.se',
    careerUrl: 'https://ki.se/en/about-ki/available-positions',
    city: 'Stockholm',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Computational Oncology', 'Single-Cell Genomics', 'Neurodegenerative Modeling'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'KTH Royal Institute of Technology',
    domain: 'kth.se',
    careerUrl: 'https://www.kth.se/en/om/lediga-jobb',
    city: 'Stockholm',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Autonomous Systems & Robotics', 'Scalable Deep Learning', 'Distributed Cloud Systems'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Uppsala University',
    domain: 'uu.se',
    careerUrl: 'https://www.uu.se/en/about-uu/join-us/jobs-and-vacancies',
    city: 'Uppsala',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['High-Performance Scientific Computing', 'Drug Discovery AI', 'Quantum Materials'],
    roles: ['lecturer', 'postdoc', 'phd']
  },
  {
    institution: 'Lund University',
    domain: 'lu.se',
    careerUrl: 'https://www.lunduniversity.lu.se/about-university/work-lund-university',
    city: 'Lund',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Computer Vision & Autonomous Vehicles', 'Synchrotron Science', 'Bioinformatics'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Stockholm University',
    domain: 'su.se',
    careerUrl: 'https://www.su.se/english/about-the-university/work-at-su/available-jobs',
    city: 'Stockholm',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Statistical Physics', 'Environmental Data Science', 'Computational Linguistics'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'Chalmers University of Technology',
    domain: 'chalmers.se',
    careerUrl: 'https://www.chalmers.se/en/about-chalmers/work-with-us/vacancies/',
    city: 'Gothenburg',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Quantum Computing Hardware', 'Autonomous Mobility', 'Mathematical Statistics'],
    roles: ['phd', 'postdoc', 'assistant professor']
  },
  {
    institution: 'University of Gothenburg',
    domain: 'gu.se',
    careerUrl: 'https://www.gu.se/en/about-the-university/work-at-the-university-of-gothenburg/vacancies',
    city: 'Gothenburg',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Applied NLP & Speech AI', 'Marine Biodiversity Informatics', 'Health Informatics'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'Linköping University',
    domain: 'liu.se',
    careerUrl: 'https://liu.se/en/work-at-liu/vacancies',
    city: 'Linköping',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Autonomous Systems (WASP)', 'Medical Visualization', 'Organic Electronics'],
    roles: ['postdoc', 'phd', 'assistant professor']
  },
  {
    institution: 'Umeå University',
    domain: 'umu.se',
    careerUrl: 'https://www.umu.se/en/work-with-us/open-positions/',
    city: 'Umeå',
    country: 'Sweden',
    euMember: true,
    countryCode: 'SE',
    focusAreas: ['Responsible AI', 'Plant Molecular Biology', 'Cloud Resource Management'],
    roles: ['postdoc', 'phd']
  },

  // ==================== DENMARK ====================
  {
    institution: 'University of Copenhagen',
    domain: 'ku.dk',
    careerUrl: 'https://employment.ku.dk/',
    city: 'Copenhagen',
    country: 'Denmark',
    euMember: true,
    countryCode: 'DK',
    focusAreas: ['Machine Learning & Bioinformatics', 'Quantum Algorithms', 'Protein Design'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Technical University of Denmark (DTU)',
    domain: 'dtu.dk',
    careerUrl: 'https://www.dtu.dk/english/about/job-and-career/vacant-positions',
    city: 'Kongens Lyngby',
    country: 'Denmark',
    euMember: true,
    countryCode: 'DK',
    focusAreas: ['Wind Energy Systems & AI', 'Quantum Photonics', 'Cognitive Systems'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'Aarhus University',
    domain: 'au.dk',
    careerUrl: 'https://www.au.dk/en/about/vacant-positions',
    city: 'Aarhus',
    country: 'Denmark',
    euMember: true,
    countryCode: 'DK',
    focusAreas: ['Cryptographic Protocols', 'Quantitative Genomics', 'Digital Humanities'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Aalborg University (AAU)',
    domain: 'aau.dk',
    careerUrl: 'https://www.vacancies.aau.dk/',
    city: 'Aalborg',
    country: 'Denmark',
    euMember: true,
    countryCode: 'DK',
    focusAreas: ['5G/6G Wireless Connectivity', 'Spatio-Temporal Data Management', 'Power Electronics'],
    roles: ['postdoc', 'phd', 'assistant professor']
  },
  {
    institution: 'University of Southern Denmark (SDU)',
    domain: 'sdu.dk',
    careerUrl: 'https://www.sdu.dk/en/service/ledige_stillinger',
    city: 'Odense',
    country: 'Denmark',
    euMember: true,
    countryCode: 'DK',
    focusAreas: ['Industrial Cobotics & Drones', 'Computational Chemistry', 'Biorobotics'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'Copenhagen Business School (CBS)',
    domain: 'cbs.dk',
    careerUrl: 'https://www.cbs.dk/en/about-cbs/jobs-at-cbs/vacant-positions',
    city: 'Frederiksberg',
    country: 'Denmark',
    euMember: true,
    countryCode: 'DK',
    focusAreas: ['AI Strategy & Digital Transformation', 'Computational Finance', 'Sustainability Analytics'],
    roles: ['assistant professor', 'postdoc']
  },

  // ==================== FINLAND ====================
  {
    institution: 'University of Helsinki',
    domain: 'helsinki.fi',
    careerUrl: 'https://helsinki.wd3.myworkdayjobs.com/OpenPositions',
    city: 'Helsinki',
    country: 'Finland',
    euMember: true,
    countryCode: 'FI',
    focusAreas: ['Probabilistic Machine Learning', 'Atmospheric Data Science', 'Computational Biology'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Aalto University',
    domain: 'aalto.fi',
    careerUrl: 'https://www.aalto.fi/en/open-positions',
    city: 'Espoo',
    country: 'Finland',
    euMember: true,
    countryCode: 'FI',
    focusAreas: ['Bayesian AI & Signal Processing', 'Quantum Nanoelectronics', 'Interactive Design'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'University of Turku',
    domain: 'utu.fi',
    careerUrl: 'https://www.utu.fi/en/university/come-work-with-us/open-vacancies',
    city: 'Turku',
    country: 'Finland',
    euMember: true,
    countryCode: 'FI',
    focusAreas: ['Natural Language Technology', 'Medical Bioinformatics', 'Quantum Optics'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'Tampere University',
    domain: 'tuni.fi',
    careerUrl: 'https://www.tuni.fi/en/about-tuni/working-at-tuni/vacancies',
    city: 'Tampere',
    country: 'Finland',
    euMember: true,
    countryCode: 'FI',
    focusAreas: ['Computer Vision & Audio Signal Processing', 'Photonics', 'Human-Robot Interaction'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Oulu',
    domain: 'oulu.fi',
    careerUrl: 'https://oulunyliopisto.varbi.com/',
    city: 'Oulu',
    country: 'Finland',
    euMember: true,
    countryCode: 'FI',
    focusAreas: ['6G Wireless Networks', 'Affective Computing', 'Arctic Environmental Monitoring'],
    roles: ['postdoc', 'phd', 'lecturer']
  },

  // ==================== BELGIUM ====================
  {
    institution: 'KU Leuven',
    domain: 'kuleuven.be',
    careerUrl: 'https://www.kuleuven.be/personeel/jobsite/en',
    city: 'Leuven',
    country: 'Belgium',
    euMember: true,
    countryCode: 'BE',
    focusAreas: ['Hardware Security & Cryptography', 'Neuro-Symbolic AI', 'Semiconductor Nanoelectronics'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Ghent University',
    domain: 'ugent.be',
    careerUrl: 'https://www.ugent.be/en/work',
    city: 'Ghent',
    country: 'Belgium',
    euMember: true,
    countryCode: 'BE',
    focusAreas: ['Bioinformatics & Plant Systems', 'Photonic Integrated Circuits', 'Distributed AI'],
    roles: ['postdoc', 'phd', 'lecturer']
  },
  {
    institution: 'UCLouvain',
    domain: 'uclouvain.be',
    careerUrl: 'https://jobs.uclouvain.be/',
    city: 'Louvain-la-Neuve',
    country: 'Belgium',
    euMember: true,
    countryCode: 'BE',
    focusAreas: ['Constraint Programming & Optimization', 'Cryptography', 'Materials Modeling'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Université libre de Bruxelles (ULB)',
    domain: 'ulb.be',
    careerUrl: 'https://jobs.ulb.be/',
    city: 'Brussels',
    country: 'Belgium',
    euMember: true,
    countryCode: 'BE',
    focusAreas: ['Swarm Robotics', 'Quantum Information', 'European Governance Studies'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'University of Antwerp',
    domain: 'uantwerpen.be',
    careerUrl: 'https://www.uantwerpen.be/en/jobs/',
    city: 'Antwerp',
    country: 'Belgium',
    euMember: true,
    countryCode: 'BE',
    focusAreas: ['Computational Linguistics', 'Electron Microscopy Imaging', 'Drug Safety Informatics'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Vrije Universiteit Brussel (VUB)',
    domain: 'vub.be',
    careerUrl: 'https://jobs.vub.be/',
    city: 'Brussels',
    country: 'Belgium',
    euMember: true,
    countryCode: 'BE',
    focusAreas: ['Multi-Agent Reinforcement Learning', 'Legal Tech & AI Ethics', 'Photonics'],
    roles: ['postdoc', 'phd']
  },

  // ==================== AUSTRIA ====================
  {
    institution: 'University of Vienna',
    domain: 'univie.ac.at',
    careerUrl: 'https://careers.univie.ac.at/',
    city: 'Vienna',
    country: 'Austria',
    euMember: true,
    countryCode: 'AT',
    focusAreas: ['Quantum Foundations', 'Graph Algorithms', 'Data Visualization'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'TU Wien (Vienna University of Technology)',
    domain: 'tuwien.ac.at',
    careerUrl: 'https://jobs.tuwien.ac.at/',
    city: 'Vienna',
    country: 'Austria',
    euMember: true,
    countryCode: 'AT',
    focusAreas: ['Logic & Formal Verification', 'Visual Computing', 'Cyber-Physical Systems'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'University of Graz',
    domain: 'uni-graz.at',
    careerUrl: 'https://jobs.uni-graz.at/',
    city: 'Graz',
    country: 'Austria',
    euMember: true,
    countryCode: 'AT',
    focusAreas: ['Mathematical Imaging', 'Climate Change Economics', 'Molecular Enzymology'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'University of Innsbruck',
    domain: 'uibk.ac.at',
    careerUrl: 'https://www.uibk.ac.at/en/universitaet/jobs-karriere/',
    city: 'Innsbruck',
    country: 'Austria',
    euMember: true,
    countryCode: 'AT',
    focusAreas: ['Quantum Information Processing', 'Alpine Ecology Modeling', 'Autonomous Systems'],
    roles: ['postdoc', 'phd']
  },

  // ==================== ITALY ====================
  {
    institution: 'University of Bologna',
    domain: 'unibo.it',
    careerUrl: 'https://www.unibo.it/en/university/work-with-us',
    city: 'Bologna',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Edge AI & IoT Architectures', 'Digital Cultural Heritage', 'Computational Fluid Dynamics'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Politecnico di Milano',
    domain: 'polimi.it',
    careerUrl: 'https://www.polimi.it/en/the-politecnico/work-with-us',
    city: 'Milan',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Autonomous Driving & Robotics', 'High-Performance Architectures', 'Industrial Design Analytics'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Sapienza University of Rome',
    domain: 'uniroma1.it',
    careerUrl: 'https://www.uniroma1.it/en/pagina/recruitment',
    city: 'Rome',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Natural Language Understanding', 'Computer Vision', 'Aerospace Control'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Padua',
    domain: 'unipd.it',
    careerUrl: 'https://www.unipd.it/en/work-us',
    city: 'Padua',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Information Security', 'Precision Oncology Informatics', 'Telecommunications'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Milan',
    domain: 'unimi.it',
    careerUrl: 'https://www.unimi.it/en/university/work-us',
    city: 'Milan',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Bioinformatics', 'Trustworthy AI', 'Statistical Learning'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'Politecnico di Torino',
    domain: 'polito.it',
    careerUrl: 'https://careers.polito.it/',
    city: 'Turin',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Embedded AI & Automotive Systems', 'Smart Grids', 'Quantum Computing'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Trento',
    domain: 'unitn.it',
    careerUrl: 'https://www.unitn.it/en/lavora-con-noi',
    city: 'Trento',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Human-Machine Intelligence', 'Cybersecurity', 'Cellular & Computational Biology'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Bocconi University',
    domain: 'unibocconi.eu',
    careerUrl: 'https://jobmarket.unibocconi.eu/',
    city: 'Milan',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['AI & Decision Sciences', 'Quantitative Finance', 'Causal Inference & Econometrics'],
    roles: ['assistant professor', 'postdoc']
  },

  // ==================== SPAIN ====================
  {
    institution: 'University of Barcelona (UB)',
    domain: 'ub.edu',
    careerUrl: 'https://web.ub.edu/en/web/universitat-ub/treballar-ub',
    city: 'Barcelona',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Computational Genomics', 'Quantum Matter', 'Data Science'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'Universitat Politècnica de Catalunya (UPC BarcelonaTech)',
    domain: 'upc.edu',
    careerUrl: 'https://talenthub.upc.edu/',
    city: 'Barcelona',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Supercomputing & Parallel Systems', 'Computer Vision', 'Robotics'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'Universitat Pompeu Fabra (UPF)',
    domain: 'upf.edu',
    careerUrl: 'https://www.upf.edu/web/carrer-professional',
    city: 'Barcelona',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Music & Audio AI', 'Computational Neuroscience', 'Econometrics'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Universitat Autònoma de Barcelona (UAB)',
    domain: 'uab.cat',
    careerUrl: 'https://www.uab.cat/web/treballar-a-la-uab/borsa-de-treball-1345738596645.html',
    city: 'Bellaterra',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Computer Vision Center', 'Biomedicine', 'High-Energy Physics'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'Complutense University of Madrid (UCM)',
    domain: 'ucm.es',
    careerUrl: 'https://www.ucm.es/empleo-ucm',
    city: 'Madrid',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Computational Linguistics', 'Applied Mathematics', 'Optics & Photonics'],
    roles: ['lecturer', 'postdoc']
  },
  {
    institution: 'Autonomous University of Madrid (UAM)',
    domain: 'uam.es',
    careerUrl: 'https://www.uam.es/uam/investigacion/ofertas-empleo',
    city: 'Madrid',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Machine Learning & Cybersecurity', 'Condensed Matter Physics', 'Molecular Biology'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Universidad Carlos III de Madrid (UC3M)',
    domain: 'uc3m.es',
    careerUrl: 'https://www.uc3m.es/empleo/inicio',
    city: 'Madrid',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['6G Networks & Edge Computing', 'Robotics', 'Quantitative Economics'],
    roles: ['assistant professor', 'postdoc', 'teaching fellow']
  },
  {
    institution: 'Universitat Politècnica de València (UPV)',
    domain: 'upv.es',
    careerUrl: 'https://www.upv.es/entidades/srh/index-en.html',
    city: 'Valencia',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Pattern Recognition & Human Language Tech', 'Agri-Robotics', 'Photonics'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'CSIC - Spanish National Research Council',
    domain: 'csic.es',
    careerUrl: 'https://www.csic.es/en/careers/work-csic',
    city: 'Madrid',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Artificial Intelligence Research (IIIA)', 'Materials Science', 'Marine Ecology'],
    roles: ['research scientist', 'postdoc', 'phd']
  },

  // ==================== IRELAND ====================
  {
    institution: 'Trinity College Dublin',
    domain: 'tcd.ie',
    careerUrl: 'https://www.tcd.ie/hr/resourcing/vacancies/',
    city: 'Dublin',
    country: 'Ireland',
    euMember: true,
    countryCode: 'IE',
    focusAreas: ['Distributed Trust & AI (ADAPT)', 'Quantum Nanophysics', 'Neuroscience'],
    roles: ['assistant professor', 'postdoc', 'lecturer']
  },
  {
    institution: 'University College Dublin (UCD)',
    domain: 'ucd.ie',
    careerUrl: 'https://www.ucd.ie/workatucd/',
    city: 'Dublin',
    country: 'Ireland',
    euMember: true,
    countryCode: 'IE',
    focusAreas: ['Machine Learning & Explainable AI (Insight)', 'Biomedical Engineering', 'Agri-Data'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'University of Galway',
    domain: 'universityofgalway.ie',
    careerUrl: 'https://www.universityofgalway.ie/human-resources/recruitment-and-selection/current-vacancies/',
    city: 'Galway',
    country: 'Ireland',
    euMember: true,
    countryCode: 'IE',
    focusAreas: ['Data Analytics & Semantic Web', 'MedTech Devices', 'Marine Science'],
    roles: ['lecturer', 'postdoc']
  },
  {
    institution: 'University College Cork (UCC)',
    domain: 'ucc.ie',
    careerUrl: 'https://ore.ucc.ie/',
    city: 'Cork',
    country: 'Ireland',
    euMember: true,
    countryCode: 'IE',
    focusAreas: ['Microbiome Informatics', 'Photonic Integrated Systems (Tyndall)', 'Constraint Optimization'],
    roles: ['postdoc', 'lecturer', 'phd']
  },

  // ==================== PORTUGAL ====================
  {
    institution: 'University of Lisbon (Instituto Superior Técnico)',
    domain: 'ulisboa.pt',
    careerUrl: 'https://jobbank.tecnico.ulisboa.pt/',
    city: 'Lisbon',
    country: 'Portugal',
    euMember: true,
    countryCode: 'PT',
    focusAreas: ['Intelligent Robotics & Systems', 'Distributed Computing (INESC-ID)', 'Ocean Engineering'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'University of Porto',
    domain: 'up.pt',
    careerUrl: 'https://sigarra.up.pt/up/web_base.gera_pagina?p_pagina=p_portal_vagas_en',
    city: 'Porto',
    country: 'Portugal',
    euMember: true,
    countryCode: 'PT',
    focusAreas: ['AI & Decision Support (INESC TEC)', 'Biomedical Engineering', 'Autonomous Underwater Vehicles'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Coimbra',
    domain: 'uc.pt',
    careerUrl: 'https://www.uc.pt/en/informacao/open-positions/',
    city: 'Coimbra',
    country: 'Portugal',
    euMember: true,
    countryCode: 'PT',
    focusAreas: ['Dependable Software Systems', 'Cognitive Neuroscience', 'Soft Robotics'],
    roles: ['postdoc', 'phd']
  },

  // ==================== POLAND ====================
  {
    institution: 'University of Warsaw',
    domain: 'uw.edu.pl',
    careerUrl: 'https://en.uw.edu.pl/about-university/work-with-us/job-offers/',
    city: 'Warsaw',
    country: 'Poland',
    euMember: true,
    countryCode: 'PL',
    focusAreas: ['Algorithms & Machine Learning', 'Quantum Technologies', 'Computational Humanities'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },
  {
    institution: 'Jagiellonian University',
    domain: 'uj.edu.pl',
    careerUrl: 'https://praca.bip.uj.edu.pl/',
    city: 'Krakow',
    country: 'Poland',
    euMember: true,
    countryCode: 'PL',
    focusAreas: ['Structural Biology', 'Cognitive Science & AI', 'Theoretical Physics'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'Warsaw University of Technology',
    domain: 'pw.edu.pl',
    careerUrl: 'https://www.pw.edu.pl/engpw/The-University/Work-at-WUT',
    city: 'Warsaw',
    country: 'Poland',
    euMember: true,
    countryCode: 'PL',
    focusAreas: ['Robotics & Autonomous Control', 'Telecommunications', 'Cybersecurity'],
    roles: ['lecturer', 'phd', 'research scientist']
  },
  {
    institution: 'AGH University of Krakow',
    domain: 'agh.edu.pl',
    careerUrl: 'https://www.agh.edu.pl/en/work',
    city: 'Krakow',
    country: 'Poland',
    euMember: true,
    countryCode: 'PL',
    focusAreas: ['Supercomputing (Cyfronet)', 'Acoustic & Signal Engineering', 'Materials Informatics'],
    roles: ['assistant professor', 'postdoc', 'phd']
  },

  // ==================== CZECH REPUBLIC ====================
  {
    institution: 'Charles University',
    domain: 'cuni.cz',
    careerUrl: 'https://cuni.cz/UKEN-453.html',
    city: 'Prague',
    country: 'Czech Republic',
    euMember: true,
    countryCode: 'CZ',
    focusAreas: ['Computational Linguistics (UFAL)', 'Discrete Mathematics', 'Translational Medicine'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'Czech Technical University in Prague (CTU)',
    domain: 'cvut.cz',
    careerUrl: 'https://international.cvut.cz/jobs-at-ctu/',
    city: 'Prague',
    country: 'Czech Republic',
    euMember: true,
    countryCode: 'CZ',
    focusAreas: ['Multi-Robot Systems', 'Computer Vision', 'Cybersecurity & AI'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'Masaryk University',
    domain: 'muni.cz',
    careerUrl: 'https://www.muni.cz/en/about-us/careers',
    city: 'Brno',
    country: 'Czech Republic',
    euMember: true,
    countryCode: 'CZ',
    focusAreas: ['Bioinformatics (CEITEC)', 'Cybersecurity & Privacy', 'Natural Language Processing'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },

  // ==================== CENTRAL, EASTERN & SOUTHERN EU ====================
  {
    institution: 'Eötvös Loránd University (ELTE)',
    domain: 'elte.hu',
    careerUrl: 'https://www.elte.hu/en/career-centre',
    city: 'Budapest',
    country: 'Hungary',
    euMember: true,
    countryCode: 'HU',
    focusAreas: ['Graph Theory & Combinatorics', 'Artificial Intelligence', 'Astrophysics'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'National and Kapodistrian University of Athens',
    domain: 'uoa.gr',
    careerUrl: 'https://career.uoa.gr/',
    city: 'Athens',
    country: 'Greece',
    euMember: true,
    countryCode: 'GR',
    focusAreas: ['Data Management & Big Data Analytics', 'Quantum Cryptography', 'Marine Genomics'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'University of Crete',
    domain: 'uoc.gr',
    careerUrl: 'https://www.uoc.gr/en/work-at-uoc/',
    city: 'Heraklion',
    country: 'Greece',
    euMember: true,
    countryCode: 'GR',
    focusAreas: ['Distributed Systems & Networks', 'Biophotonics', 'Astrophysics'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Tartu',
    domain: 'ut.ee',
    careerUrl: 'https://ut.ee/en/content/academic-job-offers',
    city: 'Tartu',
    country: 'Estonia',
    euMember: true,
    countryCode: 'EE',
    focusAreas: ['Autonomous Driving & AI', 'Post-Quantum Cryptography', 'Estonian Biobank Genomics'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'Vilnius University',
    domain: 'vu.lt',
    careerUrl: 'https://www.vu.lt/en/university/career',
    city: 'Vilnius',
    country: 'Lithuania',
    euMember: true,
    countryCode: 'LT',
    focusAreas: ['Laser Photonics', 'CRISPR Gene Editing', 'Statistical Data Science'],
    roles: ['postdoc', 'research scientist']
  },
  {
    institution: 'University of Latvia',
    domain: 'lu.lv',
    careerUrl: 'https://www.lu.lv/en/about-us/vacancies/',
    city: 'Riga',
    country: 'Latvia',
    euMember: true,
    countryCode: 'LV',
    focusAreas: ['Quantum Algorithms', 'Solid State Physics', 'Machine Translation'],
    roles: ['postdoc', 'research scientist']
  },
  {
    institution: 'Riga Technical University (RTU)',
    domain: 'rtu.lv',
    careerUrl: 'https://www.rtu.lv/en/en/work-at-rtu',
    city: 'Riga',
    country: 'Latvia',
    euMember: true,
    countryCode: 'LV',
    focusAreas: ['Smart Power Grids', 'Industrial Robotics', 'Photonic Telecommunications'],
    roles: ['assistant professor', 'postdoc']
  },
  {
    institution: 'University of Luxembourg',
    domain: 'uni.lu',
    careerUrl: 'https://www.uni.lu/en/about/working-at-the-university/',
    city: 'Luxembourg',
    country: 'Luxembourg',
    euMember: true,
    countryCode: 'LU',
    focusAreas: ['FinTech & Cybersecurity (SnT)', 'Systems Biomedicine', 'Autonomous Space Systems'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Ljubljana',
    domain: 'uni-lj.si',
    careerUrl: 'https://www.uni-lj.si/en/university/public-announcements',
    city: 'Ljubljana',
    country: 'Slovenia',
    euMember: true,
    countryCode: 'SI',
    focusAreas: ['Artificial Intelligence & Robotics', 'Computer Vision', 'Synthetic Biology'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'University of Zagreb',
    domain: 'unizg.hr',
    careerUrl: 'https://www.unizg.hr/o-sveucilistu/zaposljavanje-i-natjecaji/',
    city: 'Zagreb',
    country: 'Croatia',
    euMember: true,
    countryCode: 'HR',
    focusAreas: ['Control & Robotics (FER)', 'Renewable Energy Systems', 'Biomedical Signal Processing'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'Comenius University Bratislava',
    domain: 'uniba.sk',
    careerUrl: 'https://uniba.sk/en/about/career/',
    city: 'Bratislava',
    country: 'Slovakia',
    euMember: true,
    countryCode: 'SK',
    focusAreas: ['Computational Neuroscience', 'Quantum Optics', 'Molecular Genetics'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'Babeș-Bolyai University',
    domain: 'ubbcluj.ro',
    careerUrl: 'https://www.ubbcluj.ro/en/despre/cariera/',
    city: 'Cluj-Napoca',
    country: 'Romania',
    euMember: true,
    countryCode: 'RO',
    focusAreas: ['Software Engineering & AI', 'Computational Chemistry', 'Cognitive Psychology'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'University of Bucharest',
    domain: 'unibuc.ro',
    careerUrl: 'https://unibuc.ro/despre-ub/cariere/',
    city: 'Bucharest',
    country: 'Romania',
    euMember: true,
    countryCode: 'RO',
    focusAreas: ['Machine Learning & NLP', 'Applied Mathematics', 'Biophysics'],
    roles: ['postdoc', 'assistant professor']
  },
  {
    institution: 'Sofia University St. Kliment Ohridski',
    domain: 'uni-sofia.bg',
    careerUrl: 'https://www.uni-sofia.bg/index.php/eng',
    city: 'Sofia',
    country: 'Bulgaria',
    euMember: true,
    countryCode: 'BG',
    focusAreas: ['AI & Computer Vision (INSAIT)', 'Quantum Information', 'Bioinformatics'],
    roles: ['research scientist', 'postdoc', 'phd']
  },
  {
    institution: 'University of Cyprus (UCY)',
    domain: 'ucy.ac.cy',
    careerUrl: 'https://www.ucy.ac.cy/hr/vacancies/',
    city: 'Nicosia',
    country: 'Cyprus',
    euMember: true,
    countryCode: 'CY',
    focusAreas: ['Smart Water & Energy Networks (KIOS)', 'Intelligent Systems', 'Edge Computing'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Malta',
    domain: 'um.edu.mt',
    careerUrl: 'https://www.um.edu.mt/about/careers/',
    city: 'Valletta',
    country: 'Malta',
    euMember: true,
    countryCode: 'MT',
    focusAreas: ['Game AI & Digital Media', 'Distributed Ledger Technology', 'Marine Robotics'],
    roles: ['postdoc', 'lecturer']
  },

  // ==================== EUROPEAN RESEARCH PARTNERS (SWITZERLAND, NORWAY, UK) ====================
  {
    institution: 'ETH Zurich',
    domain: 'ethz.ch',
    careerUrl: 'https://www.jobs.ethz.ch/',
    city: 'Zurich',
    country: 'Switzerland',
    euMember: false,
    countryCode: 'CH',
    focusAreas: ['Foundation Models & Safety', 'Legged & Aerial Robotics', 'Quantum Engineering'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'EPFL (Swiss Federal Institute of Technology Lausanne)',
    domain: 'epfl.ch',
    careerUrl: 'https://www.epfl.ch/about/working/job-opportunities/',
    city: 'Lausanne',
    country: 'Switzerland',
    euMember: false,
    countryCode: 'CH',
    focusAreas: ['Neuroengineering & AI', 'Decentralized Privacy', 'Clean Energy Materials'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'University of Zurich',
    domain: 'uzh.ch',
    careerUrl: 'https://www.uzh.ch/cmsh/en/about/work/jobs.html',
    city: 'Zurich',
    country: 'Switzerland',
    euMember: false,
    countryCode: 'CH',
    focusAreas: ['Neuroinformatics', 'Computational Linguistics', 'Quantitative Finance'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Basel',
    domain: 'unibas.ch',
    careerUrl: 'https://www.unibas.ch/en/Jobs.html',
    city: 'Basel',
    country: 'Switzerland',
    euMember: false,
    countryCode: 'CH',
    focusAreas: ['Computational Structural Biology', 'Nanoscience', 'Medical AI'],
    roles: ['postdoc', 'research scientist']
  },
  {
    institution: 'University of Geneva',
    domain: 'unige.ch',
    careerUrl: 'https://www.unige.ch/jobs/',
    city: 'Geneva',
    country: 'Switzerland',
    euMember: false,
    countryCode: 'CH',
    focusAreas: ['Particle Physics & Data Science', 'Quantum Optics', 'Global Health Informatics'],
    roles: ['postdoc', 'lecturer']
  },
  {
    institution: 'University of Oslo',
    domain: 'uio.no',
    careerUrl: 'https://www.uio.no/english/about/vacancies/',
    city: 'Oslo',
    country: 'Norway',
    euMember: false,
    countryCode: 'NO',
    focusAreas: ['Language Technology', 'Clinical Bioinformatics', 'Clean Hydrogen Energy'],
    roles: ['postdoc', 'phd', 'assistant professor']
  },
  {
    institution: 'NTNU (Norwegian University of Science and Technology)',
    domain: 'ntnu.edu',
    careerUrl: 'https://www.ntnu.edu/vacancies',
    city: 'Trondheim',
    country: 'Norway',
    euMember: false,
    countryCode: 'NO',
    focusAreas: ['Autonomous Marine Vessels', 'AI for Energy Grids', 'Cybersecurity'],
    roles: ['postdoc', 'phd', 'lecturer']
  },
  {
    institution: 'University of Bergen',
    domain: 'uib.no',
    careerUrl: 'https://www.uib.no/en/omstart/125633/vacancies',
    city: 'Bergen',
    country: 'Norway',
    euMember: false,
    countryCode: 'NO',
    focusAreas: ['Ocean & Climate Modeling', 'Algorithms & Graph Theory', 'Medical Visualization'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Cambridge',
    domain: 'cam.ac.uk',
    careerUrl: 'https://www.jobs.cam.ac.uk/',
    city: 'Cambridge',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Machine Learning & Probabilistic AI', 'Quantum Matter', 'Genomics'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University of Oxford',
    domain: 'ox.ac.uk',
    careerUrl: 'https://careers.ox.ac.uk/',
    city: 'Oxford',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Safety-Critical AI', 'Biomedical Image Analysis', 'Computational Finance'],
    roles: ['postdoc', 'research scientist', 'teaching fellow']
  },
  {
    institution: 'Imperial College London',
    domain: 'imperial.ac.uk',
    careerUrl: 'https://jobs.imperial.ac.uk/',
    city: 'London',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Autonomous Robotics', 'Medical AI & Bioengineering', 'Quantum Computing'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University College London (UCL)',
    domain: 'ucl.ac.uk',
    careerUrl: 'https://www.ucl.ac.uk/work-at-ucl/search-ucl-jobs',
    city: 'London',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Foundational AI & Computational Statistics', 'Digital Health', 'Neuroscience'],
    roles: ['postdoc', 'lecturer', 'teaching fellow']
  },
  {
    institution: 'University of Edinburgh',
    domain: 'ed.ac.uk',
    careerUrl: 'https://www.ed.ac.uk/jobs',
    city: 'Edinburgh',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Natural Language Processing', 'Robotics & Autonomous Systems', 'Informatics'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  // ==================== ARWU 2026 MISSING TOP EUROPEAN UNIVERSITIES ====================
  {
    institution: 'University of Bristol',
    domain: 'bristol.ac.uk',
    careerUrl: 'https://www.bristol.ac.uk/jobs/',
    city: 'Bristol',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Quantum Engineering', 'AI & Robotics', 'Climate & Earth Sciences'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University of Birmingham',
    domain: 'birmingham.ac.uk',
    careerUrl: 'https://www.birmingham.ac.uk/jobs',
    city: 'Birmingham',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Computer Science & AI', 'Gravitational Physics', 'Translational Medicine'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University of Nottingham',
    domain: 'nottingham.ac.uk',
    careerUrl: 'https://jobs.nottingham.ac.uk/',
    city: 'Nottingham',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Computer Vision & Mixed Reality', 'MRI Imaging', 'Sustainable Chemistry'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Glasgow',
    domain: 'gla.ac.uk',
    careerUrl: 'https://www.gla.ac.uk/explore/jobs/',
    city: 'Glasgow',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Information Retrieval & AI', 'Quantum Technology', 'Precision Medicine'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University of Sheffield',
    domain: 'sheffield.ac.uk',
    careerUrl: 'https://www.sheffield.ac.uk/jobs',
    city: 'Sheffield',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Speech & Language Processing', 'Autonomous Systems', 'Materials Engineering'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University of Exeter',
    domain: 'exeter.ac.uk',
    careerUrl: 'https://jobs.exeter.ac.uk/',
    city: 'Exeter',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Climate Data Science', 'Complex Systems', 'Applied AI'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Leeds',
    domain: 'leeds.ac.uk',
    careerUrl: 'https://jobs.leeds.ac.uk/',
    city: 'Leeds',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Atmospheric Modeling', 'Medical Robotics', 'Data Analytics'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University of Liverpool',
    domain: 'liverpool.ac.uk',
    careerUrl: 'https://www.liverpool.ac.uk/working/jobvacancies/',
    city: 'Liverpool',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Materials Discovery Robotics', 'Particle Physics', 'Infectious Diseases'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Southampton',
    domain: 'soton.ac.uk',
    careerUrl: 'https://jobs.soton.ac.uk/',
    city: 'Southampton',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Multi-Agent AI', 'Optoelectronics & Photonics', 'Oceanography'],
    roles: ['postdoc', 'lecturer', 'research scientist']
  },
  {
    institution: 'University of Sussex',
    domain: 'sussex.ac.uk',
    careerUrl: 'https://www.sussex.ac.uk/about/jobs',
    city: 'Brighton',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Computational Neuroscience', 'Quantum Computing', 'Evolutionary Robotics'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Aberdeen',
    domain: 'abdn.ac.uk',
    careerUrl: 'https://www.abdnjobs.co.uk/',
    city: 'Aberdeen',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Energy Transition', 'Explainable AI', 'Biomedical Sciences'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Leicester',
    domain: 'le.ac.uk',
    careerUrl: 'https://jobs.le.ac.uk/',
    city: 'Leicester',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Space Instrumentation', 'Genomics', 'Cardiovascular Research'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of St Andrews',
    domain: 'st-andrews.ac.uk',
    careerUrl: 'https://www.vacancies.st-andrews.ac.uk/',
    city: 'St Andrews',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Human-Computer Interaction', 'Photonics', 'Marine Biology'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of York',
    domain: 'york.ac.uk',
    careerUrl: 'https://jobs.york.ac.uk/',
    city: 'York',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Assuring Autonomy & AI Safety', 'Quantum Communications', 'Structural Biology'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Dundee',
    domain: 'dundee.ac.uk',
    careerUrl: 'https://www.dundee.ac.uk/jobs',
    city: 'Dundee',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Drug Discovery & Life Sciences', 'Medical Imaging', 'Forensic Computing'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Kent',
    domain: 'kent.ac.uk',
    careerUrl: 'https://jobs.kent.ac.uk/',
    city: 'Canterbury',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['Cybersecurity', 'Applied Optics', 'Biosciences'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Surrey',
    domain: 'surrey.ac.uk',
    careerUrl: 'https://jobs.surrey.ac.uk/',
    city: 'Guildford',
    country: 'United Kingdom',
    euMember: false,
    countryCode: 'UK',
    focusAreas: ['5G/6G Wireless Systems', 'Vision, Speech & Signal Processing', 'Space Engineering'],
    roles: ['postdoc', 'lecturer', 'phd']
  },
  {
    institution: 'University of Bern',
    domain: 'unibe.ch',
    careerUrl: 'https://www.unibe.ch/university/jobs/index_eng.html',
    city: 'Bern',
    country: 'Switzerland',
    euMember: false,
    countryCode: 'CH',
    focusAreas: ['Space & Planetary Sciences', 'Climate Modeling', 'Biomedical Engineering'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'University of Strasbourg',
    domain: 'unistra.fr',
    careerUrl: 'https://www.unistra.fr/universite/travailler-a-luniversite',
    city: 'Strasbourg',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Supramolecular Chemistry', 'Quantum Physics', 'Bioinformatics'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Montpellier',
    domain: 'umontpellier.fr',
    careerUrl: 'https://www.umontpellier.fr/universite/travailler-a-lum',
    city: 'Montpellier',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Robotics & Microelectronics', 'Ecology & Agriculture', 'Data Science'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Bordeaux',
    domain: 'u-bordeaux.fr',
    careerUrl: 'https://www.u-bordeaux.fr/en/about-us/work-with-us',
    city: 'Bordeaux',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Computational Neuroscience', 'Photonics & Laser Systems', 'Materials Science'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Lorraine',
    domain: 'univ-lorraine.fr',
    careerUrl: 'https://www.univ-lorraine.fr/travailler-a-luniversite-de-lorraine/',
    city: 'Nancy',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Natural Language Processing', 'Formal Methods', 'Materials Engineering'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Lille',
    domain: 'univ-lille.fr',
    careerUrl: 'https://www.univ-lille.fr/universite/travailler-a-luniversite',
    city: 'Lille',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Software Engineering', 'Machine Learning', 'Health Sciences'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Rennes',
    domain: 'univ-rennes.fr',
    careerUrl: 'https://www.univ-rennes.fr/travailler-luniversite-de-rennes',
    city: 'Rennes',
    country: 'France',
    euMember: true,
    countryCode: 'FR',
    focusAreas: ['Cybersecurity', 'Computer Vision', 'Digital Health'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'Leipzig University',
    domain: 'uni-leipzig.de',
    careerUrl: 'https://www.uni-leipzig.de/en/university/working-at-leipzig-university/job-offers',
    city: 'Leipzig',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Scalable Data Analytics & AI', 'Biodiversity', 'Biomedical Sciences'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Würzburg',
    domain: 'uni-wuerzburg.de',
    careerUrl: 'https://www.uni-wuerzburg.de/en/career/vacancies/',
    city: 'Wuerzburg',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Topological Quantum Physics', 'Aerospace Informatics', 'Molecular Life Sciences'],
    roles: ['postdoc', 'phd', 'assistant professor']
  },
  {
    institution: 'University of Duisburg-Essen',
    domain: 'uni-due.de',
    careerUrl: 'https://www.uni-due.de/karriere/en/',
    city: 'Duisburg',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Nanotechnology', 'Empirical Educational Research', 'Distributed Systems'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Marburg',
    domain: 'uni-marburg.de',
    careerUrl: 'https://www.uni-marburg.de/en/university/administration/careers',
    city: 'Marburg',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Microbiology', 'AI & Data Science', 'Quantum Materials'],
    roles: ['postdoc', 'phd', 'lecturer']
  },
  {
    institution: 'University of Potsdam',
    domain: 'uni-potsdam.de',
    careerUrl: 'https://www.uni-potsdam.de/en/jobs/',
    city: 'Potsdam',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Data Science & Digital Engineering', 'Earth System Sciences', 'Cognitive Science'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Bayreuth',
    domain: 'uni-bayreuth.de',
    careerUrl: 'https://www.uni-bayreuth.de/en/university/work-at-the-university',
    city: 'Bayreuth',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Polymer & Colloid Science', 'Energy Storage', 'Applied Computer Science'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'Justus Liebig University Giessen',
    domain: 'uni-giessen.de',
    careerUrl: 'https://www.uni-giessen.de/en/org/admin/dez/c/vacancies',
    city: 'Giessen',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Biomedical Informatics', 'Physics of Materials', 'Agricultural Sciences'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Martin Luther University Halle-Wittenberg',
    domain: 'uni-halle.de',
    careerUrl: 'https://www.verwaltung.uni-halle.de/dezern3/Ausschr/',
    city: 'Halle',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Nanostructured Materials', 'Plant Biochemistry', 'Computational Physics'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Friedrich Schiller University Jena',
    domain: 'uni-jena.de',
    careerUrl: 'https://www.uni-jena.de/en/jobs',
    city: 'Jena',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Optics & Photonics', 'Microbiome Research', 'AI & Bioinformatics'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Konstanz',
    domain: 'uni-konstanz.de',
    careerUrl: 'https://www.uni-konstanz.de/en/university/working-at-the-university/',
    city: 'Konstanz',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Collective Behaviour', 'Visual Analytics', 'Chemical Biology'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'University of Regensburg',
    domain: 'uni-regensburg.de',
    careerUrl: 'https://www.uni-regensburg.de/universitaet/stellenausschreibungen/',
    city: 'Regensburg',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Condensed Matter Physics', 'Biomedicine', 'Computational Linguistics'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'Ulm University',
    domain: 'uni-ulm.de',
    careerUrl: 'https://www.uni-ulm.de/en/jobs/',
    city: 'Ulm',
    country: 'Germany',
    euMember: true,
    countryCode: 'DE',
    focusAreas: ['Quantum Technologies', 'Electrochemistry & Batteries', 'Automated Driving'],
    roles: ['postdoc', 'phd', 'research scientist']
  },
  {
    institution: 'University of Naples Federico II',
    domain: 'unina.it',
    careerUrl: 'https://www.unina.it/en_GB/ateneo/concorsi',
    city: 'Naples',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Aerospace Engineering', 'Computational Sciences', 'Biotechnology'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'University of Pisa',
    domain: 'unipi.it',
    careerUrl: 'https://www.unipi.it/index.php/concorsi-selezioni-e-bandi',
    city: 'Pisa',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Computer Science & AI', 'Robotics', 'Astrophysics'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Florence',
    domain: 'unifi.it',
    careerUrl: 'https://www.unifi.it/cmpro-v-p-2407.html',
    city: 'Florence',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Quantum Optics', 'Computational Biology', 'Robotics'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Bari Aldo Moro',
    domain: 'uniba.it',
    careerUrl: 'https://reclutamento.ict.uniba.it/',
    city: 'Bari',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Particle Physics', 'Bioinformatics', 'Environmental Engineering'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Catania',
    domain: 'unict.it',
    careerUrl: 'https://www.unict.it/it/bandi-di-concorso',
    city: 'Catania',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Microelectronics', 'Nuclear Physics', 'Computer Vision'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Genoa',
    domain: 'unige.it',
    careerUrl: 'https://unige.it/concorsi',
    city: 'Genoa',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Marine Robotics', 'Machine Learning', 'Bioengineering'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Pavia',
    domain: 'unipv.it',
    careerUrl: 'https://portale.unipv.it/it/ateneo/lavora-con-noi',
    city: 'Pavia',
    country: 'Italy',
    euMember: true,
    countryCode: 'IT',
    focusAreas: ['Microelectronics', 'Earthquake Engineering', 'Translational Medicine'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Granada',
    domain: 'ugr.es',
    careerUrl: 'https://investigacion.ugr.es/recursos-humanos',
    city: 'Granada',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Artificial Intelligence & Soft Computing', 'Data Science', 'Biomedicine'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Navarra',
    domain: 'unav.edu',
    careerUrl: 'https://www.unav.edu/en/web/work-with-us',
    city: 'Pamplona',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Immunotherapy & Oncology', 'Data Analytics', 'Bioengineering'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Seville',
    domain: 'us.es',
    careerUrl: 'https://investigacion.us.es/convocatorias',
    city: 'Seville',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Aerospace & Robotics', 'Signal Processing', 'Renewable Energy'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Zaragoza',
    domain: 'unizar.es',
    careerUrl: 'https://empleo.unizar.es/',
    city: 'Zaragoza',
    country: 'Spain',
    euMember: true,
    countryCode: 'ES',
    focusAreas: ['Robotics & Computer Vision', 'Nanotechnology', 'Biocomputation'],
    roles: ['postdoc', 'phd']
  },
  {
    institution: 'University of Liège',
    domain: 'uliege.be',
    careerUrl: 'https://my.uliege.be/portail/go_to.do?id=4459',
    city: 'Liege',
    country: 'Belgium',
    euMember: true,
    countryCode: 'BE',
    focusAreas: ['Astrophysics & Exoplanets', 'Aerospace Engineering', 'Deep Learning'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'University of Iceland',
    domain: 'hi.is',
    careerUrl: 'https://english.hi.is/vacancies',
    city: 'Reykjavik',
    country: 'Iceland',
    euMember: false,
    countryCode: 'IS',
    focusAreas: ['Geothermal Energy', 'Genomics & Earth Sciences', 'Nordic AI'],
    roles: ['postdoc', 'assistant professor', 'phd']
  },
  {
    institution: 'University of Belgrade',
    domain: 'bg.ac.rs',
    careerUrl: 'https://www.bg.ac.rs/en/research/',
    city: 'Belgrade',
    country: 'Serbia',
    euMember: false,
    countryCode: 'RS',
    focusAreas: ['Electrical Engineering & Computing', 'Physics', 'Biotechnology'],
    roles: ['postdoc', 'research scientist', 'phd']
  },
  {
    institution: 'The Oslo School of Architecture and Design (AHO)',
    domain: 'aho.no',
    careerUrl: 'https://www.aho.no/english/about/vacancies/',
    city: 'Oslo',
    country: 'Norway',
    euMember: false,
    countryCode: 'NO',
    focusAreas: ['Architecture & Urbanism', 'Industrial Design & AI', 'Landscape Architecture'],
    roles: ['phd', 'postdoc', 'assistant professor']
  }
];

/**
 * Lookup map of verified official European career portal URLs keyed by root domain.
 * Used to upgrade any matching CWUR record away from bare homepages.
 */
export const EU_OFFICIAL_CAREER_BY_DOMAIN: Record<string, { careerUrl: string; city: string; country: string }> =
  EU_UNIVERSITY_CAREERS.reduce<Record<string, { careerUrl: string; city: string; country: string }>>((acc, item) => {
    const cleanDomain = item.domain.toLowerCase().replace(/^www\./, '');
    acc[cleanDomain] = {
      careerUrl: item.careerUrl,
      city: item.city,
      country: item.country
    };
    return acc;
  }, {});

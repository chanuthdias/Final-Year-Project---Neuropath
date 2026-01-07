
export interface Subject {
  id: number;
  name: string;
  modules: string[];
}

export const SUBJECTS: Subject[] = [
  {
    id: 1,
    name: "Mathematics",
    modules: ["Basic Arithmetic", "Geometry Fundamentals", "Algebra Essentials", "Calculus Introduction", "Statistics and Probability", "Number Theory", "Linear Algebra", "Discrete Mathematics", "Mathematical Logic", "Advanced Calculus"]
  },
  {
    id: 2,
    name: "Physics",
    modules: ["Mechanics Basics", "Electricity and Magnetism", "Thermodynamics", "Waves and Optics", "Quantum Mechanics Intro", "Relativity Theory", "Nuclear Physics", "Astrophysics", "Fluid Dynamics", "Classical Physics Applications"]
  },
  {
    id: 3,
    name: "Chemistry",
    modules: ["Atomic Structure", "Chemical Bonds", "Organic Chemistry Basics", "Inorganic Chemistry", "Physical Chemistry", "Biochemistry Intro", "Analytical Chemistry", "Environmental Chemistry", "Materials Science", "Chemical Reactions"]
  },
  {
    id: 4,
    name: "Biology",
    modules: ["Cell Biology", "Genetics Basics", "Evolution Theory", "Human Anatomy", "Ecology", "Microbiology", "Botany", "Zoology", "Biotechnology", "Neuroscience Intro"]
  },
  {
    id: 5,
    name: "Earth Sciences",
    modules: ["Geology Fundamentals", "Meteorology", "Oceanography", "Environmental Science", "Climate Change", "Natural Disasters", "Soil Science", "Hydrology", "Paleontology", "Geophysics"]
  },
  {
    id: 6,
    name: "Computer Science",
    modules: ["Programming Basics", "Data Structures", "Algorithms", "Operating Systems", "Database Management", "Web Development", "Artificial Intelligence", "Cybersecurity", "Software Engineering", "Machine Learning"]
  },
  {
    id: 7,
    name: "Engineering",
    modules: ["Mechanical Engineering Basics", "Electrical Engineering", "Civil Engineering", "Chemical Engineering", "Aerospace Engineering", "Biomedical Engineering", "Materials Engineering", "Industrial Engineering", "Environmental Engineering", "Robotics"]
  },
  {
    id: 8,
    name: "Medicine and Health",
    modules: ["Human Physiology", "Nutrition Basics", "Disease Pathology", "First Aid", "Mental Health", "Pharmacology", "Public Health", "Fitness and Wellness", "Medical Ethics", "Epidemiology"]
  },
  {
    id: 9,
    name: "History",
    modules: ["Ancient Civilizations", "Medieval History", "Renaissance and Enlightenment", "Modern World History", "American History", "European History", "Asian History", "African History", "World Wars", "Cultural History"]
  },
  {
    id: 10,
    name: "Geography",
    modules: ["Physical Geography", "Human Geography", "Cartography", "Regional Studies", "Urban Geography", "Economic Geography", "Political Geography", "Environmental Geography", "Cultural Geography", "Geopolitics"]
  },
  {
    id: 11,
    name: "Economics",
    modules: ["Microeconomics Basics", "Macroeconomics", "International Trade", "Behavioral Economics", "Development Economics", "Financial Markets", "Public Finance", "Economic History", "Labor Economics", "Environmental Economics"]
  },
  {
    id: 12,
    name: "Psychology",
    modules: ["Introduction to Psychology", "Cognitive Psychology", "Developmental Psychology", "Social Psychology", "Abnormal Psychology", "Personality Theory", "Behavioral Neuroscience", "Positive Psychology", "Industrial Psychology", "Counseling Basics"]
  },
  {
    id: 13,
    name: "Philosophy",
    modules: ["Ancient Philosophy", "Ethics", "Logic", "Metaphysics", "Epistemology", "Political Philosophy", "Existentialism", "Eastern Philosophy", "Philosophy of Science", "Aesthetics"]
  },
  {
    id: 14,
    name: "Literature",
    modules: ["Classical Literature", "Shakespeare Studies", "Modern Novels", "Poetry Analysis", "World Literature", "American Literature", "British Literature", "Literary Theory", "Creative Writing", "Genre Studies"]
  },
  {
    id: 15,
    name: "Languages",
    modules: ["Grammar Basics", "Vocabulary Building", "Conversation Practice", "Reading Comprehension", "Writing Skills", "Listening Skills", "Cultural Immersion", "Advanced Syntax", "Translation", "Linguistics Intro"]
  },
  {
    id: 16,
    name: "Arts",
    modules: ["Drawing Fundamentals", "Painting Techniques", "Sculpture", "Digital Art", "Art History", "Music Theory", "Performing Arts", "Photography", "Film Studies", "Design Principles"]
  },
  {
    id: 17,
    name: "Music",
    modules: ["Music Notation", "Instrument Basics", "Music Theory", "Composition", "Music History", "Performance Skills", "Genre Exploration", "Sound Engineering", "Music Therapy", "World Music"]
  },
  {
    id: 18,
    name: "Physical Education",
    modules: ["Fitness Training", "Sports Rules", "Nutrition for Athletes", "Injury Prevention", "Team Sports", "Individual Sports", "Yoga and Mindfulness", "Strength Conditioning", "Endurance Training", "Sports Psychology"]
  },
  {
    id: 19,
    name: "Business",
    modules: ["Entrepreneurship Basics", "Marketing Principles", "Accounting Fundamentals", "Management Theory", "Finance Basics", "Operations Management", "Business Ethics", "Strategic Planning", "International Business", "Leadership Skills"]
  },
  {
    id: 20,
    name: "Law",
    modules: ["Legal Systems Intro", "Contract Law", "Criminal Law", "Constitutional Law", "Human Rights", "International Law", "Environmental Law", "Business Law", "Family Law", "Legal Ethics"]
  },
  {
    id: 21,
    name: "Religion & Theology",
    modules: ["World Religions Overview", "Biblical Studies", "Eastern Religions", "Philosophy of Religion", "Religious History", "Ethics in Religion", "Comparative Theology", "Mythology", "Spiritual Practices", "Religious Texts Analysis"]
  },
  {
    id: 22,
    name: "Social Sciences",
    modules: ["Sociology Basics", "Anthropology", "Political Science", "Cultural Studies", "Gender Studies", "Race and Ethnicity", "Social Psychology", "Urban Studies", "Global Issues", "Research Methods"]
  },
  {
    id: 23,
    name: "Environmental Studies",
    modules: ["Sustainability Basics", "Climate Science", "Biodiversity", "Renewable Energy", "Environmental Policy", "Conservation Practices", "Pollution Control", "Ecology Applications", "Green Technology", "Environmental Ethics"]
  },
  {
    id: 24,
    name: "Personal Development",
    modules: ["Time Management", "Goal Setting", "Emotional Intelligence", "Communication Skills", "Critical Thinking", "Leadership", "Financial Literacy", "Health and Wellness", "Career Planning", "Lifelong Learning Strategies"]
  }
];

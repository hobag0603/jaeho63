const PROJECTS = [
  {
    id: "studio-01",
    path: "Academic/5-1",
    title: "Spatial Succession of Korean Traditional Architecture",
    subtitle: "2025 / Graduation Design",
    detailSubtitle: "Gyeongju Bomun Arts Complex",
    details: {
      "Project Type": "Academic (5-1) / Graduation Design",
      Duration: "2025",
      Site: "375 Sinpyeong-dong, Gyeongju-si, Gyeongsangbuk-do",
      Program: "Accommodation, Theater, Office, Exhibition",
      Role: "-",
      Tools: "SketchUp, Enscape, Photoshop"
    }
  },
  {
    id: "studio-02",
    path: "Academic/4-2",
    title: "Reclaiming Lost Residential Courtyards in the Public Realm",
    subtitle: "2024 / Renovation",
    details: {
      "Project Type": "Academic (4-2) / Renovation",
      Duration: "2024",
      Site: "Suseong-gu, Daegu",
      Program: "Community Center Renovation",
      Role: "-"
    }
  },
  {
    id: "studio-03",
    path: "Academic/3-2",
    title: "Daegu Gyeongbu Line Greening Simulation",
    subtitle: "2023 / Urban Design",
    details: {
      "Project Type": "Academic (3-2) / Urban Design",
      Duration: "2023",
      Site: "Daegu",
      Program: "Urban Park Masterplan",
      Role: "-"
    }
  },
  {
    id: "studio-04",
    path: "Academic/2-2",
    title: "Suseongmot Promenade Art Museum",
    subtitle: "2022 / Art Museum Design",
    details: {
      "Project Type": "Academic (2-2) / Art Museum Design",
      Duration: "2022",
      Site: "Suseongmot, Daegu",
      Program: "Art Museum",
      Role: "-"
    }
  },
  {
    id: "studio-05",
    path: "Academic/1-2",
    title: "jaeho('s)tudio",
    subtitle: "2019 / Personal Studio Design",
    details: {
      "Project Type": "Academic (1-2) / Personal Studio Design",
      Duration: "2019",
      Site: "-",
      Program: "Personal Studio",
      Role: "-"
    }
  },
  {
    id: "archive-01",
    path: "Archive/Pangrim Gumi Factory",
    title: "Pangrim Gumi Factory",
    subtitle: "2026 / Modern Architecture Archiving",
    details: {
      "Project Type": "Archive / Modern Architecture Archiving",
      Duration: "2026.04 — 2026.06",
      Site: "Gumi",
      Program: "Modern Architecture Archiving",
      Role: "-"
    }
  },
  {
    id: "archive-02",
    path: "Archive/Yukbuchon",
    title: "Yukbuchon",
    subtitle: "2024 / Modern Architecture Archiving",
    details: {
      "Project Type": "Archive / Modern Architecture Archiving",
      Duration: "2024.07 — 2024.08",
      Site: "Gyeongju",
      Program: "Modern Architecture Archiving",
      Role: "-"
    }
  },
  {
    id: "comp-04",
    path: "Competition/RGG",
    title: "NETWORK CONSTRUCTION",
    subtitle: "2026 / Urban Park Design",
    detailSubtitle: "Re-Gen Gorizia",
    details: {
      "Project Type": "Competition / TerraViva Competitions",
      Duration: "2026",
      Site: "-",
      Program: "Urban Park Design",
      Role: "-",
      Result: "Finalist"
    }
  },
  {
    id: "comp-03",
    path: "Competition/MSL",
    title: "GAUCHO DAY RETREAT",
    subtitle: "2025 / Renovation & Accommodation Design",
    detailSubtitle: "La Madreselva",
    details: {
      "Project Type": "Competition / TerraViva Competitions",
      Duration: "2025",
      Site: "-",
      Program: "Renovation & Accommodation Design",
      Role: "-"
    }
  },
  {
    id: "comp-02",
    path: "Competition/Gunsan",
    title: "Binhaewon Renovation",
    subtitle: "2025 / Renovation",
    details: {
      "Project Type": "Competition / Renovation",
      Duration: "2025",
      Site: "Gunsan",
      Program: "Renovation",
      Role: "-"
    }
  },
  {
    id: "comp-01",
    path: "Competition/DGID",
    title: "Green Smart School Remodeling",
    subtitle: "2024 / Interior Design",
    details: {
      "Project Type": "Competition / Interior Design",
      Duration: "2024",
      Site: "-",
      Program: "Interior Design",
      Role: "-"
    }
  },
  {
    id: "insight-20",
    path: "Insight/20",
    title: "Notes on Furniture",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "20"
  },
  {
    id: "insight-18",
    path: "Insight/18",
    title: "How Architecture Operates in the City",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "18"
  },
  {
    id: "insight-12",
    path: "Insight/12",
    title: "The Paradox of Communication",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "12"
  },
  {
    id: "insight-10",
    path: "Insight/10",
    title: "Is Ornament a Crime?",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "10"
  },
  {
    id: "insight-08",
    path: "Insight/08",
    title: "Less is more / Less, but better",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "08"
  },
  {
    id: "insight-06",
    path: "Insight/06",
    title: "朴朝Architecture",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "06"
  },
  {
    id: "insight-04",
    path: "Insight/04",
    title: "Le Corbusier and Mies van der Rohe",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "04"
  },
  {
    id: "insight-02",
    path: "Insight/02",
    title: "Did Enzo Mari's Open-Source Furniture Fail?",
    subtitle: "2026 / Concrete Baguette",
    detailSubtitle: "02"
  }
];

// AUTO-INSIGHT-IMAGES-START
const INSIGHT_IMAGES = {
  "insight-02": ["images/Insight/02/02.jpg", "images/Insight/02/03.jpg"],
  "insight-04": ["images/Insight/04/02.jpg", "images/Insight/04/03.jpg", "images/Insight/04/04.jpg"],
  "insight-06": ["images/Insight/06/02.jpg", "images/Insight/06/03.jpg"],
  "insight-08": ["images/Insight/08/02.jpg", "images/Insight/08/03.jpg", "images/Insight/08/04.jpg"],
  "insight-10": ["images/Insight/10/02.jpg", "images/Insight/10/03.jpg", "images/Insight/10/04.jpg"],
  "insight-12": ["images/Insight/12/02.jpg", "images/Insight/12/03.jpg", "images/Insight/12/04.jpg", "images/Insight/12/05.jpg"],
  "insight-18": ["images/Insight/18/02.jpg", "images/Insight/18/03.jpg", "images/Insight/18/04.jpg", "images/Insight/18/05.jpg", "images/Insight/18/06.jpg", "images/Insight/18/07.jpg"],
  "insight-20": ["images/Insight/20/02.jpg", "images/Insight/20/03.jpg", "images/Insight/20/04.jpg", "images/Insight/20/05.jpg"]
};
// AUTO-INSIGHT-IMAGES-END

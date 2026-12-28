// Source des projets et du parcours : https://steve-mettraux.ch/
// Les descriptions sont reformulées ; seuls les projets et liens publics sont repris.
export interface ProjectCard {
  name: string
  category: string
  description: string
  stack: string[]
  href?: string
}
export interface DetailEntry {
  title: string
  meta?: string
  description?: string
  tags?: string[]
}
export interface Section {
  id: string
  title: string
  subtitle: string
  text: string
  highlights?: string[]
  projects?: ProjectCard[]
  entries?: DetailEntry[]
}

export const projects: ProjectCard[] = [
  {
    name:'Web SDISJV',category:'Site institutionnel',
    description:'Création du site public du Service de Défense Incendie et Secours du Jura Vaudois, réunissant les informations du nouveau service après la fusion des deux SDIS.',
    stack:['Next.js','React','TypeScript','Directus','Figma'],href:'https://sdisjv.ch/',
  },
  {
    name:'Web Paris & Comtesse',category:'Développement full-stack',
    description:'Réalisation pour Redox Digital du site de Paris & Comtesse, entreprise spécialisée dans la construction métallique.',
    stack:['Next.js','React','TypeScript','Directus'],href:'https://paris-comtesse.ch/',
  },
  {
    name:'Grand Conseil de Genève',category:'Modernisation des outils parlementaires',
    description:'Évolution du logiciel de retranscription des débats, adaptation mobile de l’extranet des députés et développement d’un outil de gestion des documents d’élections judiciaires.',
    stack:['PHP','SQL','Vue.js','Quasar','UX/UI'],
  },
  {
    name:'Meccad · SmartPress',category:'Interface industrielle et systèmes embarqués',
    description:'Développement de l’interface et du middleware de contrôle de la SmartPress, ainsi que des fonctionnalités du standard logiciel Meccad.',
    stack:['C++','Python','Systèmes embarqués','UI/UX','CI/CD'],
  },
  {
    name:'Fait Maison',category:'UX/UI · Travail de Bachelor',
    description:'Recherche utilisateur, conception d’une cartographie web et développement d’extensions WordPress pour le label, en collaboration avec Antistatique.',
    stack:['UX','WordPress','ArcGIS Experience Builder','JavaScript'],
  },
  {
    name:'Paul Vaucher',category:'Data visualisation',
    description:'Tableaux de bord interactifs et rapports automatisés destinés au suivi des performances énergétiques des bâtiments.',
    stack:['Python','JavaScript','SQL','Data visualisation'],
  },
  {
    name:'Boat Ride',category:'Projet personnel · Web 3D',
    description:'Ce portfolio jouable explore le rendu en temps réel, les shaders, la simulation physique et l’interaction dans un petit archipel.',
    stack:['Three.js','React Three Fiber','TypeScript','GLSL','Zustand'],
  },
]

export const sections: Section[] = [
  {
    id:'island-1',title:'Projets',subtitle:'Le phare',
    text:'Des sites web publics aux applications métiers, en passant par le design d’interfaces et les expérimentations 3D. Voici quelques réalisations de mon parcours.',
    projects,
  },
  {
    id:'island-2',title:'À propos',subtitle:'Le port d’attache',
    text:'Je suis Steve Mettraux, développeur web full-stack et ingénieur des médias diplômé de la HEIG-VD. J’aime concevoir des expériences numériques intuitives, autant sur le plan technique que visuel. Engagé comme sergent-chef sapeur-pompier au SDISJV, je cultive aussi le travail d’équipe et la capacité à m’adapter.',
    highlights:['Développement web full-stack','Ingénierie des médias · HEIG-VD','UX/UI et prototypage','Curiosité, créativité et esprit d’équipe'],
  },
  {
    id:'island-3',title:'Laboratoire',subtitle:'L’observatoire',
    text:'Le monde que tu explores fait partie du portfolio. Boat Ride est un projet personnel pour approfondir le web 3D, la physique de navigation et le rendu en temps réel.',
    highlights:['Simulation physique à pas fixe et rendu interpolé','Flottabilité et vagues synchronisées','Shader d’eau, sillage et textures procédurales','React Three Fiber · Three.js · GLSL'],
  },
  {
    id:'island-4',title:'Compétences',subtitle:'L’atelier',
    text:'Des outils que j’utilise à la fois pour les applications métiers, le frontend et les projets créatifs.',
    entries:[
      {title:'Frontend',tags:['JavaScript','TypeScript','Vue','React','PWA','WebSockets','CSS','Sass','Tailwind']},
      {title:'Backend & données',tags:['PHP','Laravel','Node.js','Next.js','C#','Python','SQL','MongoDB','CouchDB']},
      {title:'Outils & méthodes',tags:['Git','CI/CD','DevOps','Agile','SEO/SEA','Design Thinking']},
      {title:'UX/UI',tags:['Figma','Adobe','Design Systems','Prototypage','Wireframes','Recherche utilisateur','Accessibilité · notions WCAG']},
    ],
  },
  {
    id:'island-5',title:'Parcours',subtitle:'L’escale',
    text:'Un parcours à la croisée de l’ingénierie des médias, du développement, de l’administration publique et des systèmes embarqués.',
    entries:[
      {title:'Analyste IT · Grand Conseil de Genève',meta:'Février 2023 – aujourd’hui',description:'Modernisation d’applications parlementaires, outils internes et interfaces adaptées aux députés.'},
      {title:'Sergent-chef sapeur-pompier & développeur web · SDISJV',meta:'Janvier 2018 – aujourd’hui',description:'Engagement opérationnel ; contribution aux outils numériques du service.'},
      {title:'Ingénieur médias & systèmes embarqués · Meccad',meta:'Janvier 2024 – août 2025',description:'Interfaces web industrielles et développement logiciel pour des systèmes embarqués.'},
      {title:'Data Analyst · Paul Vaucher',meta:'Août 2023 – janvier 2024',description:'Analyse et visualisation des données énergétiques.'},
      {title:'Stagiaire UX/UI · Antistatique',meta:'Mai – août 2022',description:'Travail de Bachelor pour Fait Maison : recherche utilisateur, cartographie et intégration web.'},
      {title:'Bachelor en ingénierie des médias · HEIG-VD',meta:'2019 – 2022',description:'Design, développement web, communication digitale et gestion de projet.'},
    ],
  },
]

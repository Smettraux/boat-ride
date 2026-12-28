// The island contents are data, not embedded in the 3D scene.
// Add confirmed CV entries, project links and a public contact method here.
export interface Section {
  id: string
  title: string
  subtitle: string
  text: string
  highlights: string[]
}
export const sections: Section[] = [
  { id:'island-1', title:'Projets', subtitle:'Le portfolio',
    text:'Boat Ride est un projet personnel de développement web 3D. Un petit monde navigable pour expérimenter la physique, les shaders et une interface interactive.',
    highlights:['Boat Ride · jeu web 3D', 'Expérience navigable en temps réel', 'Interface et moteur développés en TypeScript'] },
  { id:'island-2', title:'À propos', subtitle:'Le port d’attache',
    text:'Je suis Steve Mettraux. Ce carnet de bord interactif est une façon de présenter mon travail et ma curiosité pour le développement web.',
    highlights:['Développement web', 'Projets personnels', 'Apprentissage et expérimentation'] },
  { id:'island-3', title:'Laboratoire', subtitle:'L’observatoire',
    text:'Le monde que tu explores fait partie du portfolio : il combine un rendu Three.js, des shaders GLSL et une simulation indépendante du nombre d’images par seconde.',
    highlights:['Physique à pas fixe', 'Flottabilité et vagues synchronisées', 'Shader d’eau et textures procédurales'] },
  { id:'island-4', title:'Compétences', subtitle:'L’atelier',
    text:'Les technologies utilisées pour construire cette expérience.',
    highlights:['React · TypeScript', 'Three.js · React Three Fiber', 'GLSL · Zustand · Vite'] },
  { id:'island-5', title:'Carnet de bord', subtitle:'L’escale',
    text:'Explore les îles à ton rythme, ou ouvre directement les fiches du portfolio. La pêche est un mini-jeu facultatif.',
    highlights:['Navigation au clavier ou à la souris', 'E près d’une île pour lire sa fiche', 'Les sections restent accessibles depuis le menu'] },
]

# 🚤 Boat Ride

## 🇫🇷 Français

### À propos

**Boat Ride** est un petit site web interactif de type jeu, inspiré par le travail de [Bruno Simon](https://bruno-simon.com/), créé pour approfondir mes connaissances en développement web et découvrir **Three.js**, la **physique 3D** et d'autres concepts avancés.

Le but est de piloter un bateau sur un plan d'eau en vue légèrement inclinée (45°), de naviguer entre des îles et des bouées, et de pêcher des objectifs dispersés dans l'environnement.

Ce projet est **en cours de développement** et évoluera au fil du temps. Il s'agit d'un projet personnel pour m'améliorer en tant que développeur et expérimenter avec des technologies modernes.

### Objectifs d'apprentissage

- Maîtriser **React Three Fiber** (wrapper React pour Three.js)
- Comprendre les **shaders GLSL** (notamment pour l'eau stylisée)
- Implémenter une **physique custom** fluide et sans jitter
- Créer des **systèmes de collision** réalistes
- Gérer l'**état global** avec Zustand
- Optimiser les **performances 3D** en temps réel

---

## 🇬🇧 English

### About

**Boat Ride** is a small interactive game-like website, inspired by [Bruno Simon](https://bruno-simon.com/)'s work, created to expand my knowledge of web development and discover **Three.js**, **3D physics**, and other advanced concepts.

The goal is to pilot a boat on a water plane with a slightly tilted view (45°), navigate between islands and buoys, and fish for objectives scattered throughout the environment.

This project is **work in progress** and will evolve over time. It's a personal side project to help me become a better developer and experiment with modern technologies.

### Learning Goals

- Master **React Three Fiber** (React wrapper for Three.js)
- Understand **GLSL shaders** (especially for stylized water)
- Implement smooth, jitter-free **custom physics**
- Create realistic **collision systems**
- Manage **global state** with Zustand
- Optimize **real-time 3D performance**

---

## 🛠️ Technical Stack

- **Vite** - Fast build tool
- **React 18** + **TypeScript** - Modern React with type safety
- **React Three Fiber** - Declarative Three.js in React
- **@react-three/drei** - Useful helpers for R3F
- **Zustand** - Lightweight state management
- **Three.js** - 3D rendering engine
- **GLSL** - Custom shaders for water effects

## ✨ Features

- 🚤 **Boat Controls** - WASD/Arrow keys for movement
- ⚡ **Boost** - Hold Shift for speed boost
- 🦘 **Jump** - Press Space to jump
- 🎣 **Fishing Mini-Game** - Click to fish when near objectives
- 🏝️ **Islands** - Solid obstacles that stop the boat
- 🎯 **Buoys** - Anchored markers that wobble when hit
- 🌊 **Wind Waker Style Water** - Simplified cel-shaded ocean
- 📷 **Smooth Camera** - Delta-time based follow system

## 🚀 Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

## 🎮 Controls

| Key | Action |
|-----|--------|
| **W / ↑** | Move forward |
| **S / ↓** | Move backward |
| **A / ←** | Turn left |
| **D / →** | Turn right |
| **Shift** | Boost |
| **Space** | Jump |
| **Left Click** | Fish (when near objective) |

## 🏗️ Architecture

```
src/
├── components/          # React components
│   ├── Boat.tsx        # Player-controlled boat with physics
│   ├── Water.tsx       # Animated water shader
│   ├── Buoy.tsx        # Wobbling buoy with spring physics
│   ├── Island.tsx      # Solid obstacle with palm trees
│   ├── CameraController.tsx  # Smooth camera follow
│   ├── FishingGame.tsx # Mini-game for catching fish
│   └── ...
├── store/              # State management
│   └── gameStore.ts    # Zustand store (score, fish, obstacles)
└── App.tsx             # Main application
```

## 📝 License

This is a personal learning project. Feel free to explore the code for educational purposes.

---

Made with ❤️ while learning Three.js


### Static deployment

Build with Node.js 24: `npm ci --ignore-scripts`, `npm test`, then `npm run build`. The output uses relative asset URLs and can be served at a directory such as `/demo/boat-ride/`.

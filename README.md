# AIOS Dashboard 🌐

A high-performance, enterprise-grade SaaS landing page built for the Frontend Battle. This interface merges fluid micro-interactions with a highly optimized 3D neural graph, demonstrating advanced state management, responsive architecture, and complex DOM animations.

**🔗 [Live Demo on Vercel](https://aios-dashboard-pied.vercel.app/)**
![Demo](image.png)

---

## ✨ Key Features

*   **Interactive 3D Hero:** A custom, monochrome neural graph built with `react-three-fiber`. Utilizes `InstancedMesh` for rendering hundreds of nodes and pulse signals at a locked 60FPS. Features subtle mouse-parallax tracking.
*   **Zero-Re-render Pricing Matrix:** A highly optimized pricing tier component. Uses React `useRef` and direct DOM mutation to handle complex currency and billing-cycle toggles, complete with sliding animations, without triggering costly React re-renders.
*   **Responsive Bento-to-Accordion:** A complex CSS Grid bento layout on desktop that seamlessly transforms into a Web Animations API (WAAPI) powered accordion on mobile, ensuring perfect UX across all breakpoints.
*   **Scroll-Reveal Choreography:** Custom `IntersectionObserver` hooks trigger cascading fade-and-slide entrances for components as they enter the viewport.

## 🛠️ Tech Stack

*   **Framework:** [Next.js](https://nextjs.org/) / React
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **3D Rendering:** [Three.js](https://threejs.org/), [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber/getting-started/introduction), [@react-three/drei](https://github.com/pmndrs/drei)
*   **Animations:** Web Animations API (WAAPI), Native CSS Transitions (Zero heavy libraries like Framer Motion)

## 🚀 Getting Started

To run this project locally:

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/CodeWizard-Anish/aios-dashboard.git](https://github.com/CodeWizard-Anish/aios-dashboard.git)
   Navigate to the directory:

```Bash
cd aios-dashboard
Install dependencies:

```Bash
npm install
Start the development server:

```Bash
npm run dev
Open http://localhost:3000 with your browser to see the result.

##🚢 Deployment
This project is optimized for deployment on Vercel. Because the 3D assets are generated procedurally via code rather than loaded from external files, the build time is incredibly fast and requires no complex static asset management.

**👨‍💻 Author
Built by Anish (CodeWizard-Anish) for the Frontend Battle.
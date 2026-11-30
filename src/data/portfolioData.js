import BRXLabz from "../assets/BRX-Labz.png";
import Softwater from "../assets/Softwater.png";
import portfolio from "../assets/portfolio.png";
import resumind from "../assets/resumind.png";
import xora from "../assets/zora.png";
import apple from "../assets/apple.png";
import solanawallet from "../assets/Solana Wallet Services.jpg";
import securechat from "../assets/securechat.png";
import twitterdapp from "../assets/twitterdapp.png";
import orcstake from "../assets/orcstake.png";
import StockSense from "../assets/StockSense.png";
import OpenX402 from "../assets/Openx4O2.png";
import ExpenseIQ from "../assets/ExpenseIQ.png";
import OnchainAgent from "../assets/Onchain.png";
import KnorvexImg from "../assets/knorvex.png";
import Verido from "../assets/verido.png";

export const roles = [
  {
    company: "HackingFlix",
    role: "Full Stack Developer",
    date: "May 2026 — Present",
    logo: "HF",
    description:
      "I’m building a cybersecurity learning platform from the ground up, with a capture-the-flag engine, a browser terminal, and cloud labs for 10,000+ learners.",
  },
  {
    company: "Optimus Technology Consulting",
    role: "Founding Engineer",
    date: "March 2026 — Present",
    logo: "HF",
    description:
      "I work with founders who are IIT alumni to build AI and Web3 tools and support audits for businesses.",
  },
  {
    company: "Onchain City",
    role: "AI + Web3 Intern",
    date: "March 2026 — April 2026",
    logo: "OC",
    description:
      "I worked with the core product team to build AI agents for visa processing and eSIM management.",
  },
  {
    company: "BRX Labz",
    role: "Founder & Full Stack Engineer",
    date: "Nov 2025 — Present",
    logo: "BRX",
    description:
      "I started BRX Labz to take ideas from sketch to launch. I handle the design, architecture, development, and deployment.",
  }
];

export const studies = [
  {
    school: "Dr. Virendra Swaroop Institute of Computer Studies",
    course: "Bachelor's degree, Computer Science",
    date: "Jul 2024 — Present",
    logo: "Dr. VSICS",
    grade: "8.0 (till 3rd Sem)",
    description: "I also took part in presentations and public speaking.",
  },
  {
    school: "N.L. Memorial Public School",
    course: "Intermediate",
    date: "Apr 2023 — Feb 2024",
    logo: "NLMPS",
    grade: "87%",
    description: "This is where I built a foundation in analytical thinking.",
  },
];

export const projects = [
  {
    id: "Knorvex",
    title: "Knorvex",
    role: "Full Stack Developer",
    description:
      "Trade skills with other learners in India using AI matching and SkillCoins. Teach what you know and learn something new without paying cash. Built for DevQBX Arena.",
    stack: [
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "MongoDB",
      "Socket.io",
      "Groq AI",
      "Redis",
      "BullMQ",
      "Cloudinary",
    ],
    gradient: "from-violet-500 to-indigo-600",
    bgColor: "#0d0a1a",
    img: KnorvexImg,
    live: "https://knorvex-ai.vercel.app/",
    github: "https://github.com/Shivamsinghmer/knorvex",
  },
  {
    id: "Verido",
    title: "Verido",
    role: "Full Stack Developer",
    description:
      "Verido builds AI agents, data pipelines, and software with AI built in. Its process goes from audit to design to launch in 42 days.",
    stack: [
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "Vercel",
      "Motion React",
    ],
    gradient: "from-indigo-600 to-teal-500",
    bgColor: "#0a0f1e",
    img: Verido,
    live: "https://verido.co",
    github: "https://github.com/Shivamsinghmer/42works",
  },
  {
    id: "BRX Labz",
    title: "BRX Labz",
    role: "Full Stack Developer",
    description:
      "A site for my dev agency, built to load quickly and make it easy to see what we do.",
    stack: [
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "Vercel",
      "GSAP",
      "Motion React",
    ],
    gradient: "from-blue-500 to-indigo-500",
    bgColor: "#222",
    img: BRXLabz,
    live: "https://brxlabz.vercel.app/",
    github: "https://github.com/Shivamsinghmer/BRX-Labz",
  },

  {
    id: "StockSense",
    title: "StockSense",
    role: "AI Dashboard",
    description:
      "An AI dashboard for institutional stock analysis that pulls in live market data through n8n webhooks.",
    stack: ["Next.js", "Tailwind CSS", "Lucide React", "axios", "n8n"],
    gradient: "from-emerald-500 to-teal-500",
    bgColor: "#0f1a14",
    img: StockSense,
    live: "https://stockanalyser-ivory.vercel.app/",
    github: "https://github.com/Shivamsinghmer/stockanalyser",
  },
  {
    id: "Open-x402",
    title: "Open-x402",
    role: "AI Agent + Web3",
    description:
      "Spend 0.001 test ETH on Sepolia to get GPT-powered advice on how to reduce gas costs.",
    stack: [
      "React",
      "Tailwind CSS",
      "Express",
      "Node.js",
      "Ethereum",
      "Sepolia",
    ],
    gradient: "from-violet-500 to-purple-600",
    bgColor: "#120f1a",
    img: OpenX402,
    live: "https://x402-ai-agent.vercel.app/",
    github: "https://github.com/Shivamsinghmer/x402-Ai-Agent",
  },
  {
    id: "ExpenseIQ",
    title: "ExpenseIQ",
    role: "Mobile App",
    description:
      "Track what you spend and ask a Gemini-powered assistant questions about it. Available on Google Play.",
    stack: [
      "Expo",
      "React Native",
      "Node.js",
      "Clerk",
      "NeonDB",
      "Gemini API",
    ],
    gradient: "from-orange-400 to-rose-500",
    bgColor: "#1a0f0a",
    img: ExpenseIQ,
    live: "https://play.google.com/store/apps/details?id=com.expenseiq.app",
    github: "https://github.com/Shivamsinghmer/ExpenseIQ",
  },
  {
    id: "OnchainAgent",
    title: "OnchainAgent",
    role: "AI + Web3 Agent",
    description:
      "An AI travel assistant for visa processing and finding an eSIM for your destination.",
    stack: ["React", "Tailwind CSS", "Node.js", "MCP Server"],
    gradient: "from-cyan-400 to-blue-500",
    bgColor: "#0a0f1a",
    img: OnchainAgent,
    live: "https://onchain-visa-agent.vercel.app/",
    github: "https://github.com/Shivamsinghmer/onchain-visa-agent",
  },

  {
    id: "OrcStake",
    title: "OrcStake",
    role: "Full Stack Web3 Developer",
    description: "Real-time private chat application using WebSockets.",
    stack: [
      "Next.js",
      "Tailwind CSS",
      "Wagmi",
      "Viem",
      "Ethereum",
      "Node.js",
      "Vercel",
      "GSAP",
      "Motion React",
    ],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#111111",
    img: orcstake,
    live: "https://orcstake.vercel.app/",
    github: "https://github.com/Shivamsinghmer/erc20-staking-contract-frontend",
  },
  {
    id: "Softwater Technologies",
    title: "Softwater Technologies",
    role: "Full Stack Developer",
    description: "A website that gives a water treatment company a clear place to explain its services.",
    stack: [
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "Vercel",
      "GSAP",
      "Motion React",
    ],
    gradient: "from-blue-500 to-indigo-500",
    bgColor: "#ACD6F1",
    img: Softwater,
    live: "https://softwatertech.in",
    github: null,
  },

  {
    id: "3d Portfolio",
    title: "3D Portfolio",
    role: "Frontend Developer",
    description: "An earlier version of my portfolio that uses interactive 3D to show my work.",
    stack: [
      "React",
      "Three.js",
      "Tailwind CSS",
      "Node.js",
      "Vercel",
      "GSAP",
      "Motion React",
    ],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#000000",
    img: portfolio,
    live: "https://shivamsinghmer.vercel.app/",
    github: "https://github.com/Shivamsinghmer/Portfolio-main",
  },

  {
    id: "SecureChat",
    title: "SecureChat",
    role: "Full Stack Developer",
    description: "A private chat app that delivers messages in real time over WebSockets.",
    stack: [
      "React",
      "Node.js",
      "Socket.io",
      "Tailwind CSS",
      "Vercel",
      "GSAP",
      "Motion React",
    ],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#111111",
    img: securechat,
    live: "https://securechat-zeta.vercel.app/",
    github: "https://github.com/Shivamsinghmer/Websocket-SecureChat",
  },

  {
    id: "Apple Landing Page",
    title: "Apple Landing Page",
    role: "Frontend Developer",
    description: "An Apple-inspired product page where I experimented with scroll animation.",
    stack: ["React", "Tailwind CSS", "GSAP", "Motion React", "Three.js"],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#111111",
    img: apple,
    live: "https://iphone15propage.netlify.app/",
    github: "https://github.com/Shivamsinghmer/Apple_Website",
  },

  {
    id: "Xora",
    title: "Xora",
    role: "Frontend Developer",
    description: "A SaaS landing page built around a clear layout and a simple product story.",
    stack: ["React", "Tailwind CSS", "GSAP"],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#301934",
    img: xora,
    live: "https://xoraweb.netlify.app/",
    github: "https://github.com/Shivamsinghmer/xora-main",
  },

  {
    id: "Resumind",
    title: "Resumind",
    role: "Full Stack Developer",
    description: "An app that uses AI to review résumés.",
    stack: ["React", "Node.js", "Gemini API", "Tailwind CSS", "Vercel", "GSAP"],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#EBC",
    img: resumind,
    live: "https://ai-resume-analyzer-pied-nine.vercel.app/",
    github: "https://github.com/Shivamsinghmer/ai-ResumeAnalyzer",
  },

  {
    id: "Solana Wallet Services",
    title: "Solana Wallet Services",
    role: "Full Stack Web3 Developer",
    description: "An online toolkit for working with Solana wallets.",
    stack: ["React", "Web3.js", "Tailwind CSS", "Vercel", "GSAP", "Solana"],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#301934",
    img: solanawallet,
    live: null,
    github: "https://github.com/Shivamsinghmer/week-14-solana-services-wallet",
  },

  {
    id: "Twitter Dapp",
    title: "Twitter Dapp",
    role: "Full Stack Web3 Developer",
    description: "An experiment in what a Twitter-style social feed looks like on a decentralized app.",
    stack: ["React", "Web3.js", "Tailwind CSS", "Vercel", "GSAP", "Ethereum"],
    gradient: "from-zinc-600 to-stone-600",
    bgColor: "#002137",
    img: twitterdapp,
    live: "https://twitterdapp.netlify.app/",
    github: "https://github.com/Shivamsinghmer/Twitter-Dapp",
  },
];

export const techStack = [
  { name: "JavaScript", icon: "/tech/javascript.svg", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
  { name: "TypeScript", icon: "/tech/typescript.svg", url: "https://www.typescriptlang.org" },
  { name: "React", icon: "/tech/react.svg", url: "https://react.dev" },
  { name: "Next.js", icon: "/tech/nextjs.svg", url: "https://nextjs.org", invertDark: true },
  { name: "React Native", icon: "/tech/react.svg", url: "https://reactnative.dev" },
  { name: "Expo", icon: "/tech/expo.svg", url: "https://expo.dev", invertDark: true },
  { name: "HTML", icon: "/tech/html5.svg", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
  { name: "CSS", icon: "/tech/css3.svg", url: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
  { name: "Tailwind CSS", icon: "/tech/tailwindcss.svg", url: "https://tailwindcss.com" },
  { name: "Shadcn UI", icon: "/tech/shadcn.svg", url: "https://ui.shadcn.com", invertDark: true },
  { name: "Zustand", icon: "/tech/zustand.svg", url: "https://zustand.docs.pmnd.rs" },
  { name: "Redux", icon: "/tech/redux.svg", url: "https://redux.js.org" },
  { name: "GSAP", icon: "/tech/gsap.svg", url: "https://gsap.com" },
  { name: "Motion React", icon: "/tech/motion.svg", url: "https://motion.dev", invertDark: true },
  { name: "Three.js", icon: "/tech/threejs.svg", url: "https://threejs.org", invertDark: true },
  { name: "Figma", icon: "/tech/figma.svg", url: "https://www.figma.com" },
  { name: "Node.js", icon: "/tech/nodejs.svg", url: "https://nodejs.org" },
  { name: "Bun", icon: "/tech/bun.svg", url: "https://bun.sh" },
  { name: "Express", icon: "/tech/express.svg", url: "https://expressjs.com", invertDark: true },
  { name: "Socket.io", icon: "/tech/socketio.svg", url: "https://socket.io", invertDark: true },
  { name: "Clerk", icon: "/tech/clerk.svg", url: "https://clerk.com", invertDark: true },
  { name: "axios", icon: "/tech/axios.svg", url: "https://axios-http.com" },
  { name: "Zod", icon: "/tech/zod.svg", url: "https://zod.dev" },
  { name: "JWT", icon: "/tech/jwt.svg", url: "https://jwt.io", invertDark: true },
  { name: "Prisma", icon: "/tech/prisma.svg", url: "https://www.prisma.io", invertDark: true },
  { name: "Mongoose", icon: "/tech/mongoose.svg", url: "https://mongoosejs.com" },
  { name: "MongoDB", icon: "/tech/mongodb.svg", url: "https://www.mongodb.com" },
  { name: "PostgreSQL", icon: "/tech/postgresql.svg", url: "https://www.postgresql.org" },
  { name: "NeonDB", icon: "/tech/neon.svg", url: "https://neon.com" },
  { name: "Redis", icon: "/tech/redis.svg", url: "https://redis.io" },
  { name: "BullMQ", icon: "/tech/bullmq.ico", url: "https://bullmq.io" },
  { name: "Groq AI", icon: "/tech/groq.svg", url: "https://groq.com", invertDark: true },
  { name: "OpenAI", icon: "/tech/openai.svg", url: "https://openai.com", invertDark: true },
  { name: "Gemini API", icon: "/tech/gemini.svg", url: "https://deepmind.google/models/gemini/" },
  { name: "n8n", icon: "/tech/n8n.svg", url: "https://n8n.io" },
  { name: "Stream.io", icon: "/tech/stream.png", url: "https://getstream.io" },
  { name: "Razorpay", icon: "/tech/razorpay.svg", url: "https://razorpay.com" },
  { name: "Lucide React", icon: "/tech/lucide.svg", url: "https://lucide.dev" },
  { name: "Solidity", icon: "/tech/solidity.svg", url: "https://soliditylang.org", invertDark: true },
  { name: "Web3.js", icon: "/tech/web3js.svg", url: "https://web3js.org" },
  { name: "Wagmi", icon: "/tech/wagmi.svg", url: "https://wagmi.sh", invertDark: true },
  { name: "Viem", icon: "/tech/viem.png", url: "https://viem.sh" },
  { name: "RainbowKit", icon: "/tech/rainbowkit.png", url: "https://www.rainbowkit.com" },
  { name: "Solana", icon: "/tech/solana.svg", url: "https://solana.com" },
  { name: "Ethereum", icon: "/tech/ethereum.svg", url: "https://ethereum.org" },
  { name: "Git", icon: "/tech/git.svg", url: "https://git-scm.com" },
  { name: "GitHub", icon: "/tech/github.svg", url: "https://github.com", invertDark: true },
  { name: "GitHub Actions", icon: "/tech/githubactions.svg", url: "https://github.com/features/actions" },
  { name: "Docker", icon: "/tech/docker.svg", url: "https://www.docker.com" },
  { name: "AWS", icon: "/tech/aws.svg", url: "https://aws.amazon.com", invertDark: true },
  { name: "Vercel", icon: "/tech/vercel.svg", url: "https://vercel.com", invertDark: true },
  { name: "Netlify", icon: "/tech/netlify.svg", url: "https://www.netlify.com" },
  { name: "Render", icon: "/tech/render.svg", url: "https://render.com", invertDark: true },
  { name: "Postman", icon: "/tech/postman.svg", url: "https://www.postman.com" },
];

export const socialLinks = {
  site: "https://shivammer.me",
  github: "https://github.com/ShivamSinghMer",
  twitter: "https://twitter.com/Shivamsinghmer",
  linkedin: "https://www.linkedin.com/in/shivam-singh-mer02112006",
  instagram: "https://instagram.com/bratt._rex",
  email: "mailto:mershivam02@gmail.com",
};

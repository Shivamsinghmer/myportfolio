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

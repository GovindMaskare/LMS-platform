import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
export default function AuthLayout({ children }) { return <main className="grid min-h-screen place-items-center bg-surface-light px-4 py-10 dark:bg-surface-dark"><section className="w-full max-w-md"><Link to="/" className="mb-8 flex justify-center gap-2 text-primary-600 dark:text-primary-400"><GraduationCap size={28} /><span className="font-display text-xl font-bold">LMS Platform</span></Link>{children}</section></main>; }

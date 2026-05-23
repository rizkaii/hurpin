'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Beranda', icon: '🏠' },
  { href: '/belajar', label: 'Belajar', icon: '📖' },
  { href: '/menulis', label: 'Menulis', icon: '✏️' },
  { href: '/tebak', label: 'Tebak', icon: '🎯' },
  { href: '/vokal', label: 'Vokal', icon: '🎵' },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-purple-100 shadow-2xl">
      <div className="flex justify-around items-center px-2 py-1.5 safe-area-bottom">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex flex-col items-center gap-0.5 px-4 py-2 rounded-2xl transition-all duration-200 flex-1
                ${isActive
                  ? 'bg-purple-600 shadow-lg shadow-purple-300 scale-105'
                  : 'hover:bg-purple-50 active:scale-95'}
              `}
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span className={`text-[10px] font-extrabold leading-none mt-0.5 ${isActive ? 'text-white' : 'text-purple-400'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

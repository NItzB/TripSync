import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Map, Wallet, Backpack } from 'lucide-react';

const BottomNav = () => {
    const navItems = [
        { name: 'Home', icon: Home, path: '/' },
        { name: 'Itinerary', icon: Map, path: '/itinerary' },
        { name: 'Expenses', icon: Wallet, path: '/expenses' },
        { name: 'Packing', icon: Backpack, path: '/packing' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
            <div className="w-full max-w-[450px] bg-white/90 backdrop-blur-md border-t border-earth-200 pb-safe pt-2 px-6 flex justify-between items-center shadow-lg pointer-events-auto rounded-t-3xl">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex flex-col items-center gap-1 p-2 transition-all duration-300 ${isActive ? 'text-olive-dark scale-110' : 'text-gray-400 hover:text-olive-light'
                            }`
                        }
                    >
                        <item.icon size={24} strokeWidth={2.5} />
                        <span className="text-[10px] font-bold">{item.name}</span>
                    </NavLink>
                ))}
            </div>
        </nav>
    );
};

export default BottomNav;

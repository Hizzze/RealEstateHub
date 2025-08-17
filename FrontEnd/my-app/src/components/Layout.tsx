import React, { ReactNode } from "react";

import Navbar from "./Navbar";

const Layout = ({ children }: { children: ReactNode }) => {
    return (
            <div className="min-h-screen bg-gray-100">
                <Navbar/>
                <main className="p-4 min-h-screen bg-gray-200 text-gray-100 dark:bg-gray-900 transition-colors duration-300">
                    {children}
                </main>
            </div>

    );
};

export default Layout; // ← обязательно!

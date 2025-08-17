import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCurrentUser } from "../hooks/useCurrentUser";
import ThemeToggle from "./ThemeToggle";
import { FaHeart } from "react-icons/fa";


const Navbar = () => {
    const { user, loading } = useCurrentUser();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await axios.post("http://localhost:5286/api/auth/logout", {}, { withCredentials: true });
        navigate("/login");
    };

    return (
        <div className={"dark:bg-gray-800 dark:text-gray-100  bg-gray-200 text-gray-900"}>
            <nav className="bg-white shadow-md px-6 py-3 flex items-center justify-between flex-wrap dark:bg-gray-800">
            <div className="text-xl font-bold text-blue-700 dark:text-gray-100">
                <Link to="/properties">RealEstateHub</Link>
            </div>

            {/* Бургер */}
            <div className="md:hidden">
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M4 6h16M4 12h16M4 18h16"/>
                    </svg>
                </button>
            </div>

            {/* Меню (десктоп + моб) */}
            <div
                className={`${mobileMenuOpen ? "block" : "hidden"} md:flex md:items-center md:space-x-6 w-full md:w-auto dark:text-gray-100 `}>
                <Link to="/properties" className="block px-3 py-2  hover:text-blue-600">Wynajmuję</Link>
                <Link to="/my-properties" className="block px-3 py-2  hover:text-blue-600">Moje
                    ogloszenia</Link>

                <Link to="/add-property">
                <button className="relative flex items-end justify-end px-5 p-0.5 mb-2 me-2 overflow-hidden text-sm font-medium text-gray-100 rounded-lg group bg-gradient-to-br from-purple-500 to-pink-500 group-hover:from-purple-500 group-hover:to-pink-500 hover:text-white dark:text-white focus:ring-2 focus:outline-none focus:ring-purple-200 dark:focus:ring-purple-800">
                    <span
                        className="relative px-5 py-2.5 transition-all ease-in duration-75 rounded-md group-hover:bg-transparent  ">
                    Dodaj ogloszenie
                    </span>
                </button>
                </Link>
                <Link to="/favorite" className="block px-3 py-2 hover:text-pink-500 flex items-center space-x-1">
                    <FaHeart />
                    <span>Obserwowane</span>
                </Link>
                <ThemeToggle/>

            </div>

            {/* Имя и выпадающее меню */}
            {!loading && user && (
                <div className="relative">
                    <button
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="flex items-center space-x-2 focus:outline-none"
                    >
                        <span className=" font-medium">{user.name} {user.lastName}</span>
                        <svg className="w-4 h-4 dark:text-gray-100 text-gray-900" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.585l3.71-4.354a.75.75 0 111.14.976l-4.25 5a.75.75 0 01-1.14 0l-4.25-5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                        </svg>
                    </button>

                    {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-40 bg-white border rounded shadow-md z-10">
                            <Link to="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Twoje konto</Link>
                            <button
                                onClick={handleLogout}
                                className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            )}
            </nav>
        </div>
    );
};

export default Navbar;


import { Link, useNavigate } from "react-router";
import logoImg from "../../assets/logo.png";
import LogoText from "../../assets/logoText.png";
import {
    FaBell,
    FaCog,
    FaSearch,
    FaSignOutAlt,
    FaUserCircle,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import api from "../../services/api";
import { getSocket } from "../../services/socket";

const Navbar = () => {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "null");
    const isAdmin = user?.role === "admin";

    const [keyword, setKeyword] = useState("");
    const [notifications, setNotifications] = useState([]);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("user");
        navigate("/");
        window.location.reload();
    };

    const handleSearch = (e) => {
        e.preventDefault();

        if (!keyword.trim()) return;

        navigate(`/search?keyword=${keyword}`);
        setMobileSearchOpen(false);
    };

    // Fetch notifications only for normal users
    useEffect(() => {
        if (!user?.id || isAdmin) return;

        const socket = getSocket();

        const handleNewNotification = (notification) => {
            setNotifications((prev) => {
                if (prev.some((item) => item._id === notification._id)) {
                    return prev;
                }

                return [notification, ...prev];
            });
        };

        socket?.on("notification:new", handleNewNotification);

        const fetchNotifications = async () => {
            try {
                const res = await api.get(`/notifications/${user.id}`);

                setNotifications((prev) => {
                    const merged = [
                        ...prev,
                        ...(res.data.notifications || []),
                    ];

                    return merged.filter(
                        (item, index, self) =>
                            index === self.findIndex(
                                (notification) =>
                                    notification._id === item._id
                            )
                    );
                });
            } catch (error) {
                console.log(error);
            }
        };

        fetchNotifications();

        return () => {
            socket?.off("notification:new", handleNewNotification);
        };
    }, [user?.id, isAdmin]);

    const unreadCount = notifications.filter(
        (notification) => !notification.read
    ).length;

    const handleOpenNotifications = async () => {
        try {
            const unreadNotifications = notifications.filter(
                (notification) => !notification.read
            );

            await Promise.all(
                unreadNotifications.map((notification) =>
                    api.put(`/notifications/${notification._id}/read`)
                )
            );

            setNotifications((prev) =>
                prev.map((notification) => ({
                    ...notification,
                    read: true,
                }))
            );

            navigate("/notifications");
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <nav className="sticky top-0 z-50 border-b border-white/20 bg-white/80 backdrop-blur-xl shadow-sm">

            <div className="max-w-7xl mx-auto flex h-15 items-center justify-between px-4 sm:px-6">

                {/* Logo */}
                <Link
                    to={isAdmin ? "/admin" : "/"}
                    className="flex items-center gap-2 transition-transform duration-300 hover:scale-[1.02]"
                >
                    <img
                        src={logoImg}
                        alt="Logo"
                        className="h-9 sm:h-11 w-auto"
                    />

                    <img
                        src={LogoText}
                        alt="Logo Text"
                        className="h-5 sm:h-7 w-auto"
                    />
                </Link>

                {/* Normal User Navigation */}
                {!isAdmin && (
                    <ul className="hidden lg:flex items-center gap-10">

                        <li>
                            <Link
                                to="/features"
                                className="relative text-sm font-medium text-[#1A3D63] transition-all duration-300 hover:text-[#4A7FA7] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-[#4A7FA7] after:transition-all after:duration-300 hover:after:w-full"
                            >
                                Features
                            </Link>
                        </li>

                        <li>
                            <Link
                                to="/about"
                                className="relative text-sm font-medium text-[#1A3D63] transition-all duration-300 hover:text-[#4A7FA7] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-[#4A7FA7] after:transition-all after:duration-300 hover:after:w-full"
                            >
                                About
                            </Link>
                        </li>

                        <li>
                            <Link
                                to="/how-it-works"
                                className="relative text-sm font-medium text-[#1A3D63] transition-all duration-300 hover:text-[#4A7FA7] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-[#4A7FA7] after:transition-all after:duration-300 hover:after:w-full"
                            >
                                How It Works
                            </Link>
                        </li>

                    </ul>
                )}

                {/* Right Side */}
                <div className="flex items-center gap-2 sm:gap-3 lg:gap-5">

                    {user ? (
                        <>

                            {/* Notifications - Normal Users Only */}
                            {!isAdmin && (
                                <button
                                    onClick={handleOpenNotifications}
                                    className="relative p-2 sm:p-2.5 rounded-full text-[#1A3D63] hover:bg-[#EAF3FB] transition"
                                >
                                    <FaBell size={18} />

                                    {unreadCount > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                                            {unreadCount > 9 ? "9+" : unreadCount}
                                        </span>
                                    )}
                                </button>
                            )}

                            {/* Desktop Search - Normal Users Only */}
                            {!isAdmin && (
                                <form
                                    onSubmit={handleSearch}
                                    className="hidden md:block"
                                >
                                    <div className="relative">
                                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A7FA7]" />

                                        <input
                                            type="text"
                                            placeholder="Search ideas..."
                                            value={keyword}
                                            onChange={(e) =>
                                                setKeyword(e.target.value)
                                            }
                                            className="w-40 lg:w-72 rounded-full border border-gray-200 bg-[#F8FBFD] pl-11 pr-5 py-2.5 text-sm outline-none transition-all duration-300 focus:border-[#4A7FA7] focus:ring-4 focus:ring-[#4A7FA7]/20"
                                        />
                                    </div>
                                </form>
                            )}

                            {/* Mobile Search Toggle */}
                            {!isAdmin && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setMobileSearchOpen((prev) => !prev)
                                    }
                                    className="p-2 rounded-full text-[#1A3D63] hover:bg-[#EAF3FB] transition md:hidden"
                                    aria-label="Toggle search"
                                >
                                    <FaSearch size={16} />
                                </button>
                            )}

                            {/* User Dropdown */}
                            <div className="dropdown dropdown-end">

                                <div
                                    tabIndex={0}
                                    role="button"
                                    className="cursor-pointer"
                                >
                                    <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-linear-to-br from-[#1A3D63] to-[#4A7FA7] text-base sm:text-lg font-bold text-white ring-2 ring-[#4A7FA7]/20 transition-all duration-300 hover:scale-105 hover:ring-[#4A7FA7]/50">
                                        {user?.name?.charAt(0).toUpperCase()}
                                    </div>
                                </div>

                                <div
                                    tabIndex={0}
                                    className="dropdown-content mt-4 w-72 sm:w-80 max-w-[90vw] rounded-3xl border border-gray-100 bg-white p-3 shadow-[0_20px_60px_rgba(0,0,0,0.12)] z-100"
                                >

                                    {/* Profile Header */}
                                    <div className="rounded-2xl bg-linear-to-br from-[#EEF6FC] to-white p-6">

                                        <div className="flex justify-center">
                                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-[#1A3D63] to-[#4A7FA7] text-4xl font-bold text-white shadow-lg shadow-[#4A7FA7]/20">
                                                {user?.name?.charAt(0).toUpperCase()}
                                            </div>
                                        </div>

                                        <h2 className="mt-4 text-center text-2xl font-bold text-[#1A3D63]">
                                            {user?.name}
                                        </h2>

                                        <p className="mt-2 text-center text-sm text-gray-500">
                                            {user?.email}
                                        </p>

                                        {isAdmin && (
                                            <p className="text-center text-xs font-semibold text-[#4A7FA7] mt-2">
                                                ADMINISTRATOR
                                            </p>
                                        )}
                                    </div>

                                    <div className="my-3 h-px bg-linear-to-r from-transparent via-gray-200 to-transparent"></div>

                                    {/* Menu */}
                                    <ul className="menu w-full rounded-2xl bg-white p-2">

                                        {isAdmin ? (

                                            <li className="rounded-xl transition-all duration-300 hover:bg-[#EEF6FC]">
                                                <Link
                                                    to="/admin"
                                                    className="flex items-center gap-3 rounded-xl"
                                                >
                                                    <FaCog />
                                                    Admin Dashboard
                                                </Link>
                                            </li>

                                        ) : (
                                            <>
                                                <li className="rounded-xl transition-all duration-300 hover:bg-[#EEF6FC]">
                                                    <Link
                                                        to="/profile"
                                                        className="flex items-center gap-3 rounded-xl"
                                                    >
                                                        <FaUserCircle />
                                                        Profile
                                                    </Link>
                                                </li>

                                                <li className="rounded-xl transition-all duration-300 hover:bg-[#EEF6FC]">
                                                    <Link
                                                        to="/settings"
                                                        className="flex items-center gap-3 rounded-xl"
                                                    >
                                                        <FaCog />
                                                        Settings
                                                    </Link>
                                                </li>
                                            </>
                                        )}

                                        {/* Logout - Both Roles */}
                                        <li className="rounded-xl transition-all duration-300 hover:bg-red-50">
                                            <button
                                                onClick={handleLogout}
                                                className="flex items-center gap-3 rounded-xl text-red-600"
                                            >
                                                <FaSignOutAlt />
                                                Logout
                                            </button>
                                        </li>

                                    </ul>
                                </div>
                            </div>

                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="rounded-xl border border-[#4A7FA7] px-3 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base font-medium text-[#1A3D63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EEF6FC]"
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="hidden sm:inline-block rounded-xl bg-linear-to-r from-[#1A3D63] to-[#4A7FA7] px-5 py-2.5 font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#4A7FA7]/30"
                            >
                                Get Started
                            </Link>
                        </>
                    )}

                </div>
            </div>

            {/* Mobile Search - Normal Users Only */}
            {!isAdmin && mobileSearchOpen && user && (
                <div className="md:hidden border-t border-gray-100 bg-white/95 px-4 py-3">
                    <form onSubmit={handleSearch}>
                        <div className="relative">
                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A7FA7]" />

                            <input
                                type="text"
                                placeholder="Search ideas..."
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                autoFocus
                                className="w-full rounded-full border border-gray-200 bg-[#F8FBFD] pl-11 pr-5 py-2.5 text-sm outline-none transition-all duration-300 focus:border-[#4A7FA7] focus:ring-4 focus:ring-[#4A7FA7]/20"
                            />
                        </div>
                    </form>
                </div>
            )}

        </nav>
    );
};

export default Navbar;

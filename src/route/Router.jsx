
/* eslint-disable react-refresh/only-export-components */

import { createBrowserRouter } from "react-router";

import Register from "../pages/Register";
import Login from "../pages/Login";
import AuthLayout from "../layout/AuthLayout";
import LandingPage from "../pages/LandingPage";
import LandingLayout from "../layout/LandingLayout";
import RootLayout from "../layout/RootLayout";
import Homepage from "../pages/Homepage";
import HowItWorks from "../pages/HowItWorks";
import NotFoundPage from "../pages/NotFoundPage";
import Dashboard from "../pages/Dashboard";
import About from "../pages/About";
import Features from "../pages/Features";
import SubmitIdea from "../pages/SubmitIdea";
import MyIdeas from "../pages/MyIdeas";
import PrivateRoute from "./PrivateRoute";
import ExploreIdeas from "../pages/ExploreIdeas";
import Profile from "../pages/Profile";
import SavedIdeas from "../pages/SavedIdeas";
import SearchResults from "../pages/SearchResults";
import Settings from "../pages/Settings";
import Notifications from "../pages/Notifications";
import IdeaDetails from "../pages/IdeaDetails";
import AdminReports from "../pages/AdminReports";
import AdminDashboard from "../pages/AdminDashboard";

import {
    UserOnlyRoute,
    AdminOnlyRoute,
} from "./RoleRoutes";

export const router = createBrowserRouter([
    // Public pages
    {
        element: <LandingLayout />,
        children: [
            {
                path: "/",
                element: <LandingPage />,
            },
            {
                path: "/how-it-works",
                element: <HowItWorks />,
            },
            {
                path: "/about",
                element: <About />,
            },
            {
                path: "/features",
                element: <Features />,
            },
        ],
    },

    // Authentication pages
    {
        element: <AuthLayout />,
        children: [
            {
                path: "/login",
                element: <Login />,
            },
            {
                path: "/register",
                element: <Register />,
            },
        ],
    },

    // Private pages
    {
        element: (
            <PrivateRoute>
                <RootLayout />
            </PrivateRoute>
        ),
        children: [

            // Normal user routes
            {
                path: "/homepage",
                element: (
                    <UserOnlyRoute>
                        <Homepage />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/dashboard",
                element: (
                    <UserOnlyRoute>
                        <Dashboard />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/submit-idea",
                element: (
                    <UserOnlyRoute>
                        <SubmitIdea />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/my-ideas",
                element: (
                    <UserOnlyRoute>
                        <MyIdeas />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/explore",
                element: (
                    <UserOnlyRoute>
                        <ExploreIdeas />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/profile",
                element: (
                    <UserOnlyRoute>
                        <Profile />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/saved-ideas",
                element: (
                    <UserOnlyRoute>
                        <SavedIdeas />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/search",
                element: (
                    <UserOnlyRoute>
                        <SearchResults />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/settings",
                element: (
                    <UserOnlyRoute>
                        <Settings />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/notifications",
                element: (
                    <UserOnlyRoute>
                        <Notifications />
                    </UserOnlyRoute>
                ),
            },
            {
                path: "/idea/:id",
                element: (
                    <UserOnlyRoute>
                        <IdeaDetails />
                    </UserOnlyRoute>
                ),
            },

            // Admin routes
            {
                path: "/admin",
                element: (
                    <AdminOnlyRoute>
                        <AdminDashboard />
                    </AdminOnlyRoute>
                ),
            },
            {
                path: "/admin/reports",
                element: (
                    <AdminOnlyRoute>
                        <AdminReports />
                    </AdminOnlyRoute>
                ),
            },
        ],
    },

    // 404 page
    {
        path: "*",
        element: <NotFoundPage />,
    },
]);

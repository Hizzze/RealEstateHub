import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
// import Dashboard from "./pages/Dashboard";
import React from "react";
import MainProperty from "./pages/Properties/MainProperty";
import Layout from "./components/Layout";
import Profile from "./pages/Profile";
import MyProperties from "./pages/Properties/MyProperties";
import AddProperty from "./pages/Properties/AddProperty";
import PropertyDetails from "./pages/Properties/PropertyDetails";
import Favorite from "./pages/Favorite";
import Navbar from "./components/Navbar";



export default function App() {

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                <Route
                    path="/properties"
                    element={
                        <Layout>
                            <MainProperty />
                        </Layout>
                    }
                />
                <Route path="/property/:id" element={<Layout><PropertyDetails/></Layout>} />
                <Route path="/my-properties" element={<Layout><MyProperties /> </Layout>} />
                <Route path="/profile" element={<Layout><Profile /></Layout>} />
                <Route path="/add-property" element={<Layout><AddProperty /></Layout>} />
                <Route path="/favorite" element={<Layout><Favorite/></Layout>} />

            </Routes>
        </BrowserRouter>
    );
}
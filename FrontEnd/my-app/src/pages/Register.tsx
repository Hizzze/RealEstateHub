import React from 'react';
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import axios from "axios";

const Register = () => {
    const navigate = useNavigate();

    // 🔧 Определяем схему валидации с Yup
    const validationSchema = Yup.object().shape({
        name: Yup.string()
            .required("Name is required")
            .matches(/^[A-Za-z]+$/, "Name can contain only letters"),
        lastName: Yup.string()
            .required("Last name is required")
            .matches(/^[A-Za-z]+$/, "Last name can contain only letters"),
        login: Yup.string()
            .required("Login is required")
            .matches(/^[A-Za-z0-9_]+$/, "Login can contain only letters, numbers, and underscores"),
        password: Yup.string()
            .required("Password is required")
            .min(6, "Password must be at least 6 characters"),
    });

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm({
        resolver: yupResolver(validationSchema),
    });


    const onSubmit = async (data: any) => {
        try {
            await axios.post("http://localhost:5286/api/auth/register", data);
            navigate("/login");
        } catch (error: any) {
            alert("Ошибка регистрации: " + (error.response?.data?.message || error.message));
        }
    };
    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="max-w-md mx-auto mt-20 bg-white p-8 rounded-2xl shadow-md space-y-4"
        >
            <h2 className="text-2xl font-bold text-center text-gray-800">Create an account</h2>

            <input
                type="text"
                placeholder="Name"
                {...register("name")}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}

            <input
                type="text"
                placeholder="Lastname"
                {...register("lastName")}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName.message}</p>}

            <input
                type="text"
                placeholder="Login"
                {...register("login")}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {errors.login && <p className="text-red-500 text-sm">{errors.login.message}</p>}

            <input
                type="password"
                placeholder="Password"
                {...register("password")}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}

            <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition duration-200"
            >
                Create Account
            </button>
        </form>
    );
};

export default Register;

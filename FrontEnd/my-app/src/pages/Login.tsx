import { useState } from "react";
import axios from "axios";
import {useNavigate} from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import ErrorBoundary from "../components/ErrorBoundary";

const Login = () => {
    const navigate = useNavigate();
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");



    const handleLogin = async (event: React.FormEvent) => {
        event.preventDefault(); // Останавливаем стандартную отправку формы

        try {
            setError(""); // очищаем старую ошибку

            const res = await axios.post(
                "http://localhost:5286/api/auth/login",
                {
                    Login: login,     // Убедись, что здесь с большой буквы!
                    Password: password,
                },
                {
                    withCredentials: true,
                }
            );

            if (res.status === 200) {

                navigate("/properties"); // можешь увеличить до 500 мс при необходимости
            }

        } catch (error: any) {
            if (error.response && error.response.status === 500) {
                setError("Please check your password and account name and try again.");
            } else {
                setError("Please check your password and account name and try again.");
            }

            console.error("Ошибка при логине:", error);
        }
    };


    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
            <h1 className="text-3xl font-bold mb-5 dark:text-gray-200">Cześć zaloguj się   !</h1>
            <ThemeToggle/>
            <form onSubmit={handleLogin} className="flex flex-col gap-4 bg-white p-6 rounded shadow-md w-80 dark:bg-gray-800">

                <input
                    type="text"
                    placeholder="Login"
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    className="border border-gray-300 p-2 rounded-xl bg-transparent dark:text-gray-200"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border border-gray-300 p-2 rounded-xl bg-transparent dark:text-gray-200"
                />

                {(
                    <div className="text-red-500 text-sm text-center">{error}</div>
                )}

                <button type="submit" className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 dark:bg-purple-500/50">
                    Login
                </button>
                <ErrorBoundary>
                <a href="/register" className="text-black rounded text-center dark:text-gray-200">You don't have an account?</a>
                </ErrorBoundary>
            </form>
        </div>
    );
};

export default Login;

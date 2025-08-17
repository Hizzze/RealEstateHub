import { useEffect, useState } from "react";
import axios from "axios";
import {useNavigate} from "react-router-dom";

interface User {
    id: string;
    name: string;
    lastName: string;
    login: string;
}

const Dashboard = () => {
    const [users, setUsers] = useState<User[]>([]);
    const navigate = useNavigate();
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await axios.get("http://localhost:5286/api/user", {
                    withCredentials: true, // чтобы передавались куки
                });
                setUsers(res.data);
            } catch (err) {
                console.error("Ошибка при получении пользователей:", err);
            }
        };

        fetchUsers();
    }, []);

    const handleLogout = async () => {
        try {
            await axios.post("http://localhost:5286/api/auth/logout", {}, {
                withCredentials: true,
            });

            navigate("/login");
        } catch (err) {
            console.error("Ошибка при выходе:", err);

        }
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-center">User list</h2>
            <div className="flex justify-between">
                <button className ="bg-blue-600 mb-5 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition duration-200" onClick={handleLogout}>Logout</button>
            </div>
            <table className="min-w-full bg-white rounded shadow">
                <thead>
                <tr className="bg-gray-200 text-left">
                    <th className="p-3">Name</th>
                    <th className="p-3">Lastname</th>
                    <th className="p-3">Login</th>
                </tr>
                </thead>
                <tbody>
                {users.map((user) => (
                    <tr key={user.id} className="border-t">
                        <td className="p-3">{user.name}</td>
                        <td className="p-3">{user.lastName}</td>
                        <td className="p-3">{user.login}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default Dashboard;

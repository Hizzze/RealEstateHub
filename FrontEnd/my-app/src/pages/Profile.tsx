import { useState, useEffect } from "react";
import { useCurrentUser } from "../hooks/useCurrentUser";
import axios from "axios";

const Profile = () => {
    const { user, loading } = useCurrentUser();
    const [name, setName] = useState("");
    const [lastName, setLastName] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (user) {
            setName(user.name || "");
            setLastName(user.lastName || "");
        }
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.id) return;

        try {
            await axios.put(
                `http://localhost:5286/api/User/${user.id}`,
                {
                    name,
                    lastName,
                },
                {
                    withCredentials: true,
                }
            );

            setMessage("Profil został zaktualizowany ✅");
        } catch (err) {
            console.error(err);
            setMessage("Błąd podczas zapisywania ❌");
        }
    };


    if (loading) return (
        <button disabled type="button"
                className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 inline-flex items-center">
            <svg aria-hidden="true" role="status" className="inline w-4 h-4 me-3 text-white animate-spin"
                 viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                    fill="#E5E7EB"/>
                <path
                    d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                    fill="currentColor"/>
            </svg>
            Loading...
        </button>
    )
    if (!user) return <div className="text-center mt-10 text-red-500">Nie znaleziono użytkownika</div>;

    return (
        <div className="max-w-md mx-auto bg-gray-200 dark:bg-gray-900 p-6  mt-10">
            <h1 className="text-2xl text-gray-900 dark:text-gray-200  font-bold mb-4 text-center">Edytuj profil</h1>

            <form onSubmit={handleSubmit} className="space-y-4 text-gray-700">
                <div>
                    <label className="block font-semibold text-gray-800 dark:text-gray-200">Imię:</label>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border text-gray-800 p-2 bg-transparent border-gray-800 dark:border-gray-200 dark:text-gray-200 rounded-xl"
                    />
                </div>

                <div>
                    <label className="block font-semibold text-gray-800 dark:text-gray-200">Nazwisko:</label>
                    <input
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full border text-gray-800 p-2 bg-transparent border-gray-800 dark:border-gray-200 rounded-xl dark:text-gray-200 "
                    />
                </div>

                <button
                    type="submit"
                    className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 dark:bg-blue-900 dark:hover:bg-blue-600"
                >
                    Zapisz
                </button>

                {message && (
                    <div className="text-center mt-4 text-sm text-green-600">
                        {message}
                    </div>
                )}
            </form>
        </div>
    );
};

export default Profile;

import { useEffect, useState } from "react";
import axios from "axios";

export interface CurrentUser {
    id: string;
    name: string;
    lastName: string;
    login: string;
}

export const useCurrentUser = () => {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get("http://localhost:5286/api/user/me", {
                    withCredentials: true,
                });
                setUser(res.data);
            } catch (error) {
                console.error("Błąd podczas pobierania danych:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    return { user, loading };
};

import React, { useEffect, useState } from "react";
import { useCurrentUser } from "../hooks/useCurrentUser";
import {addFavorite, getFavoritesForUser, removeFavorite} from "../hooks/favorite";
import axios from "axios";
import {Swiper, SwiperSlide} from "swiper/react";
import {Navigation, Pagination} from "swiper/modules";
import {Link} from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";


interface Property {
    id: string;
    title: string;
    description: string;
    price: number;
    location: string;
    type: number;
    createdAt: string;
    images: { imageUrl: string }[];
    details: {
        area: number;
        rooms: number;
        floor: number;
        totalFloors: number;
        hasBalcony: boolean;
        hasFurniture: boolean;
    };
}

const FavoritePage = () => {
    const [favorites, setFavorites] = useState<Property[]>([]);
    const { user, loading: userLoading } = useCurrentUser();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const propertiesPerPage = 9;
    const indexOfLastProperty = currentPage * propertiesPerPage;
    const indexOfFirstProperty = indexOfLastProperty - propertiesPerPage;

    useEffect(() => {
        const fetchFavorites = async () => {
            if (!user) return;

            try {
                const favs = await getFavoritesForUser(user.id);
                const propertyIds = favs.map((f: { propertyId: string }) => f.propertyId);

                const res = await axios.get("http://localhost:5286/api/properties", {
                    withCredentials: true,
                });

                const favoriteProperties = res.data.filter((p: Property) =>
                    propertyIds.includes(p.id)
                );

                setFavorites(favoriteProperties);
            } catch (err) {
                console.error(err);
                setError("Błąd podczas pobierania ulubionych");
            } finally {
                setLoading(false);
            }
        };

        fetchFavorites();
    }, [user]);

    const handleFavoriteClick = async (propertyId: string) => {
        if (!user) {
            alert("Musisz być zalogowany, aby dodać do ulubionych");
            return;
        }

        try {
            const isFavorite = favorites.some(fav => fav.id === propertyId);

            if (isFavorite) {
                await removeFavorite(user.id, propertyId);
                setFavorites(favorites.filter(p => p.id !== propertyId));
            } else {
                await addFavorite(user.id, propertyId);

                const res = await axios.get(`http://localhost:5286/api/properties/${propertyId}`);
                setFavorites([...favorites, res.data]);
            }
        } catch (error) {
            console.error("Błąd podczas aktualizacji ulubionych:", error);
        }
    };

    const [contact, setContact] = useState({
        email: "",
        phone: "",
    });
    const currentProperties = favorites.slice(indexOfFirstProperty, indexOfLastProperty);
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    const pageNumbers: number[] = [];
    for (let i = 1; i <= Math.ceil(favorites.length / propertiesPerPage); i++) {
        pageNumbers.push(i);
    }
    return (
        <div className="p-6">
            <h1 className="text-gray-800 text-2xl font-bold mb-4 text-center dark:text-gray-200">Obserwowane</h1>

            {favorites.length === 0 ? (
                <p className={"text-center text-red-500 dark:text-red-400"}>Nie masz jeszcze ulubionych ogłoszeń.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((property) => (
                        <Link to={`/property/${property.id}`}>
                            <div
                                key={property.id}
                                className="bg-white overflow-hidden flex flex-col dark:bg-gray-700 dark:border-gray-700"
                            >
                                {/* Картинка (если будет) */}
                                {property.images && property.images.length > 0 && (
                                    <Swiper
                                        modules={[Navigation, Pagination]}
                                        spaceBetween={10}
                                        slidesPerView={1}
                                        navigation
                                        pagination={{clickable: true}}
                                        className="w-full h-48 rounded mb-4"
                                    >
                                        {property.images.map((img, index) => (
                                            <SwiperSlide key={index}>
                                                <img
                                                    src={`http://localhost:5286${img.imageUrl}`}
                                                    alt={`Photo ${index + 1}`}
                                                    className="w-full h-48 object-cover rounded"
                                                />
                                            </SwiperSlide>
                                        ))}
                                    </Swiper>
                                )}
                                    <div className="p-4 flex flex-col flex-grow">

                                        {/* Favorite button */}
                                        <div
                                            className="bg-white transition-all duration-200  dark:bg-gray-700 dark:border-gray-700">
                                            <div className="flex justify-end mb-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handleFavoriteClick(property.id);
                                                    }}
                                                    className="text-red-500 hover:text-red-600 text-xl"
                                                >
                                                    {favorites.some(fav => fav.id === property.id) ? <FaHeart/> : <FaRegHeart/>}
                                                </button>
                                            </div>

                                        <div className="flex justify-between items-center mb-2 mt-5">
                                        <h3 className="text-gray-800 text-xl font-semibold dark:text-gray-200 max-w-xs line-clamp-1">{property.title}</h3>
                                        <span className="text-green-600 font-bold dark:text-green-400 whitespace-nowrap">{property.price} zł</span>
                                    </div>

                                    <p className="text-gray-700 mb-2 line-clamp-2 dark:text-gray-300 ">{property.description}</p>

                                    <div className="text-gray-600 text-sm mb-2 dark:text-gray-300">
                                        <p><span className="font-semibold dark:text-gray-300">Lokalizacja:</span> {property.location}</p>
                                    </div>

                                    {property.details && (
                                        <div className="text-gray-600 text-sm mb-2 dark:text-gray-300">
                                            <p><span
                                                className="font-semibold dark:text-gray-300">Powierzchnia:</span> {property.details.area} m²
                                            </p>
                                            <p><span className="font-semibold dark:text-gray-300">Pokoje:</span> {property.details.rooms}
                                            </p>
                                            <p><span
                                                className="font-semibold dark:text-gray-300">Piętro:</span> {property.details.floor} / {property.details.totalFloors}
                                            </p>
                                            <p><span
                                                className="font-semibold dark:text-gray-300">Balkon:</span> {property.details.hasBalcony ? "Tak" : "Nie"}
                                            </p>
                                            <p><span
                                                className="font-semibold dark:text-gray-300">Meble:</span> {property.details.hasFurniture ? "Tak" : "Nie"}
                                            </p>
                                        </div>
                                    )}

                                    {/* Контакты */}
                                    {contact.email && (
                                        <div className="mt-auto text-gray-600 text-sm border-t pt-2">
                                            <p><span className="font-semibold">Email:</span> {contact.email}</p>
                                            <p><span className="font-semibold">Telefon:</span> {contact.phone}</p>
                                        </div>
                                    )}

                                    {/* Дата создания */}
                                    <p className="text-gray-400 text-xs mt-2">
                                        Dodano: {new Date(property.createdAt).toLocaleDateString()}
                                    </p>
                                </div>

                            </div>
                </div>
                        </Link>
                    ))}
                </div>
            )}
            <div className="flex justify-center mt-4 space-x-2">
                {pageNumbers.map((number) => (
                    <button
                        key={number}
                        onClick={() => paginate(number)}
                        className={`px-3 py-1 rounded ${
                            currentPage === number
                                ? 'bg-gradient-to-br from-purple-500 to-pink-500 group-hover:from-purple-500 group-hover:to-pink-500 hover:text-white'
                                : 'bg-gray-200 text-gray-700'
                        }`}
                    >
                        {number}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default FavoritePage;

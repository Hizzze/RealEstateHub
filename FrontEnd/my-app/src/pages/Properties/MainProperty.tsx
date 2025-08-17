import React, { useEffect, useState } from "react";
import axios from "axios";
import { Swiper, SwiperSlide } from 'swiper/react';
import { addFavorite, removeFavorite, getFavoritesForUser } from '../../hooks/favorite';
import { useCurrentUser } from "../../hooks/useCurrentUser";
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Navigation, Pagination } from 'swiper/modules';
import {Link} from "react-router-dom";
import {FaHeart, FaRegHeart} from "react-icons/fa";
import PriceSlider from "../../components/PriceSlider";
import GooglePlacesAutocomplete from "../../components/GooglePlaces";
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

const MainProperty = () => {
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    const [filter, setFilter] = useState("");

    const propertiesPerPage = 3;
    const indexOfLastProperty = currentPage * propertiesPerPage;
    const indexOfFirstProperty = indexOfLastProperty - propertiesPerPage;

    const [searchTitle, setSearchTitle] = useState("");
    const [searchLocation, setSearchLocation] = useState("");

    const [priceRange, setPriceRange] = React.useState<[number, number]>([0, 20000]);

    const [squareMetersMin, setSquareMetersMin] = useState("");
    const [squareMetersMax, setSquareMetersMax] = useState("");
    const [rooms, setRooms] = useState("");

    const filteredProperties = properties.filter((property) => {
        const titleMatch = property.title.toLowerCase().includes(searchTitle.toLowerCase());
        const locationMatch = !searchLocation || (
            property.location &&
            property.location.toLowerCase().includes(searchLocation.toLowerCase())
        );

        const priceMatch = property.price >= priceRange[0] && property.price <= priceRange[1];

        const squareMetersMinMatch = squareMetersMin === "" || property.details.area >= parseFloat(squareMetersMin);
        const squareMetersMaxMatch = squareMetersMax === "" || property.details.area <= parseFloat(squareMetersMax);

        const roomsMatch = rooms === "" ||
            (rooms === "kawalerka" && property.details.rooms === 1) ||
            (rooms !== "kawalerka" && property.details.rooms === parseInt(rooms));

        return titleMatch && locationMatch && priceMatch && squareMetersMinMatch && squareMetersMaxMatch && roomsMatch;
    });

    if (filter === "Najnowsze") {
        filteredProperties.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (filter === "Najdroższe") {
        filteredProperties.sort((a, b) => b.price - a.price);
    } else if (filter === "Najtańsze") {
        filteredProperties.sort((a, b) => a.price - b.price);
    }

    const currentProperties = filteredProperties.slice(indexOfFirstProperty, indexOfLastProperty);

    const { user, loading: userLoading } = useCurrentUser();


    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    const pageNumbers: number[] = [];
    for (let i = 1; i <= Math.ceil(filteredProperties.length / propertiesPerPage); i++) {
        pageNumbers.push(i);
    }

    const handleSelectCity = (place: any) => {
        if (!place.address_components || !Array.isArray(place.address_components)) {
            console.warn("No address components found in place:", place);
            setSearchLocation("");
            return;
        }

        const cityComponent = place.address_components.find((c: any) =>
            c.types.includes("locality")
        );

        const city = cityComponent ? cityComponent.long_name : "";

        setSearchLocation(city);
    };

    const [favorites, setFavorites] = useState<string[]>([]);
    useEffect(() => {
        const fetchProperties = async () => {
            try {
                const res = await axios.get("http://localhost:5286/api/properties", {
                    withCredentials: true, // для отправки токена через cookie
                });
                setProperties(res.data);
            } catch (err) {
                setError("Ошибка при загрузке недвижимости");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProperties();
    }, []);

    useEffect(() => {
        if (!loading && user) {
            const fetchFavorites = async () => {
                try {
                    const favs = await getFavoritesForUser(user.id);
                    setFavorites(favs.map((f: { propertyId: string }) => f.propertyId));
                } catch (error) {
                    console.error("Błąd przy pobieraniu ulubionych:", error);
                }
            };

            fetchFavorites();
        }
    }, [loading, user]);

    const handleFavoriteClick = async (propertyId: string) => {
        if (!user) {
            alert("Musisz być zalogowany, aby dodać do ulubionych");
            return;
        }

        try {
            if (favorites.includes(propertyId)) {
                await removeFavorite(user.id, propertyId);
                setFavorites(favorites.filter(id => id !== propertyId));
            } else {
                await addFavorite(user.id, propertyId);
                setFavorites([...favorites, propertyId]);
            }
        } catch (error) {
            console.error("Błąd podczas aktualizacji ulubionych:", error);
        }
    };

    if (userLoading) {
        return <div>Loading user...</div>;
    }

    // Загрузка данных о недвижимости



    if (loading) {
        return (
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
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-screen text-red-500">
                <div>{error}</div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-center text-gray-900 dark:text-violet-500">Welcome to Real Estate Hub</h2>

            {/* Filter */}
            <div
                className="p-4 mb-6 rounded-2xl bg-white text-gray-800 dark:bg-gray-700/30 backdrop-blur-md flex flex-wrap items-center gap-4">
                <input
                    type="text"
                    placeholder="Tytuł"
                    value={searchTitle}
                    onChange={(e) => setSearchTitle(e.target.value)}
                    className="bg-purple-500/50 text-gray-800 dark:bg-gray-600/20 rounded px-4 py-2 mr-2 mb-2 placeholder-white/80 focus:outline-none dark:text-gray-200"
                />

                {/* City selection with Google Places */}
                <GooglePlacesAutocomplete onSelect={handleSelectCity}/>


                <input
                    type="number"
                    placeholder="od m2"
                    value={squareMetersMin}
                    onChange={(e) => setSquareMetersMin(e.target.value)}
                    className="bg-purple-500/50 text-gray-800 dark:bg-gray-600/20 rounded px-4 py-2 mr-2 mb-2 placeholder-white/80 focus:outline-none w-24 dark:text-gray-200"
                />

                <input
                    type="number"
                    placeholder="do m2"
                    value={squareMetersMax}
                    onChange={(e) => setSquareMetersMax(e.target.value)}
                    className="bg-purple-500/50 text-gray-800 dark:bg-gray-600/20 rounded px-4 py-2 mr-2 mb-2 placeholder-white/80 focus:outline-none w-24 dark:text-gray-200"
                />

                <div className="my-4 w-52 whitespace-nowrap">
                    <PriceSlider priceRange={priceRange} setPriceRange={setPriceRange}/>
                </div>

                <select
                    value={rooms}
                    onChange={(e) => setRooms(e.target.value)}
                    className="text-gray-100 bg-purple-500/50 dark:bg-gray-600/20 rounded px-4 py-2 mr-2 placeholder-white/80 focus:outline-none w-32"
                >
                    <option value="">Pokoje</option>
                    <option value="kawalerka">Kawalerka</option>
                    <option value="2">2 pokoje</option>
                    <option value="3">3 pokoje</option>
                    <option value="4">4 pokoje</option>
                </select>

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="text-gray-100 bg-purple-500/50 dark:bg-gray-600/20 rounded px-4 py-2 mr-2 placeholder-white/80 focus:outline-none w-52"
                >
                    <option value="">Sortuj</option>
                    <option value="Najnowsze">Najnowsze</option>
                    <option value="Najdroższe">Najdroższe</option>
                    <option value="Najtańsze">Najtańsze</option>
                </select>

            </div>

            {/* Cards properties */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 cursor-pointer ">

                {currentProperties.map((property) => (
                    <Link to={`/property/${property.id}`} key={property.id}>
                        <div
                            className="bg-gray-100 border rounded-lg shadow-lg p-4 hover:shadow-2xl transition-all duration-200  dark:bg-gray-700 dark:border-gray-700">
                            {/* Галерея изображений */}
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

                            {/* Favorite button */}
                            <div
                                className="bg-gray-100 border rounded-lg shadow-lg p-4 hover:shadow-2xl transition-all duration-200 dark:bg-gray-700 dark:border-gray-700">
                                <div className="flex justify-between flex-row-reverse mb-2">
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleFavoriteClick(property.id);
                                        }}
                                        className="text-red-500 hover:text-red-600 text-xl"
                                    >
                                        {favorites.includes(property.id) ? <FaHeart/> : <FaRegHeart/>}
                                    </button>
                                <h3 className="text-xl text-gray-900 font-semibold mb-2 dark:text-blue-200 line-clamp-1 max-w-xs">{property.title}</h3>
                                </div>


                                <p className="text-gray-600 dark:text-gray-200 mb-2">{property.location}</p>
                                <p className="text-lg font-semibold text-green-600 dark:text-green-400 mb-2">
                                    {property.price} zł
                                </p>
                                <p className="text-sm text-gray-500 mb-2 dark:text-gray-200 line-clamp-2">{property.description}</p>

                                <div className="mt-4 text-sm text-gray-700 dark:text-gray-200">
                                    <p>Pokoje: {property.details.rooms}</p>
                                    <p>Kwadratura: {property.details.area} м²</p>
                                    <p>Piętro: {property.details.floor} / {property.details.totalFloors}</p>
                                    <p>Balcon: {property.details.hasBalcony ? "Tak" : "Nie"}</p>
                                    <p>Meblie: {property.details.hasFurniture ? "Jest" : "Brak"}</p>
                                </div>
                            </div>
                        </div>
                    </Link>
                    ))}
            </div>
            {/* Кнопки пагинации */}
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

export default MainProperty;

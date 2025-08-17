import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import MyMap from "../../components/MyMap";

interface Property {
    id: string;
    title: string;
    description: string;
    price: number;
    location: string;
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
    contact?: {
        email?: string;
        phone?: string;
    };
    user?: {
        login: string;
        name: string;
        lastName: string;
    };
}

const PropertyDetails = () => {
    const { id } = useParams();
    const [property, setProperty] = useState<Property | null>(null);
    const [coords, setCoords] = useState({ lat: 0, lng: 0 });
    const [validCoords, setValidCoords] = useState(false);

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const res = await axios.get(`http://localhost:5286/api/properties/${id}`);
                console.log('Полные данные с сервера:', res.data);

                setProperty(res.data);

                // Приоритет 1: Использовать координаты из ответа
                if (res.data.latitude && res.data.longitude) {
                    console.log('Используем координаты из API');
                    setCoords({
                        lat: parseFloat(res.data.latitude),
                        lng: parseFloat(res.data.longitude)
                    });
                    setValidCoords(true);
                }
                // Приоритет 2: Геокодировать адрес, если координат нет
                else if (res.data.location) {
                    console.log('Геокодируем адрес:', res.data.location);
                    const geocodeResponse = await axios.get(
                        'https://maps.googleapis.com/maps/api/geocode/json',
                        {
                            params: {
                                address: res.data.location,
                                key: process.env.REACT_APP_GOOGLE_MAPS_API_KEY
                            }
                        }
                    );

                    if (geocodeResponse.data.results[0]?.geometry?.location) {
                        const { lat, lng } = geocodeResponse.data.results[0].geometry.location;
                        console.log('Получены координаты из геокодинга:', lat, lng);
                        setCoords({ lat, lng });
                        setValidCoords(true);
                    }
                }
            } catch (error) {
                console.error('Ошибка загрузки данных:', error);
            }
        };

        fetchProperty();
    }, [id]);

    if (!property) return <div>Loading...</div>;

    return (
        <div className="p-6 max-w-4xl mx-auto bg-gray-50 rounded-lg shadow-lg dark:bg-gray-800">
            <h2 className="text-2xl text-center font-bold mb-6 text-gray-800 dark:text-gray-200">{property.title}</h2>

            {/* Галерея */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {property.images.map((img, idx) => (
                    <img
                        key={idx}
                        src={`http://localhost:5286${img.imageUrl}`}
                        alt={`Изображение ${idx + 1}`}
                        className="w-full h-64 object-cover rounded-lg shadow-md transition-transform duration-300 ease-in-out hover:scale-105"
                    />
                ))}
            </div>

            <p className="text-2xl font-semibold mb-2 text-green-600 dark:text-green-400">{property.price} zł</p>
            <p className="text-gray-700 mb-4 italic dark:text-gray-200">{property.location}</p>
                <p className="text-gray-800 leading-relaxed mb-8 dark:text-gray-200 break-words whitespace-pre-wrap">
                    {property.description}
                </p>
            {/* Карта */}
            <div className="mb-8 h-96"> {/* Фиксированная высота для контейнера */}
                {validCoords ? (
                    <div className="relative w-full h-full rounded-lg overflow-hidden shadow-md">
                        <MyMap lat={coords.lat} lng={coords.lng}/>
                    </div>
                ) : (
                    <div className="bg-gray-200 dark:bg-gray-700 h-96 flex items-center justify-center rounded-lg">
                        <p className="text-gray-500 dark:t ext-gray-300">
                            Nie udało się wyświetić mapę. Spróbuj ponownie.
                        </p>
                    </div>
                )}
            </div>

            {/* Детали */}
            <div className="mt-5 bg-white p-6 rounded-lg shadow-md mb-8 border-2 border-gray-200 dark:bg-transparent">
                <h4 className="font-semibold text-2xl mb-6 text-gray-900 dark:text-gray-200">Szczegóły</h4>
                <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-gray-700">
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-300">Powierzchnia:</p>
                        <p className="font-medium text-lg dark:text-gray-200">{property.details.area} m²</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-300">Liczba pokoi:</p>
                        <p className="font-medium text-lg dark:text-gray-200">{property.details.rooms}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-300">Piętro:</p>
                        <p className="font-medium text-lg dark:text-gray-200">{property.details.floor} / {property.details.totalFloors}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-300">Balkon:</p>
                        <p className="font-medium text-lg dark:text-gray-200">
                            {property.details.hasBalcony ? "Tak" : "Nie"}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-300">Meble:</p>
                        <p className="font-medium text-lg dark:text-gray-200">
                            {property.details.hasFurniture ? "Tak" : "Nie"}
                        </p>
                    </div>
                </div>
            </div>

            {property.contact && (
                <div className="bg-white shadow-md rounded-lg p-6 border border-gray-300 dark:bg-transparent">
                    <h4 className="text-2xl font-semibold mb-4 text-center text-gray-900 dark:text-gray-200">Kontakt</h4>
                    <div className="text-gray-800 space-y-3 text-center">
                        {property.contact.email && (
                            <p>
                                <span className="font-medium dark:text-gray-200">Email:</span>{" "}
                                <a href={`mailto:${property.contact.email}`} className="font-bold dark:text-gray-200">
                                    {property.contact.email}
                                </a>
                            </p>
                        )}
                        {property.contact.phone && (
                            <p>
                                <span className="font-medium dark:text-gray-200">Numer telefonu:</span>{" "}
                                <a href={`tel:${property.contact.phone}`} className="font-bold dark:text-gray-200">
                                    {property.contact.phone}
                                </a>
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PropertyDetails;
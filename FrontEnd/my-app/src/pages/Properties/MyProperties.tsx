import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";import {Link} from "react-router-dom";
import GooglePlacesAutocomplete from "../../components/GooglePlaces";

interface Property {
    id: string;
    title: string;
    description: string;
    price: number;
    location: string;
    type: number;
    createdAt: string;
    contact: {
        email: string;
        phone: string;
    }
    details: {
        area: number;
        rooms: number;
        floor: number;
        totalFloors: number;
        hasBalcony: boolean;
        hasFurniture: boolean;
    };
}

const MyProperties = () => {
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);

    const [editProperty, setEditProperty] = useState<Property | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [notification, setNotification] = useState<string | null>(null);
    const [searchLocation, setSearchLocation] = useState("");

    useEffect(() => {
        const fetchMyProperties = async () => {
            try {
                const res = await axios.get("http://localhost:5286/api/user/me/my-properties", {
                    withCredentials: true,
                });
                console.log("Список объектов:", res.data.value);

                if (Array.isArray(res.data.value)) {
                    setProperties(res.data.value);
                } else {
                    console.error("Wait for response:", res.data);
                    setProperties([]);
                }

            } catch (err) {
                console.error("Error fetching properties:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchMyProperties();
    }, []);

    const handleEdit = (property: Property) => {
        setEditProperty(property);
        setShowModal(true);
    };

    const handleUpdate = async () => {
        if (!editProperty) return;

        try {
            await axios.put(`http://localhost:5286/api/properties/${editProperty.id}`, editProperty, {
                withCredentials: true,
            });


            // Обновим список
            setProperties((prev) =>
                prev.map((p) => (p.id === editProperty.id ? editProperty : p))
            );

            setSuccessMessage("Zaktualizowano pomyślnie!");
            setTimeout(() => {
                setSuccessMessage(null);
                setShowModal(false); // Закрыть модалку через 2 сек
            }, 2000);
        } catch (error) {
            console.error("Błąd podczas aktualizacji:", error);
            alert("Nie udało się zaktualizować ogłoszenia.");
        }
    };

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

        // ✅ Обновляем editProperty
        setEditProperty(prev =>
            prev ? { ...prev, location: city } : null
        );
    };

    const handleDelete = async (id: string) => {
        try {
            await axios.delete(`http://localhost:5286/api/properties/${id}`, {
                withCredentials: true,
            });

            setProperties((prev) => prev.filter((p) => p.id !== id));
            setNotification("Usunięto pomyślnie!");

            // Скрыть уведомление через 3 секунды
            setTimeout(() => setNotification(null), 3000);
        } catch (error) {
            console.error("Błąd podczas usuwania:", error);
            alert("Nie udało się usunąć ogłoszenia.");
        }
    };


    if (loading) {
        return <div className="text-center mt-10 text-lg">Loading...</div>;
    }

    let content;
    if (!properties.length) {
        return (
            <div className="text-center mx-auto mt-10 text-lg text-gray-500 italic">Brak nieruchomości :(
            </div>
    )
    } else {
        content = properties.map((property) => (
            <div
                key={property.id}
                className="bg-white dark:bg-gray-700 rounded-lg shadow p-4 hover:shadow-lg transition"
            >
                <h3 className="text-xl text-gray-900 dark:text-white font-semibold mb-2">{property.title}</h3>
                <p className="text-gray-600 dark:text-gray-200">{property.location}</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-200 mb-2">{property.price} zł</p>
                <p className="text-sm text-gray-500 mb-4 dark:text-gray-200">{property.description}</p>

                <div className="flex justify-end gap-2">
                    <button
                        onClick={() => handleEdit(property)}
                        className="px-3 py-1 bg-yellow-400 dark:bg-blue-800 text-white rounded hover:bg-yellow-500"
                    >
                        Edytuj
                    </button>
                    <button
                        onClick={() => handleDelete(property.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 dark:bg-purple-900"
                    >
                        Usuń
                    </button>
                </div>
            </div>
        ));
    }

    return (
        <div className="p-6">
            {notification && (
                <div className="bg-green-100 text-green-800 text-center p-3 mb-4 rounded">
                    {notification}
                </div>
            )}
            <h2 className="text-2xl font-bold mb-4 text-center text-blue-700 dark:text-gray-200">Moje nieruchomosci</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {content}
            </div>
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 "
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow w-full max-w-xl max-h-[90vh] overflow-y-auto"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Модальное окно редактирования */}
                            {showModal && editProperty && (
                                <div className={""}>
                                    {successMessage && (
                                        <div className="bg-green-100 text-green-800 p-3 mb-4 rounded text-center">
                                            {successMessage}
                                        </div>
                                    )}

                                    <h3 className="text-2xl font-bold mb-4 text-blue-700 text-center">Edytuj
                                        nieruchomość</h3>

                                    <label className="block mb-1 font-medium text-gray-700 dark:text-gray-200">Tytuł</label>
                                    <input
                                        type="text"
                                        className="border p-2 w-full mb-3 bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                        value={editProperty.title}
                                        onChange={(e) => setEditProperty({...editProperty, title: e.target.value})}
                                    />

                                    {/* Цена */}
                                    <label className="block mb-1 font-medium text-gray-700 dark:text-gray-200">Cena (zł)</label>
                                    <input
                                        type="number"
                                        className="border p-2 w-full mb-3 bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                        value={editProperty.price}
                                        onChange={(e) => setEditProperty({...editProperty, price: +e.target.value})}
                                    />

                                    {/* Локация */}
                                    <label className="block mb-1 font-medium text-gray-700 dark:text-gray-200">Lokalizacja</label>
                                    <GooglePlacesAutocomplete onSelect={handleSelectCity} />
                                    {/*<input*/}
                                    {/*    type="text"*/}
                                    {/*    className="border p-2 w-full mb-3 bg-transparent rounded-md text-gray-800 dark:text-gray-200"*/}
                                    {/*    value={editProperty.location}*/}
                                    {/*    onChange={(e) => setEditProperty({...editProperty, location: e.target.value})}*/}
                                    {/*/>*/}

                                    {/* Описание */}
                                    <label className="block mb-1 font-medium text-gray-700 dark:text-gray-200">Opis</label>
                                    <textarea
                                        className="border p-2 w-full mb-3 bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                        rows={3}
                                        value={editProperty.description}
                                        onChange={(e) => setEditProperty({
                                            ...editProperty,
                                            description: e.target.value
                                        })}
                                    />

                                    {/* Szczegóły */}
                                    <div className="grid grid-cols-2 gap-4 mt-4">
                                        <div>
                                            <label className="block mb-1 text-gray-700 dark:text-gray-200">Powierzchnia (m²)</label>
                                            <input
                                                type="number"
                                                className="border p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                                value={editProperty.details.area}
                                                onChange={(e) =>
                                                    setEditProperty({
                                                        ...editProperty,
                                                        details: {...editProperty.details, area: +e.target.value},
                                                    })
                                                }
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-1 text-gray-700 dark:text-gray-200">Liczba pokoi</label>
                                            <input
                                                type="number"
                                                className="border p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                                value={editProperty.details.rooms}
                                                onChange={(e) =>
                                                    setEditProperty({
                                                        ...editProperty,
                                                        details: {...editProperty.details, rooms: +e.target.value},
                                                    })
                                                }
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-1 text-gray-700 dark:text-gray-200">Piętro</label>
                                            <input
                                                type="number"
                                                className="border p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                                value={editProperty.details.floor}
                                                onChange={(e) =>
                                                    setEditProperty({
                                                        ...editProperty,
                                                        details: {...editProperty.details, floor: +e.target.value},
                                                    })
                                                }
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-1 text-gray-700 dark:text-gray-200">Liczba pięter w budynku</label>
                                            <input
                                                type="number"
                                                className="border p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                                value={editProperty.details.totalFloors}
                                                onChange={(e) =>
                                                    setEditProperty({
                                                        ...editProperty,
                                                        details: {
                                                            ...editProperty.details,
                                                            totalFloors: +e.target.value
                                                        },
                                                    })
                                                }
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={editProperty.details.hasBalcony}
                                                onChange={(e) =>
                                                    setEditProperty({
                                                        ...editProperty,
                                                        details: {
                                                            ...editProperty.details,
                                                            hasBalcony: e.target.checked
                                                        },
                                                    })
                                                }
                                            />
                                            <label className="text-gray-700 dark:text-gray-200">Balkon</label>
                                        </div>
                                        <div className="flex items-center gap-2 bg-transparent rounded-md">
                                            <input
                                                type="checkbox"
                                                checked={editProperty.details.hasFurniture}
                                                onChange={(e) =>
                                                    setEditProperty({
                                                        ...editProperty,
                                                        details: {
                                                            ...editProperty.details,
                                                            hasFurniture: e.target.checked
                                                        },
                                                    })
                                                }
                                            />
                                            <label className="text-gray-700 dark:text-gray-200">Umeblowane</label>
                                        </div>
                                    </div>

                                    <div className={"pb-2.5"}>
                                        <label className="block mb-1 text-gray-700 dark:text-gray-200">Poczta</label>
                                        <input
                                            type="email"
                                            className="border p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                            value={editProperty.contact.email}
                                            onChange={(e) =>
                                                setEditProperty({
                                                    ...editProperty,
                                                    contact:{
                                                        ...editProperty.contact,
                                                        email: e.target.value
                                                    }
                                                })
                                            }
                                        />

                                    </div>

                                    <div>
                                        <label className="block mb-1 text-gray-700 dark:text-gray-200">Numer telefonu</label>
                                        <input
                                            type="tel"
                                            className="border p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200"
                                            value={editProperty.contact.phone}
                                            onChange={(e) =>
                                                setEditProperty({
                                                    ...editProperty,
                                                    contact:{
                                                        ...editProperty.contact,
                                                        phone: e.target.value
                                                    }
                                                })
                                            }
                                        />

                                    </div>

                                    {/* Кнопки */}
                                    <div className="flex justify-end gap-3 mt-6">
                                        <button
                                            className="bg-gray-300 px-4 py-2 rounded dark:bg-blue-800"
                                            onClick={() => setShowModal(false)}
                                        >
                                            Anuluj
                                        </button>
                                        <button
                                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 dark:bg-purple-900"
                                            onClick={handleUpdate}
                                        >
                                            Zapisz
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>


        </div>
    );
};

export default MyProperties;

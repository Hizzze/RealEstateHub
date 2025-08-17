import React, {useEffect, useState} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import GooglePlacesAutocomplete from "../../components/GooglePlaces";


const AddProperty = () => {
    const [form, setForm] = useState({
        title: "",
        description: "",
        price: 0,
        location: "",
        latitude: 0,
        longitude: 0,
        type: 0,
        details: {
            area: 0,
            rooms: 0,
            floor: 0,
            totalFloors: 0,
            hasBalcony: false,
            hasFurniture: false,
        },
    });

    const [contact, setContact] = useState({
        email: "",
        phone: "",
    });
    const [emailError, setEmailError] = React.useState("");
    const [phoneError, setPhoneError] = React.useState("");


    const [images, setImages] = useState<File[]>([]);
    const [message, setMessage] = useState<string | null>(null);
    const navigate = useNavigate();
    const [showPopup, setShowPopup] = useState(false);
    const [searchLocation, setSearchLocation] = useState("");

    const handleChange = (field: string, value: any) => {
        if (field.startsWith("details.")) {
            const detailKey = field.split(".")[1];
            setForm({
                ...form,
                details: {
                    ...form.details,
                    [detailKey]: value,
                },
            });
        } else {
            setForm({ ...form, [field]: value });
        }
    };

    useEffect(() => {
        const loadGoogleMaps = () => {
            if (!window.google) {
                const script = document.createElement('script');
                script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}&libraries=places`;
                script.async = true;
                script.onerror = () => console.error('Google Maps script failed to load');
                document.head.appendChild(script);
            }
        };

        loadGoogleMaps();
    }, []);
    const handleSelectCity = (place: any) => {
        if (!place) {
            console.warn("Место не выбрано");
            setSearchLocation("");
            return;
        }

        console.log("Выбранное место:", place);

        const lat = place.geometry?.location?.lat();
        const lng = place.geometry?.location?.lng();

        if (!lat || !lng) {
            console.error("Нет координат в выбранном месте");
            return;
        }

        setForm(prev => ({
            ...prev,
            location: place.formatted_address,
            latitude: lat,
            longitude: lng,
        }));

        const city = place.formatted_address.split(",")[0];
        setSearchLocation(city);
    };




    const onDrop = (acceptedFiles: File[]) => {
        const newFiles = [...images, ...acceptedFiles].slice(0, 5); // максимум 5 файлов
        setImages(newFiles);
    };

    const { getRootProps, getInputProps } = useDropzone({
        onDrop,
        accept: { "image/*": [] },
        multiple: true,
        maxFiles: 5,
    });
    async function getCoordinatesFromAddress(address: string) {
        try {
            const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
                params: {
                    address,
                    key: "AIzaSyDX2RhBNGRGhyRVJr6-8vKnOxjycwK30yM",
                },
            });
            console.log('API key:', process.env.REACT_APP_GOOGLE_MAPS_API_KEY);
            if (response.data.status === 'OK') {
                const location = response.data.results[0].geometry.location;
                return { lat: location.lat, lng: location.lng };
            } else {
                console.error('Geocoding API error:', response.data.status);
                return null;
            }
        } catch (error) {
            console.error('Request failed:', error);
            return null;
        }
    }



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Проверяем, что координаты есть
        if (!form.latitude || !form.longitude) {
            alert("Пожалуйста, выберите местоположение из списка");
            return;
        }

        setShowPopup(true);
    };

    const handleFinalSubmit = async () => {
        // Сбрасываем ошибки
        setEmailError("");
        setPhoneError("");

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\+?\d{9,15}$/;

        if (!emailRegex.test(contact.email)) {
            setEmailError("Podany email jest niepoprawny.");
            return;
        }

        if (!phoneRegex.test(contact.phone)) {
            setPhoneError("Podany numer telefonu jest niepoprawny.");
            return;
        }

        const formData = new FormData();

        formData.append("Title", form.title);
        formData.append("Description", form.description);
        formData.append("Price", Number(form.price).toString());
        formData.append("Location", form.location);
        formData.append("Latitude", form.latitude?.toString() || "");
        formData.append("Longitude", form.longitude?.toString() || "");
        formData.append("Type", form.type.toString());

        formData.append("Details.Area", Number(form.details.area).toString());
        formData.append("Details.Rooms", Number(form.details.rooms).toString());
        formData.append("Details.Floor", Number(form.details.floor).toString());
        formData.append("Details.TotalFloors", Number(form.details.totalFloors).toString());
        formData.append("Details.HasBalcony", form.details.hasBalcony.toString());
        formData.append("Details.HasFurniture", form.details.hasFurniture.toString());

        formData.append("Contact.Email", contact.email);
        formData.append("Contact.Phone", contact.phone);

        images.forEach((file) => {
            formData.append("Images", file);
        });

        try {
            await axios.post("http://localhost:5286/api/properties/create", formData, {
                withCredentials: true,
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setMessage("Dodano ogłoszenie!");
            setShowPopup(false);
            setTimeout(() => navigate("/my-properties"), 2000);
        } catch (err: any) {
            console.error(err);

            if (err.response?.status === 500) {
                const data = err.response.data;


                if (data?.errors) {
                    if (data.errors.Email) {
                        setEmailError(data.errors.Email[0]);
                    }
                    if (data.errors.Phone) {
                        setPhoneError(data.errors.Phone[0]);
                    }
                } else {
                    setMessage("Nie udało się dodać ogłoszenia.");
                }
            } else {
                setMessage("Nie udało się dodać ogłoszenia.");
            }
        }
    };


    return (
        <div className="max-w-3xl mx-auto p-6">
            <h2 className="text-2xl font-bold text-center text-blue-700 dark:text-gray-200 mb-6">Dodaj nieruchomość</h2>

            {message && (
                <div className="bg-blue-100 text-blue-800 p-3 mb-4 rounded text-center">
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Основные поля */}
                <div>
                    <label className="block mb-1 text-gray-800 dark:text-gray-200">Tytuł</label>
                    <input
                        type="text"
                        placeholder="Tytuł ogłoszenia"
                        className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"
                        value={form.title}
                        onChange={(e) => handleChange("title", e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 text-gray-800 dark:text-gray-200">Cena (zł)</label>
                    <input
                        type="number"
                        placeholder="Cena ogłoszenia"
                        className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"
                        value={form.price}
                        onChange={(e) => handleChange("price", e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 text-gray-800 dark:text-gray-200">Lokalizacja</label>
                    <GooglePlacesAutocomplete onSelect={handleSelectCity} />
                    {/*<input*/}
                    {/*    type="text"*/}
                    {/*    placeholder="Np. Poznań, ul. Szkolna 1"*/}
                    {/*    className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"*/}
                    {/*    value={form.location}*/}
                    {/*    onChange={(e) => handleChange("location", e.target.value)}*/}
                    {/*    required*/}
                    {/*/>*/}
                </div>

                <div>
                    <label className="block mb-1 text-gray-800 dark:text-gray-200">Opis</label>
                    <textarea
                        className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"
                        value={form.description}
                        rows={4}
                        onChange={(e) => handleChange("description", e.target.value)}
                    />
                </div>

                {/* Szczegóły */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block mb-1 text-gray-800 dark:text-gray-200">Powierzchnia (m²)</label>
                        <input
                            type="number"
                            placeholder="Powierzchnia ogłoszenia"
                            className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"
                            value={form.details.area}
                            onChange={(e) => handleChange("details.area", e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-gray-800 dark:text-gray-200">Liczba pokoi</label>
                        <input
                            type="number"
                            placeholder="Liczba pokoi"
                            className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"
                            value={form.details.rooms}
                            onChange={(e) => handleChange("details.rooms", e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-gray-800 dark:text-gray-200">Piętro</label>
                        <input
                            type="number"
                            placeholder="Piętro"
                            className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"
                            value={form.details.floor}
                            onChange={(e) => handleChange("details.floor", e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-gray-800 dark:text-gray-200">Liczba pięter w budynku</label>
                        <input
                            type="number"
                            placeholder="Liczba pięter w budynku"
                            className="border border-gray-800 p-2 w-full bg-transparent rounded-md text-gray-800 dark:text-gray-200 dark:border-gray-300"
                            value={form.details.totalFloors}
                            onChange={(e) => handleChange("details.totalFloors", e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={form.details.hasBalcony}
                            onChange={(e) => handleChange("details.hasBalcony", e.target.checked)}
                        />
                        <label className="text-gray-800 dark:text-gray-200">Balkon</label>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={form.details.hasFurniture}
                            onChange={(e) => handleChange("details.hasFurniture", e.target.checked)}
                        />
                        <label className="text-gray-800 dark:text-gray-200">Umeblowane</label>
                    </div>
                </div>

                {/* Зона загрузки изображений */}
                <div>
                    <label className="block mb-1 text-gray-800 dark:text-gray-200">Zdjęcia (max 5)</label>
                    <div
                        {...getRootProps()}
                        className="border border-dashed border-gray-400 p-4 rounded text-center cursor-pointer"
                    >
                        <input {...getInputProps()} />
                        <p className="text-gray-800 dark:text-gray-200">Przeciągnij i upuść zdjęcia tutaj lub kliknij,
                            aby wybrać</p>
                    </div>

                    {/* Предпросмотр */}
                    <div className="flex flex-wrap gap-4 mt-4">
                        {images.map((file, index) => (
                            <div key={index} className="relative w-24 h-24">
                                <img
                                    src={URL.createObjectURL(file)}
                                    alt={`preview-${index}`}
                                    className="w-full h-full object-cover rounded"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        const newImages = [...images];
                                        newImages.splice(index, 1);
                                        setImages(newImages);
                                    }}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-sm flex items-center justify-center"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Dodaj ogłoszenie
                </button>
            </form>

            <Transition appear show={showPopup} as={Fragment}>
                <Dialog as="div" className="relative z-10" onClose={() => setShowPopup(false)}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black bg-opacity-25" />
                    </Transition.Child>

                    <div className="fixed inset-0 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4 text-center">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 scale-95"
                                enterTo="opacity-100 scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 scale-100"
                                leaveTo="opacity-0 scale-95"
                            >
                                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all dark:bg-gray-800">
                                    <Dialog.Title
                                        as="h3"
                                        className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-200 text-center"
                                    >
                                        Dane kontaktowe
                                    </Dialog.Title>
                                    <div className="mt-4 space-y-4">
                                        <div>
                                            <label className="block text-sm mb-1 text-gray-800 dark:text-gray-200">Email</label>
                                            <input
                                                type="email"
                                                className="border p-2 w-full rounded-md bg-transparent text-gray-800 dark:text-gray-500"
                                                placeholder="123@example.com"
                                                value={contact.email}
                                                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                                                required
                                            />
                                            {emailError && <div style={{color: 'red'}}>{emailError}</div>}
                                        </div>
                                        <div>
                                            <label className="block text-sm mb-1 text-gray-800 dark:text-gray-200">Numer telefonu</label>
                                            <input
                                                type="tel"
                                                className="border p-2 w-full rounded-md bg-transparent text-gray-800 dark:text-gray-500"
                                                placeholder={"+48 123 456 789"}
                                                value={contact.phone}
                                                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                                            />
                                            {phoneError && <div style={{color: 'red'}}>{phoneError}</div>}
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-end gap-3">
                                        <button
                                            type="button"
                                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded dark:bg-blue-800 dark:text-gray-100"
                                            onClick={() => setShowPopup(false)}
                                        >
                                            Anuluj
                                        </button>
                                        <button
                                            type="button"
                                            className="dark:bg-purple-900 text-white px-4 py-2 rounded hover:bg-blue-700 dark:text-gray-100"
                                            onClick={handleFinalSubmit}
                                        >
                                            Zapisz i dodaj
                                        </button>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </div>
    );
};

export default AddProperty;

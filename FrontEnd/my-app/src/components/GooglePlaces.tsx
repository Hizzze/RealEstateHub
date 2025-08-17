import React, { useEffect, useRef, useState } from 'react';

declare global {
    interface Window {
        google: any;
    }
}

type PlaceResult = {
    formatted_address: string;
    latitude?: number | null;
    longitude?: number | null;
    geometry?: {
        location: {
            lat: () => number;
            lng: () => number;
        };
    };
    address_components?: any[];
};

type GooglePlacesAutocompleteProps = {
    onSelect: (place: PlaceResult | null) => void;
};

function GooglePlacesAutocomplete({ onSelect }: GooglePlacesAutocompleteProps) {
    const [inputValue, setInputValue] = useState('');
    const autocompleteRef = useRef<any>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (!window.google) {
            console.error('Google API not loaded');
            return;
        }

        if (inputRef.current) {
            autocompleteRef.current = new window.google.maps.places.Autocomplete(
                inputRef.current,
                {
                    fields: ['formatted_address', 'geometry', 'address_components'],
                }
            );

            // Слушаем событие выбора места
            autocompleteRef.current.addListener('place_changed', () => {
                if (!autocompleteRef.current) return;

                const place = autocompleteRef.current.getPlace();

                if (place?.formatted_address && place.geometry?.location) {
                    setInputValue(place.formatted_address);
                    onSelect({
                        ...place,
                        formatted_address: place.formatted_address,
                        latitude: place.geometry.location.lat(),
                        longitude: place.geometry.location.lng(),
                    });
                } else {
                    onSelect(null);
                }
            });
        }

        // Очистка при размонтировании
        return () => {
            if (autocompleteRef.current) {
                window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
            }
        };
    }, [onSelect]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);

        if (value.trim() === '') {
            onSelect(null);
        }
    };

    return (
        <input
            ref={inputRef}
            type="text"
            value={inputValue}
            placeholder="Lokalizacja"
            onChange={handleInputChange}
            className="bg-purple-500/50 text-gray-800 dark:bg-gray-600/20 rounded px-4 py-2 mr-2 mb-2 placeholder-white/80 focus:outline-none dark:text-gray-200"
        />
    );
}

export default GooglePlacesAutocomplete;
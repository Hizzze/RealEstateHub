import React, { useState, useMemo } from 'react';
import { useJsApiLoader, GoogleMap, Marker, Libraries } from '@react-google-maps/api';

const LIBRARIES: Libraries = ['places'];
const CONTAINER_STYLE = {
    width: '100%',
    height: '400px',
};

interface MapProps {
    lat: number;
    lng: number;
}

const MyMap: React.FC<MapProps> = ({ lat, lng }) => {
    const [map, setMap] = useState<google.maps.Map | null>(null);
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '',
        libraries: LIBRARIES,
    });

    // Проверка валидности координат
    const isValidLocation = useMemo(() => {
        return !isNaN(lat) && !isNaN(lng) &&
            Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    }, [lat, lng]);

    // Кастомная иконка маркера (с проверкой на доступность google.maps)
    const purpleMarkerIcon = useMemo(() => {
        if (!window.google || !window.google.maps) return undefined;

        return {
            url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                    <path fill="#8a2be2" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
            `),
            scaledSize: new window.google.maps.Size(24, 24),
            origin: new window.google.maps.Point(0, 0),
            anchor: new window.google.maps.Point(12, 24)
        };
    }, []);

    if (loadError) {
        return <div className="text-red-500 p-4">Error loading Google Maps</div>;
    }

    if (!isLoaded) {
        return <div className="p-4">Loading map...</div>;
    }

    return (
        <div className="relative w-full h-full" style={{ minHeight: '400px' }}>
            <GoogleMap
                mapContainerStyle={CONTAINER_STYLE}
                center={{ lat, lng }}
                zoom={15}
                onLoad={(map : any) => {
                    setMap(map);
                    setTimeout(() => {
                        if (map) map.setZoom(map.getZoom());
                    }, 100);
                }}
                onUnmount={() => setMap(null)}
                options={{
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: true,
                    styles: [
                        {
                            featureType: "poi",
                            elementType: "labels",
                            stylers: [{ visibility: "off" }]
                        },
                        {
                            featureType: "poi",
                            elementType: "all",
                            stylers: [{ visibility: "on" }]
                        }
                    ]
                }}
            >
                {isValidLocation && purpleMarkerIcon && (
                    <Marker
                        position={{ lat, lng }}
                        icon={purpleMarkerIcon}
                        visible={true}
                        onLoad={() => {
                            if (map) map.setCenter({ lat, lng });
                        }}
                    />
                )}
            </GoogleMap>
        </div>
    );
};

export default React.memo(MyMap);
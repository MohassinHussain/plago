import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { forwardRef, useImperativeHandle } from 'react';
import { Alert, Linking, StyleSheet, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';

export interface MapComponentRef {
    zoomToLocation: (latitude: number, longitude: number) => void;
}

interface MapComponentProps {
    places: any[];
    userLocation: { latitude: number; longitude: number } | null;
    onPlaceSelect: (place: any) => void;
    onMapLongPress: (coordinate: { latitude: number; longitude: number }) => void;
    isCollapsed: boolean;
}

const MapComponent = forwardRef<MapComponentRef, MapComponentProps>(
    ({ places, userLocation, onPlaceSelect, onMapLongPress, isCollapsed }, ref) => {
        const mapRef = React.useRef<MapView>(null);

        useImperativeHandle(ref, () => ({
            zoomToLocation: (latitude, longitude) => {
                mapRef.current?.animateToRegion({
                    latitude,
                    longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                }, 1000);
            }
        }));

        const centerOnUser = () => {
            if (userLocation) {
                mapRef.current?.animateToRegion({
                    latitude: userLocation.latitude,
                    longitude: userLocation.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }, 1000);
            } else {
                Alert.alert(
                    "Location Required",
                    "To center the map, we need access to your location. Please ensure location services are enabled in your device settings.",
                    [
                        { text: "Cancel", style: "cancel" },
                        { text: "Open Settings", onPress: () => Linking.openSettings() }
                    ]
                );
            }
        };

        if (isCollapsed) return null;

        return (
            <View className="flex-1 relative">
                <MapView
                    ref={mapRef}
                    provider={PROVIDER_DEFAULT}
                    style={styles.map}
                    initialRegion={userLocation ? {
                        ...userLocation,
                        latitudeDelta: 0.0922,
                        longitudeDelta: 0.0421,
                    } : {
                        latitude: 37.78825,
                        longitude: -122.4324,
                        latitudeDelta: 0.0922,
                        longitudeDelta: 0.0421,
                    }}
                    customMapStyle={darkMapStyle}
                    toolbarEnabled={true}
                    mapPadding={{ top: 50, right: 0, bottom: 120, left: 0 }}
                    showsUserLocation={true}
                    showsMyLocationButton={false}
                    onLongPress={(e) => onMapLongPress(e.nativeEvent.coordinate)}
                >
                    {/* ... existing markers logic ... */}
                    {places.map((place) => {
                        const isFar = (place.distanceMeters || 0) > 5000;
                        return (
                            <Marker
                                key={place.id}
                                coordinate={{
                                    latitude: Number(place.latitude),
                                    longitude: Number(place.longitude),
                                }}
                                onPress={() => onPlaceSelect(place)}
                            >
                                <View
                                    className={`p-1.5 rounded-full border border-white shadow-xl ${isFar ? 'bg-[#EF4444]' : 'bg-[#13A4EC]'}`}
                                >
                                    <MaterialCommunityIcons
                                        name="map-marker"
                                        size={16}
                                        color="white"
                                    />
                                </View>
                            </Marker>
                        );
                    })}
                </MapView>

                {/* Map Controls */}
                <View className="absolute right-4 bottom-28 gap-4">
                    <TouchableOpacity
                        onPress={centerOnUser}
                        className="bg-[#13A4EC] p-3 rounded-xl shadow-lg"
                    >
                        <MaterialCommunityIcons name="crosshairs-gps" size={24} color="white" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
)
const styles = StyleSheet.create({
    map: {
        ...StyleSheet.absoluteFillObject,
    },
});

const darkMapStyle = [
    {
        "elementType": "geometry",
        "stylers": [{ "color": "#212121" }]
    },
    {
        "elementType": "labels.icon",
        "stylers": [{ "visibility": "off" }]
    },
    {
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#757575" }]
    },
    {
        "elementType": "labels.text.stroke",
        "stylers": [{ "color": "#212121" }]
    },
    {
        "featureType": "administrative",
        "elementType": "geometry",
        "stylers": [{ "color": "#757575" }]
    },
    {
        "featureType": "administrative.country",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#9e9e9e" }]
    },
    {
        "featureType": "administrative.land_parcel",
        "stylers": [{ "visibility": "off" }]
    },
    {
        "featureType": "administrative.locality",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#bdbdbd" }]
    },
    {
        "featureType": "poi",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#757575" }]
    },
    {
        "featureType": "poi.park",
        "elementType": "geometry",
        "stylers": [{ "color": "#181818" }]
    },
    {
        "featureType": "poi.park",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#616161" }]
    },
    {
        "featureType": "poi.park",
        "elementType": "labels.text.stroke",
        "stylers": [{ "color": "#1b1b1b" }]
    },
    {
        "featureType": "road",
        "elementType": "geometry.fill",
        "stylers": [{ "color": "#2c2c2c" }]
    },
    {
        "featureType": "road",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#8a8a8a" }]
    },
    {
        "featureType": "road.arterial",
        "elementType": "geometry",
        "stylers": [{ "color": "#373737" }]
    },
    {
        "featureType": "road.highway",
        "elementType": "geometry",
        "stylers": [{ "color": "#3c3c3c" }]
    },
    {
        "featureType": "road.highway.controlled_access",
        "elementType": "geometry",
        "stylers": [{ "color": "#4e4e4e" }]
    },
    {
        "featureType": "road.local",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#616161" }]
    },
    {
        "featureType": "transit",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#757575" }]
    },
    {
        "featureType": "water",
        "elementType": "geometry",
        "stylers": [{ "color": "#000000" }]
    },
    {
        "featureType": "water",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#3d3d3d" }]
    }
];

export default MapComponent;

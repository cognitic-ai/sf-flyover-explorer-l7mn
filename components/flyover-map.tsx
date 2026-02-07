'use client';

import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import MapView from 'react-native-maps';

import * as AC from '@bacons/apple-colors';

export const FlyoverMap = ({
  center,
  altitude,
}: {
  center: { latitude: number; longitude: number };
  altitude?: number;
}) => {
  const mapRef = useRef<import('react-native-maps').default>(null);

  const heading = useRef(0);
  const previousCenter = useRef(center);
  const interval = useRef<ReturnType<typeof requestAnimationFrame>>();
  const animatingRef = useRef<ReturnType<typeof setTimeout>>();

  const pitch = 60;
  const speed = 0.1;

  const animateCamera = useCallback(() => {
    if (process.env.EXPO_OS === 'web') return;
    if (!mapRef.current) return;

    mapRef.current.setCamera({
      center,
      pitch,
      altitude: altitude || 1500,
      heading: (heading.current = (heading.current - speed) % 360),
    });

    interval.current = requestAnimationFrame(animateCamera);
  }, [center, altitude]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        animateCamera();
      } else {
        if (interval.current) {
          cancelAnimationFrame(interval.current);
        }
      }
    });

    return () => {
      subscription.remove();
      if (interval.current) {
        cancelAnimationFrame(interval.current);
      }
    };
  }, [animateCamera]);

  useEffect(() => {
    if (
      mapRef.current &&
      (previousCenter.current.latitude !== center.latitude ||
        previousCenter.current.longitude !== center.longitude)
    ) {
      if (interval.current) {
        cancelAnimationFrame(interval.current);
      }
      if (animatingRef.current) {
        clearTimeout(animatingRef.current);
      }

      previousCenter.current = center;

      mapRef.current?.animateCamera(
        {
          center,
          pitch,
          altitude: altitude || 1500,
          heading: heading.current,
        },
        {
          duration: 2000,
        }
      );

      animatingRef.current = setTimeout(() => {
        animateCamera();
      }, 2000);
    } else {
      animateCamera();
    }

    return () => {
      if (interval.current) {
        cancelAnimationFrame(interval.current);
      }
    };
  }, [mapRef, animateCamera, altitude, center]);

  return (
    <MapView
      ref={mapRef}
      style={{
        flex: 1,
        backgroundColor: AC.systemBackground,
      }}
      mapType="satelliteFlyover"
      showsCompass={false}
      userInterfaceStyle="dark"
      onTouchStart={() => {
        if (interval.current) {
          cancelAnimationFrame(interval.current);
        }
      }}
      showsIndoorLevelPicker={false}
      showsMyLocationButton={false}
      showsPointsOfInterest={false}
      showsBuildings={true}
      initialRegion={{
        latitude: center.latitude,
        longitude: center.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }}
    />
  );
};
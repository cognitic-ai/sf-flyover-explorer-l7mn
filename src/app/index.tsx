import { useState, useRef } from "react";
import { View, Text, TouchableOpacity, Dimensions, ScrollView } from "react-native";
import { FlyoverMap } from "../../components/flyover-map";
import * as AC from "@bacons/apple-colors";
import { GlassView } from "expo-glass-effect";
import { LOCATIONS } from './locations'

export default function Page() {
  const [currentLocation, setCurrentLocation] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const { width } = Dimensions.get('window');

  const location = LOCATIONS[currentLocation];

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    if (index !== currentLocation && index < LOCATIONS.length) {
      setCurrentLocation(index);
    }
  };

  const scrollToIndex = (index: number) => {
    setCurrentLocation(index);
    scrollViewRef.current?.scrollTo({ x: index * width, animated: true });
  };

  return (
    <View style={{ flex: 1, backgroundColor: AC.systemBackground }}>
      <FlyoverMap
        center={location.coordinate}
        altitude={location.altitude || 1500}
      />

      <View style={{
        position: 'absolute',
        bottom: 32,
        left: 0,
        right: 0,
        height: 160
      }}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {LOCATIONS.map((location) => (
            <View key={location.id} style={{ width: width }}>
              <GlassView
                style={{
                  borderRadius: 24,
                  overflow: 'hidden',
                  height: 120,
                  padding: 20,
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  marginHorizontal: 16
                }}
              >
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <Text style={{
                    color: 'white',
                    fontSize: 22,
                    fontWeight: 'bold',
                    fontFamily: 'ui-rounded'
                  }}>
                    {location.name}
                  </Text>
                  <Text style={{
                    color: AC.systemGray,
                    fontSize: 16,
                    fontFamily: 'system-ui',
                    marginTop: 8
                  }}>
                    {location.description}
                  </Text>
                </View>
              </GlassView>
            </View>
          ))}
        </ScrollView>

        <View style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 16,
          gap: 12
        }}>
          {LOCATIONS.map((_, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => scrollToIndex(index)}
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: index === currentLocation ? AC.systemBlue : 'rgba(255,255,255,0.3)',
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

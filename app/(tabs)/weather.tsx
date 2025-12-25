import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useRouter } from "expo-router"
import * as Notifications from "expo-notifications"

const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const CITY_KEY = "HOME_CITY";
const UNIT_KEY = "WEATHER_UNIT";

const scheduleDailyNotification = async (
  city: string,
  min: number,
  max: number,
  unitSymbol: string
) => {
  await Notifications.cancelAllScheduledNotificationsAsync();
  
};

export default function WeatherScreen() {
  const [city, setCity] = useState<string | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const unitSymbol = unit === "metric" ? "°C" : "°F";

  useEffect(() => {
    const loadSettings = async () => {
        const savedCity = await AsyncStorage.getItem(CITY_KEY);
        const savedUnit = await AsyncStorage.getItem(UNIT_KEY);

        if(!savedCity){
            router.replace("/");
            return;
        }

        setCity(savedCity);

        if(savedUnit === "metric" || savedUnit === "imperial"){
            setUnit(savedUnit);
        }
    };
    loadSettings();
  }, []);

  //Fetch weather whenever city changes
  useEffect(() =>{
    if(!city) return;

    setLoading(true);
    setError(null);

    fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${unit}&appid=${API_KEY}`
    )
    .then((res) =>{
      if(!res.ok){
        throw new Error("City not found");
      }
      return res.json();
    })
    .then((data) => {
      setWeather(data);
      setLoading(false);
    })
    .catch((err) => {
      setError(err.message || "Failed to fetch weather");
      setLoading(false);
    })
  }, [city, unit]); 

  
    const toggleUnit = async () => {
      const newUnit = unit === "metric" ? "imperial" : "metric";
      setUnit(newUnit);
      await AsyncStorage.setItem(UNIT_KEY, newUnit);
    };
  
    
    const changeCity = async () => {
      await AsyncStorage.multiRemove([CITY_KEY, UNIT_KEY]);
      setCity(null);
      setWeather(null);
      router.replace("/");
    };

  if(loading && !weather && !error){
    return(
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  if(error){
    return(
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>

        <TouchableOpacity onPress={changeCity}>
            <Text style={styles.changeLink}>Change Home Location</Text>
        </TouchableOpacity>
      </View>      
    );
  }

  if (!weather) {
    return (
        <View style={styles.container}>
        <ActivityIndicator size="large" color="#fff" />
        </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.city}>{weather.name}</Text>

      <Text style={styles.temp}>
        {Math.round(weather.main.temp)}{unitSymbol}
      </Text>
      
      <Text style={styles.desc}>
        {weather.weather[0].description}
      </Text>

      <View style={styles.minMaxRow}>
        <Text style={styles.minMax}>
          Min: {Math.round(weather.main.temp_min)}{unitSymbol}
        </Text>
        <Text style={styles.minMax}>
          Max: {Math.round(weather.main.temp_max)}{unitSymbol}
        </Text>
      </View>

      <TouchableOpacity style={[styles.button,  { opacity: 0.9 }]} onPress={toggleUnit}>
        <Text style={styles.buttonText}>
          Switch to {unit === "metric" ? "°F" : "°C"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={changeCity}>
        <Text style={styles.changeLink}>Change Home Location</Text>
      </TouchableOpacity>
    </View>
    
  );
}

const styles = StyleSheet.create({
  container:{
    flex: 1,
    backgroundColor: "#0a1e3f",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  button: {
    backgroundColor: "#1e90ff",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  }, 
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  city:{
    fontSize: 28,
    color: "#fff",
    marginBottom: 8,
  },
  temp: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#fff",
  },
  desc: {
    fontSize: 20,
    color: "#ddd",
    marginTop: 8,
  },
  error: {
    color: "red",
    fontSize: 18,
    marginBottom: 12,
  },
  minMaxRow: {
    flexDirection: "row",
    gap: 20,
    marginTop: 12, 
  },
  minMax: {
    fontSize: 16, 
    color: "#ccc",
  },
  changeLink: {
    marginTop: 20,
    color: "#1e90ff",
    fontSize: 16,
  }
});

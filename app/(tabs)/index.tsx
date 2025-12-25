import { View, Text, StyleSheet, ActivityIndicator, TextInput, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useRouter } from "expo-router"

const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const STORAGE_KEY = "HOME_CITY";
const UNIT_STORAGE_KEY = "WEATHER_UNIT";

export default function HomeScreen() {
  const [city, setCity] = useState("");
  const router = useRouter();

//load saved home city on app start
useEffect(() =>{
  const loadCity = async () => {
    const savedCity = await AsyncStorage.getItem(STORAGE_KEY);
    if (savedCity){
      router.replace("/weather")
    }
  };
  loadCity();
}, []);

  const saveCity = async () => {
    if(!city.trim()) return;

    await AsyncStorage.setItem(STORAGE_KEY, city);
    router.push("/weather");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set Home Location</Text>

      <TextInput 
        style={styles.input}
        placeholder="Enter location"
        placeholderTextColor={"#aaa"}
        value={city}
        onChangeText={setCity}
      />

      <TouchableOpacity style={styles.button} onPress={saveCity}>
        <Text style={styles.buttonText}>Save</Text>
      </TouchableOpacity>
    </View>
  )
  
}

const styles = StyleSheet.create({
  container:{
    flex: 1,
    backgroundColor: "#0a1e3f",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 24, 
    color: "#fff",
    marginBottom: 16,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#555",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
    marginBottom: 12,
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
});

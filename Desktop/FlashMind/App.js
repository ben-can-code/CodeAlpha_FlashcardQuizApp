import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, TextInput,
  Modal, ScrollView, Animated, StatusBar, Alert,
  Dimensions, Platform,
} from "react-native";
import * as Speech from "expo-speech";
import { lightTheme, darkTheme } from "./theme";
import {
  getFlashcards, addFlashcard, deleteFlashcard,
  updateScore, getStats, getCategories, addCategory,
} from "./database";
import { syncToFirebase, syncFromFirebase } from "./firebaseSync";

const { width } = Dimensions.get("window");

// ─── Screens ──────────────────────────────────────────────────────────────────
import HomeScreen from "./screens/HomeScreen";
import QuizScreen from "./screens/QuizScreen";
import StatsScreen from "./screens/StatsScreen";
import TimerQuizScreen from "./screens/TimerQuizScreen";

export default function App() {
  const [theme, setTheme] = useState(lightTheme);
  const [screen, setScreen] = useState("home"); // home | quiz | stats | timer
  const [flashcards, setFlashcards] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [stats, setStats] = useState({ total: 0, correct: 0, incorrect: 0 });
  const [syncing, setSyncing] = useState(false);

  const toggleTheme = () =>
    setTheme((t) => (t.dark ? lightTheme : darkTheme));

  const loadData = useCallback(async () => {
    const cats = await getCategories();
    const cards = await getFlashcards(selectedCategory);
    const s = await getStats();
    setCategories(cats);
    setFlashcards(cards);
    setStats(s);
  }, [selectedCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddCard = async (question, answer, categoryId) => {
    await addFlashcard(question, answer, categoryId);
    await loadData();
  };

  const handleDelete = async (id) => {
    await deleteFlashcard(id);
    await loadData();
  };

  const handleScore = async (id, correct) => {
    await updateScore(id, correct);
    await loadData();
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncToFirebase(flashcards);
      Alert.alert("Sync", "Flashcards synced to Firebase successfully!");
    } catch (e) {
      Alert.alert("Sync Error", "Configure Firebase in firebaseConfig.js first.");
    }
    setSyncing(false);
  };

  const screenProps = {
    theme, flashcards, categories, selectedCategory,
    setSelectedCategory, stats, onAddCard: handleAddCard,
    onDelete: handleDelete, onScore: handleScore,
    onNavigate: setScreen, onSync: handleSync, syncing,
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />
      {screen === "home" && <HomeScreen {...screenProps} onToggleTheme={toggleTheme} />}
      {screen === "quiz" && <QuizScreen {...screenProps} />}
      {screen === "stats" && <StatsScreen {...screenProps} />}
      {screen === "timer" && <TimerQuizScreen {...screenProps} />}

      {/* Bottom Navigation */}
      <View style={[navStyles.nav, { backgroundColor: theme.navBg, borderTopColor: theme.border }]}>
        {[
          { id: "home", label: "🏠 Home" },
          { id: "quiz", label: "🃏 Quiz" },
          { id: "timer", label: "⏱ Timer" },
          { id: "stats", label: "📊 Stats" },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[navStyles.tab, screen === tab.id && { borderTopColor: theme.primary, borderTopWidth: 3 }]}
            onPress={() => setScreen(tab.id)}
          >
            <Text style={[navStyles.tabText, { color: screen === tab.id ? theme.primary : theme.subtext }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const navStyles = StyleSheet.create({
  nav: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 20 : 8,
    paddingTop: 8,
    elevation: 10,
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tab: { flex: 1, alignItems: "center", paddingTop: 4 },
  tabText: { fontSize: 12, fontWeight: "600", marginTop: 2 },
});

import React, { useState, useRef } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Dimensions, ScrollView,
} from "react-native";
import * as Speech from "expo-speech";

const { width } = Dimensions.get("window");

export default function QuizScreen({ theme, flashcards, onScore, onNavigate, selectedCategory }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionIncorrect, setSessionIncorrect] = useState(0);
  const [done, setDone] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const t = theme;

  const cards = flashcards;

  const flipCard = () => {
    Animated.spring(flipAnim, {
      toValue: flipped ? 0 : 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
    setFlipped(!flipped);
  };

  const frontInterpolate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const backInterpolate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

  const slideNext = (correct) => {
    if (correct) setSessionCorrect((c) => c + 1);
    else setSessionIncorrect((c) => c + 1);
    onScore(cards[index].id, correct);

    Animated.sequence([
      Animated.timing(slideAnim, { toValue: correct ? -width : width, duration: 250, useNativeDriver: true }),
    ]).start(() => {
      slideAnim.setValue(correct ? width : -width);
      flipAnim.setValue(0);
      setFlipped(false);
      if (index + 1 >= cards.length) {
        setDone(true);
      } else {
        setIndex((i) => i + 1);
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      }
    });
  };

  const speak = () => {
    if (!cards[index]) return;
    const text = flipped ? cards[index].answer : cards[index].question;
    Speech.speak(text, { language: "en-US", rate: 0.9 });
  };

  const restart = () => {
    setIndex(0); setFlipped(false); setDone(false);
    setSessionCorrect(0); setSessionIncorrect(0);
    flipAnim.setValue(0); slideAnim.setValue(0);
  };

  if (cards.length === 0) {
    return (
      <View style={[s.center, { backgroundColor: t.background }]}>
        <Text style={{ fontSize: 48 }}>📭</Text>
        <Text style={[s.emptyText, { color: t.subtext }]}>No cards to study!</Text>
        <TouchableOpacity style={[s.btn, { backgroundColor: t.primary }]} onPress={() => onNavigate("home")}>
          <Text style={s.btnText}>Add Cards</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (done) {
    const total = sessionCorrect + sessionIncorrect;
    const pct = total > 0 ? Math.round((sessionCorrect / total) * 100) : 0;
    return (
      <View style={[s.center, { backgroundColor: t.background }]}>
        <Text style={{ fontSize: 56 }}>{pct >= 70 ? "🎉" : "💪"}</Text>
        <Text style={[s.doneTitle, { color: t.text }]}>Session Complete!</Text>
        <View style={[s.scoreBox, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[s.pct, { color: pct >= 70 ? t.success : t.warning }]}>{pct}%</Text>
          <Text style={[{ color: t.subtext }]}>Accuracy</Text>
          <View style={s.scoreRow}>
            <Text style={{ color: t.success, fontWeight: "700" }}>✓ {sessionCorrect} Correct</Text>
            <Text style={{ color: t.danger, fontWeight: "700" }}>✗ {sessionIncorrect} Wrong</Text>
          </View>
        </View>
        <TouchableOpacity style={[s.btn, { backgroundColor: t.primary }]} onPress={restart}>
          <Text style={s.btnText}>Study Again</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.btn, { backgroundColor: t.border, marginTop: 8 }]} onPress={() => onNavigate("home")}>
          <Text style={[s.btnText, { color: t.text }]}>Back Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const card = cards[index];

  return (
    <View style={[s.container, { backgroundColor: t.background }]}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => onNavigate("home")} style={[s.backBtn, { backgroundColor: t.card }]}>
          <Text style={{ color: t.primary, fontWeight: "700" }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[s.progress, { color: t.subtext }]}>{index + 1} / {cards.length}</Text>
        <TouchableOpacity onPress={speak} style={[s.backBtn, { backgroundColor: t.card }]}>
          <Text>🔊</Text>
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={[s.progressBar, { backgroundColor: t.border }]}>
        <View style={[s.progressFill, { backgroundColor: t.primary, width: `${((index) / cards.length) * 100}%` }]} />
      </View>

      {/* Session score */}
      <View style={s.sessionRow}>
        <Text style={{ color: t.success, fontWeight: "700" }}>✓ {sessionCorrect}</Text>
        <Text style={{ color: t.subtext, fontSize: 12 }}>Tap card to flip</Text>
        <Text style={{ color: t.danger, fontWeight: "700" }}>✗ {sessionIncorrect}</Text>
      </View>

      {/* Flip Card */}
      <TouchableOpacity onPress={flipCard} activeOpacity={0.9} style={s.cardWrapper}>
        <Animated.View style={[s.flipCard, { backgroundColor: t.card, borderColor: t.border, transform: [{ translateX: slideAnim }, { rotateY: frontInterpolate }] }]}>
          <Text style={[s.cardLabel, { color: t.primary }]}>QUESTION</Text>
          <Text style={[s.cardText, { color: t.text }]}>{card.question}</Text>
          <Text style={[s.tapHint, { color: t.subtext }]}>Tap to reveal answer</Text>
        </Animated.View>
        <Animated.View style={[s.flipCard, s.flipCardBack, { backgroundColor: t.primaryLight, borderColor: t.primary, transform: [{ translateX: slideAnim }, { rotateY: backInterpolate }] }]}>
          <Text style={[s.cardLabel, { color: t.primary }]}>ANSWER</Text>
          <Text style={[s.cardText, { color: t.text }]}>{card.answer}</Text>
        </Animated.View>
      </TouchableOpacity>

      {/* Buttons */}
      {flipped && (
        <View style={s.actionRow}>
          <TouchableOpacity style={[s.actionBtn, { backgroundColor: t.danger }]} onPress={() => slideNext(false)}>
            <Text style={s.actionBtnIcon}>✗</Text>
            <Text style={s.actionBtnText}>Wrong</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.actionBtn, { backgroundColor: t.success }]} onPress={() => slideNext(true)}>
            <Text style={s.actionBtnIcon}>✓</Text>
            <Text style={s.actionBtnText}>Correct</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 50 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, paddingTop: 50 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  backBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  progress: { fontSize: 14, fontWeight: "600" },
  progressBar: { height: 6, borderRadius: 3, marginBottom: 12, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  sessionRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  cardWrapper: { flex: 1, marginBottom: 20 },
  flipCard: { position: "absolute", width: "100%", height: "100%", borderRadius: 20, padding: 32, alignItems: "center", justifyContent: "center", borderWidth: 1, backfaceVisibility: "hidden" },
  flipCardBack: { },
  cardLabel: { fontSize: 12, fontWeight: "800", letterSpacing: 2, marginBottom: 16 },
  cardText: { fontSize: 22, fontWeight: "700", textAlign: "center", lineHeight: 32 },
  tapHint: { position: "absolute", bottom: 20, fontSize: 12 },
  actionRow: { flexDirection: "row", gap: 16, paddingBottom: 80 },
  actionBtn: { flex: 1, borderRadius: 16, padding: 18, alignItems: "center" },
  actionBtnIcon: { fontSize: 24, color: "#fff" },
  actionBtnText: { color: "#fff", fontWeight: "700", fontSize: 14, marginTop: 4 },
  emptyText: { fontSize: 18, marginTop: 12, marginBottom: 24 },
  btn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14, marginTop: 16 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  doneTitle: { fontSize: 28, fontWeight: "800", marginTop: 12, marginBottom: 20 },
  scoreBox: { borderRadius: 20, padding: 24, alignItems: "center", borderWidth: 1, marginBottom: 16, width: "80%" },
  pct: { fontSize: 56, fontWeight: "900" },
  scoreRow: { flexDirection: "row", gap: 20, marginTop: 12 },
});

import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, Animated,
} from "react-native";
import * as Speech from "expo-speech";

const TIME_LIMIT = 15; // seconds per card

export default function TimerQuizScreen({ theme, flashcards, onScore, onNavigate }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [done, setDone] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [started, setStarted] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const t = theme;

  const cards = flashcards;

  useEffect(() => {
    if (started && !done) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [index, started, done]);

  const handleTimeout = () => {
    // shake animation
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
    nextCard(false);
  };

  const flipCard = () => {
    Animated.spring(flipAnim, { toValue: flipped ? 0 : 1, useNativeDriver: true, friction: 8 }).start();
    setFlipped(!flipped);
  };

  const nextCard = (isCorrect) => {
    clearInterval(timerRef.current);
    if (isCorrect !== null) {
      if (isCorrect) setCorrect((c) => c + 1);
      else setIncorrect((c) => c + 1);
      if (cards[index]) onScore(cards[index].id, isCorrect);
    }
    flipAnim.setValue(0);
    setFlipped(false);
    setTimeLeft(TIME_LIMIT);
    if (index + 1 >= cards.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const restart = () => {
    setIndex(0); setFlipped(false); setDone(false);
    setCorrect(0); setIncorrect(0); setTimeLeft(TIME_LIMIT);
    flipAnim.setValue(0); setStarted(false);
  };

  const frontInterp = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const backInterp = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

  const timerColor = timeLeft <= 5 ? t.danger : timeLeft <= 10 ? t.warning : t.success;
  const pct = cards.length > 0 ? Math.round((correct / cards.length) * 100) : 0;

  if (cards.length === 0) {
    return (
      <View style={[s.center, { backgroundColor: t.background }]}>
        <Text style={{ fontSize: 48 }}>📭</Text>
        <Text style={[s.emptyText, { color: t.subtext }]}>No cards available!</Text>
        <TouchableOpacity style={[s.btn, { backgroundColor: t.primary }]} onPress={() => onNavigate("home")}>
          <Text style={s.btnText}>Add Cards</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!started) {
    return (
      <View style={[s.center, { backgroundColor: t.background }]}>
        <Text style={{ fontSize: 56 }}>⏱</Text>
        <Text style={[s.title, { color: t.text }]}>Timer Quiz</Text>
        <Text style={[s.sub, { color: t.subtext }]}>{cards.length} cards • {TIME_LIMIT}s per card</Text>
        <Text style={[s.sub, { color: t.subtext, marginTop: 8 }]}>Flip the card then mark correct or wrong before time runs out!</Text>
        <TouchableOpacity style={[s.btn, { backgroundColor: t.primary, marginTop: 24 }]} onPress={() => setStarted(true)}>
          <Text style={s.btnText}>Start Quiz</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (done) {
    return (
      <View style={[s.center, { backgroundColor: t.background }]}>
        <Text style={{ fontSize: 56 }}>{pct >= 70 ? "🏆" : "💪"}</Text>
        <Text style={[s.title, { color: t.text }]}>Time's Up!</Text>
        <View style={[s.scoreBox, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[s.pct, { color: pct >= 70 ? t.success : t.warning }]}>{pct}%</Text>
          <View style={s.scoreRow}>
            <Text style={{ color: t.success, fontWeight: "700", fontSize: 16 }}>✓ {correct}</Text>
            <Text style={{ color: t.danger, fontWeight: "700", fontSize: 16 }}>✗ {incorrect}</Text>
          </View>
        </View>
        <TouchableOpacity style={[s.btn, { backgroundColor: t.primary }]} onPress={restart}>
          <Text style={s.btnText}>Play Again</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.btn, { backgroundColor: t.border, marginTop: 8 }]} onPress={() => onNavigate("home")}>
          <Text style={[s.btnText, { color: t.text }]}>Home</Text>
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
        <View style={[s.timerCircle, { borderColor: timerColor }]}>
          <Text style={[s.timerText, { color: timerColor }]}>{timeLeft}</Text>
        </View>
      </View>

      {/* Timer bar */}
      <View style={[s.timerBar, { backgroundColor: t.border }]}>
        <Animated.View style={[s.timerFill, { backgroundColor: timerColor, width: `${(timeLeft / TIME_LIMIT) * 100}%` }]} />
      </View>

      <View style={s.sessionRow}>
        <Text style={{ color: t.success, fontWeight: "700" }}>✓ {correct}</Text>
        <Text style={{ color: t.subtext, fontSize: 12 }}>Tap to flip</Text>
        <Text style={{ color: t.danger, fontWeight: "700" }}>✗ {incorrect}</Text>
      </View>

      <Animated.View style={{ flex: 1, transform: [{ translateX: shakeAnim }] }}>
        <TouchableOpacity onPress={flipCard} activeOpacity={0.9} style={s.cardWrapper}>
          <Animated.View style={[s.flipCard, { backgroundColor: t.card, borderColor: t.border, transform: [{ rotateY: frontInterp }] }]}>
            <Text style={[s.cardLabel, { color: t.primary }]}>QUESTION</Text>
            <Text style={[s.cardText, { color: t.text }]}>{card.question}</Text>
          </Animated.View>
          <Animated.View style={[s.flipCard, s.flipCardBack, { backgroundColor: t.primaryLight, borderColor: t.primary, transform: [{ rotateY: backInterp }] }]}>
            <Text style={[s.cardLabel, { color: t.primary }]}>ANSWER</Text>
            <Text style={[s.cardText, { color: t.text }]}>{card.answer}</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>

      {flipped && (
        <View style={s.actionRow}>
          <TouchableOpacity style={[s.actionBtn, { backgroundColor: t.danger }]} onPress={() => nextCard(false)}>
            <Text style={s.actionBtnIcon}>✗</Text>
            <Text style={s.actionBtnText}>Wrong</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.actionBtn, { backgroundColor: t.success }]} onPress={() => nextCard(true)}>
            <Text style={s.actionBtnIcon}>✓</Text>
            <Text style={s.actionBtnText}>Correct</Text>
          </TouchableOpacity>
        </View>
      )}

      {!flipped && (
        <TouchableOpacity style={[s.skipBtn, { borderColor: t.border }]} onPress={() => nextCard(false)}>
          <Text style={{ color: t.subtext }}>Skip →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 50 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  backBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  progress: { fontSize: 14, fontWeight: "600" },
  timerCircle: { width: 44, height: 44, borderRadius: 22, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  timerText: { fontWeight: "900", fontSize: 16 },
  timerBar: { height: 6, borderRadius: 3, marginBottom: 12, overflow: "hidden" },
  timerFill: { height: "100%", borderRadius: 3 },
  sessionRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  cardWrapper: { flex: 1, marginBottom: 12 },
  flipCard: { position: "absolute", width: "100%", height: "100%", borderRadius: 20, padding: 32, alignItems: "center", justifyContent: "center", borderWidth: 1, backfaceVisibility: "hidden" },
  flipCardBack: {},
  cardLabel: { fontSize: 12, fontWeight: "800", letterSpacing: 2, marginBottom: 16 },
  cardText: { fontSize: 22, fontWeight: "700", textAlign: "center", lineHeight: 32 },
  actionRow: { flexDirection: "row", gap: 16, paddingBottom: 80 },
  actionBtn: { flex: 1, borderRadius: 16, padding: 18, alignItems: "center" },
  actionBtnIcon: { fontSize: 24, color: "#fff" },
  actionBtnText: { color: "#fff", fontWeight: "700", fontSize: 14, marginTop: 4 },
  skipBtn: { borderWidth: 1, borderRadius: 12, padding: 12, alignItems: "center", marginBottom: 80 },
  title: { fontSize: 28, fontWeight: "800", marginTop: 12 },
  sub: { fontSize: 14, marginTop: 6, textAlign: "center" },
  emptyText: { fontSize: 18, marginTop: 12, marginBottom: 24 },
  btn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14, marginTop: 16 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  scoreBox: { borderRadius: 20, padding: 24, alignItems: "center", borderWidth: 1, marginBottom: 16, width: "80%" },
  pct: { fontSize: 56, fontWeight: "900" },
  scoreRow: { flexDirection: "row", gap: 24, marginTop: 12 },
});

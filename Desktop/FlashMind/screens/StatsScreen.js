import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from "react-native";
import { getDB } from "../database";

const { width } = Dimensions.get("window");

export default function StatsScreen({ theme, stats, flashcards, categories, onNavigate }) {
  const [catStats, setCatStats] = useState([]);
  const t = theme;

  useEffect(() => {
    loadCatStats();
  }, [flashcards]);

  const loadCatStats = async () => {
    try {
      const db = await getDB();
      const rows = await db.getAllAsync(`
        SELECT c.name, c.color,
          COUNT(f.id) as total,
          SUM(f.correct) as correct,
          SUM(f.incorrect) as incorrect
        FROM categories c
        LEFT JOIN flashcards f ON f.category_id = c.id
        GROUP BY c.id
      `);
      setCatStats(rows);
    } catch (e) {}
  };

  const total = stats.correct + stats.incorrect;
  const accuracy = total > 0 ? Math.round((stats.correct / total) * 100) : 0;

  const getGrade = (pct) => {
    if (pct >= 90) return { label: "A+", color: "#10B981" };
    if (pct >= 80) return { label: "A", color: "#10B981" };
    if (pct >= 70) return { label: "B", color: "#3B82F6" };
    if (pct >= 60) return { label: "C", color: "#F59E0B" };
    return { label: "D", color: "#EF4444" };
  };

  const grade = getGrade(accuracy);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => onNavigate("home")} style={[s.backBtn, { backgroundColor: t.card }]}>
          <Text style={{ color: t.primary, fontWeight: "700" }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[s.title, { color: t.text }]}>📊 Statistics</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Grade Card */}
      <View style={[s.gradeCard, { backgroundColor: t.primary }]}>
        <Text style={s.gradeLabel}>Overall Grade</Text>
        <Text style={[s.gradeValue, { color: "#fff" }]}>{grade.label}</Text>
        <Text style={s.gradeSubtext}>{accuracy}% accuracy</Text>
      </View>

      {/* Summary Row */}
      <View style={s.summaryRow}>
        <View style={[s.summaryCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[s.summaryNum, { color: t.primary }]}>{stats.total}</Text>
          <Text style={[s.summaryLabel, { color: t.subtext }]}>Total Cards</Text>
        </View>
        <View style={[s.summaryCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[s.summaryNum, { color: t.success }]}>{stats.correct || 0}</Text>
          <Text style={[s.summaryLabel, { color: t.subtext }]}>Correct</Text>
        </View>
        <View style={[s.summaryCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[s.summaryNum, { color: t.danger }]}>{stats.incorrect || 0}</Text>
          <Text style={[s.summaryLabel, { color: t.subtext }]}>Wrong</Text>
        </View>
      </View>

      {/* Accuracy Bar */}
      <View style={[s.section, { backgroundColor: t.card, borderColor: t.border }]}>
        <Text style={[s.sectionTitle, { color: t.text }]}>Accuracy</Text>
        <View style={[s.barBg, { backgroundColor: t.border }]}>
          <View style={[s.barFill, { backgroundColor: t.success, width: `${accuracy}%` }]} />
        </View>
        <Text style={[s.barLabel, { color: t.subtext }]}>{accuracy}% of answers correct</Text>
      </View>

      {/* Category Breakdown */}
      <Text style={[s.sectionHeader, { color: t.text }]}>By Category</Text>
      {catStats.map((cat, i) => {
        const catTotal = (cat.correct || 0) + (cat.incorrect || 0);
        const catPct = catTotal > 0 ? Math.round(((cat.correct || 0) / catTotal) * 100) : 0;
        return (
          <View key={i} style={[s.catRow, { backgroundColor: t.card, borderColor: t.border }]}>
            <View style={[s.catDot, { backgroundColor: cat.color || t.primary }]} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={[s.catName, { color: t.text }]}>{cat.name}</Text>
                <Text style={{ color: t.subtext, fontSize: 12 }}>{cat.total || 0} cards</Text>
              </View>
              <View style={[s.barBg, { backgroundColor: t.border, marginTop: 6, height: 6 }]}>
                <View style={[s.barFill, { backgroundColor: cat.color || t.primary, width: `${catPct}%`, height: 6 }]} />
              </View>
              <View style={{ flexDirection: "row", gap: 12, marginTop: 4 }}>
                <Text style={{ color: t.success, fontSize: 11 }}>✓ {cat.correct || 0}</Text>
                <Text style={{ color: t.danger, fontSize: 11 }}>✗ {cat.incorrect || 0}</Text>
                <Text style={{ color: t.primary, fontSize: 11, fontWeight: "700" }}>{catPct}%</Text>
              </View>
            </View>
          </View>
        );
      })}

      {total === 0 && (
        <View style={[s.emptyBox, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={{ fontSize: 40 }}>📈</Text>
          <Text style={[{ color: t.subtext, marginTop: 8 }]}>No quiz sessions yet.</Text>
          <Text style={[{ color: t.subtext, fontSize: 12, marginTop: 4 }]}>Complete a quiz to see your stats!</Text>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 40, marginBottom: 16 },
  backBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  title: { fontSize: 18, fontWeight: "800" },
  gradeCard: { borderRadius: 20, padding: 28, alignItems: "center", marginBottom: 16 },
  gradeLabel: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "600", letterSpacing: 1 },
  gradeValue: { fontSize: 64, fontWeight: "900", lineHeight: 76 },
  gradeSubtext: { color: "rgba(255,255,255,0.8)", fontSize: 14 },
  summaryRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  summaryCard: { flex: 1, borderRadius: 14, padding: 16, alignItems: "center", borderWidth: 1 },
  summaryNum: { fontSize: 28, fontWeight: "900" },
  summaryLabel: { fontSize: 11, marginTop: 2, fontWeight: "600" },
  section: { borderRadius: 14, padding: 16, borderWidth: 1, marginBottom: 16 },
  sectionTitle: { fontSize: 14, fontWeight: "700", marginBottom: 12 },
  barBg: { height: 10, borderRadius: 5, overflow: "hidden", marginBottom: 6 },
  barFill: { height: "100%", borderRadius: 5 },
  barLabel: { fontSize: 12 },
  sectionHeader: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  catRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1 },
  catDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  catName: { fontSize: 14, fontWeight: "700" },
  emptyBox: { borderRadius: 14, padding: 32, alignItems: "center", borderWidth: 1, marginTop: 8 },
});

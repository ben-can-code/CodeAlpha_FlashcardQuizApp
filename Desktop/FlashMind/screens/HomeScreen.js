import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, TextInput,
  Modal, ScrollView, FlatList, Animated,
} from "react-native";
import { addCategory } from "../database";

export default function HomeScreen({
  theme, flashcards, categories, selectedCategory,
  setSelectedCategory, onAddCard, onDelete, onNavigate,
  onToggleTheme, onSync, syncing,
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const [catModal, setCatModal] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [categoryId, setCategoryId] = useState(1);
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("#6C63FF");
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const COLORS = ["#6C63FF","#FF6584","#43C59E","#FFB347","#3B82F6","#EC4899"];

  const handleAdd = async () => {
    if (!question.trim() || !answer.trim()) return;
    await onAddCard(question.trim(), answer.trim(), categoryId);
    setQuestion(""); setAnswer(""); setModalVisible(false);
  };

  const handleAddCat = async () => {
    if (!newCatName.trim()) return;
    await addCategory(newCatName.trim(), newCatColor);
    setNewCatName(""); setCatModal(false);
  };

  const pulse = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.05, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const t = theme;

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      {/* Header */}
      <View style={[s.header, { backgroundColor: t.primary }]}>
        <Text style={s.headerTitle}>⚡ FlashMind</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity style={s.iconBtn} onPress={onToggleTheme}>
            <Text style={s.iconBtnText}>{t.dark ? "☀️" : "🌙"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.iconBtn} onPress={onSync} disabled={syncing}>
            <Text style={s.iconBtnText}>{syncing ? "⏳" : "☁️"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {/* Categories */}
        <View style={s.sectionRow}>
          <Text style={[s.sectionTitle, { color: t.text }]}>Categories</Text>
          <TouchableOpacity onPress={() => setCatModal(true)}>
            <Text style={[s.seeAll, { color: t.primary }]}>+ New</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          <TouchableOpacity
            style={[s.catChip, { backgroundColor: !selectedCategory ? t.primary : t.card, borderColor: t.border }]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={{ color: !selectedCategory ? "#fff" : t.text, fontWeight: "600" }}>All</Text>
          </TouchableOpacity>
          {categories.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[s.catChip, { backgroundColor: selectedCategory === c.id ? c.color : t.card, borderColor: c.color }]}
              onPress={() => setSelectedCategory(selectedCategory === c.id ? null : c.id)}
            >
              <Text style={{ color: selectedCategory === c.id ? "#fff" : t.text, fontWeight: "600" }}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Quick Actions */}
        <View style={[s.actionsRow]}>
          <TouchableOpacity style={[s.actionCard, { backgroundColor: t.primary }]} onPress={() => onNavigate("quiz")}>
            <Text style={s.actionIcon}>🃏</Text>
            <Text style={s.actionLabel}>Study</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.actionCard, { backgroundColor: "#FF6584" }]} onPress={() => onNavigate("timer")}>
            <Text style={s.actionIcon}>⏱</Text>
            <Text style={s.actionLabel}>Timer Quiz</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.actionCard, { backgroundColor: "#43C59E" }]} onPress={() => onNavigate("stats")}>
            <Text style={s.actionIcon}>📊</Text>
            <Text style={s.actionLabel}>Stats</Text>
          </TouchableOpacity>
        </View>

        {/* Cards List */}
        <View style={s.sectionRow}>
          <Text style={[s.sectionTitle, { color: t.text }]}>Flashcards ({flashcards.length})</Text>
          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Text style={[s.seeAll, { color: t.primary }]}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {flashcards.length === 0 && (
          <View style={[s.emptyCard, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={{ fontSize: 40 }}>📭</Text>
            <Text style={[s.emptyText, { color: t.subtext }]}>No flashcards yet. Add one!</Text>
          </View>
        )}

        {flashcards.map((card, i) => (
          <Animated.View key={card.id} style={[s.cardItem, { backgroundColor: t.card, borderColor: t.border }]}>
            <View style={[s.catDot, { backgroundColor: card.category_color || t.primary }]} />
            <View style={{ flex: 1 }}>
              <Text style={[s.cardQ, { color: t.text }]} numberOfLines={2}>{card.question}</Text>
              <Text style={[s.cardA, { color: t.subtext }]} numberOfLines={1}>{card.answer}</Text>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
                <Text style={{ color: theme.success, fontSize: 12 }}>✓ {card.correct}</Text>
                <Text style={{ color: theme.danger, fontSize: 12 }}>✗ {card.incorrect}</Text>
                <Text style={{ color: t.subtext, fontSize: 12 }}>{card.category_name}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => onDelete(card.id)} style={s.deleteBtn}>
              <Text style={{ color: "#fff", fontSize: 12, fontWeight: "bold" }}>✕</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </ScrollView>

      {/* Add Flashcard Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={s.overlay}>
          <View style={[s.modalBox, { backgroundColor: t.card }]}>
            <Text style={[s.modalTitle, { color: t.text }]}>New Flashcard</Text>
            <TextInput
              placeholder="Question" placeholderTextColor={t.subtext}
              style={[s.input, { backgroundColor: t.inputBg, color: t.text, borderColor: t.border }]}
              value={question} onChangeText={setQuestion} multiline
            />
            <TextInput
              placeholder="Answer" placeholderTextColor={t.subtext}
              style={[s.input, { backgroundColor: t.inputBg, color: t.text, borderColor: t.border }]}
              value={answer} onChangeText={setAnswer} multiline
            />
            <Text style={[{ color: t.subtext, marginBottom: 8 }]}>Category:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {categories.map((c) => (
                <TouchableOpacity key={c.id}
                  style={[s.catChip, { backgroundColor: categoryId === c.id ? c.color : t.inputBg, borderColor: c.color }]}
                  onPress={() => setCategoryId(c.id)}>
                  <Text style={{ color: categoryId === c.id ? "#fff" : t.text }}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity style={[s.btn, { backgroundColor: t.border, flex: 1 }]} onPress={() => setModalVisible(false)}>
                <Text style={{ color: t.text, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.btn, { backgroundColor: t.primary, flex: 1 }]} onPress={handleAdd}>
                <Text style={{ color: "#fff", fontWeight: "600" }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Category Modal */}
      <Modal visible={catModal} animationType="slide" transparent>
        <View style={s.overlay}>
          <View style={[s.modalBox, { backgroundColor: t.card }]}>
            <Text style={[s.modalTitle, { color: t.text }]}>New Category</Text>
            <TextInput
              placeholder="Category name" placeholderTextColor={t.subtext}
              style={[s.input, { backgroundColor: t.inputBg, color: t.text, borderColor: t.border }]}
              value={newCatName} onChangeText={setNewCatName}
            />
            <Text style={[{ color: t.subtext, marginBottom: 8 }]}>Pick color:</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {COLORS.map((c) => (
                <TouchableOpacity key={c} onPress={() => setNewCatColor(c)}
                  style={[s.colorDot, { backgroundColor: c, borderWidth: newCatColor === c ? 3 : 0, borderColor: "#fff" }]} />
              ))}
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity style={[s.btn, { backgroundColor: t.border, flex: 1 }]} onPress={() => setCatModal(false)}>
                <Text style={{ color: t.text, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.btn, { backgroundColor: t.primary, flex: 1 }]} onPress={handleAddCat}>
                <Text style={{ color: "#fff", fontWeight: "600" }}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, paddingTop: 50 },
  headerTitle: { color: "#fff", fontSize: 22, fontWeight: "800", letterSpacing: 1 },
  iconBtn: { padding: 8, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.2)" },
  iconBtnText: { fontSize: 18 },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  seeAll: { fontSize: 14, fontWeight: "600" },
  catChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, marginRight: 8, borderWidth: 1 },
  actionsRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  actionCard: { flex: 1, borderRadius: 14, padding: 16, alignItems: "center" },
  actionIcon: { fontSize: 28, marginBottom: 4 },
  actionLabel: { color: "#fff", fontWeight: "700", fontSize: 12 },
  emptyCard: { borderRadius: 14, padding: 32, alignItems: "center", borderWidth: 1, marginBottom: 16 },
  emptyText: { marginTop: 8, fontSize: 14 },
  cardItem: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, gap: 10 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  cardQ: { fontSize: 14, fontWeight: "600" },
  cardA: { fontSize: 12, marginTop: 2 },
  deleteBtn: { backgroundColor: "#EF4444", borderRadius: 8, padding: 6 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: "800", marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 14 },
  btn: { padding: 14, borderRadius: 12, alignItems: "center" },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
});

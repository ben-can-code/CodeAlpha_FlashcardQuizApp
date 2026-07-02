import { db } from "./firebaseConfig";
import { collection, setDoc, getDocs, doc } from "firebase/firestore";

// Push all local flashcards to Firebase
export const syncToFirebase = async (flashcards) => {
  for (const card of flashcards) {
    await setDoc(doc(db, "flashcards", String(card.id)), {
      question: card.question,
      answer: card.answer,
      category: card.category_name || "General",
      correct: card.correct || 0,
      incorrect: card.incorrect || 0,
      updatedAt: new Date().toISOString(),
    });
  }
};

// Pull flashcards from Firebase (returns array)
export const syncFromFirebase = async () => {
  const snapshot = await getDocs(collection(db, "flashcards"));
  const cards = [];
  snapshot.forEach((doc) => cards.push({ id: doc.id, ...doc.data() }));
  return cards;
};

import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

type Note = {
  id: string;
  userEmail: string;
  title: string;
  content: string;
  imageUri?: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"new" | "old" | "title">("new");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const currentUserJSON = await AsyncStorage.getItem("currentUser");
      if (!currentUserJSON) {
        router.replace("/login");
        return;
      }

      const currentUser = JSON.parse(currentUserJSON);
      setUserEmail(currentUser.email);

      const notesJSON = await AsyncStorage.getItem("notes");
      const allNotes: Note[] = notesJSON ? JSON.parse(notesJSON) : [];

      const userNotes = allNotes.filter(
        (n) => n.userEmail === currentUser.email
      );
      setNotes(userNotes);
    };

    load();
  }, [router]);

  useEffect(() => {
    let list = [...notes];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q)
      );
    }

    if (sortBy === "new") {
      list.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } else if (sortBy === "old") {
      list.sort(
        (a, b) =>
          new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      );
    } else if (sortBy === "title") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    setFilteredNotes(list);
  }, [notes, search, sortBy]);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("currentUser");
    router.replace("/login");
  };

  const handleAddNote = () => {
    router.push("/note/new");
  };

  const handleOpenNote = (id: string) => {
    router.push(`/note/${id}`);
  };

  const renderItem = ({ item }: { item: Note }) => (
    <TouchableOpacity
      style={styles.noteItem}
      onPress={() => handleOpenNote(item.id)}
    >
      <Text style={styles.noteTitle}>{item.title || "Untitled"}</Text>
      <Text style={styles.notePreview} numberOfLines={2}>
        {item.content || "No content"}
      </Text>
      <Text style={styles.noteDate}>
        Updated: {new Date(item.updatedAt).toLocaleString()}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Your Notes</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        placeholder="Search notes..."
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      <View style={styles.sortRow}>
        <SortButton
          label="Newest"
          active={sortBy === "new"}
          onPress={() => setSortBy("new")}
        />
        <SortButton
          label="Oldest"
          active={sortBy === "old"}
          onPress={() => setSortBy("old")}
        />
        <SortButton
          label="Title"
          active={sortBy === "title"}
          onPress={() => setSortBy("title")}
        />
      </View>

      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No notes yet. Tap + to add one.
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 80 }}
      />

      <TouchableOpacity style={styles.fab} onPress={handleAddNote}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

function SortButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.sortButton,
        active && { backgroundColor: "black" },
      ]}
    >
      <Text style={[styles.sortButtonText, active && { color: "white" }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: { fontSize: 24, fontWeight: "bold" },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  logoutText: { fontSize: 14 },
  search: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  sortRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sortButton: {
    flex: 1,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    marginHorizontal: 4,
    alignItems: "center",
  },
  sortButtonText: { fontSize: 12 },
  noteItem: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  noteTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  notePreview: { fontSize: 14, color: "#555", marginBottom: 4 },
  noteDate: { fontSize: 10, color: "#999" },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "black",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },
  fabText: { color: "white", fontSize: 30, marginTop: -4 },
});


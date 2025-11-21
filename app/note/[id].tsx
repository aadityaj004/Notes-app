import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";

type Note = {
  id: string;
  userEmail: string;
  title: string;
  content: string;
  imageUri?: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function NoteDetail() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ?? "new";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);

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

      if (id === "new") {
        setIsNew(true);
        return;
      }

      const notesJSON = await AsyncStorage.getItem("notes");
      const allNotes: Note[] = notesJSON ? JSON.parse(notesJSON) : [];
      const note = allNotes.find((n) => n.id === id);

      if (!note) {
        Alert.alert("Error", "Note not found");
        router.back();
        return;
      }

      setTitle(note.title);
      setContent(note.content);
      setImageUri(note.imageUri || null);
    };

    load();
  }, [id, router]);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "We need access to your gallery.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const saveNote = async () => {
    if (!userEmail) return;

    const notesJSON = await AsyncStorage.getItem("notes");
    const allNotes: Note[] = notesJSON ? JSON.parse(notesJSON) : [];

    if (isNew) {
      const newNote: Note = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        userEmail,
        title: title.trim() || "Untitled",
        content: content.trim(),
        imageUri,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      allNotes.push(newNote);
    } else {
      const index = allNotes.findIndex((n) => n.id === id);
      if (index === -1) {
        Alert.alert("Error", "Note not found");
        return;
      }
      allNotes[index] = {
        ...allNotes[index],
        title: title.trim() || "Untitled",
        content: content.trim(),
        imageUri,
        updatedAt: new Date().toISOString(),
      };
    }

    await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
    router.replace("/notes");
  };

  const deleteNote = async () => {
    if (isNew) {
      router.back();
      return;
    }

    const notesJSON = await AsyncStorage.getItem("notes");
    const allNotes: Note[] = notesJSON ? JSON.parse(notesJSON) : [];
    const remaining = allNotes.filter((n) => n.id !== id);

    await AsyncStorage.setItem("notes", JSON.stringify(remaining));
    router.replace("/notes");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{isNew ? "New Note" : "Edit Note"}</Text>

      <TextInput
        placeholder="Title"
        value={title}
        onChangeText={setTitle}
        style={styles.inputTitle}
      />

      <TextInput
        placeholder="Write your note..."
        value={content}
        onChangeText={setContent}
        style={styles.inputContent}
        multiline
        textAlignVertical="top"
      />

      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        <Text style={styles.noImageText}>No image attached</Text>
      )}

      <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
        <Text style={styles.imageButtonText}>Attach Image</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.saveButton} onPress={saveNote}>
        <Text style={styles.saveButtonText}>Save</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteButton} onPress={deleteNote}>
        <Text style={styles.deleteButtonText}>
          {isNew ? "Cancel" : "Delete"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  inputTitle: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  inputContent: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    minHeight: 150,
    marginBottom: 10,
    fontSize: 14,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 10,
  },
  noImageText: { textAlign: "center", color: "#888", marginBottom: 8 },
  imageButton: {
    backgroundColor: "#444",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  imageButtonText: { color: "white", textAlign: "center", fontSize: 16 },
  saveButton: {
    backgroundColor: "black",
    padding: 14,
    borderRadius: 8,
    marginTop: 8,
  },
  saveButtonText: { color: "white", textAlign: "center", fontSize: 18 },
  deleteButton: {
    borderColor: "red",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  deleteButtonText: {
    color: "red",
    textAlign: "center",
    fontSize: 16,
  },
});

import { StyleSheet, Text, View } from "react-native";

export const DISCLAIMER = "Education, not financial advice.";

/** Stand-in for the path screen until the real one is built from its approved mockup. */
export function PathPlaceholder() {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Rungwise
      </Text>
      <Text>Your path will appear here.</Text>
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  title: { fontSize: 28, fontWeight: "700" },
  disclaimer: { fontSize: 12, opacity: 0.7 },
});

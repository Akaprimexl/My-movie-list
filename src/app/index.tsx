import { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Qonaq = {
  id: string;
  ad: string;
  geldi: boolean;
};

export default function Home() {
  const [qonaqlar, setQonaqlar] = useState<Qonaq[]>([]);
  const [ad, setAd] = useState("");

  const gelenlerinSayi = qonaqlar.filter((qonaq) => qonaq.geldi).length;
  const siralanmisQonaqlar = [...qonaqlar].sort(
    (birinci, ikinci) => Number(birinci.geldi) - Number(ikinci.geldi)
  );

  function qonaqElaveEt() {
    const temizAd = ad.trim();
    if (!temizAd) return;

    const tekrarlanir = qonaqlar.some(
      (qonaq) => qonaq.ad.toLocaleLowerCase() === temizAd.toLocaleLowerCase()
    );

    if (tekrarlanir) {
      Alert.alert("Qonaq artıq siyahıdadır", "Bu ad siyahıya daha əvvəl əlavə olunub.");
      return;
    }

    const yeniQonaq: Qonaq = {
      id: Date.now().toString(),
      ad: temizAd,
      geldi: false,
    };

    setQonaqlar((kohneQonaqlar) => [...kohneQonaqlar, yeniQonaq]);
    setAd("");
  }

  function qonaqiSil(id: string) {
    setQonaqlar((kohneQonaqlar) =>
      kohneQonaqlar.filter((qonaq) => qonaq.id !== id)
    );
  }

  function qonaqiIsarele(id: string) {
    setQonaqlar((kohneQonaqlar) =>
      kohneQonaqlar.map((qonaq) =>
        qonaq.id === id ? { ...qonaq, geldi: !qonaq.geldi } : qonaq
      )
    );
  }

  function hamisiniTemizle() {
    setQonaqlar([]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.basliqBloku}>
        <Text style={styles.basliq}>Qonaq Siyahısı ({qonaqlar.length})</Text>
        <Text style={styles.say}>
          {gelenlerinSayi} / {qonaqlar.length} gəldi
        </Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Qonağın adını yaz"
        placeholderTextColor="#87918b"
        value={ad}
        onChangeText={setAd}
        onSubmitEditing={qonaqElaveEt}
        returnKeyType="done"
        accessibilityLabel="Qonağın adı"
      />

      <Pressable
        style={({ pressed }) => [styles.elaveDuyme, pressed && styles.basildi]}
        onPress={qonaqElaveEt}
        accessibilityRole="button"
      >
        <Text style={styles.elaveDuymeMetni}>Əlavə et</Text>
      </Pressable>

      {qonaqlar.length > 0 && (
        <Pressable
          style={({ pressed }) => [styles.temizleDuyme, pressed && styles.basildi]}
          onPress={hamisiniTemizle}
          accessibilityRole="button"
        >
          <Text style={styles.temizleDuymeMetni}>Hamısını təmizlə</Text>
        </Pressable>
      )}

      <FlatList
        style={styles.siyahi}
        data={siralanmisQonaqlar}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          qonaqlar.length === 0 ? styles.bosSiyahi : styles.doluSiyahi
        }
        ListEmptyComponent={
          <Text style={styles.bosMesaj}>Hələ qonaq yoxdur</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.qonaqSetri}>
            <Pressable
              style={styles.adDuyme}
              onPress={() => qonaqiIsarele(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`${item.ad}, ${item.geldi ? "gəldi" : "gəlməyib"}`}
            >
              <Text style={[styles.qonaqAdi, item.geldi && styles.gelenQonaq]}>
                {item.geldi ? "✓  " : ""}
                {item.ad}
              </Text>
            </Pressable>

            <Pressable
              style={styles.silDuyme}
              onPress={() => qonaqiSil(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`${item.ad} qonağını sil`}
              hitSlop={8}
            >
              <Text style={styles.silMetni}>Sil</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f6f5f1",
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  basliqBloku: {
    marginBottom: 12,
  },
  basliq: {
    color: "#244b3a",
    fontSize: 25,
    fontWeight: "700",
  },
  say: {
    color: "#68756d",
    fontSize: 15,
    marginTop: 5,
  },
  input: {
    backgroundColor: "#fff",
    borderColor: "#d8ded9",
    borderRadius: 12,
    borderWidth: 1,
    color: "#202923",
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 14,
  },
  elaveDuyme: {
    alignItems: "center",
    backgroundColor: "#2f6b4f",
    borderRadius: 12,
    justifyContent: "center",
    marginTop: 10,
    minHeight: 50,
  },
  basildi: {
    opacity: 0.78,
  },
  elaveDuymeMetni: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  temizleDuyme: {
    alignSelf: "flex-end",
    marginTop: 12,
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  temizleDuymeMetni: {
    color: "#a33b35",
    fontSize: 14,
    fontWeight: "600",
  },
  siyahi: {
    flex: 1,
    marginTop: 14,
  },
  bosSiyahi: {
    flexGrow: 1,
    justifyContent: "center",
  },
  doluSiyahi: {
    paddingBottom: 20,
  },
  bosMesaj: {
    color: "#7a857e",
    fontSize: 16,
    textAlign: "center",
  },
  qonaqSetri: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderColor: "#e5e9e6",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 9,
    minHeight: 58,
    paddingHorizontal: 14,
  },
  adDuyme: {
    flex: 1,
    justifyContent: "center",
    minHeight: 56,
  },
  qonaqAdi: {
    color: "#25332b",
    fontSize: 16,
  },
  gelenQonaq: {
    color: "#78847c",
    textDecorationLine: "line-through",
  },
  silDuyme: {
    justifyContent: "center",
    minHeight: 44,
    paddingLeft: 16,
    paddingVertical: 8,
  },
  silMetni: {
    color: "#b33d37",
    fontSize: 15,
    fontWeight: "700",
  },
});


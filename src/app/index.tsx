import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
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

type Film = {
  id: string;
  ad: string;
  izlenildi: boolean;
  sevimli: boolean;
};

type Filtr = "hamisi" | "izlenecek" | "izlenildi";

const FILM_YADDAŞ_AÇARI = "film-siyahim";

const FILTRLER: { acar: Filtr; basliq: string }[] = [
  { acar: "hamisi", basliq: "Hamısı" },
  { acar: "izlenecek", basliq: "İzləniləcək" },
  { acar: "izlenildi", basliq: "İzlənildi" },
];

export default function Home() {
  const [filmler, setFilmler] = useState<Film[]>([]);
  const [filmAdi, setFilmAdi] = useState("");
  const [aktivFiltr, setAktivFiltr] = useState<Filtr>("hamisi");
  const [siyahiHazirdir, setSiyahiHazirdir] = useState(false);

  useEffect(() => {
    let aktivdir = true;

    async function saxlanmisFilmleriYukle() {
      try {
        const saxlanmisMelumat = await AsyncStorage.getItem(FILM_YADDAŞ_AÇARI);
        if (!aktivdir) return;

        if (saxlanmisMelumat) {
          const oxunmusFilmler: unknown = JSON.parse(saxlanmisMelumat);
          if (Array.isArray(oxunmusFilmler)) {
            setFilmler(oxunmusFilmler as Film[]);
          }
        }
      } catch {
        if (aktivdir) {
          Alert.alert("Siyahını yükləmək olmadı", "Yadda saxlanmış filmləri oxumaq mümkün olmadı.");
        }
      } finally {
        if (aktivdir) setSiyahiHazirdir(true);
      }
    }

    void saxlanmisFilmleriYukle();
    return () => {
      aktivdir = false;
    };
  }, []);

  useEffect(() => {
    if (!siyahiHazirdir) return;

    AsyncStorage.setItem(FILM_YADDAŞ_AÇARI, JSON.stringify(filmler)).catch(() => {
      Alert.alert("Yadda saxlamaq olmadı", "Film siyahısını yaddaşa yazmaq mümkün olmadı.");
    });
  }, [filmler, siyahiHazirdir]);

  const izlenilenSayi = filmler.filter((film) => film.izlenildi).length;
  const siralanmisFilmler = useMemo(() => {
    const filtrlenmis = filmler.filter((film) => {
      if (aktivFiltr === "izlenecek") return !film.izlenildi;
      if (aktivFiltr === "izlenildi") return film.izlenildi;
      return true;
    });

    return [...filtrlenmis].sort(
      (birinci, ikinci) => Number(ikinci.sevimli) - Number(birinci.sevimli)
    );
  }, [aktivFiltr, filmler]);

  function filmElaveEt() {
    const temizAd = filmAdi.trim();
    if (temizAd.length < 2) {
      if (temizAd.length === 1) {
        Alert.alert("Film adı çox qısadır", "Ən azı 2 hərf yazın.");
      }
      return;
    }

    const tekrarlanir = filmler.some(
      (film) => film.ad.toLowerCase() === temizAd.toLowerCase()
    );

    if (tekrarlanir) {
      Alert.alert("Film artıq siyahıdadır", "Bu film daha əvvəl əlavə olunub.");
      return;
    }

    const yeniFilm: Film = {
      id: Date.now().toString(),
      ad: temizAd,
      izlenildi: false,
      sevimli: false,
    };

    setFilmler((kohneFilmler) => [...kohneFilmler, yeniFilm]);
    setFilmAdi("");
  }

  function filmiSil(id: string) {
    setFilmler((kohneFilmler) => kohneFilmler.filter((film) => film.id !== id));
  }

  function filmXususiyyetiniDeyis(id: string, xususiyyet: "izlenildi" | "sevimli") {
    setFilmler((kohneFilmler) =>
      kohneFilmler.map((film) =>
        film.id === id ? { ...film, [xususiyyet]: !film[xususiyyet] } : film
      )
    );
  }

  function hamisiniSil() {
    Alert.alert("Hamısını sil", "Bütün filmləri siyahıdan silmək istəyirsiniz?", [
      { text: "Ləğv et", style: "cancel" },
      {
        text: "Sil",
        style: "destructive",
        onPress: () => setFilmler([]),
      },
    ]);
  }

  if (!siyahiHazirdir) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.bosSiyahi}>
          <Text style={styles.bosMesaj}>Film siyahısı yüklənir...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.basliqBloku}>
        <Text style={styles.basliq}>Film Siyahım ({filmler.length})</Text>
        <Text style={styles.say}>İzlənildi: {izlenilenSayi} / {filmler.length}</Text>
      </View>

      <View style={styles.elaveSahesi}>
        <TextInput
          style={styles.input}
          placeholder="Filmin adını yaz"
          placeholderTextColor="#819087"
          value={filmAdi}
          onChangeText={setFilmAdi}
          onSubmitEditing={filmElaveEt}
          returnKeyType="done"
          accessibilityLabel="Filmin adı"
        />
        <Pressable
          style={({ pressed }) => [styles.elaveDuyme, pressed && styles.basildi]}
          onPress={filmElaveEt}
          accessibilityRole="button"
        >
          <Text style={styles.elaveDuymeMetni}>Əlavə et</Text>
        </Pressable>
      </View>

      <View style={styles.filtrler}>
        {FILTRLER.map((filtr) => {
          const secilib = aktivFiltr === filtr.acar;
          return (
            <Pressable
              key={filtr.acar}
              style={[styles.filtrDuyme, secilib && styles.secilmisFiltr]}
              onPress={() => setAktivFiltr(filtr.acar)}
              accessibilityRole="button"
              accessibilityState={{ selected: secilib }}
            >
              <Text style={[styles.filtrMetni, secilib && styles.secilmisFiltrMetni]}>
                {filtr.basliq}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        style={styles.siyahi}
        data={siralanmisFilmler}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          siralanmisFilmler.length === 0 ? styles.bosSiyahi : styles.doluSiyahi
        }
        ListEmptyComponent={
          <Text style={styles.bosMesaj}>
            {filmler.length === 0 ? "Hələ film yoxdur" : "Bu süzgəcdə film yoxdur"}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.filmSetri}>
            <Pressable
              style={styles.filmAdiDuyme}
              onPress={() => filmXususiyyetiniDeyis(item.id, "izlenildi")}
              accessibilityRole="button"
              accessibilityLabel={`${item.ad}, ${item.izlenildi ? "izlənilib" : "izlənilməyib"}`}
            >
              <Text style={[styles.filmAdi, item.izlenildi && styles.izlenilenFilm]}>
                {item.izlenildi ? "✓  " : ""}
                {item.ad}
              </Text>
            </Pressable>

            <Pressable
              style={styles.ulduzDuyme}
              onPress={() => filmXususiyyetiniDeyis(item.id, "sevimli")}
              accessibilityRole="button"
              accessibilityLabel={`${item.ad} ${item.sevimli ? "sevimlilərdən çıxar" : "sevimlilərə əlavə et"}`}
              accessibilityState={{ selected: item.sevimli }}
              hitSlop={6}
            >
              <Text style={styles.ulduzMetni}>{item.sevimli ? "⭐" : "☆"}</Text>
            </Pressable>

            <Pressable
              style={styles.silDuyme}
              onPress={() => filmiSil(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`${item.ad} filmini sil`}
              hitSlop={6}
            >
              <Text style={styles.silMetni}>Sil</Text>
            </Pressable>
          </View>
        )}
        ListFooterComponent={
          filmler.length > 0 ? (
            <Pressable
              style={({ pressed }) => [styles.hamisinSilDuyme, pressed && styles.basildi]}
              onPress={hamisiniSil}
              accessibilityRole="button"
            >
              <Text style={styles.hamisinSilMetni}>Hamısını sil</Text>
            </Pressable>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f6f2",
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  basliqBloku: {
    marginBottom: 18,
  },
  basliq: {
    color: "#193d35",
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  say: {
    color: "#718078",
    fontSize: 15,
    marginTop: 6,
  },
  elaveSahesi: {
    flexDirection: "row",
    gap: 9,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderColor: "#dce3dd",
    borderRadius: 14,
    borderWidth: 1,
    color: "#202923",
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 14,
  },
  elaveDuyme: {
    alignItems: "center",
    backgroundColor: "#286b56",
    borderRadius: 14,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 16,
  },
  basildi: {
    opacity: 0.78,
  },
  elaveDuymeMetni: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  filtrler: {
    flexDirection: "row",
    gap: 8,
    marginTop: 18,
  },
  filtrDuyme: {
    alignItems: "center",
    backgroundColor: "#e9eee9",
    borderRadius: 20,
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 13,
  },
  secilmisFiltr: {
    backgroundColor: "#193d35",
  },
  filtrMetni: {
    color: "#66736b",
    fontSize: 13,
    fontWeight: "600",
  },
  secilmisFiltrMetni: {
    color: "#fff",
  },
  siyahi: {
    flex: 1,
    marginTop: 16,
  },
  bosSiyahi: {
    flexGrow: 1,
    justifyContent: "center",
  },
  doluSiyahi: {
    paddingBottom: 24,
  },
  bosMesaj: {
    color: "#859089",
    fontSize: 16,
    textAlign: "center",
  },
  filmSetri: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderColor: "#e5eae5",
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 10,
    minHeight: 62,
    paddingHorizontal: 14,
  },
  filmAdiDuyme: {
    flex: 1,
    justifyContent: "center",
    minHeight: 60,
  },
  filmAdi: {
    color: "#25352e",
    fontSize: 16,
    fontWeight: "500",
  },
  izlenilenFilm: {
    color: "#89948d",
    textDecorationLine: "line-through",
  },
  ulduzDuyme: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    minWidth: 42,
  },
  ulduzMetni: {
    fontSize: 22,
  },
  silDuyme: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    marginLeft: 4,
  },
  silMetni: {
    color: "#b3443d",
    fontSize: 14,
    fontWeight: "700",
  },
  hamisinSilDuyme: {
    alignSelf: "center",
    borderColor: "#e7cbc8",
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  hamisinSilMetni: {
    color: "#a33f38",
    fontSize: 14,
    fontWeight: "700",
  },
});

// Sprache der Oberfläche: Deutsch (Original im HTML) und Türkisch.
// Übersetzt alle festen Texte der App, aber nie Rezeptinhalte (alles innerhalb von [data-raw]).
(function () {
  const TR = {
    "Mein Kochbuch": "Yemek Defterim",
    "Rezept oder Zutat suchen …": "Tarif veya malzeme ara …",
    "Suchen": "Ara",
    "Rezept": "Tarif",
    "Rezepte": "Tarifler",
    "Menü": "Menü",
    "Navigation": "Gezinme",
    "Rezept hinzufügen": "Tarif ekle",
    "Alle": "Tümü",
    "Favoriten": "Favoriler",
    "Meine Rezepte": "Tariflerim",
    "Suche": "Arama",
    "Noch keine Rezepte": "Henüz tarif yok",
    "Nichts gefunden": "Hiçbir şey bulunamadı",
    "Kein Rezept passt zu deiner Suche oder diesem Filter.": "Aramana veya bu filtreye uyan tarif yok.",
    "Schick einen Link von TikTok, Instagram oder einer Website rein, lade ein Foto oder Video hoch oder schreib dein eigenes Rezept.": "TikTok, Instagram veya bir web sitesinden link ekle, fotoğraf ya da video yükle veya kendi tarifini yaz.",
    "Erstes Rezept speichern": "İlk tarifi kaydet",
    "Kochbuch wird geladen …": "Yemek defteri yükleniyor …",
    "Lade deine Rezepte …": "Tariflerin yükleniyor …",
    "Rezepte konnten nicht geladen werden – bitte Seite neu laden.": "Tarifler yüklenemedi – lütfen sayfayı yenile.",
    "Die Seite ist noch nicht eingerichtet (config.js fehlt).": "Sayfa henüz kurulmadı (config.js eksik).",
    // Menü
    "Design": "Tasarım",
    "Sprache": "Dil",
    "Rezeptheft": "Tarif defteri",
    "Anzeigen": "Göster",
    "Arbeit": "hazırlık",
    "gesamt": "toplam",
    "Kochen": "Haşlama/Pişirme",
    "Backen": "Fırında pişirme",
    "Braten": "Kızartma (tavada)",
    "Frittieren": "Derin yağda kızartma",
    "Heißluftfritteuse": "Airfryer",
    "Grillen": "Izgara",
    "Ohne Kochen": "Pişirmeden",
    "Topf": "Tencere",
    "Pfanne": "Tava",
    "Backofen": "Fırın",
    "Fritteuse": "Fritöz",
    "Toaster": "Tost makinesi",
    "Mixer": "Blender",
    "Küchenmaschine": "Mutfak robotu",
    "Mikrowelle": "Mikrodalga",
    "Grill": "Izgara",
    "Waffeleisen": "Waffle makinesi",
    "Sandwichmaker": "Sandviç makinesi",
    "Wasserkocher": "Su ısıtıcısı",
    "Reiskocher": "Pilav pişirici",
    "Schnellkochtopf": "Düdüklü tencere",
    "Einfach": "Kolay",
    "Mittel": "Orta",
    "Schwer": "Zor",
    "Deutsch": "Alman",
    "Türkisch": "Türk",
    "Italienisch": "İtalyan",
    "Griechisch": "Yunan",
    "Orientalisch": "Doğu",
    "Asiatisch": "Asya",
    "Indisch": "Hint",
    "Mexikanisch": "Meksika",
    "Amerikanisch": "Amerikan",
    "Französisch": "Fransız",
    "Spanisch": "İspanyol",
    "International": "Uluslararası",
    "Hähnchen": "Tavuk",
    "Rind": "Dana",
    "Hackfleisch": "Kıyma",
    "Lamm": "Kuzu",
    "Schwein": "Domuz",
    "Meeresfrüchte": "Deniz ürünleri",
    "Ei": "Yumurta",
    "Käse": "Peynir",
    "Pasta": "Makarna",
    "Reis": "Pirinç",
    "Kartoffeln": "Patates",
    "Gemüse": "Sebze",
    "Hülsenfrüchte": "Baklagiller",
    "Brot & Teig": "Ekmek & hamur",
    "Süßes": "Tatlı",
    "Ohne Schwein": "Domuz içermez",
    "Glutenfrei": "Glutensiz",
    "Laktosefrei": "Laktozsuz",
    "Low Carb": "Düşük karbonhidrat",
    "Was koche ich heute?": "Bugün ne pişirsem?",
    "Was backe ich heute?": "Bugün ne fırınlasam?",
    "Filter": "Filtre",
    "Unter 30 Min.": "30 dk altı",
    "Rezept des Tages": "Günün tarifi",
    "Unter 30 Minuten": "30 dakikanın altında",
    "Aus dem Ofen": "Fırından",
    "Lange nicht gekocht": "Uzun zamandır pişirilmedi",
    "Alle Rezepte": "Tüm tarifler",
    "Neueste": "En yeni",
    "Schnellste": "En hızlı",
    "Einfachste": "En kolay",
    "A–Z": "A–Z",
    "Zuletzt gekocht": "Son pişirilen",
    "Sortieren": "Sırala",
    "Zeit": "Süre",
    "Schwierigkeit": "Zorluk",
    "Geräte": "Aletler",
    "Küche": "Mutfak",
    "Hauptzutat": "Ana malzeme",
    "Ernährung": "Beslenme",
    "≈ geschätzt": "≈ tahmini",
    "Filtern": "Filtrele",
    "Was hast du im Kühlschrank?": "Buzdolabında ne var?",
    "z. B. Hähnchen, Reis, Paprika": "ör. tavuk, pirinç, biber",
    "Zeigt zuerst Rezepte, für die du am meisten da hast.": "Önce en çok malzemesi olan tarifleri gösterir.",
    "Meine Geräte": "Aletlerim",
    "Tippe an, was du hast – es erscheinen nur Rezepte, die mit diesen Geräten gehen.": "Elindekileri seç – sadece bu aletlerle yapılabilen tarifler görünür.",
    "Zurücksetzen": "Sıfırla",
    "Rezepte anzeigen": "tarifi göster",
    "Einige Rezepte werden gerade noch im Hintergrund eingeordnet.": "Bazı tarifler arka planda hâlâ sınıflandırılıyor.",
    "bis 15 Min.": "15 dk'ya kadar",
    "bis 30 Min.": "30 dk'ya kadar",
    "bis 60 Min.": "60 dk'ya kadar",
    "über 1 Std.": "1 saatten fazla",
    "Alle Rezepte werden automatisch auf diese Anzahl umgerechnet – ganz ohne KI.": "Tüm tarifler otomatik olarak bu sayıya göre hesaplanır – yapay zekâ olmadan.",
    "Wie im Rezept": "Tarifteki gibi",
    "umgerechnet vom Original": "orijinalden hesaplandı",
    "Portionen ≈ geschätzt": "Porsiyon ≈ tahmini",
    "Noch keine Backrezepte": "Henüz fırın tarifi yok",
    "Übersetzung anzeigen": "Çeviriyi gör",
    "Aus Instagram & TikTok teilen": "Instagram ve TikTok'tan paylaş",
    "Einmal einrichten, dann im Teilen-Menü von Instagram oder TikTok auf „Ins Kochbuch“ tippen.": "Bir kez kur, sonra Instagram veya TikTok'un paylaş menüsünde „Ins Kochbuch“a dokun.",
    "Teilen-Knopf einrichten": "Paylaş düğmesini kur",
    "Dann „Kurzbefehl hinzufügen“ antippen. Tipp: Im Teilen-Menü unter „Aktionen bearbeiten“ als Favorit nach oben ziehen.": "Sonra „Kestirme Ekle“ye dokun. İpucu: Paylaş menüsünde „Eylemleri Düzenle“ ile favorilere ekleyip en üste taşı.",
    "Installiere das Kochbuch als App – danach erscheint „Mein Kochbuch“ direkt im Teilen-Menü von Instagram und TikTok.": "Yemek defterini uygulama olarak yükle – sonra Instagram ve TikTok'un paylaş menüsünde görünür.",
    "App installieren": "Uygulamayı yükle",
    "In Chrome: Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“. Im Samsung-Internet: Menü ☰ → „Seite hinzufügen zu“ → „Startbildschirm“.": "Chrome'da: Menü ⋮ → „Uygulamayı yükle“ veya „Ana ekrana ekle“. Samsung Internet'te: Menü ☰ → „Sayfayı ekle“ → „Ana ekran“.",
    "Schon installiert – „Mein Kochbuch“ steht im Teilen-Menü.": "Zaten yüklü – „Yemek Defterim“ paylaş menüsünde.",
    "Am Handy kannst du Rezepte direkt aus Instagram und TikTok ins Kochbuch teilen – öffne die Seite dafür auf deinem Smartphone.": "Telefonda tarifleri doğrudan Instagram ve TikTok'tan paylaşabilirsin – bunun için sayfayı telefonunda aç.",
    "Gespeichert – die KI erkennt das Rezept im Hintergrund": "Kaydedildi – yapay zekâ tarifi arka planda tanıyor",
    "Die KI erkennt das Rezept gerade im Hintergrund. Du kannst die Seite schließen – Zutaten und Schritte erscheinen von selbst.": "Yapay zekâ tarifi şu an arka planda tanıyor. Sayfayı kapatabilirsin – malzemeler ve adımlar kendiliğinden görünecek.",
    "Erkennung hat nicht geklappt:": "Tanıma başarısız oldu:",
    "Nochmal versuchen": "Tekrar dene",
    "· KI liest …": "· YZ okuyor …",
    "Vorschaubild vom Link": "Bağlantı önizleme görseli",
    "Cremepapier, warme Fotos – Standard": "Krem kâğıt, sıcak fotoğraflar – standart",
    "Kochbuch-Magazin": "Yemek kitabı dergisi",
    "Wie gedruckt: hell, große Fotos": "Basılı gibi: açık renk, büyük fotoğraflar",
    "Was kochen wir heute?": "Bugün ne pişirsek?",
    "Inhalts": "İçindekiler",
    "verzeichnis": "",
    "Titelbild": "Kapak fotoğrafı",
    "Passendes Foto erzeugen": "Uygun fotoğraf oluştur",
    "Automatisch: Die KI nimmt ein echtes Essensfoto – Screenshots werden nie Titelbild. Gibt es keins, wird ein passendes Foto erzeugt.": "Otomatik: Yapay zekâ gerçek bir yemek fotoğrafı seçer – ekran görüntüleri asla kapak olmaz. Yoksa uygun bir fotoğraf oluşturulur.",
    "Tippe auf ein Bild, um es als Titelbild zu nehmen.": "Kapak yapmak için bir fotoğrafa dokun.",
    "Erzeuge ein passendes Foto … (kann bis zu 30 s dauern)": "Uygun fotoğraf oluşturuluyor … (30 sn sürebilir)",
    "Erzeuge ein passendes Foto …": "Uygun fotoğraf oluşturuluyor …",
    "Speichere Titelbild …": "Kapak fotoğrafı kaydediliyor …",
    "Gib zuerst einen Titel ein.": "Önce bir başlık gir.",
    "Das hat nicht geklappt – bitte nochmal versuchen.": "Bu işe yaramadı – lütfen tekrar dene.",
    "Aktuelles Titelbild": "Mevcut kapak",
    "Erzeugtes Foto": "Oluşturulan fotoğraf",
    "Warm & analog": "Sıcak & klasik",
    "Karteikarten auf Papier": "Kâğıt üzerinde tarif kartları",
    "Modern & bildlastig": "Modern & bol fotoğraflı",
    "Große Fotos, dunkel": "Büyük fotoğraflar, koyu",
    "Bistro klassisch": "Klasik bistro",
    "Restaurant-Look mit Fotorahmen": "Fotoğraf çerçeveli restoran görünümü",
    "Clean & minimal": "Sade & minimal",
    "Schnell, ruhig, viel Weiß": "Hızlı, sakin, bol beyaz",
    "Kategorien": "Kategoriler",
    "Lege fest, für wen ein Gericht ist, ob vegetarisch, mit Fleisch oder Fisch, und alles andere, was du brauchst.": "Yemeğin kimin için olduğunu, vejetaryen mi, etli mi, balıklı mı olduğunu ve ihtiyacın olan her şeyi belirle.",
    "Kategorien bearbeiten": "Kategorileri düzenle",
    "Dein Konto": "Hesabın",
    "Abmelden": "Çıkış yap",
    "So kommen Rezepte rein": "Tarifler nasıl eklenir",
    "TikTok- und YouTube-Links: Die Beschreibung und das Vorschaubild werden automatisch geholt. Rezept-Websites: Zutaten und Schritte werden direkt aus der Seite übernommen. Instagram blockiert das oft – dann die Beschreibung einfügen oder Screenshots hochladen. Die KI liest nur Beschreibung, Bilder und Standbilder aus hochgeladenen Videos und erfindet nichts dazu.": "TikTok ve YouTube linkleri: Açıklama ve kapak görseli otomatik alınır. Tarif siteleri: Malzemeler ve adımlar doğrudan sayfadan alınır. Instagram bunu sık sık engeller – o zaman açıklamayı yapıştır veya ekran görüntüsü yükle. Yapay zekâ sadece açıklamayı, görselleri ve videoları okur, hiçbir şey uydurmaz.",
    "Am Handy:": "Telefonda:",
    "Seite im Browser öffnen und „Zum Startbildschirm hinzufügen“. Auf Android erscheint das Kochbuch dann direkt im Teilen-Menü von TikTok & Co.": "Sayfayı tarayıcıda aç ve „Ana Ekrana Ekle“yi seç. Android'de yemek defteri TikTok & Co.'nun paylaş menüsünde doğrudan görünür.",
    "Schließen": "Kapat",
    // Kategorien
    "Gruppen wie „Für wen“ oder „Art“ sortieren deine Filter. Jedes Rezept kann beliebig viele Kategorien haben.": "„Kimin için“ veya „Tür“ gibi gruplar filtrelerini düzenler. Her tarifin istediği kadar kategorisi olabilir.",
    "+ Kategorie": "+ Kategori",
    "+ Neue Gruppe": "+ Yeni grup",
    "Neue Gruppe": "Yeni grup",
    "Neue Kategorie": "Yeni kategori",
    "Name der Gruppe": "Grup adı",
    "Name der Kategorie": "Kategori adı",
    "Gruppe löschen": "Grubu sil",
    "Kategorie löschen": "Kategoriyi sil",
    "Farbe": "Renk",
    "Kategorien gespeichert": "Kategoriler kaydedildi",
    "Noch keine Kategorien – lege sie im Menü an.": "Henüz kategori yok – menüden oluşturabilirsin.",
    "Für wen": "Kimin için", "Art": "Tür", "Gang": "Öğün",
    "Familie": "Aile", "Gäste": "Misafirler", "Kinder": "Çocuklar", "Nur ich": "Sadece ben",
    "Vegetarisch": "Vejetaryen", "Vegan": "Vegan", "Fleisch": "Etli", "Fisch": "Balık",
    "Frühstück": "Kahvaltı", "Hauptgericht": "Ana yemek", "Dessert": "Tatlı", "Snack": "Atıştırmalık",
    // Editor
    "Neues Rezept": "Yeni tarif",
    "Rezept bearbeiten": "Tarifi düzenle",
    "Link": "Link", "Foto": "Fotoğraf", "Video": "Video", "Selbst": "Kendim",
    "Link zum Rezept": "Tarif linki",
    "TikTok, Instagram, YouTube oder jede Rezept-Website. Bild, Beschreibung und Zutaten werden automatisch geholt – bei Videos liest die KI das Video samt Ton.": "TikTok, Instagram, YouTube veya herhangi bir tarif sitesi. Görsel, açıklama ve malzemeler otomatik alınır – videolarda yapay zekâ videoyu sesiyle birlikte okur.",
    "Infos vom Link holen": "Linkten bilgileri al",
    "Hole Infos vom Link …": "Linkten bilgiler alınıyor …",
    "Bitte einen Link mit https:// einfügen.": "Lütfen https:// ile başlayan bir link yapıştır.",
    "Die Seite lässt sich nicht automatisch lesen – bitte Beschreibung einfügen oder Screenshots hochladen.": "Sayfa otomatik okunamıyor – lütfen açıklamayı yapıştır veya ekran görüntüsü yükle.",
    "Keine Rezept-Infos gefunden – Beschreibung einfügen oder Screenshots hochladen.": "Tarif bilgisi bulunamadı – açıklamayı yapıştır veya ekran görüntüsü yükle.",
    "Titel": "Başlık",
    "z. B. Cremige Tomaten-Feta-Pasta": "örn. Kremalı domatesli beyaz peynirli makarna",
    "Beschreibung aus dem Video (Caption)": "Videonun açıklaması",
    "Text zum Rezept (optional)": "Tarif metni (isteğe bağlı)",
    "Kopiere die Beschreibung unter dem TikTok/Insta-Video und füge sie hier ein – dort steht oft das ganze Rezept.": "TikTok/Insta videosunun altındaki açıklamayı kopyalayıp buraya yapıştır – tarifin tamamı genellikle oradadır.",
    "Falls du Text dazu hast": "Varsa metni buraya yaz",
    "Bilder & Screenshots": "Fotoğraflar & ekran görüntüleri",
    "Fotos oder Screenshots auswählen": "Fotoğraf veya ekran görüntüsü seç",
    "Video hochladen (bis 45 MB) – oder Bilder": "Video yükle (45 MB'a kadar) – veya fotoğraf",
    "Tipp: Screenshots der Zutatenliste oder das gespeicherte Video hochladen, dann kann die KI die Zutaten genau ablesen.": "İpucu: Malzeme listesinin ekran görüntüsünü veya kaydettiğin videoyu yükle, yapay zekâ malzemeleri tam olarak okuyabilsin.",
    "Bild entfernen": "Fotoğrafı kaldır", "Video entfernen": "Videoyu kaldır", "Vorschaubild entfernen": "Kapak görselini kaldır",
    "Zutaten mit KI erkennen": "Malzemeleri yapay zekâ ile tanı",
    "Die KI liest nur, was hier steht: Link (YouTube-Video oder Website), Beschreibung, Bilder und hochgeladene Videos – inklusive dem, was gesagt wird. Nichts wird dazuerfunden – fehlende Mengen bleiben leer.": "Yapay zekâ sadece burada olanı okur: link (YouTube videosu veya web sitesi), açıklama, fotoğraflar ve yüklenen videolar – söylenenler dahil. Hiçbir şey uydurulmaz – belirtilmeyen miktarlar boş kalır.",
    "Rezept erkennen": "Tarifi tanı",
    "Erkenne …": "Tanınıyor …",
    "Lese das Rezept aus dem Video …": "Tarif videodan okunuyor …",
    "Lade Video hoch …": "Video yükleniyor …",
    "Video-Upload fehlgeschlagen – nutze Standbilder …": "Video yüklenemedi – kareler kullanılıyor …",
    "Rezept erkannt – bitte prüfen": "Tarif tanındı – lütfen kontrol et",
    "Nichts geändert.": "Hiçbir şey değişmedi.",
    "Ich habe noch nichts zum Lesen.": "Henüz okunacak bir şey yok.",
    "Füge einen Link oder die Videobeschreibung ein oder lade Screenshots bzw. das Video hoch.": "Bir link veya video açıklaması ekle ya da ekran görüntüsü veya video yükle.",
    "Die KI ist noch nicht eingerichtet.": "Yapay zekâ henüz kurulmadı.",
    "Es fehlt der API-Schlüssel auf dem Server.": "Sunucuda API anahtarı eksik.",
    "Kein Rezept gefunden.": "Tarif bulunamadı.",
    "In Beschreibung und Bildern stehen keine Zutaten. Lade Screenshots der Zutatenliste hoch oder trag sie selbst ein.": "Açıklamada ve fotoğraflarda malzeme yok. Malzeme listesinin ekran görüntüsünü yükle veya kendin yaz.",
    "– bitte nochmal versuchen.": "– lütfen tekrar dene.",
    "Zutaten – eine pro Zeile": "Malzemeler – her satıra bir tane",
    "Portionen": "Porsiyon",
    "z. B. 2": "örn. 2",
    "Zubereitung – ein Schritt pro Zeile": "Hazırlanışı – her satıra bir adım",
    "Notizen": "Notlar",
    "z. B. Weniger Chili, Kinder mögen es mit Parmesan": "örn. Daha az acı, çocuklar parmesanlı seviyor",
    "200 g Spaghetti\n1 Feta\n2 Zehen Knoblauch": "200 g spagetti\n1 paket beyaz peynir\n2 diş sarımsak",
    "Ofen auf 200 °C vorheizen.\nTomaten und Feta in eine Form geben …": "Fırını 200 °C'ye ısıt.\nDomatesleri ve peyniri bir kaba koy …",
    "Abbrechen": "Vazgeç",
    "Speichern": "Kaydet",
    "Speichere …": "Kaydediliyor …",
    "Lade Video hoch …": "Video yükleniyor …",
    "Erstelle Vorschaubild …": "Kapak görseli oluşturuluyor …",
    "Rezept gespeichert": "Tarif kaydedildi",
    "Der Link muss mit https:// beginnen.": "Link https:// ile başlamalı.",
    "Gib mindestens einen Titel, Link oder ein Bild an.": "En az bir başlık, link veya fotoğraf ekle.",
    "Speichern fehlgeschlagen – bitte nochmal versuchen.": "Kaydedilemedi – lütfen tekrar dene.",
    "Speichern fehlgeschlagen": "Kaydedilemedi",
    "Datei ist zu groß.": "Dosya çok büyük.",
    "Video ist größer als 45 MB – bitte kürzen oder komprimieren": "Video 45 MB'tan büyük – lütfen kısalt veya sıkıştır",
    "Entwurf verwerfen?": "Taslak silinsin mi?",
    "Das Rezept ist noch nicht gespeichert.": "Tarif henüz kaydedilmedi.",
    "Verwerfen": "Sil",
    "Zutaten ersetzen?": "Malzemeler değiştirilsin mi?",
    "Es stehen schon Zutaten und Schritte im Rezept. Sollen sie durch das Ergebnis der KI ersetzt werden?": "Tarifte zaten malzemeler ve adımlar var. Yapay zekânın sonucuyla değiştirilsin mi?",
    "Ersetzen": "Değiştir",
    // Rezeptansicht
    "Video öffnen": "Videoyu aç",
    "Seite öffnen": "Sayfayı aç",
    "♡ Favorit": "♡ Favori",
    "♥ Favorit": "♥ Favori",
    "Bearbeiten": "Düzenle",
    "Löschen": "Sil",
    "Zutaten": "Malzemeler",
    "Zubereitung": "Hazırlanışı",
    "Weniger Portionen": "Daha az porsiyon",
    "Mehr Portionen": "Daha fazla porsiyon",
    "(Menge nicht genannt)": "(miktar belirtilmemiş)",
    "Keine Zutaten eingetragen.": "Malzeme girilmemiş.",
    "Keine Schritte eingetragen.": "Adım girilmemiş.",
    "Noch keine Zutaten oder Schritte. Tippe auf „Bearbeiten“ und lass die KI das Rezept aus Beschreibung, Bildern oder Video erkennen.": "Henüz malzeme veya adım yok. „Düzenle“ye dokun ve yapay zekânın tarifi açıklamadan, fotoğraflardan veya videodan tanımasını sağla.",
    "Original-Beschreibung": "Orijinal açıklama",
    "Jetzt kochen": "Pişirmeye başla",
    "Rezept löschen?": "Tarif silinsin mi?",
    "Rezept gelöscht": "Tarif silindi",
    "Löschen fehlgeschlagen": "Silinemedi",
    "Website": "Web sitesi", "Eigenes Rezept": "Kendi tarifim", "Instagram": "Instagram", "TikTok": "TikTok", "YouTube": "YouTube",
    "Beschreibung": "Açıklama", "Bild": "Görsel", "gesagt": "söylendi", "Text": "Metin",
    "Übersetzen": "Çevir", "Original anzeigen": "Orijinali gör", "Übersetze …": "Çevriliyor …",
    "Übersetzt": "Çevrildi", "Übersetzung fehlgeschlagen": "Çeviri başarısız",
    // Kochmodus
    "Zutaten ausblenden": "Malzemeleri gizle",
    "Kochmodus beenden": "Pişirme modundan çık",
    "Zurück": "Geri", "Weiter": "İleri", "Fertig": "Bitti",
    "Wischen zum Blättern": "Sayfa çevirmek için kaydır",
    "Abbrechen ": "Vazgeç",
    // Anmeldung
    "Willkommen zurück": "Tekrar hoş geldin",
    "Melde dich an, um deine Rezepte zu sehen.": "Tariflerini görmek için giriş yap.",
    "Konto erstellen": "Hesap oluştur",
    "Dein eigenes Kochbuch – nur du siehst deine Rezepte.": "Kendi yemek defterin – tariflerini sadece sen görürsün.",
    "Dein Name": "Adın",
    "Benutzername": "Kullanıcı adı",
    "z. B. mama": "örn. anne",
    "Passwort": "Şifre",
    "Mindestens 6 Zeichen. Du bleibst danach auf diesem Gerät angemeldet.": "En az 6 karakter. Sonra bu cihazda oturumun açık kalır.",
    "Einladungscode": "Davet kodu",
    "Bekommst du von der Person, die dich eingeladen hat.": "Seni davet eden kişiden alırsın.",
    "Anmelden": "Giriş yap",
    "Registrieren": "Kaydol",
    "Noch kein Konto? Registrieren": "Hesabın yok mu? Kaydol",
    "Schon ein Konto? Anmelden": "Zaten hesabın var mı? Giriş yap",
    "Benutzername oder Passwort stimmt nicht.": "Kullanıcı adı veya şifre yanlış.",
    "Das Passwort braucht mindestens 6 Zeichen.": "Şifre en az 6 karakter olmalı.",
    "Benutzername: 3–30 Zeichen, nur Buchstaben, Zahlen, Punkt oder Strich, keine Leerzeichen.": "Kullanıcı adı: 3–30 karakter, sadece harf, rakam, nokta veya tire, boşluk yok.",
    "Dieser Name ist schon vergeben – bitte anmelden oder einen anderen wählen.": "Bu ad zaten alınmış – giriş yap veya başka bir ad seç.",
    "Das hat nicht geklappt.": "Bu işe yaramadı.",
    "Tageslimit der kostenlosen KI erreicht – morgen wieder": "Ücretsiz yapay zekânın günlük sınırı doldu – yarın tekrar",
    "KI-Dienst nicht erreichbar": "Yapay zekâ servisine ulaşılamıyor",
    "Die KI ist gerade überlastet – bitte in einer Minute nochmal versuchen": "Yapay zekâ şu an çok yoğun – lütfen bir dakika sonra tekrar dene",
    "Bu tarif zaten Türkçe": "Bu tarif zaten Türkçe",
    "Das Rezept ist schon auf Deutsch": "Tarif zaten Almanca",
  };
  const PART = { "Beschreibung": "açıklama", "Vorschaubild": "kapak görseli", "Zutaten & Schritte": "malzemeler ve adımlar", "die Beschreibung": "açıklama", "das YouTube-Video": "YouTube videosu", "die Website": "web sitesi", "das Video mit Ton": "video (sesli)", "Website": "web sitesi", "YouTube-Video": "YouTube videosu", "Video mit Ton": "video (sesli)", "Bildern": "fotoğraflar" };
  const parts = (s) => s.split(/, | und /).map((p) => PART[p] || p.replace(/^(\d+) Bilder?$/, "$1 fotoğraf")).join(", ");
  const TRX = [
    [/^Schritt (\d+) von (\d+)$/, (m) => `Adım ${m[1]} / ${m[2]}`],
    [/^(.+) Port\.$/, (m) => `${m[1]} porsiyon`],
    [/^Angemeldet als (.+) \((.+)\)\. Deine Rezepte sind privat – nur du siehst sie\.$/, (m) => `${m[1]} (${m[2]}) olarak giriş yapıldı. Tariflerin gizli – sadece sen görürsün.`],
    [/^„(.*)“ wird endgültig gelöscht\.$/, (m) => `„${m[1]}“ kalıcı olarak silinecek.`],
    [/^Übernommen: (.+)\.$/, (m) => `Alındı: ${parts(m[1])}.`],
    [/^Die KI liest (.+) …( \d+ s)?$/, (m) => `Yapay zekâ okuyor: ${parts(m[1])} …${m[2]||""}`],
    [/^Lade Bild (\d+) hoch …$/, (m) => `Fotoğraf ${m[1]} yükleniyor …`],
    [/^Konnte den Link nicht lesen \((.*)\)\.$/, (m) => `Link okunamadı (${m[1]}).`],
    [/^Von der KI erkannt aus (.+): (\d+) Zutaten(?:, davon (\d+) ohne Mengenangabe)?\.(?: Unklar: (.+)\.)? Bitte kurz mit dem Video vergleichen\.$/, (m) => `Yapay zekâ ${parts(m[1])} kaynağından ${m[2]} malzeme tanıdı${m[3] ? `, ${m[3]} tanesinde miktar yok` : ""}.${m[4] ? ` Belirsiz: ${m[4]}.` : ""} Lütfen videoyla kısaca karşılaştır.`],
  ];
  const ATTRS = ["placeholder", "aria-label", "title"];
  const orig = new WeakMap(), mine = new WeakMap();
  let lang = "de";
  function tr(text) {
    const k = text.trim();
    if (!k) return text;
    if (Object.prototype.hasOwnProperty.call(TR, k)) return text.replace(k, TR[k]);
    for (const [re, f] of TRX) { const m = k.match(re); if (m) return text.replace(k, f(m)); }
    return text;
  }
  const skip = (el) => !el || el.closest("script,style,textarea,[data-raw]");
  function doText(n) {
    if (skip(n.parentElement)) return;
    if (mine.get(n) !== n.nodeValue) orig.set(n, n.nodeValue);
    const src = orig.get(n);
    const out = lang === "tr" ? tr(src) : src;
    if (n.nodeValue !== out) { n.nodeValue = out; }
    mine.set(n, out);
  }
  function doAttrs(el) {
    if (!el || el.closest("script,style,[data-raw]")) return;
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const key = "i18n" + a.replace(/-./g, (x) => x[1].toUpperCase());
      const cur = el.getAttribute(a);
      if (el.dataset[key + "Set"] !== cur) el.dataset[key] = cur;
      const out = lang === "tr" ? tr(el.dataset[key]) : el.dataset[key];
      el.dataset[key + "Set"] = out;
      if (cur !== out) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  let busy = false;
  const mo = new MutationObserver((list) => {
    if (busy) return;
    busy = true;
    try {
      for (const m of list) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    } finally { mo.takeRecords(); busy = false; }
  });
  function setLang(l) {
    lang = l === "tr" ? "tr" : "de";
    document.documentElement.lang = lang;
    document.title = lang === "tr" ? "Yemek Defterim" : "Mein Kochbuch";
    busy = true;
    try { walk(document.body); } finally { mo.takeRecords(); busy = false; }
  }
  window.I18N = { setLang, get lang() { return lang; }, t: (s) => (lang === "tr" ? tr(s) : s) };
  document.addEventListener("DOMContentLoaded", () => {
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    setLang(lang);
  });
})();

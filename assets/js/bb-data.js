/* =========================================================
   Peta Produk Batubara · data
   Produk, klaster, proses, alur pohon industri, Kamus HS,
   glosarium, uji laboratorium, dan peta pikiran.
   Kode HS: analisis penyusun untuk belajar (BTKI 2022).
   ========================================================= */
(function () {
  "use strict";

  /* ---------------- klaster ---------------- */
  const clusters = {
    bentuk: { name: "Batubara & bentuk fisik", c: "#3d4148", t: "#ecedef", pos: "Pos 27.01 · 27.02 · 27.03",
      desc: "Gambut, lignit, subbitumen, bitumen, antrasit, lalu olahan fisiknya: dicuci, dihaluskan, dibuat slurry, dibriket. Bentuk berubah, pos tetap." },
    kokas: { name: "Karbonisasi: kokas & hasil oven", c: "#b4560f", t: "#fbeee2", pos: "Pos 27.04 · 27.05 · 27.06",
      desc: "Batubara dipanaskan tanpa udara. Padatannya menjadi kokas; uapnya menjadi gas oven kokas, ter, benzol kasar, dan amonium sulfat." },
    ter: { name: "Ter batubara & kimia aromatik", c: "#6f4a9a", t: "#f1ebf8", pos: "Pos 27.07 · 27.08 · Bab 29",
      desc: "Ter dan benzol kasar didistilasi menjadi BTX, naftalena, kreosot, minyak antrasena, fenol, dan pek. Bila dimurnikan menjadi senyawa tunggal, pindah ke Bab 29." },
    gas: { name: "Gasifikasi, pencairan & CBM", c: "#2a6497", t: "#e3eef8", pos: "Pos 27.05 · 27.10 · 27.11 · Bab 28–31",
      desc: "Batubara diubah menjadi gas sintesis lalu metanol, DME, hidrogen, amonia, urea, atau BBM sintetis. Termasuk gas metana batubara dan lilin montan." },
    karbon: { name: "Produk karbon & pembakaran", c: "#1f6b3a", t: "#e4f2e8", pos: "Pos 38.01 · 38.02 · 85.45 · 27.16 · 26.21",
      desc: "Karbon aktif, antrasit kalsinasi, grafit artifisial, pasta dan elektroda karbon; serta listrik PLTU dan abunya (FABA)." }
  };

  /* ---------------- produk ----------------
     [id, nama, nama lain, klaster, kode HS, uraian, kegunaan, catatan HS] */
  const P = [
    // ---- bentuk
    ["gambut", "Gambut", "peat", "bentuk", "2703.00.10", "Sisa tumbuhan yang baru sebagian membatubara. Ringan, berserat, berwarna coklat, dan kadar airnya sangat tinggi (bisa di atas 75 % saat digali).", "Bahan bakar lokal, media tanam, serasah gambut untuk pertanian.", "Gambut tidak diaglomerasi, termasuk serasah gambut, masuk 2703.00.10."],
    ["gambut_agl", "Briket gambut", "gambut diaglomerasi", "bentuk", "2703.00.20", "Gambut yang dikeringkan lalu dipadatkan menjadi briket atau bentuk lain.", "Bahan bakar rumah tangga dan industri kecil.", "Diaglomerasi → 2703.00.20. Gambut tetap pos 27.03 walau dikeringkan atau dipadatkan."],
    ["lignit", "Lignit", "brown coal, batubara coklat, batubara muda", "bentuk", "2702.10.00", "Batubara peringkat terendah setelah gambut. Coklat kehitaman, kadar air tinggi (sering 30–60 %), nilai kalori rendah, mudah pecah dan mudah terbakar sendiri.", "Bahan bakar PLTU mulut tambang, bahan gasifikasi, sumber lilin montan.", "Lignit tidak diaglomerasi, dihaluskan maupun tidak, masuk 2702.10.00. Catatan Bab tidak memberi batas angka lignit; peringkat perlu dibuktikan dengan analisis."],
    ["lignit_kering", "Lignit dikeringkan (UBC)", "upgraded brown coal, lignit ditingkatkan mutunya", "bentuk", "2702.10.00", "Lignit yang kadar airnya diturunkan dengan pemanasan (sering dalam minyak atau uap) agar nilai kalorinya naik dan tidak mudah menyerap air lagi.", "Bahan bakar PLTU dengan nilai kalori lebih tinggi.", "EN 27.02: lignit tetap di pos ini walau didehidrasi (dikeringkan). Pengeringan tidak membuatnya menjadi batubara pos 27.01."],
    ["briket_lignit", "Briket lignit", "lignite briquette", "bentuk", "2702.20.00", "Serbuk lignit yang dipadatkan, biasanya tanpa pengikat karena kandungan bitumennya cukup.", "Bahan bakar rumah tangga dan industri.", "Lignit diaglomerasi → 2702.20.00."],
    ["jet", "Jet", "gagat, lignit jet", "bentuk", "25.30", "Varietas lignit yang padat, hitam pekat, mudah diukir dan bisa dipoles mengkilap.", "Perhiasan dan ornamen ukir.", "Dikecualikan dari pos 27.02 dan masuk pos 25.30 (EN 25.30). Jet tidak dianggap batu mulia dalam Nomenklatur."],
    ["subbitumen", "Batubara subbitumen", "subbituminous coal, batubara termal peringkat menengah", "bentuk", "2701.19.00", "Batubara antara lignit dan bitumen. Banyak ditambang di Kalimantan dan Sumatera. Bahan mudah menguap tinggi (> 14 %), nilai kalori di bawah 5.833 kkal/kg (lembap, bebas mineral).", "Bahan bakar PLTU dan pabrik semen; bahan gasifikasi.", "Bukan antrasit (VM > 14 %) dan tidak memenuhi syarat nilai kalori batubara bitumen, jadi masuk 2701.19.00 \"batu bara lainnya\"."],
    ["bitumen", "Batubara bitumen termal", "steam coal, thermal bituminous coal", "bentuk", "2701.12.90", "Batubara bitumen yang dipakai untuk dibakar (diambil panasnya), bukan untuk dibuat kokas.", "Bahan bakar PLTU, semen, industri.", "Memenuhi definisi batubara bitumen (VM > 14 % dmmf dan nilai kalori ≥ 5.833 kkal/kg mmmf) tetapi bukan coking coal → 2701.12.90."],
    ["pci", "Batubara PCI", "pulverized coal injection coal", "bentuk", "2701.12.90", "Batubara yang dihaluskan lalu disemburkan ke tanur tinggi untuk mengurangi pemakaian kokas. Tidak perlu punya daya kokas.", "Tanur tinggi (blast furnace) pabrik baja.", "Umumnya batubara bitumen non-kokas → 2701.12.90. PCI bervolatil rendah (VM ≤ 14 % dmmf) bisa masuk antrasit 2701.11.00. Istilah dagang tidak menentukan subpos; hasil analisis yang menentukan."],
    ["coking", "Coking coal", "batubara kokas, batubara metalurgi, hard coking coal", "bentuk", "2701.12.10", "Batubara bitumen yang bila dipanaskan tanpa udara melunak, meleleh, menyatu, lalu mengeras menjadi kokas berpori. Ditandai CSN, fluiditas Gieseler, dan dilatasi.", "Bahan baku kokas metalurgi untuk pabrik baja.", "Subpos AHTN 2701.12.10 khusus batubara bitumen yang punya kemampuan mengokas (SEN AHTN 2022). Buktinya parameter daya kokas, bukan nama dagang."],
    ["antrasit", "Antrasit", "anthracite", "bentuk", "2701.11.00", "Batubara peringkat tertinggi. Keras, mengkilap, karbon tetap sangat tinggi, bahan mudah menguap rendah, menyala lambat hampir tanpa asap.", "Bahan bakar bersih, bahan antrasit kalsinasi, filter air, PCI.", "Catatan Subpos 1 Bab 27: bahan mudah menguap tidak melebihi 14 % (bebas mineral, kering) → 2701.11.00."],
    ["batubara_cuci", "Batubara dicuci", "washed coal, clean coal", "bentuk", "27.01", "Batubara yang abu dan pengotornya dikurangi dengan pemisahan berdasarkan berat jenis (jig, cyclone media berat, flotasi).", "Bahan bakar bermutu lebih seragam; bahan coking coal.", "Pencucian, peremukan, dan pengayakan tidak mengubah pos. Subpos mengikuti jenis batubara asal (2701.11/12/19)."],
    ["coal_dust", "Serbuk batubara", "coal dust, pulverized coal, coal fines", "bentuk", "27.01", "Batubara yang dihaluskan menjadi partikel halus. Luas permukaannya besar sehingga mudah terbakar dan mudah dicampur.", "Bahan bakar boiler serbuk, PCI, bahan slurry atau briket.", "EN 27.01: batubara dihaluskan maupun tidak tetap pos 27.01. Subpos mengikuti jenis batubara asal, dibuktikan dengan CoA."],
    ["sea_coal", "Sea coal", "serbuk batubara untuk pengecoran, coal dust foundry", "bentuk", "27.01", "Serbuk batubara yang dicampurkan ke pasir cetak pengecoran agar permukaan coran lebih halus.", "Pengecoran logam (aditif pasir cetak).", "Tetap pos 27.01 selama hanya serbuk batubara. Bila dicampur bahan lain menjadi preparat, dikaji per barang (mis. pos 38.24)."],
    ["slurry", "Slurry coal", "coal water slurry, CWS, batubara bubur", "bentuk", "27.01", "Serbuk batubara yang terdispersi dalam air dengan sedikit zat pendispersi (surfaktan) sehingga bisa dipompa lewat pipa.", "Bahan bakar boiler pengganti minyak; transportasi lewat pipa.", "EN 27.01 menyebut slurry coal dengan sedikit zat pendispersi tetap pos 27.01."],
    ["briket", "Briket batubara", "coal briquette", "bentuk", "2701.20.00", "Serbuk batubara yang dipadatkan dengan atau tanpa pengikat menjadi bentuk tertentu.", "Bahan bakar rumah tangga, UMKM, industri kecil.", "Briket, ovoid, dan bahan bakar padat semacam itu dari batubara → 2701.20.00."],
    ["ovoid", "Ovoid batubara", "coal ovoid, briket telur", "bentuk", "2701.20.00", "Briket berbentuk bulat telur, dicetak dengan rol bercetakan.", "Bahan bakar rumah tangga dan industri.", "Termasuk \"briket, ovoid\" di 2701.20.00."],
    ["briket_smokeless", "Briket tanpa asap", "smokeless briquette, briket terkarbonisasi", "bentuk", "2701.20.00", "Briket yang dikarbonisasi ringan sehingga sebagian bahan mudah menguapnya hilang dan tidak berasap saat dibakar. Masih padat, tidak berpori seperti kokas.", "Bahan bakar rumah tangga bebas asap.", "EN 27.01 memasukkan briket yang dikarbonisasi agar tidak berasap ke pos 27.01. Beda dengan kokas (27.04) yang hasil karbonisasi penuh."],
    ["preparat", "Preparat berbasis batubara", "campuran batubara dengan bahan lain", "bentuk", "38.24", "Batubara yang dicampur bahan lain (pengikat kimia, aditif, bahan lain dalam jumlah berarti) sehingga sifatnya bukan lagi batubara semata.", "Bergantung produk: bahan bakar olahan, aditif, dll.", "Dikaji per barang. Bila karakternya bukan lagi batubara, dapat keluar dari Bab 27, mis. pos 38.24. Perlu komposisi dan fungsi barang."],

    // ---- kokas
    ["kokas_met", "Kokas metalurgi", "metallurgical coke, blast furnace coke, met coke", "kokas", "2704.00.10", "Padatan berpori, keras, kaya karbon (sekitar 85–90 %), hasil karbonisasi coking coal pada suhu ±1.000–1.100 °C tanpa udara.", "Bahan bakar, pereduksi, dan penyangga muatan di tanur tinggi.", "Kokas dari batubara → 2704.00.10. Karbonisasi mengubah pos: batubara 27.01 menjadi kokas 27.04."],
    ["kokas_cor", "Kokas pengecoran", "foundry coke", "kokas", "2704.00.10", "Kokas berbongkah besar, abu dan belerang rendah, dibuat dengan waktu karbonisasi lebih lama.", "Bahan bakar kupola pengecoran besi.", "Tetap kokas dari batubara → 2704.00.10."],
    ["breeze", "Coke breeze", "kokas halus, breeze", "kokas", "2704.00.10", "Pecahan kokas berukuran kecil (umumnya < 10 mm) yang terayak keluar dari kokas bongkah.", "Bahan bakar sinter plant, bahan karburasi.", "Kokas dalam ukuran apa pun, diaglomerasi maupun tidak → 2704.00.10."],
    ["semikokas", "Semikokas", "semi-coke, char, low-temperature coke", "kokas", "2704.00.10", "Hasil karbonisasi suhu rendah (±500–700 °C). Masih mengandung sebagian bahan mudah menguap sehingga lebih mudah menyala daripada kokas.", "Bahan bakar tanpa asap, reduktor ferroalloy, bahan karbon aktif.", "Semikokas dari batubara → 2704.00.10."],
    ["kokas_lignit", "Kokas & semikokas lignit/gambut", "lignite coke, peat coke", "kokas", "2704.00.20", "Kokas atau semikokas yang dibuat dari lignit atau gambut.", "Reduktor, bahan bakar, bahan karbon aktif.", "Dari lignit atau gambut → 2704.00.20."],
    ["karbon_retort", "Karbon retort", "retort carbon, gas carbon", "kokas", "2704.00.30", "Karbon sangat keras dan padat yang mengendap di dinding retort pembuatan gas batubara.", "Bahan elektroda dan karbon lampu busur (historis).", "Karbon retort disebut tersendiri di pos 27.04 → 2704.00.30."],
    ["gas_oven", "Gas oven kokas", "coke oven gas, COG, gas batubara", "kokas", "2705.00.00", "Gas yang keluar saat batubara dikarbonisasi: banyak hidrogen (±55 %) dan metana (±25 %), sisanya CO, CO2, N2.", "Bahan bakar pemanas oven kokas dan pabrik baja; sumber hidrogen.", "Gas batubara selain gas minyak bumi → 2705.00.00."],
    ["ter", "Ter batubara", "coal tar, ter suhu tinggi", "kokas", "2706.00.00", "Cairan hitam kental yang mengembun dari gas oven kokas. Campuran ribuan senyawa aromatik.", "Bahan distilasi ter: kreosot, naftalena, pek, carbon black feedstock.", "Ter dari batubara, lignit, atau gambut, didehidrasi atau didistilasi sebagian maupun tidak → 2706.00.00."],
    ["benzol_kasar", "Benzol kasar", "crude benzol, light oil", "kokas", "2707.10.00", "Cairan aromatik ringan yang diserap dari gas oven kokas (dengan minyak cuci). Isinya terutama benzena, toluena, dan xilena.", "Bahan pemurnian BTX.", "Produk distilasi ter suhu tinggi yang didominasi benzena; masuk subpos benzol 2707.10.00 bila memenuhi Catatan Subpos 3 Bab 27 (lihat Kamus HS)."],
    ["amsul", "Amonium sulfat", "ammonium sulphate, ZA", "kokas", "3102.21", "Garam yang terbentuk saat amonia dalam gas oven kokas diserap dengan asam sulfat.", "Pupuk nitrogen (ZA).", "Produk samping kimia, bukan lagi turunan Bab 27 → pupuk nitrogen pos 31.02, subpos 3102.21."],

    // ---- ter
    ["benzol", "Benzol", "benzole", "ter", "2707.10.00", "Fraksi aromatik dengan benzena sebagai komponen terbesar, belum murni.", "Pelarut, bahan baku benzena murni, campuran bahan bakar.", "Catatan Subpos Bab 27: benzol, toluol, xilol mengandung > 50 % benzena, toluena, atau xilena berturut-turut → 2707.10.00."],
    ["toluol", "Toluol", "toluole", "ter", "2707.20.00", "Fraksi aromatik dengan toluena lebih dari 50 %.", "Pelarut cat dan tinta, bahan toluena murni.", "Toluol (> 50 % toluena) → 2707.20.00."],
    ["xilol", "Xilol", "xylole", "ter", "2707.30.00", "Fraksi aromatik dengan xilena lebih dari 50 %.", "Pelarut, bahan xilena murni.", "Xilol (> 50 % xilena) → 2707.30.00."],
    ["naftalena_kasar", "Naftalena teknis", "naphthalene kasar, crude naphthalene", "ter", "2707.40.00", "Naftalena yang dikristalkan dari minyak tengah ter, belum murni (mengandung minyak dan senyawa lain).", "Bahan anhidrida ftalat, superplastisizer beton, kamper.", "Naftalena belum murni dari ter → 2707.40.00. Naftalena murni pindah ke 2902.90.90."],
    ["aromatik_lain", "Campuran hidrokarbon aromatik lain", "solvent naphtha, aromatic naphtha", "ter", "2707.50.00", "Campuran aromatik yang 65 % volume atau lebih tersulingkan sampai 250 °C (ASTM D86).", "Pelarut industri cat dan resin.", "Campuran aromatik lain dengan sifat distilasi tertentu → 2707.50.00."],
    ["kreosot", "Minyak kreosot", "creosote oil, minyak berat", "ter", "2707.91.00", "Fraksi minyak berat hasil distilasi ter (±230–300 °C), kaya senyawa aromatik polisiklik dan fenol.", "Pengawet kayu (bantalan rel, tiang), carbon black feedstock.", "Minyak kreosot → 2707.91.00."],
    ["cbfs", "Carbon black feedstock", "CBFS, minyak bahan karbon hitam", "ter", "2707.99.10", "Minyak aromatik berat dari ter yang dipakai sebagai bahan baku pembuatan carbon black.", "Bahan baku carbon black.", "Disebut tersendiri dalam AHTN → 2707.99.10."],
    ["antrasena_oil", "Minyak antrasena", "anthracene oil", "ter", "2707.99.90", "Fraksi distilasi ter suhu tinggi (±300–360 °C) yang mengandung antrasena, fenantrena, dan karbazol.", "Bahan antrasena murni, carbon black feedstock, pengawet kayu.", "Produk ter lain → 2707.99.90."],
    ["fenol_kasar", "Fenol kasar", "crude phenol, tar acids, asam ter", "ter", "2707.99.90", "Campuran fenol, kresol, dan xilenol yang diekstraksi dari minyak karbol (fraksi tengah ter) dengan larutan basa.", "Bahan fenol dan kresol murni, disinfektan, resin.", "Masih campuran dari ter → 2707.99.90. Fenol atau kresol murni pindah ke Bab 29."],
    ["pek", "Pek ter batubara", "coal tar pitch", "ter", "2708.10.00", "Residu padat-hitam distilasi ter (sekitar setengah dari berat ter). Melunak bila dipanaskan.", "Pengikat elektroda karbon dan anoda aluminium, bahan pek kokas.", "Pek dari ter batubara → 2708.10.00."],
    ["pek_kokas", "Pek kokas", "pitch coke", "ter", "2708.20.00", "Kokas yang dibuat dari pek ter batubara; sangat murni dan berabu rendah.", "Bahan elektroda grafit dan anoda.", "Kokas pek disebut di pos 27.08 → 2708.20.00, bukan 27.04."],
    ["benzena", "Benzena", "benzene", "ter", "2902.20.00", "Hidrokarbon aromatik murni C6H6.", "Bahan stirena, kumena (fenol), sikloheksana (nilon).", "Catatan 1 Bab 27: senyawa kimia tunggal terdefinisi keluar dari Bab 27 → 2902.20.00."],
    ["toluena", "Toluena", "toluene", "ter", "2902.30.00", "Hidrokarbon aromatik murni C7H8.", "Pelarut, bahan TDI (poliuretan), aditif bensin.", "Senyawa murni → 2902.30.00."],
    ["xilena", "Xilena", "xylene: o-, m-, p-, campuran isomer", "ter", "2902.41.00–2902.44.00", "Hidrokarbon aromatik murni C8H10 dalam bentuk isomer orto, meta, para, atau campuran isomernya.", "p-xilena untuk PTA/PET (botol, serat); o-xilena untuk anhidrida ftalat.", "o-xilena 2902.41.00, m-xilena 2902.42.00, p-xilena 2902.43.00, campuran isomer 2902.44.00."],
    ["naftalena", "Naftalena murni", "naphthalene", "ter", "2902.90.90", "Hidrokarbon aromatik dua cincin C10H8 dengan kemurnian tinggi.", "Anhidrida ftalat, zat warna, kamper.", "Senyawa murni → 2902.90.90."],
    ["antrasena", "Antrasena murni", "anthracene", "ter", "2902.90.90", "Hidrokarbon aromatik tiga cincin C14H10.", "Bahan antrakuinon (zat warna, industri kertas).", "Senyawa murni → 2902.90.90."],
    ["fenol", "Fenol", "phenol, asam karbol", "ter", "2907.11.00", "Senyawa C6H5OH murni.", "Resin fenol-formaldehida, bisfenol A, disinfektan.", "Fenol dan garamnya → 2907.11.00."],
    ["kresol", "Kresol", "cresol", "ter", "2907.12.00", "Metilfenol (o-, m-, p-kresol) dan campuran isomernya.", "Disinfektan (lisol), resin, antioksidan.", "Kresol dan garamnya → 2907.12.00."],
    ["piridina", "Piridina", "pyridine", "ter", "2933.31", "Senyawa heterosiklik bernitrogen C5H5N yang diperoleh dari basa ter.", "Pelarut, bahan obat dan pestisida.", "Piridina dan garamnya → subpos 2933.31."],
    ["carbon_black", "Karbon hitam", "carbon black", "ter", "2803.00", "Partikel karbon sangat halus hasil pembakaran tidak sempurna minyak aromatik berat dalam tungku.", "Penguat ban dan karet, pigmen tinta dan plastik.", "Karbon (karbon hitam dan bentuk karbon lain) → pos 28.03."],

    // ---- gas
    ["syngas", "Gas sintesis", "syngas, synthesis gas", "gas", "2705.00.00", "Campuran utama karbon monoksida (CO) dan hidrogen (H2) hasil gasifikasi batubara dengan oksigen dan uap.", "Bahan metanol, DME, amonia, hidrogen, BBM sintetis.", "Gas air, gas produser, dan gas semacamnya → 2705.00.00."],
    ["gas_produser", "Gas produser & gas air", "producer gas, water gas", "gas", "2705.00.00", "Gas hasil gasifikasi dengan udara (gas produser, banyak N2) atau dengan uap (gas air, CO + H2).", "Bahan bakar tungku industri.", "Disebut langsung di pos 27.05 → 2705.00.00."],
    ["ucg", "Gas UCG", "underground coal gasification gas", "gas", "2705.00.00", "Gas yang dihasilkan dengan menggasifikasi lapisan batubara langsung di bawah tanah tanpa menambangnya.", "Bahan bakar, gas sintesis.", "Tetap gas semacam gas batubara → 2705.00.00."],
    ["metanol", "Metanol", "methanol, metil alkohol", "gas", "2905.11.00", "Alkohol paling sederhana CH3OH, disintesis dari gas sintesis dengan katalis tembaga-seng.", "Bahan formaldehida, DME, biodiesel, MTBE, olefin.", "Senyawa organik murni → 2905.11.00."],
    ["dme", "Dimetil eter", "DME", "gas", "2909.19.00", "Eter sederhana CH3OCH3, dibuat dengan dehidrasi metanol. Mirip LPG sehingga diusulkan sebagai substitusi LPG.", "Bahan bakar pengganti LPG, propelan aerosol.", "Eter asiklik lainnya → 2909.19.00."],
    ["hidrogen", "Hidrogen", "hydrogen", "gas", "2804.10.00", "Gas H2 yang dipisahkan dari gas sintesis setelah reaksi pergeseran (CO + H2O → CO2 + H2).", "Sintesis amonia, kilang, sel bahan bakar.", "Hidrogen → 2804.10.00."],
    ["amonia", "Amonia anhidrat", "ammonia, NH3", "gas", "2814.10.00", "Senyawa NH3 dari hidrogen dan nitrogen (proses Haber-Bosch).", "Bahan urea, amonium nitrat, pendingin industri.", "Amonia anhidrat → 2814.10.00."],
    ["urea", "Urea", "carbamide", "gas", "3102.10", "Pupuk nitrogen CO(NH2)2 dari amonia dan CO2.", "Pupuk, bahan resin urea-formaldehida, AdBlue.", "Urea sebagai pupuk → subpos 3102.10."],
    ["ctl_minyak", "BBM sintetis (non-aromatik dominan)", "coal-to-liquid, syncrude CTL", "gas", "27.10", "Minyak hasil pencairan batubara yang unsur non-aromatiknya lebih banyak dari aromatiknya.", "Diesel, nafta, bahan bakar jet sintetis.", "Minyak dengan konstituen non-aromatik dominan → pos 27.10 (Catatan 2 Bab 27)."],
    ["ctl_aromatik", "Minyak pencairan (aromatik dominan)", "coal liquid aromatik", "gas", "27.07", "Minyak hasil pencairan batubara yang unsur aromatiknya lebih banyak dari non-aromatiknya.", "Bahan kimia aromatik, bahan bakar berat.", "Teks pos 27.07 mencakup produk serupa yang konstituen aromatiknya melebihi non-aromatik."],
    ["cbm", "Gas metana batubara", "CBM, coal bed methane", "gas", "2711.21", "Gas alam (terutama metana) yang terserap di lapisan batubara, diambil dengan sumur dan menurunkan tekanan air.", "Bahan bakar pembangkit dan industri.", "Gas alam dalam bentuk gas → subpos 2711.21."],
    ["cbm_cair", "CBM dicairkan", "LNG dari CBM", "gas", "2711.11.00", "Gas metana batubara yang didinginkan hingga cair (±−162 °C).", "Pengangkutan dan penyimpanan gas.", "Gas alam dicairkan → 2711.11.00."],
    ["montan", "Lilin montan", "montan wax, malam lignit", "gas", "2712.90.90", "Lilin keras yang diekstraksi dari lignit dengan pelarut.", "Semir, kertas karbon, poles, pelumas cetakan.", "Malam lignit disebut dalam pos 27.12 → 2712.90.90."],

    // ---- karbon
    ["karbon_aktif", "Karbon aktif dari batubara", "activated carbon, arang aktif", "karbon", "3802.10.90", "Karbon yang dikarbonisasi lalu diaktivasi dengan uap atau CO2 sehingga punya pori sangat banyak (luas permukaan ratusan sampai ribuan m²/g).", "Penjernih air, pemurnian gas, emas (CIP), pemucat.", "Karbon aktif → 3802.10; dari batubara (bukan tempurung) → 3802.10.90."],
    ["antrasit_kalsin", "Antrasit kalsinasi", "calcined anthracite, carbon raiser, recarburizer", "karbon", "dikaji", "Antrasit yang dipanaskan 1.200–2.000 °C sehingga bahan mudah menguap dan air hilang, menjadi lebih konduktif dan murni.", "Penambah karbon pada baja dan besi cor, bahan pasta elektroda dan blok katoda.", "Pos perlu dikaji per barang: apakah masih \"antrasit\" (27.01) atau sudah menjadi bentuk karbon lain (mis. 28.03 / 38.01). Perlu data proses, VM, dan sifat produk."],
    ["grafit_art", "Grafit artifisial", "synthetic graphite", "karbon", "3801.10.00", "Karbon yang struktur kristalnya diubah menjadi grafit dengan pemanasan ±2.800–3.000 °C (grafitisasi).", "Elektroda tungku busur listrik, anoda baterai litium, pelumas.", "Grafit artifisial → 3801.10.00."],
    ["pasta_elek", "Pasta elektroda", "Søderberg paste, pasta karbon", "karbon", "3801.30.00", "Campuran antrasit kalsinasi atau kokas dengan pek sebagai pengikat; dipanggang di tempat menjadi elektroda.", "Elektroda tungku ferroalloy dan karbid.", "Pasta karbon untuk elektroda → 3801.30.00."],
    ["elektroda", "Elektroda karbon/grafit", "graphite electrode, carbon electrode", "karbon", "85.45", "Batang karbon atau grafit berbentuk tertentu yang mengalirkan arus listrik ke tungku.", "Tungku busur listrik (EAF), tungku reduksi.", "Elektroda karbon untuk keperluan listrik → pos 85.45."],
    ["listrik", "Tenaga listrik", "electricity, PLTU", "karbon", "2716.00.00", "Energi listrik dari pembakaran batubara di boiler PLTU.", "Jaringan listrik, industri.", "Tenaga listrik → 2716.00.00 (pos opsional dalam HS)."],
    ["faba", "Abu terbang & abu dasar", "FABA, fly ash, bottom ash", "karbon", "2621.90.90", "Sisa mineral dari pembakaran batubara: abu terbang ditangkap dari gas buang, abu dasar jatuh ke dasar tungku.", "Bahan semen dan beton, paving, timbunan jalan.", "Abu dari pembakaran → pos 26.21, 2621.90.90."],
    ["grafit_alam", "Grafit alam", "natural graphite", "karbon", "25.04", "Grafit yang terbentuk di alam dari metamorfosis lanjut batuan kaya karbon, termasuk batubara.", "Refraktori, pensil, anoda baterai, pelumas.", "Grafit alam → pos 25.04, bukan Bab 27."]
  ];

  const items = {};
  P.forEach(([id, n, a, k, hs, d, u, h], i) => { items[id] = { id, n, a, k, hs, d, u, h, i }; });

  /* ---------------- proses ---------------- */
  const processes = {
    p_cuci: { n: "Pencucian (benefisiasi)", t: "suhu ruang", d: "Batubara diremuk lalu dipisahkan dari batuan pengotor berdasarkan berat jenis memakai jig, siklon media berat, atau flotasi. Batubara lebih ringan dari batuan sehingga mengapung atau terlempar lebih jauh.", why: "Abu dan belerang turun, nilai kalori naik, mutu lebih seragam.", out: "Bentuk berubah, sifat kimia batubara tetap." },
    p_halus: { n: "Penghalusan (pulverizing)", t: "suhu ruang–hangat", d: "Batubara digiling dengan ball mill atau roller mill sampai halus (mis. 70 % lolos 200 mesh untuk boiler serbuk).", why: "Luas permukaan naik sehingga pembakaran cepat dan sempurna.", out: "Pos tetap 27.01." },
    p_slurry: { n: "Pembuatan slurry", t: "suhu ruang", d: "Serbuk batubara dicampur air (±30–40 %) dan sedikit zat pendispersi/surfaktan, diaduk sampai menjadi suspensi stabil.", why: "Bisa dipompa lewat pipa dan dibakar seperti minyak; debu berkurang.", out: "Pos tetap 27.01 selama zat tambahannya sedikit." },
    p_briket: { n: "Briketisasi (aglomerasi)", t: "suhu ruang–±300 °C", d: "Serbuk dipadatkan dengan mesin press atau rol, dengan atau tanpa pengikat (tetes tebu, pati, pek, lempung).", why: "Mudah ditangani, tidak berdebu, pembakaran lebih teratur.", out: "Batubara → 2701.20.00; lignit → 2702.20.00; gambut → 2703.00.20." },
    p_karbon_ringan: { n: "Karbonisasi ringan", t: "±300–600 °C", d: "Briket dipanaskan dengan udara terbatas agar sebagian bahan mudah menguap keluar.", why: "Briket tidak berasap saat dibakar.", out: "EN 27.01: tetap pos 27.01, belum menjadi kokas." },
    p_ubc: { n: "Pengeringan lignit (upgrading)", t: "±130–160 °C", d: "Lignit dipanaskan (misalnya dalam campuran minyak ringan atau uap bertekanan) sehingga air di pori keluar dan pori ditutup lapisan minyak berat.", why: "Kadar air turun, nilai kalori naik, tidak mudah menyerap air kembali.", out: "EN 27.02: lignit didehidrasi tetap 27.02." },
    p_kokas: { n: "Karbonisasi suhu tinggi (oven kokas)", t: "±1.000–1.100 °C, 15–24 jam", d: "Campuran coking coal dimasukkan ke oven bercelah sempit lalu dipanaskan tanpa udara. Batubara melunak, mengembang, mengeluarkan gas, lalu mengeras menjadi kokas berpori. Gas dan uapnya ditarik ke unit pengolahan gas.", why: "Menghasilkan karbon padat yang kuat untuk tanur tinggi.", out: "Kokas 27.04; gas 27.05; ter 27.06; benzol kasar 27.07; amonium sulfat 31.02." },
    p_semikokas: { n: "Karbonisasi suhu rendah", t: "±500–700 °C", d: "Batubara, lignit, atau gambut dipanaskan tanpa udara pada suhu lebih rendah dari oven kokas.", why: "Menghasilkan arang yang masih mudah menyala (semikokas) dan ter suhu rendah.", out: "Semikokas 27.04 (dari batubara .10; dari lignit/gambut .20)." },
    p_ayak_kokas: { n: "Pemadaman & pengayakan kokas", t: "pendinginan air atau gas inert", d: "Kokas panas didorong keluar oven, didinginkan (wet/dry quenching), dipecah, lalu diayak menurut ukuran.", why: "Memisahkan kokas bongkah (tanur tinggi) dari nut coke dan breeze.", out: "Semua ukuran tetap 2704.00.10." },
    p_olahgas: { n: "Pengolahan gas oven kokas", t: "pendinginan ±30 °C", d: "Gas didinginkan sehingga ter mengembun; amonia diserap asam sulfat menjadi amonium sulfat; benzol kasar diserap dengan minyak cuci lalu dilucuti.", why: "Gas menjadi bahan bakar bersih dan produk sampingnya bisa dijual.", out: "Ter 27.06, benzol kasar 27.07, amonium sulfat 31.02, gas 27.05." },
    p_distilasi_ter: { n: "Distilasi ter", t: "hingga ±360 °C", d: "Ter dipanaskan dan dipisahkan menurut titik didih: minyak ringan, minyak karbol (fenol dan naftalena), minyak berat (kreosot), minyak antrasena; residunya pek.", why: "Memisahkan campuran ribuan senyawa menjadi fraksi yang berguna.", out: "Fraksi 27.07, residu pek 27.08." },
    p_murni: { n: "Pemurnian (fraksionasi, kristalisasi, ekstraksi)", t: "bervariasi", d: "Fraksi dimurnikan lebih lanjut: distilasi fraksional, kristalisasi naftalena, ekstraksi fenol dengan basa, ekstraksi basa piridina dengan asam, hidrorefining benzol.", why: "Mendapat produk dengan kemurnian lebih tinggi.", out: "Campuran tetap 27.07; senyawa tunggal murni keluar ke Bab 29 (Catatan 1 Bab 27)." },
    p_kokas_pek: { n: "Kokasi pek", t: "±450–500 °C lalu kalsinasi", d: "Pek dipanaskan dalam drum (delayed coking) sampai menjadi kokas, lalu dikalsinasi.", why: "Menghasilkan kokas berabu sangat rendah untuk elektroda.", out: "Pek kokas 2708.20.00." },
    p_cb: { n: "Pembuatan carbon black (furnace)", t: "±1.400–1.800 °C", d: "Minyak aromatik berat disemprotkan ke nyala gas panas sehingga terurai menjadi partikel karbon sangat halus, lalu dipadamkan dan disaring.", why: "Mengubah minyak menjadi partikel karbon berukuran nanometer.", out: "Karbon hitam pos 28.03." },
    p_gasifikasi: { n: "Gasifikasi", t: "±800–1.500 °C", d: "Batubara bereaksi dengan oksigen terbatas dan uap di gasifier (fixed bed, fluidized bed, atau entrained flow). Karbon berubah menjadi CO dan H2.", why: "Mengubah batubara padat menjadi gas yang bisa disintesis menjadi kimia.", out: "Gas 27.05; produk turunannya ke Bab 28, 29, 31." },
    p_ucg: { n: "Gasifikasi bawah tanah (UCG)", t: "di lapisan batubara", d: "Oksigen/udara dan uap diinjeksikan lewat sumur ke lapisan batubara, gas hasil reaksi diambil lewat sumur lain.", why: "Memanfaatkan batubara dalam yang tidak ekonomis ditambang.", out: "Gas 27.05." },
    p_metanol: { n: "Sintesis metanol", t: "±200–300 °C, 50–100 bar", d: "CO + 2H2 → CH3OH dengan katalis Cu/ZnO/Al2O3, lalu didistilasi.", why: "Metanol adalah batu loncatan ke banyak kimia lain.", out: "Metanol 2905.11.00." },
    p_dme: { n: "Dehidrasi metanol (DME)", t: "±250–400 °C", d: "2CH3OH → CH3OCH3 + H2O dengan katalis asam padat (γ-alumina).", why: "DME bisa disimpan cair bertekanan seperti LPG.", out: "DME 2909.19.00." },
    p_h2: { n: "Reaksi pergeseran & pemurnian H2", t: "±200–450 °C", d: "CO + H2O → CO2 + H2 (water-gas shift), lalu CO2 dipisahkan dan H2 dimurnikan dengan PSA.", why: "Memperbanyak dan memurnikan hidrogen.", out: "Hidrogen 2804.10.00." },
    p_amonia: { n: "Sintesis amonia (Haber-Bosch)", t: "±400–500 °C, 150–300 bar", d: "N2 + 3H2 → 2NH3 dengan katalis besi.", why: "Mengikat nitrogen udara untuk pupuk.", out: "Amonia 2814.10.00." },
    p_urea: { n: "Sintesis urea", t: "±180–200 °C, 140–200 bar", d: "2NH3 + CO2 → CO(NH2)2 + H2O, lalu dipekatkan dan dibutirkan (prilling/granulasi).", why: "Menghasilkan pupuk nitrogen padat berkadar N tinggi (46 %).", out: "Urea 3102.10." },
    p_ctl: { n: "Pencairan batubara (CTL)", t: "±200–450 °C", d: "Langsung: batubara dilarutkan dan dihidrogenasi pada tekanan tinggi. Tidak langsung: gas sintesis diubah menjadi hidrokarbon cair dengan katalis Fischer-Tropsch.", why: "Membuat bahan bakar cair dari batubara.", out: "Non-aromatik dominan 27.10; aromatik dominan 27.07." },
    p_cbm: { n: "Ekstraksi CBM", t: "di lapisan batubara", d: "Sumur dibor ke lapisan batubara; air dipompa keluar sehingga tekanan turun dan metana lepas dari permukaan batubara.", why: "Memanfaatkan gas yang tersimpan di batubara.", out: "Gas alam 2711.21." },
    p_lng: { n: "Pencairan gas", t: "±−162 °C", d: "Gas dimurnikan lalu didinginkan bertahap sampai mencair.", why: "Volume turun ±600 kali, mudah diangkut.", out: "2711.11.00." },
    p_montan: { n: "Ekstraksi pelarut", t: "±80–90 °C", d: "Lignit kering diekstraksi dengan pelarut organik, lalu pelarutnya diuapkan dan lilin dimurnikan.", why: "Mengambil fraksi lilin dari lignit.", out: "Malam lignit 2712.90.90." },
    p_aktivasi: { n: "Karbonisasi & aktivasi", t: "karbonisasi ±600 °C, aktivasi ±800–1.000 °C", d: "Batubara dikarbonisasi lalu direaksikan dengan uap atau CO2 sehingga sebagian karbon terbakar dan membuka pori.", why: "Membuat luas permukaan sangat besar untuk menyerap zat.", out: "Karbon aktif 3802.10." },
    p_kalsin: { n: "Kalsinasi antrasit", t: "±1.200–2.000 °C", d: "Antrasit dipanaskan di tungku gas atau tungku listrik sehingga sisa bahan mudah menguap dan air hilang, struktur karbon lebih teratur.", why: "Konduktivitas listrik naik dan kemurnian karbon naik.", out: "Pos dikaji per barang." },
    p_pasta: { n: "Pencampuran pasta elektroda", t: "±120–160 °C", d: "Antrasit kalsinasi, kokas, dan grafit dicampur dengan pek cair sebagai pengikat, lalu dicetak blok.", why: "Bahan elektroda yang dipanggang langsung di tungku.", out: "3801.30.00." },
    p_grafitisasi: { n: "Pembentukan & grafitisasi", t: "pemanggangan ±1.000 °C, grafitisasi ±2.800–3.000 °C", d: "Kokas jarum dan pek dicampur, dibentuk, dipanggang, diresapi pek, lalu dipanaskan sangat tinggi di tungku Acheson atau LWG.", why: "Atom karbon tersusun menjadi kristal grafit.", out: "Grafit artifisial 3801.10.00; elektroda jadi 85.45." },
    p_mesin: { n: "Pemesinan elektroda", t: "suhu ruang", d: "Blok grafit dibubut menjadi batang dan diberi ulir penyambung.", why: "Memberi bentuk dan ukuran pakai.", out: "Elektroda 85.45." },
    p_bakar: { n: "Pembakaran di PLTU", t: "±1.300–1.500 °C di tungku", d: "Serbuk batubara dibakar di boiler; panasnya menguapkan air yang memutar turbin dan generator.", why: "Mengubah energi kimia batubara menjadi listrik.", out: "Listrik 2716.00.00; abu 26.21." }
  };

  /* ---------------- alur pohon industri per klaster ----------------
     "@proses" = kotak proses ("#n" bila dipakai lebih dari sekali), "!teks" = sumber alam */
  const flows = {
    bentuk: [
      ["gambut", "@p_briket#g"], ["@p_briket#g", "gambut_agl"],
      ["lignit", "@p_ubc"], ["@p_ubc", "lignit_kering"],
      ["lignit", "@p_briket#l"], ["@p_briket#l", "briket_lignit"],
      ["subbitumen", "@p_cuci"], ["bitumen", "@p_cuci"], ["coking", "@p_cuci"], ["antrasit", "@p_cuci"],
      ["@p_cuci", "batubara_cuci"], ["batubara_cuci", "@p_halus"], ["@p_halus", "coal_dust"], ["@p_halus", "pci"], ["@p_halus", "sea_coal"],
      ["coal_dust", "@p_slurry"], ["@p_slurry", "slurry"],
      ["coal_dust", "@p_briket"], ["@p_briket", "briket"], ["@p_briket", "ovoid"],
      ["briket", "@p_karbon_ringan"], ["@p_karbon_ringan", "briket_smokeless"],
      ["coal_dust", "preparat"]
    ],
    kokas: [
      ["coking", "@p_kokas"], ["@p_kokas", "kokas_met"], ["@p_kokas", "kokas_cor"], ["@p_kokas", "gas_oven"], ["@p_kokas", "karbon_retort"],
      ["kokas_met", "@p_ayak_kokas"], ["@p_ayak_kokas", "breeze"],
      ["gas_oven", "@p_olahgas"], ["@p_olahgas", "ter"], ["@p_olahgas", "benzol_kasar"], ["@p_olahgas", "amsul"],
      ["subbitumen", "@p_semikokas"], ["@p_semikokas", "semikokas"],
      ["lignit", "@p_semikokas#l"], ["gambut", "@p_semikokas#l"], ["@p_semikokas#l", "kokas_lignit"]
    ],
    ter: [
      ["ter", "@p_distilasi_ter"],
      ["@p_distilasi_ter", "naftalena_kasar"], ["@p_distilasi_ter", "fenol_kasar"], ["@p_distilasi_ter", "kreosot"],
      ["@p_distilasi_ter", "antrasena_oil"], ["@p_distilasi_ter", "cbfs"], ["@p_distilasi_ter", "pek"],
      ["benzol_kasar", "@p_murni"], ["@p_murni", "benzol"], ["@p_murni", "toluol"], ["@p_murni", "xilol"], ["@p_murni", "aromatik_lain"], ["@p_murni", "piridina"],
      ["benzol", "@p_murni#b"], ["toluol", "@p_murni#b"], ["xilol", "@p_murni#b"],
      ["@p_murni#b", "benzena"], ["@p_murni#b", "toluena"], ["@p_murni#b", "xilena"],
      ["naftalena_kasar", "@p_murni#n"], ["antrasena_oil", "@p_murni#n"], ["@p_murni#n", "naftalena"], ["@p_murni#n", "antrasena"],
      ["fenol_kasar", "@p_murni#f"], ["@p_murni#f", "fenol"], ["@p_murni#f", "kresol"],
      ["pek", "@p_kokas_pek"], ["@p_kokas_pek", "pek_kokas"],
      ["cbfs", "@p_cb"], ["@p_cb", "carbon_black"]
    ],
    gas: [
      ["bitumen", "@p_gasifikasi"], ["subbitumen", "@p_gasifikasi"], ["lignit", "@p_gasifikasi"],
      ["@p_gasifikasi", "syngas"], ["@p_gasifikasi", "gas_produser"],
      ["!Lapisan batubara dalam", "@p_ucg"], ["@p_ucg", "ucg"],
      ["syngas", "@p_metanol"], ["@p_metanol", "metanol"], ["metanol", "@p_dme"], ["@p_dme", "dme"],
      ["syngas", "@p_h2"], ["@p_h2", "hidrogen"], ["hidrogen", "@p_amonia"], ["@p_amonia", "amonia"], ["amonia", "@p_urea"], ["@p_urea", "urea"],
      ["syngas", "@p_ctl"], ["subbitumen", "@p_ctl"], ["@p_ctl", "ctl_minyak"], ["@p_ctl", "ctl_aromatik"],
      ["!Lapisan batubara (gas terserap)", "@p_cbm"], ["@p_cbm", "cbm"], ["cbm", "@p_lng"], ["@p_lng", "cbm_cair"],
      ["lignit", "@p_montan"], ["@p_montan", "montan"]
    ],
    karbon: [
      ["antrasit", "@p_kalsin"], ["@p_kalsin", "antrasit_kalsin"],
      ["antrasit_kalsin", "@p_pasta"], ["pek", "@p_pasta"], ["@p_pasta", "pasta_elek"],
      ["pek_kokas", "@p_grafitisasi"], ["pek", "@p_grafitisasi"], ["@p_grafitisasi", "grafit_art"], ["grafit_art", "@p_mesin"], ["@p_mesin", "elektroda"],
      ["bitumen", "@p_aktivasi"], ["subbitumen", "@p_aktivasi"], ["@p_aktivasi", "karbon_aktif"],
      ["subbitumen", "@p_bakar"], ["bitumen", "@p_bakar"], ["@p_bakar", "listrik"], ["@p_bakar", "faba"],
      ["!Metamorfosis alam lanjut", "grafit_alam"]
    ]
  };

  /* ---------------- Kamus HS (BTKI 2022, uraian diringkas) ---------------- */
  const hsDict = {
    "25": "Garam; belerang; tanah dan batu; bahan plester, kapur dan semen",
    "25.04": "Grafit alam",
    "25.30": "Bahan galian yang tidak dirinci atau termasuk dalam pos lainnya (termasuk jet)",
    "26": "Bijih, terak dan abu",
    "26.21": "Terak dan abu lainnya, termasuk abu rumput laut (kelp); abu dan residu dari pembakaran sampah kota",
    "2621.90.90": "Lain-lain (termasuk abu terbang dan abu dasar batubara)",
    "27": "Bahan bakar mineral, minyak mineral dan produk penyulingannya; bahan mengandung bitumen; malam mineral",
    "27.01": "Batu bara; briket, ovoid dan bahan bakar padat semacam itu dibuat dari batu bara",
    "2701.1": "Batu bara, dihaluskan maupun tidak, tetapi tidak diaglomerasi",
    "2701.11.00": "Antrasit",
    "2701.12": "Batu bara mengandung bitumen",
    "2701.12.10": "Batu bara kokas (coking coal)",
    "2701.12.90": "Lain-lain",
    "2701.19.00": "Batu bara lainnya",
    "2701.20.00": "Briket, ovoid dan bahan bakar padat semacam itu dibuat dari batu bara",
    "27.02": "Lignit, diaglomerasi maupun tidak, tidak termasuk jet",
    "2702.10.00": "Lignit, dihaluskan maupun tidak, tetapi tidak diaglomerasi",
    "2702.20.00": "Lignit diaglomerasi",
    "27.03": "Gambut (termasuk serasah gambut), diaglomerasi maupun tidak",
    "2703.00.10": "Gambut, tidak diaglomerasi",
    "2703.00.20": "Gambut diaglomerasi",
    "27.04": "Kokas dan semi-kokas dari batu bara, dari lignit atau dari gambut, diaglomerasi maupun tidak; karbon retort",
    "2704.00.10": "Kokas dan semi-kokas dari batu bara",
    "2704.00.20": "Kokas dan semi-kokas dari lignit atau gambut",
    "2704.00.30": "Karbon retort",
    "27.05": "Gas batu bara, gas air, gas produser dan gas semacam itu, selain gas petroleum dan hidrokarbon gas lainnya",
    "2705.00.00": "Gas batu bara, gas air, gas produser dan gas semacam itu",
    "27.06": "Ter yang didistilasi dari batu bara, dari lignit atau dari gambut, dan ter mineral lainnya, didehidrasi atau didistilasi sebagian maupun tidak, termasuk ter yang direkonstitusi",
    "2706.00.00": "Ter dari batu bara, lignit, gambut dan ter mineral lainnya",
    "27.07": "Minyak dan produk lainnya dari distilasi ter batu bara suhu tinggi; produk semacam itu yang berat konstituen aromatiknya melebihi konstituen non-aromatik",
    "2707.10.00": "Benzol (benzena)",
    "2707.20.00": "Toluol (toluena)",
    "2707.30.00": "Xilol (xilena)",
    "2707.40.00": "Naftalena",
    "2707.50.00": "Campuran hidrokarbon aromatik lainnya yang 65 % volume atau lebih (termasuk kehilangan) tersuling pada 250 °C menurut metode ISO 3405 (setara ASTM D 86)",
    "2707.91.00": "Minyak kreosot",
    "2707.99": "Lain-lain",
    "2707.99.10": "Bahan baku karbon hitam (carbon black feedstock)",
    "2707.99.90": "Lain-lain",
    "27.08": "Pek dan kokas pek, diperoleh dari ter batu bara atau dari ter mineral lainnya",
    "2708.10.00": "Pek",
    "2708.20.00": "Kokas pek",
    "27.10": "Minyak petroleum dan minyak diperoleh dari mineral mengandung bitumen, selain minyak mentah; preparat yang mengandung minyak tersebut ≥ 70 % berat sebagai unsur pokok, tidak dirinci di tempat lain; sisa minyak",
    "27.11": "Gas petroleum dan hidrokarbon gas lainnya",
    "2711.11.00": "Dicairkan: gas alam",
    "2711.21": "Dalam bentuk gas: gas alam",
    "27.12": "Petroleum jelly; malam parafin, malam petroleum mikrokristalin, slack wax, ozokerit, malam lignit, malam gambut, malam mineral lainnya dan produk semacam itu",
    "2712.90.90": "Lain-lain (termasuk malam lignit / lilin montan)",
    "27.16": "Tenaga listrik (pos opsional)",
    "2716.00.00": "Tenaga listrik",
    "28": "Bahan kimia anorganik; senyawa organik atau anorganik dari logam mulia, logam tanah jarang, unsur radioaktif atau isotop",
    "28.03": "Karbon (karbon hitam dan bentuk karbon lainnya yang tidak dirinci atau termasuk dalam pos lain)",
    "28.04": "Hidrogen, gas langka dan bukan logam lainnya",
    "2804.10.00": "Hidrogen",
    "28.14": "Amonia, anhidrat atau dalam larutan air",
    "2814.10.00": "Amonia anhidrat",
    "29": "Bahan kimia organik",
    "29.02": "Hidrokarbon siklik",
    "2902.20.00": "Benzena",
    "2902.30.00": "Toluena",
    "2902.41.00": "o-Xilena",
    "2902.42.00": "m-Xilena",
    "2902.43.00": "p-Xilena",
    "2902.44.00": "Campuran isomer xilena",
    "2902.90.90": "Lain-lain (termasuk naftalena dan antrasena murni)",
    "29.05": "Alkohol asiklik dan derivatnya yang dihalogenasi, disulfonasi, dinitrasi atau dinitrosasi",
    "2905.11.00": "Metanol (metil alkohol)",
    "29.07": "Fenol; fenol-alkohol",
    "2907.11.00": "Fenol (hidroksibenzena) dan garamnya",
    "2907.12.00": "Kresol dan garamnya",
    "29.09": "Eter, eter-alkohol, eter-fenol, eter-alkohol-fenol, peroksida alkohol, peroksida eter, ...",
    "2909.19.00": "Eter asiklik lainnya (termasuk dimetil eter)",
    "29.33": "Senyawa heterosiklik dengan hetero-atom nitrogen saja",
    "2933.31": "Piridina dan garamnya",
    "31": "Pupuk",
    "31.02": "Pupuk mineral atau pupuk kimia, mengandung nitrogen",
    "3102.10": "Urea, dalam larutan air maupun tidak",
    "3102.21": "Amonium sulfat",
    "38": "Berbagai produk kimia",
    "38.01": "Grafit artifisial; grafit koloid atau semi-koloid; preparat berbasis grafit atau karbon lainnya dalam bentuk pasta, blok, pelat atau barang setengah jadi lainnya",
    "3801.10.00": "Grafit artifisial",
    "3801.30.00": "Pasta karbon untuk elektroda dan pasta semacam itu untuk lapisan tanur",
    "38.02": "Karbon aktif; produk mineral alam yang diaktifkan; arang hewan",
    "3802.10.90": "Karbon aktif: lain-lain (bukan dari tempurung kelapa)",
    "38.24": "Pengikat olahan untuk cetakan atau inti pengecoran; produk kimia dan preparat dari industri kimia, tidak dirinci atau termasuk dalam pos lainnya",
    "85": "Mesin dan perlengkapan elektrik serta bagiannya",
    "85.45": "Elektroda karbon, sikat karbon, karbon lampu, karbon baterai dan barang lain dari grafit atau karbon lainnya, untuk keperluan listrik"
  };

  /* ---------------- glosarium ----------------
     t istilah, a nama lain (dipisah |), c kategori, d definisi */
  const glos = [
    // pembentukan & jenis
    ["Pembatubaraan", "coalification", "Pembentukan", "Perubahan gambut menjadi lignit, subbitumen, bitumen, sampai antrasit akibat suhu, tekanan, dan waktu geologi. Karbon naik, air dan zat terbang turun."],
    ["Penggambutan", "peatification", "Pembentukan", "Tahap biokimia awal: sisa tumbuhan di rawa terurai sebagian oleh mikroba dalam kondisi minim oksigen menjadi gambut."],
    ["Peringkat batubara", "rank|coal rank", "Pembentukan", "Tingkat kematangan batubara dalam deret pembatubaraan. Diukur dengan karbon tetap, zat terbang, nilai kalori, atau reflektansi vitrinit."],
    ["Maseral", "maceral", "Pembentukan", "Komponen organik batubara yang terlihat di mikroskop, setara \"mineral\" pada batuan. Tiga kelompok: vitrinit, liptinit (eksinit), inertinit."],
    ["Vitrinit", "vitrinite", "Pembentukan", "Kelompok maseral dari jaringan kayu. Pantulan cahayanya (reflektansi) naik sesuai peringkat sehingga dipakai untuk menentukan peringkat."],
    ["Reflektansi vitrinit", "Ro|vitrinite reflectance", "Pengujian", "Persentase cahaya yang dipantulkan permukaan vitrinit di bawah mikroskop (ISO 7404-5, ASTM D2798). Contoh kasar: lignit < 0,4 %, bitumen 0,5–2 %, antrasit > 2 %."],
    ["Lapisan batubara", "seam|coal seam", "Pembentukan", "Endapan batubara berbentuk lapisan di antara batuan lain. Lapisan atas disebut roof, bawah disebut floor."],
    ["Batubara termal", "steam coal|thermal coal", "Dagang", "Istilah dagang untuk batubara yang dibakar untuk diambil panasnya. Tidak menentukan subpos HS."],
    ["Batubara metalurgi", "metallurgical coal|met coal", "Dagang", "Istilah dagang untuk batubara pembuat baja: coking coal dan PCI."],
    ["Coking coal", "batubara kokas|hard coking coal|HCC", "Dagang", "Batubara bitumen yang punya daya kokas: melunak, meleleh, menyatu, lalu mengeras menjadi kokas saat dipanaskan tanpa udara."],
    ["PCI", "pulverized coal injection", "Dagang", "Batubara halus yang disemburkan ke tanur tinggi untuk mengurangi kebutuhan kokas."],
    ["Daya kokas", "caking ability|coking property|kemampuan mengokas", "Pengujian", "Kemampuan batubara menggumpal dan membentuk kokas saat dipanaskan. Ditunjukkan CSN, fluiditas Gieseler, dilatasi, dan indeks Roga/G."],
    ["Aglomerasi", "diaglomerasi|agglomerated", "Bentuk", "Pemadatan partikel halus menjadi satuan padat seperti briket atau ovoid. Dalam HS, ini membedakan subpos (mis. 2701.1x vs 2701.20)."],
    ["Briket", "briquette", "Bentuk", "Serbuk yang dipadatkan menjadi bongkah berbentuk tertentu, dengan atau tanpa pengikat."],
    ["Ovoid", "", "Bentuk", "Briket berbentuk bulat telur."],
    ["Slurry coal", "coal water slurry|CWS", "Bentuk", "Serbuk batubara yang tersuspensi dalam air dengan sedikit zat pendispersi; bisa dipompa seperti cairan."],
    ["Zat pendispersi", "dispersing agent|pendispersi", "Bentuk", "Bahan kimia (surfaktan, polimer) yang menjaga partikel tetap tersebar merata dan tidak mengendap."],
    ["Surfaktan", "surface-active agent|zat aktif permukaan", "Bentuk", "Zat yang menurunkan tegangan permukaan antara dua fase, misalnya air dan partikel batubara."],
    ["Top size", "ukuran butir atas", "Sampling", "Ukuran partikel terbesar dalam sampel atau lot: ukuran ayakan yang diloloskan 95 % massa."],
    ["Karbonisasi", "carbonisation|pirolisis", "Proses", "Pemanasan tanpa udara sehingga zat terbang keluar dan tersisa padatan kaya karbon. Karbonisasi penuh menghasilkan kokas dan mengubah pos 27.01 menjadi 27.04."],
    ["Kokas", "coke", "Produk", "Padatan berpori kaya karbon hasil karbonisasi batubara, lignit, atau gambut tanpa udara."],
    ["Semikokas", "semi-coke|char", "Produk", "Hasil karbonisasi suhu rendah; masih mengandung sebagian zat terbang."],
    ["Gasifikasi", "gasification", "Proses", "Reaksi batubara dengan oksigen terbatas dan uap menjadi gas CO dan H2."],
    ["Gas sintesis", "syngas", "Produk", "Campuran CO dan H2, bahan dasar metanol, amonia, dan BBM sintetis."],
    ["Fischer-Tropsch", "FT", "Proses", "Reaksi katalitik yang mengubah gas sintesis menjadi rantai hidrokarbon cair (BBM sintetis)."],
    ["Distilasi", "penyulingan|didistilasi", "Proses", "Pemisahan campuran cairan berdasarkan titik didih: dipanaskan, diuapkan, lalu diembunkan per fraksi."],
    ["Fraksi", "", "Proses", "Bagian campuran yang terkumpul pada rentang titik didih tertentu."],
    ["Aromatik", "hidrokarbon aromatik", "Kimia", "Senyawa dengan cincin benzena (ikatan berselang-seling yang stabil), misalnya benzena, toluena, naftalena."],
    ["BTX", "", "Kimia", "Singkatan benzena, toluena, xilena; produk aromatik ringan dari benzol kasar."],
    ["Senyawa tunggal terdefinisi", "senyawa murni|separate chemically defined compound", "HS", "Satu jenis senyawa kimia dengan rumus tetap, dalam kemurnian dagang. Menurut Catatan 1 Bab 27 keluar dari Bab 27 (kecuali metana dan propana murni)."],
    ["Kalsinasi", "calcination", "Proses", "Pemanasan suhu tinggi untuk mengusir zat terbang dan air serta menata ulang struktur bahan."],
    ["Grafitisasi", "graphitization", "Proses", "Pemanasan karbon hingga ±3.000 °C sehingga atomnya tersusun menjadi kristal grafit."],
    ["Aktivasi", "activation", "Proses", "Reaksi karbon dengan uap atau CO2 pada ±800–1.000 °C untuk membuka pori."],
    ["FABA", "fly ash and bottom ash|abu terbang|abu dasar", "Produk", "Abu terbang dan abu dasar dari pembakaran batubara di PLTU atau boiler."],
    ["CBM", "coal bed methane|gas metana batubara", "Produk", "Gas metana yang terserap di lapisan batubara."],
    ["UCG", "underground coal gasification", "Proses", "Gasifikasi batubara langsung di dalam lapisan bawah tanah."],
    ["DME", "dimetil eter", "Produk", "Eter CH3OCH3 dari metanol; diusulkan sebagai pengganti LPG."],

    // mutu & pengujian
    ["Analisis proksimat", "proximate analysis|proksimat", "Pengujian", "Empat parameter dasar: kadar air (lengas), abu, zat terbang, dan karbon tetap (ASTM D3172)."],
    ["Analisis ultimat", "ultimate analysis|ultimat", "Pengujian", "Penentuan unsur C, H, N, S, O dalam batubara (ASTM D3176)."],
    ["Kadar air total", "total moisture|TM", "Pengujian", "Seluruh air dalam batubara saat diterima: air bebas (permukaan) ditambah air lembab bawaan. ASTM D3302, ISO 589."],
    ["Air bebas", "free moisture|air permukaan|adherent moisture", "Pengujian", "Air yang menguap bila sampel dikeringkan di udara ruangan sampai beratnya tetap."],
    ["Air lembab", "inherent moisture|IM|kelengasan|residual moisture", "Pengujian", "Air yang tertahan di pori kapiler batubara kering-udara; diukur dengan pemanasan 105–110 °C (ASTM D3173, ISO 11722)."],
    ["Kadar abu", "ash|abu", "Pengujian", "Sisa anorganik setelah batubara dibakar sempurna pada kondisi standar (ASTM D3174, ISO 1171). Berasal dari mineral bawaan dan pengotor tambang."],
    ["Zat terbang", "volatile matter|VM|bahan mudah menguap", "Pengujian", "Bagian batubara yang lepas sebagai gas saat dipanaskan tanpa udara ±900–950 °C selama 7 menit (ASTM D3175, ISO 562). Kunci pembeda antrasit dalam HS."],
    ["Karbon tetap", "fixed carbon|FC", "Pengujian", "Sisa padatan karbon setelah zat terbang keluar, dihitung: 100 − (air + abu + zat terbang)."],
    ["Nilai kalori", "calorific value|CV|GCV|nilai kalor", "Pengujian", "Panas yang dilepas pembakaran sempurna per satuan massa, diukur dengan bom kalorimeter (ASTM D5865, ISO 1928). Satuan kkal/kg, MJ/kg, atau Btu/lb."],
    ["Nilai kalori kotor", "GCV|gross calorific value|HHV|GAR|GAD", "Pengujian", "Nilai kalori termasuk panas pengembunan uap air hasil pembakaran."],
    ["Nilai kalori bersih", "NCV|net calorific value|LHV|NAR", "Pengujian", "Nilai kalori kotor dikurangi panas penguapan air (dari kadar air dan hidrogen)."],
    ["Belerang total", "total sulfur|TS|sulfur", "Pengujian", "Kandungan belerang organik, pirit, dan sulfat (ASTM D4239, ISO 19579). Penting untuk emisi SO2 dan korosi."],
    ["HGI", "Hardgrove Grindability Index|indeks kemudahan giling", "Pengujian", "Ukuran mudah-tidaknya batubara digiling (ASTM D409, ISO 5074). Makin tinggi makin mudah digiling."],
    ["AFT", "ash fusion temperature|suhu leleh abu", "Pengujian", "Suhu saat abu mulai melunak dan meleleh (ASTM D1857, ISO 540). Penting untuk risiko slagging di boiler."],
    ["CSN", "crucible swelling number|FSI|free swelling index", "Pengujian", "Angka 0–9 yang menunjukkan pengembangan batubara saat dipanaskan cepat di cawan (ASTM D720, ISO 501). Indikator daya kokas."],
    ["Fluiditas Gieseler", "Gieseler fluidity", "Pengujian", "Ukuran seberapa cair batubara saat melunak dalam pemanasan (ASTM D2639). Penting untuk campuran coking coal."],
    ["CSR", "coke strength after reaction|CRI", "Pengujian", "Kekuatan kokas setelah bereaksi dengan CO2 (CSR) dan reaktivitasnya (CRI), ASTM D5341 / ISO 18894."],
    ["CoA", "certificate of analysis|sertifikat analisis", "Dokumen", "Laporan hasil uji laboratorium atas sampel suatu lot. Dasar penentuan subpos batubara."],
    ["Basis analisis", "basis", "Pengujian", "Keadaan sampel saat hasil dinyatakan: ar, adb, db, daf, dmmf, mmmf. Angka yang sama bisa berbeda jauh antar basis."],
    ["As received", "ar|as received basis|ARB", "Pengujian", "Basis saat batubara diterima, termasuk seluruh kadar air total."],
    ["Air dried basis", "adb|kering udara", "Pengujian", "Basis setelah sampel dikeringkan di udara; masih mengandung air lembab (IM)."],
    ["Dry basis", "db|basis kering", "Pengujian", "Basis tanpa air sama sekali."],
    ["Dry ash free", "daf|kering bebas abu", "Pengujian", "Basis tanpa air dan tanpa abu; mencerminkan bagian organik."],
    ["Bebas mineral, kering", "dmmf|dry mineral matter free", "HS", "Basis tanpa air dan tanpa bahan mineral. Dipakai Catatan Subpos 1 dan 2 Bab 27 untuk zat terbang."],
    ["Bebas mineral, lembap", "mmmf|moist mineral matter free", "HS", "Basis tanpa bahan mineral tetapi dengan air bawaan (air lapisan). Dipakai Catatan Subpos 2 Bab 27 untuk nilai kalori."],
    ["Bahan mineral", "mineral matter|MM", "Pengujian", "Mineral asli dalam batubara sebelum dibakar. Abu bukan sama dengan bahan mineral; rumus Parr memperkirakan MM = 1,08 × abu + 0,55 × belerang."],
    ["Rumus Parr", "Parr formula", "Pengujian", "Rumus ASTM D388 untuk menghitung karbon tetap dan nilai kalori pada basis bebas mineral dari data proksimat, abu, dan belerang."],
    ["Bom kalorimeter", "bomb calorimeter", "Pengujian", "Alat ukur nilai kalori: sampel dibakar dalam bejana baja berisi oksigen bertekanan yang dicelup dalam air."],

    // sampling
    ["Sampling", "pengambilan contoh|pengambilan sampel", "Sampling", "Pengambilan sebagian batubara yang mewakili keseluruhan untuk diuji sifat, mutu, atau komposisinya."],
    ["Lot", "", "Sampling", "Sejumlah batubara yang diperlakukan sebagai satu kesatuan dan mutunya ingin ditentukan."],
    ["Inkremen", "increment", "Sampling", "Batubara yang diambil dalam satu kali operasi alat sampling."],
    ["Gross sample", "sampel kotor|contoh gabungan", "Sampling", "Gabungan semua inkremen yang mewakili satu lot, belum dikurangi atau dibagi."],
    ["Segregasi", "segregation", "Sampling", "Pemisahan partikel dalam lot karena beda ukuran, densitas, atau kadar air. Penyebab utama sampel tidak mewakili."],
    ["Bias", "", "Sampling", "Kesalahan sistematis yang selalu ke arah lebih besar atau lebih kecil dari nilai sebenarnya."],
    ["Presisi", "precision", "Sampling", "Kemampuan memperoleh hasil yang berulang; dinyatakan dengan varians atau galat baku."],
    ["Sampling mekanis", "mechanical sampling", "Sampling", "Pengambilan inkremen dengan alat otomatis, misalnya cross-belt atau falling-stream cutter (ASTM D7430, ISO 13909)."],
    ["Auger", "", "Sampling", "Bor spiral untuk mengambil sampel batubara diam di tongkang, truk, atau stockpile."],
    ["Preparasi sampel", "sample preparation", "Sampling", "Pengeringan, peremukan, dan pembagian sampel sampai ukuran analisis (umumnya lolos 60 mesh/250 µm), ASTM D2013."],
    ["Riffle", "riffle splitter|pembagi sampel", "Sampling", "Alat pembagi sampel berupa celah-celah berselang yang membagi aliran sampel menjadi dua bagian setara."],

    // HS
    ["BTKI", "Buku Tarif Kepabeanan Indonesia", "HS", "Daftar kode barang dan tarif Indonesia berbasis HS dan AHTN. Situs ini memakai BTKI 2022."],
    ["AHTN", "ASEAN Harmonised Tariff Nomenclature", "HS", "Nomenklatur tarif ASEAN 8 digit, turunan dari HS 6 digit."],
    ["KUMHS", "Ketentuan Umum Menginterpretasi HS|GIR", "HS", "Enam aturan dasar memilih kode HS, dimulai dari teks pos dan catatan."],
    ["Catatan Subpos", "subheading note", "HS", "Catatan yang berlaku untuk subpos dalam satu bab. Bab 27 punya catatan subpos tentang antrasit, batubara bitumen, dan benzol/toluol/xilol/naftalena."],
    ["Explanatory Notes", "EN|Catatan Penjelasan", "HS", "Penjelasan resmi WCO tentang cakupan tiap pos HS. Tidak mengikat secara hukum, tetapi rujukan utama tafsir."],
    ["SEN AHTN", "Supplementary Explanatory Notes", "HS", "Catatan penjelasan tambahan ASEAN untuk pos tarif AHTN, misalnya 2701.12.10 coking coal."],
    ["WCO", "World Customs Organization|Organisasi Kepabeanan Dunia", "HS", "Organisasi yang menyusun dan memelihara HS serta Explanatory Notes-nya."],
    ["DJBC", "Bea Cukai|Direktorat Jenderal Bea dan Cukai", "HS", "Instansi yang berwenang menetapkan klasifikasi barang impor dan ekspor di Indonesia."],
    ["Pos tarif", "tariff line|8 digit", "HS", "Kode 8 digit di BTKI (mis. 2701.12.10), perincian nasional/ASEAN di bawah subpos."],
    ["ASTM", "ASTM International", "Pengujian", "Lembaga standar Amerika yang menerbitkan metode uji batubara seri D (mis. D3175 zat terbang, D5865 nilai kalori)."],
    ["ISO", "International Organization for Standardization", "Pengujian", "Lembaga standar internasional; metode batubara ada di seri ISO 562, 589, 1171, 1928, 13909, dll."],
    ["SNI", "Standar Nasional Indonesia", "Pengujian", "Standar nasional Indonesia, misalnya SNI 8438:2017 untuk pengambilan contoh batubara secara mekanis."],
    ["PER-24/BC/2024", "PER-24", "Sampling", "Peraturan Direktur Jenderal Bea dan Cukai tentang petunjuk teknis pengambilan contoh barang."],
    ["Kkal/kg", "kcal/kg|kilokalori per kilogram", "Pengujian", "Satuan nilai kalori yang lazim di Indonesia. 1 kkal/kg = 0,0041868 MJ/kg = 1,8 Btu/lb."],
    ["Btu/lb", "British thermal unit per pound", "Pengujian", "Satuan nilai kalori di standar Amerika (ASTM D388). 1 Btu/lb = 0,5556 kkal/kg."],
    ["MJ/kg", "megajoule per kilogram", "Pengujian", "Satuan SI untuk nilai kalori. 1 MJ/kg ≈ 238,8 kkal/kg."],
    ["Mesh", "", "Sampling", "Ukuran ayakan menurut jumlah lubang per inci. Makin besar angkanya, makin halus: 8 mesh ≈ 2,36 mm, 60 mesh ≈ 250 µm."],
    ["Jaw crusher", "penghancur rahang", "Sampling", "Alat peremuk dengan dua rahang baja yang menjepit dan memecah bongkah batubara."],
    ["Ball mill", "", "Sampling", "Penggiling berupa tabung berputar berisi bola baja untuk menghaluskan sampel."],
    ["Muffle furnace", "tanur muffle", "Pengujian", "Tungku listrik tertutup untuk membakar sampel pada suhu terkendali, dipakai untuk uji abu."],
    ["Desikator", "", "Pengujian", "Wadah kedap berisi pengering tempat sampel didinginkan tanpa menyerap air udara."],
    ["Stockpile", "timbunan", "Sampling", "Timbunan batubara di tambang, pelabuhan, atau pabrik sebelum diangkut atau dipakai."],
    ["Tongkang", "barge", "Sampling", "Kapal datar tanpa mesin yang ditarik kapal tunda, pengangkut utama batubara di sungai Kalimantan."],
    ["Palka", "hold|palka kapal", "Sampling", "Ruang muat di dalam kapal tempat batubara curah disimpan."],
    ["Belt conveyor", "ban berjalan", "Sampling", "Sabuk berjalan untuk mengangkut batubara; titik terbaik untuk sampling mekanis."],
    ["Swabakar", "spontaneous combustion|terbakar sendiri", "Mutu", "Batubara terbakar dengan sendirinya karena oksidasi lambat yang menumpuk panas, sering pada batubara peringkat rendah di timbunan."],
    ["Slagging", "pengerakan abu", "Mutu", "Abu leleh yang menempel di dinding tungku boiler; berisiko bila suhu leleh abu rendah."],
    ["Fouling", "", "Mutu", "Endapan abu dan garam di pipa penukar panas bagian belakang boiler."],
    ["PLTU", "pembangkit listrik tenaga uap", "Produk", "Pembangkit yang membakar batubara untuk menguapkan air, memutar turbin, dan menghasilkan listrik."],
    ["Tanur tinggi", "blast furnace", "Proses", "Tungku tegak pabrik baja tempat bijih besi direduksi kokas menjadi besi kasar."],
    ["Sinter plant", "pabrik sinter", "Proses", "Unit yang memanggang bijih besi halus menjadi gumpalan berpori sebelum masuk tanur tinggi; memakai coke breeze sebagai bahan bakar."],
    ["Ferroalloy", "paduan besi", "Produk", "Paduan besi dengan unsur lain (mangan, silikon, nikel) yang dibuat di tungku listrik memakai reduktor karbon."],
    ["Kupola", "cupola", "Proses", "Tungku tegak pengecoran untuk melebur besi dengan kokas pengecoran."],
    ["Reduktor", "pereduksi|reduktan", "Kimia", "Bahan yang mengambil oksigen dari bijih logam, misalnya karbon dalam kokas."],
    ["Katalis", "catalyst", "Kimia", "Zat yang mempercepat reaksi tanpa ikut habis, misalnya Cu/ZnO pada sintesis metanol."],
    ["Hidrogenasi", "hydrogenation", "Kimia", "Penambahan hidrogen ke molekul, dipakai pada pencairan batubara langsung."],
    ["Haber-Bosch", "", "Proses", "Proses sintesis amonia dari nitrogen dan hidrogen pada tekanan dan suhu tinggi dengan katalis besi."],
    ["Water-gas shift", "reaksi pergeseran", "Proses", "Reaksi CO + H2O → CO2 + H2 untuk menambah hidrogen dalam gas sintesis."],
    ["PSA", "pressure swing adsorption", "Proses", "Pemurnian gas dengan penyerap yang menangkap pengotor pada tekanan tinggi dan melepasnya pada tekanan rendah."],
    ["LNG", "liquefied natural gas|gas alam cair", "Produk", "Gas alam yang didinginkan hingga ±−162 °C sehingga mencair."],
    ["Delayed coking", "", "Proses", "Kokasi bertahap dalam drum: bahan berat dipanaskan lalu dibiarkan berubah menjadi kokas."],
    ["Kokas jarum", "needle coke", "Produk", "Kokas berstruktur seperti jarum dari pek atau minyak berat, bahan utama elektroda grafit."],
    ["EAF", "electric arc furnace|tungku busur listrik", "Proses", "Tungku peleburan baja memakai busur listrik dari elektroda grafit."],
    ["Anoda", "anode", "Produk", "Elektroda kutub positif; anoda karbon dipakai di peleburan aluminium, anoda grafit di baterai litium."],
    ["Pirit", "pyrite|FeS2", "Mutu", "Mineral besi sulfida dalam batubara; sumber belerang pirit dan berubah menjadi oksida besi di abu."],
    ["Tersier", "zaman Tersier", "Pembentukan", "Periode geologi ±66 sampai 2,6 juta tahun lalu; umur sebagian besar batubara Indonesia."],
    ["Cekungan", "basin|cekungan sedimen", "Pembentukan", "Daerah rendah di kerak bumi tempat endapan menumpuk; tempat lapisan batubara terbentuk."],
    ["Metamorfosis", "metamorfisme", "Pembentukan", "Perubahan batuan oleh suhu dan tekanan tinggi tanpa meleleh; pada batubara berujung pada antrasit dan grafit."],
    ["Selulosa", "cellulose", "Kimia", "Rantai gula penyusun dinding sel tumbuhan; kaya oksigen (C6H10O5)n."],
    ["Lignin", "", "Kimia", "Senyawa aromatik pengeras kayu; lebih tahan urai dan menjadi bahan utama vitrinit."],
    ["Air lapisan", "bed moisture|equilibrium moisture|EQM", "Pengujian", "Air bawaan batubara di lapisan aslinya; didekati dengan kadar air kesetimbangan (ASTM D1412). Dipakai untuk basis lembap (mmmf)."],
    ["Bahan mineral terbang", "volatile mineral matter", "Pengujian", "Bagian bahan mineral yang ikut keluar saat uji zat terbang (air kristal lempung, CO2 karbonat, belerang pirit), sehingga ikut terhitung sebagai zat terbang."],
    ["Bahan organik", "pure coal|batubara murni", "Pengujian", "Bagian batubara di luar air dan bahan mineral: zat terbang organik ditambah karbon tetap. Inilah yang dinilai pada basis dmmf."],
    ["Pos", "heading", "HS", "Kode 4 digit HS (mis. 27.01)."],
    ["Subpos", "subheading", "HS", "Kode 6 digit HS (mis. 2701.12)."]
  ].map(([t, a, c, d]) => ({ t, a: a ? a.split("|") : [], c, d }));

  /* ---------------- uji laboratorium ----------------
     [parameter, ASTM, ISO, satuan/basis, kenapa penting] */
  const tests = [
    ["Preparasi sampel", "D2013", "ISO 13909-4 / 18283", "—", "Sampel diremuk, dikeringkan, dibagi sampai lolos 60 mesh (250 µm). Salah preparasi = hasil semua uji salah."],
    ["Kadar air total (TM)", "D3302", "ISO 589", "% ar", "Menentukan berat air yang ikut dibayar dan diangkut; menurunkan nilai kalori ar."],
    ["Air lembab (IM)", "D3173", "ISO 11722", "% adb", "Dipakai untuk konversi semua hasil dari basis adb ke basis lain."],
    ["Kadar abu", "D3174", "ISO 1171", "% adb", "Pengotor yang tidak terbakar; perlu untuk hitungan bebas mineral (Parr)."],
    ["Zat terbang (VM)", "D3175", "ISO 562", "% adb", "Penentu antrasit (≤ 14 % dmmf) vs bitumen/lainnya dalam HS."],
    ["Karbon tetap (FC)", "D3172 (selisih)", "ISO 17246", "% adb", "Dihitung 100 − (IM + abu + VM); dasar peringkat ASTM D388."],
    ["Belerang total (TS)", "D4239", "ISO 19579", "% adb", "Emisi SO2, korosi; juga masuk rumus Parr."],
    ["Nilai kalori (GCV)", "D5865", "ISO 1928", "kkal/kg adb", "Penentu batubara bitumen (≥ 5.833 kkal/kg mmmf) vs batubara lainnya."],
    ["Analisis ultimat (C, H, N)", "D5373", "ISO 29541", "% adb", "Menghitung NCV, kebutuhan udara, emisi CO2."],
    ["HGI", "D409", "ISO 5074", "angka indeks", "Kemudahan giling untuk desain mill PLTU dan PCI."],
    ["Suhu leleh abu (AFT)", "D1857", "ISO 540", "°C", "Risiko slagging dan fouling di boiler."],
    ["Komposisi abu", "D4326 (XRF)", "ISO 13605", "% oksida", "Perilaku abu, pemanfaatan FABA."],
    ["CSN / FSI", "D720", "ISO 501", "0–9", "Indikasi cepat daya kokas (coking coal)."],
    ["Fluiditas Gieseler", "D2639", "—", "ddpm", "Perilaku plastis campuran coking coal."],
    ["Dilatasi", "—", "ISO 349 / 8264", "%", "Pengembangan dan kontraksi saat karbonisasi."],
    ["Reflektansi vitrinit", "D2798", "ISO 7404-5", "% Ro", "Peringkat batubara secara petrografi; bantu bedakan lignit, bitumen, antrasit."],
    ["Distribusi ukuran", "D4749", "ISO 1953", "% per fraksi", "Spesifikasi ukuran, top size."],
    ["Klorin", "D4208", "ISO 587", "% adb", "Korosi boiler."],
    ["CRI / CSR (kokas)", "D5341", "ISO 18894", "%", "Mutu kokas tanur tinggi."]
  ];

  /* ---------------- mutu khas (kisaran tipikal untuk belajar) ----------------
     [parameter, nilai, catatan] */
  const specs = {
    antrasit: [["Zat terbang", "≤ 14 % dmmf (umumnya 3–10 %)", "Catatan Subpos 1"], ["Karbon tetap", "86–98 % dmmf", "ASTM D388"], ["Nilai kalori", "±7.000–8.000 kkal/kg adb", ""], ["Abu", "umumnya 5–15 % adb", ""]],
    coking: [["Zat terbang", "±18–35 % adb", "bitumen volatil rendah–tinggi"], ["CSN", "6–9", "daya kokas"], ["Abu", "< 10 % adb", ""], ["Belerang total", "< 0,8 % adb", ""], ["Reflektansi vitrinit", "±0,9–1,6 % Ro", ""], ["CSR kokasnya", "> 60", "mutu kokas"]],
    pci: [["Zat terbang", "±10–20 % (LV) atau 20–35 % (HV)", ""], ["Abu", "< 10 %", ""], ["Belerang total", "< 0,6 %", ""], ["HGI", "> 60", "mudah digiling"]],
    bitumen: [["Nilai kalori", "±5.800–6.700 kkal/kg GAR", ""], ["Kadar air total", "±8–15 % ar", ""], ["Abu", "±8–15 % adb", ""], ["Belerang total", "< 1 % adb", ""]],
    subbitumen: [["Nilai kalori", "±3.800–5.500 kkal/kg GAR", ""], ["Kadar air total", "±20–40 % ar", ""], ["Abu", "±3–8 % adb", ""], ["Belerang total", "±0,1–0,8 % adb", ""], ["Zat terbang", "> 14 % dmmf (umumnya 38–45 % adb)", ""]],
    lignit: [["Kadar air total", "±35–60 % ar", ""], ["Nilai kalori", "< 4.611 kkal/kg mmmf (ASTM)", ""], ["Swabakar", "tinggi", "perlu penanganan timbunan"]],
    kokas_met: [["Karbon tetap", "±85–90 %", ""], ["Abu", "±9–13 %", ""], ["Zat terbang", "< 1,5 %", ""], ["Belerang total", "< 0,8 %", ""], ["CSR / CRI", "> 60 / < 30", "ASTM D5341"]],
    semikokas: [["Zat terbang", "±5–15 %", "lebih tinggi dari kokas"], ["Karbon tetap", "±75–85 %", ""]],
    briket: [["Bentuk", "dipadatkan, ukuran seragam", ""], ["Pengikat", "tetes tebu, pati, pek, atau lempung", ""]],
    slurry: [["Kadar padatan", "±60–70 % batubara", ""], ["Zat pendispersi", "sedikit (< 1 %)", "agar tetap 27.01"]],
    benzol: [["Benzena", "> 50 % berat", "Catatan Subpos 3"]],
    toluol: [["Toluena", "> 50 % berat", "Catatan Subpos 3"]],
    xilol: [["Xilena", "> 50 % berat", "Catatan Subpos 3"]],
    naftalena_kasar: [["Naftalena", "> 50 % berat", "Catatan Subpos 3"]],
    pek: [["Titik lunak", "±85–115 °C (pek pengikat)", ""], ["Karbon tetap (coking value)", "±50–60 %", ""]],
    karbon_aktif: [["Bilangan iodin", "±800–1.200 mg/g", "daya serap"], ["Luas permukaan", "±500–1.500 m²/g", ""]],
    carbon_black: [["Ukuran partikel", "±10–100 nm", ""]],
    metanol: [["Kemurnian", "≥ 99,85 % (grade AA)", ""]],
    urea: [["Kadar nitrogen", "46 %", ""]],
    faba: [["SiO2 + Al2O3 + Fe2O3", "≥ 70 % (fly ash kelas F, ASTM C618)", "untuk semen/beton"]],
    gas_oven: [["Hidrogen", "±55 %", ""], ["Metana", "±25 %", ""], ["Nilai kalori", "±4.200–4.500 kkal/Nm³", ""]],
    syngas: [["Komponen utama", "CO + H2", "rasio diatur sesuai produk"]]
  };

  /* ---------------- peta pikiran (dari peta pikiran penyusun) ---------------- */
  const mind = ["Batubara: dari pembentukan sampai produk hilir", [
    ["1. Pembentukan", [
      ["Bahan asal: sisa tumbuhan di rawa"],
      ["Penggambutan (biokimia) → gambut"],
      ["Pembatubaraan (geokimia) → batubara"],
      ["Faktor: suhu, tekanan, waktu"],
      ["Gambut → lignit → subbitumen → bitumen → antrasit"],
      ["Metamorfosis lanjut: grafit alam · 25.04"]
    ], "pembentukan"],
    ["2. Jenis & klasifikasi", [
      ["Gambut · 27.03", [["Tidak diaglomerasi · 2703.00.10"], ["Diaglomerasi · 2703.00.20"]]],
      ["Lignit · 27.02", [["Tidak diaglomerasi · 2702.10.00"], ["Diaglomerasi · 2702.20.00"], ["Jet → 25.30"]]],
      ["Batubara · 27.01", [["Antrasit · 2701.11.00"], ["Bitumen: coking · 2701.12.10"], ["Bitumen: lain-lain · 2701.12.90"], ["Lainnya (subbitumen) · 2701.19.00"]]],
      ["Istilah dagang tidak menentukan subpos"]
    ], "subpos"],
    ["3. Bentuk & olahan fisik", [
      ["Dicuci, dipecah, diayak · tetap 27.01"],
      ["Serbuk, coal dust · tetap 27.01"],
      ["Slurry coal · 27.01"],
      ["Briket, ovoid · 2701.20.00"],
      ["Lignit dikeringkan · 2702.10.00"],
      ["Dicampur bahan lain → dikaji (38.24)"]
    ], "klaster/bentuk"],
    ["4. Karbonisasi", [
      ["Kokas & semikokas · 27.04"], ["Gas oven kokas · 2705.00.00"], ["Ter batubara · 2706.00.00"], ["Benzol kasar · 2707.10.00"], ["Amonium sulfat · 3102.21"]
    ], "klaster/kokas"],
    ["5. Ter & kimia aromatik", [
      ["Hasil distilasi ter · 27.07"], ["Pek & pek kokas · 27.08"], ["Senyawa murni → Bab 29"], ["Karbon hitam · 28.03"]
    ], "klaster/ter"],
    ["6. Gasifikasi & pencairan", [
      ["Gas sintesis · 2705.00.00"], ["Metanol, DME, H2, amonia, urea"], ["CTL: 27.10 atau 27.07"], ["CBM · 2711.21 / 2711.11.00"], ["Lilin montan · 2712.90.90"]
    ], "klaster/gas"],
    ["7. Produk karbon & pembakaran", [
      ["Karbon aktif · 3802.10.90"], ["Grafit artifisial · 3801.10.00"], ["Pasta elektroda · 3801.30.00"], ["Elektroda · 85.45"], ["Listrik · 2716.00.00"], ["FABA · 2621.90.90"]
    ], "klaster/karbon"],
    ["8. Dasar klasifikasi", [
      ["KUMHS 1 dan 6"], ["Catatan 1 & 2 Bab 27"], ["Catatan Subpos 1–3 Bab 27"], ["EN 27.01–27.08, SEN AHTN"],
      ["Serbuk tidak mengubah pos"], ["Subpos ditentukan CoA"], ["Karbonisasi: 27.01 → 27.04"]
    ], "hs"]
  ]];

  window.BB = { clusters, items, processes, flows, hsDict, glos, tests, mind, specs };
})();

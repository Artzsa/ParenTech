import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()


const milestones = [
  // ───── 0-3 BULAN ─────
  { ageMonthMin: 0, ageMonthMax: 3, category: 'motor_kasar', textCDC: 'Lifts head when on tummy', textSantai: 'Bisa angkat kepala pas lagi tengkurap', description: 'Coba ajak tengkurap di lantai 2–3 menit tiap hari, taruh mainan warna cerah di depannya biar dia mau ngangkat kepala.', isRedFlag: false, order: 1 },
  { ageMonthMin: 0, ageMonthMax: 3, category: 'motor_kasar', textCDC: 'Holds head steady, unsupported', textSantai: 'Kepala sudah stabil, nggak goyang-goyang lagi', description: 'Latih dengan sering digendong tegak agar otot leher menguat.', isRedFlag: false, order: 2 },
  { ageMonthMin: 0, ageMonthMax: 3, category: 'sosial', textCDC: 'Recognizes your face', textSantai: 'Sudah kenal muka Bang Diar! Matanya ikutin kemana Abang pergi', description: 'Sering tatap mata dan ajak ngobrol dari jarak dekat.', isRedFlag: false, order: 3 },
  { ageMonthMin: 0, ageMonthMax: 3, category: 'sosial', textCDC: 'Social smile - smiles back when you smile', textSantai: 'Balas senyum! Kamu senyum, dia senyum balik', description: 'Sering senyum dan berinteraksi wajah ke wajah.', isRedFlag: true, order: 4 },
  { ageMonthMin: 0, ageMonthMax: 3, category: 'kognitif', textCDC: 'Watches faces intently', textSantai: 'Merem melek liatin muka orang tua, lagi ngapalin nih', description: 'Ajak interaksi langsung sesering mungkin.', isRedFlag: false, order: 5 },
  { ageMonthMin: 0, ageMonthMax: 3, category: 'bahasa', textCDC: 'Makes cooing sounds', textSantai: 'Mulai keluar suara "oooh" "aaah" — debut karir nyanyi!', description: 'Balas suara-suaranya dan ajak "conversation" sederhana.', isRedFlag: false, order: 6 },

  // ───── 4-6 BULAN ─────
  { ageMonthMin: 4, ageMonthMax: 6, category: 'motor_kasar', textCDC: 'Rolls over in both directions', textSantai: 'Bisa berguling kiri dan kanan — sudah nggak mau diam', description: 'Taruh mainan di samping badannya biar dia termotivasi berguling.', isRedFlag: false, order: 1 },
  { ageMonthMin: 4, ageMonthMax: 6, category: 'motor_kasar', textCDC: 'Sits with support', textSantai: 'Bisa duduk tapi masih butuh sandaran, bosnya masih belajar', description: 'Dudukkan dengan bantal atau pangkuan, latih keseimbangan.', isRedFlag: false, order: 2 },
  { ageMonthMin: 4, ageMonthMax: 6, category: 'motor_halus', textCDC: 'Reaches out to grab objects', textSantai: 'Sudah meraih-raih benda! Tangan mulai aktif bergerak', description: 'Gantungkan mainan berwarna di depannya agar dia mau meraih.', isRedFlag: false, order: 3 },
  { ageMonthMin: 4, ageMonthMax: 6, category: 'motor_halus', textCDC: 'Brings hands to mouth', textSantai: 'Semua masuk mulut! Fase eksplorasi oral dimulai', description: 'Pastikan semua benda dalam jangkauannya aman dan bersih.', isRedFlag: false, order: 4 },
  { ageMonthMin: 4, ageMonthMax: 6, category: 'bahasa', textCDC: 'Babbles with expression', textSantai: 'Ngoceh panjang, kayak lagi cerita serius padahal...', description: 'Balas ocehannya, tiru suaranya — dia akan termotivasi lebih banyak bersuara.', isRedFlag: false, order: 5 },
  { ageMonthMin: 4, ageMonthMax: 6, category: 'kognitif', textCDC: 'Recognizes familiar faces', textSantai: 'Kenal muka familiar vs orang asing. Beda reaksinya!', description: 'Perkenalkan ke berbagai anggota keluarga dengan cara menyenangkan.', isRedFlag: false, order: 6 },
  { ageMonthMin: 4, ageMonthMax: 6, category: 'sosial', textCDC: 'Enjoys playing with others', textSantai: 'Sudah suka main bareng! Makin sering ngajak interaksi makin bagus', description: 'Ajak bermain peek-a-boo dan permainan interaktif sederhana.', isRedFlag: true, order: 7 },

  // ───── 7-9 BULAN ─────
  { ageMonthMin: 7, ageMonthMax: 9, category: 'motor_kasar', textCDC: 'Sits without support', textSantai: 'Duduk sendiri, nggak perlu sandaran lagi — big achievement!', description: 'Latih duduk di lantai dengan pengawasan. Taruh mainan sekitar.', isRedFlag: true, order: 1 },
  { ageMonthMin: 7, ageMonthMax: 9, category: 'motor_kasar', textCDC: 'Gets to sitting position by themselves', textSantai: 'Bisa duduk dari posisi telentang sendiri, otot perut makin kuat', description: 'Beri ruang gerak yang aman dan luas.', isRedFlag: false, order: 2 },
  { ageMonthMin: 7, ageMonthMax: 9, category: 'motor_kasar', textCDC: 'Crawls forward on belly', textSantai: 'Mulai merangkak! Mode eksplorasi aktif dimulai', description: 'Babyproof rumah sekarang juga, Bang! Serta dorong merangkak dengan taruh mainan agak jauh.', isRedFlag: false, order: 3 },
  { ageMonthMin: 7, ageMonthMax: 9, category: 'motor_halus', textCDC: 'Uses pincer grasp - thumb and finger', textSantai: 'Bisa jepit benda kecil pakai jempol dan telunjuk', description: 'Coba finger food yang aman agar dia latih pincer grasp sambil makan.', isRedFlag: false, order: 4 },
  { ageMonthMin: 7, ageMonthMax: 9, category: 'bahasa', textCDC: 'Says "mama" and "dada" without meaning', textSantai: 'Keluar kata "mama" "dada" — meski belum tau artinya, tapi udah lucu banget!', description: 'Sering sebut nama Abang dan ibunya di depannya.', isRedFlag: false, order: 5 },
  { ageMonthMin: 7, ageMonthMax: 9, category: 'kognitif', textCDC: 'Finds partially hidden object', textSantai: 'Kalau mainan disembunyiin setengah, dia bisa nemuin! Object permanence aktif', description: 'Main peek-a-boo dan sembunyikan mainan di bawah kain.', isRedFlag: false, order: 6 },
  { ageMonthMin: 7, ageMonthMax: 9, category: 'sosial', textCDC: 'Shows stranger anxiety', textSantai: 'Nangis kalau dipegang orang asing — itu normal dan bagus, artinya attachment sehat', description: 'Perkenalkan orang baru perlahan, dari kejauhan dulu.', isRedFlag: false, order: 7 },

  // ───── 10-12 BULAN ─────
  { ageMonthMin: 10, ageMonthMax: 12, category: 'motor_kasar', textCDC: 'Pulls to stand', textSantai: 'Bisa berdiri sambil pegang meja atau sofa — siap-siap bang, bentar lagi jalan!', description: 'Pastikan furnitur stabil dan aman. Beri peluang latihan berdiri.', isRedFlag: true, order: 1 },
  { ageMonthMin: 10, ageMonthMax: 12, category: 'motor_kasar', textCDC: 'Walks holding furniture (cruising)', textSantai: 'Jalan sambil pegang tembok atau mebel — ini latihan sebelum jalan beneran', description: 'Buat jalur furniture yang bisa dipegang untuk latihan.', isRedFlag: false, order: 2 },
  { ageMonthMin: 10, ageMonthMax: 12, category: 'bahasa', textCDC: 'Says "mama" and "dada" with meaning', textSantai: 'Mama dan dada sudah punya makna! Dia tau siapa yang dipanggil', description: 'Konsisten sebut diri Abang sebagai "Ayah/Papa/Dada" terus.', isRedFlag: true, order: 3 },
  { ageMonthMin: 10, ageMonthMax: 12, category: 'bahasa', textCDC: 'Responds to simple instructions', textSantai: 'Ngerti perintah simpel: "Sini!", "Dah!", "Jangan!" — udah bisa diajak ngobrol', description: 'Kasih instruksi sederhana dengan gesture yang konsisten.', isRedFlag: false, order: 4 },
  { ageMonthMin: 10, ageMonthMax: 12, category: 'kognitif', textCDC: 'Explores objects in many ways', textSantai: 'Benda apapun dipegang, dikocok, diketuk-ketuk, diperiksa dari segala sudut', description: 'Beri mainan dengan tekstur, bunyi, dan warna berbeda.', isRedFlag: false, order: 5 },
  { ageMonthMin: 10, ageMonthMax: 12, category: 'sosial', textCDC: 'Waves goodbye', textSantai: 'Bisa dadah-dadah! Imitation skill makin terasah', description: 'Selalu dadah pas pergi dan minta dia tirukan.', isRedFlag: false, order: 6 },

  // ───── 13-18 BULAN ─────
  { ageMonthMin: 13, ageMonthMax: 18, category: 'motor_kasar', textCDC: 'Walks alone', textSantai: 'Bisa jalan sendiri! Ini milestone besar, Bang. Waktunya angkat tangan!', description: 'Beri ruang untuk jalan tanpa terlalu banyak dibantu. Biarkan dia jatuh dan bangkit sendiri (kalau aman).', isRedFlag: true, order: 1 },
  { ageMonthMin: 13, ageMonthMax: 18, category: 'motor_halus', textCDC: 'Scribbles on own', textSantai: 'Bisa corat-coret sendiri! Picasso muda in the making', description: 'Sediakan krayon besar yang aman dan kertas. Biarkan berkreasi.', isRedFlag: false, order: 2 },
  { ageMonthMin: 13, ageMonthMax: 18, category: 'bahasa', textCDC: 'Says several single words', textSantai: 'Sudah punya vocab beberapa kata — kosakata makin nambah tiap minggu', description: 'Sering labeli benda di sekitar. "Ini bola. Itu kucing."', isRedFlag: true, order: 3 },
  { ageMonthMin: 13, ageMonthMax: 18, category: 'bahasa', textCDC: 'Says at least 6 words', textSantai: 'Minimal 6 kata di vocab-nya. Data sudah cukup untuk di-compile!', description: 'Baca buku bergambar setiap hari minimal 10 menit.', isRedFlag: true, order: 4 },
  { ageMonthMin: 13, ageMonthMax: 18, category: 'kognitif', textCDC: 'Uses objects correctly (cup, phone, brush)', textSantai: 'Tau fungsi benda: cangkir untuk minum, sisir untuk rambut', description: 'Ajak role-play sederhana menggunakan benda sehari-hari.', isRedFlag: false, order: 5 },
  { ageMonthMin: 13, ageMonthMax: 18, category: 'sosial', textCDC: 'Shows affection to familiar people', textSantai: 'Udah bisa pelukan dan cipika-cipiki ke orang yang dikenal', description: 'Tunjukkan kasih sayang secara konsisten.', isRedFlag: false, order: 6 },

  // ───── 19-24 BULAN ─────
  { ageMonthMin: 19, ageMonthMax: 24, category: 'motor_kasar', textCDC: 'Runs', textSantai: 'Bisa lari! Siap-siap capek ngejar, Bang.', description: 'Ajak main kejar-kejaran di ruang terbuka yang aman.', isRedFlag: false, order: 1 },
  { ageMonthMin: 19, ageMonthMax: 24, category: 'motor_kasar', textCDC: 'Kicks a ball', textSantai: 'Bisa nendang bola — calon atlet sepakbola, siapa tau?', description: 'Main tendang-tendangan bola besar di halaman.', isRedFlag: false, order: 2 },
  { ageMonthMin: 19, ageMonthMax: 24, category: 'motor_halus', textCDC: 'Builds tower of 4 or more blocks', textSantai: 'Bisa susun 4 balok ke atas tanpa jatuh — engineering skill!', description: 'Sediakan lego atau balok kayu besar untuk disunsun.', isRedFlag: false, order: 3 },
  { ageMonthMin: 19, ageMonthMax: 24, category: 'bahasa', textCDC: 'Says at least 50 words', textSantai: 'Vocab sudah 50+ kata! Data language model-nya udah lumayan besar', description: 'Terus perbanyak bacaan dan percakapan.', isRedFlag: true, order: 4 },
  { ageMonthMin: 19, ageMonthMax: 24, category: 'bahasa', textCDC: 'Says two-word phrases', textSantai: 'Bisa gabungkan 2 kata: "Mau makan", "Papa pulang" — syntax dasar muncul!', description: 'Respons kalimatnya dengan memperluas: kalau dia bilang "mau makan", Abang jawab "Oo mau makan nasi ya?".', isRedFlag: true, order: 5 },
  { ageMonthMin: 19, ageMonthMax: 24, category: 'kognitif', textCDC: 'Begins to sort shapes and colors', textSantai: 'Mulai bisa sortir bentuk dan warna — brain pattern recognition aktif', description: 'Mainan shape sorter sangat tepat di usia ini.', isRedFlag: false, order: 6 },
  { ageMonthMin: 19, ageMonthMax: 24, category: 'sosial', textCDC: 'Plays alongside other children (parallel play)', textSantai: 'Main di samping anak lain tapi belum bareng — ini normal! Fase parallel play', description: 'Bawa ke taman bermain reguler agar terbiasa dengan teman sebaya.', isRedFlag: false, order: 7 },

  // ───── 25-30 BULAN ─────
  { ageMonthMin: 25, ageMonthMax: 30, category: 'motor_kasar', textCDC: 'Jumps off ground with both feet', textSantai: 'Bisa lompat dengan dua kaki — udah kayak superhero kecil', description: 'Ajak lompat di kasur atau trampoline mini.', isRedFlag: false, order: 1 },
  { ageMonthMin: 25, ageMonthMax: 30, category: 'motor_halus', textCDC: 'Puts on some clothing independently', textSantai: 'Mulai bisa pakai baju sendiri — meski sering terbalik, yang penting usaha!', description: 'Kasih baju dengan kancing besar atau velcro agar mudah dipasang.', isRedFlag: false, order: 2 },
  { ageMonthMin: 25, ageMonthMax: 30, category: 'motor_halus', textCDC: 'Turns book pages one at a time', textSantai: 'Bisa buka buku satu halaman per halaman — jari-jari makin presisi', description: 'Rutinkan membaca buku bersama sebelum tidur.', isRedFlag: false, order: 3 },
  { ageMonthMin: 25, ageMonthMax: 30, category: 'bahasa', textCDC: 'Names items in a picture book', textSantai: 'Bisa sebut nama gambar di buku: "Itu anjing!", "Itu mobil!" — reading comprehension basic muncul', description: 'Sering tunjuk gambar dan tanya "Ini apa?"', isRedFlag: false, order: 4 },
  { ageMonthMin: 25, ageMonthMax: 30, category: 'kognitif', textCDC: 'Completes sentences in familiar books', textSantai: 'Bisa lanjutkan kalimat buku favoritnya — memory dan pattern matching bagus!', description: 'Baca buku yang sama berulang kali agar dia hapal.', isRedFlag: false, order: 5 },
  { ageMonthMin: 25, ageMonthMax: 30, category: 'sosial', textCDC: 'Shows many emotions', textSantai: 'Ekspresi makin kaya: senang, sedih, marah, kaget — emotional intelligence berkembang', description: 'Beri nama emosi yang dia rasakan: "Oh kamu senang ya?" "Marah karena itu?"', isRedFlag: false, order: 6 },

  // ───── 31-36 BULAN ─────
  { ageMonthMin: 31, ageMonthMax: 36, category: 'motor_kasar', textCDC: 'Climbs well', textSantai: 'Bisa manjat dengan baik — pastikan area bermain aman ya, Bang', description: 'Ajak ke playground yang punya climbing wall anak-anak.', isRedFlag: false, order: 1 },
  { ageMonthMin: 31, ageMonthMax: 36, category: 'motor_halus', textCDC: 'Copies a circle when drawing', textSantai: 'Bisa gambar lingkaran sendiri — fine motor skill makin bagus', description: 'Sediakan alat gambar dan ajari gambar bentuk dasar.', isRedFlag: false, order: 2 },
  { ageMonthMin: 31, ageMonthMax: 36, category: 'bahasa', textCDC: 'Speaks in sentences of 5-6 words', textSantai: 'Udah bisa bikin kalimat 5-6 kata — bahasa makin kompleks dan lucu', description: 'Respons kalimatnya dan tambahkan kosakata baru dalam percakapan.', isRedFlag: true, order: 3 },
  { ageMonthMin: 31, ageMonthMax: 36, category: 'bahasa', textCDC: 'Talks about things that happened', textSantai: 'Bisa cerita kejadian — "Tadi Kashafa jatuh, sakit deh" — past tense mulai paham!', description: 'Tanya kegiatan hari ini: "Tadi ngapain aja?"', isRedFlag: false, order: 4 },
  { ageMonthMin: 31, ageMonthMax: 36, category: 'kognitif', textCDC: 'Knows own age and gender', textSantai: 'Tau berapa umurnya dan cowok atau cewek — self-awareness muncul', description: 'Latih dengan tanya: "Kashafa umur berapa?" "Kashafa cowok atau cewek?"', isRedFlag: false, order: 5 },
  { ageMonthMin: 31, ageMonthMax: 36, category: 'sosial', textCDC: 'Plays with other children', textSantai: 'Sudah bisa beneran main bareng teman — nggak cuma di samping lagi', description: 'Sering ajak bermain bersama anak lain.', isRedFlag: false, order: 6 },

  // ───── 37-48 BULAN (3-4 TAHUN) ─────
  { ageMonthMin: 37, ageMonthMax: 48, category: 'motor_kasar', textCDC: 'Hops on one foot', textSantai: 'Bisa lompat satu kaki — balance makin mantap!', description: 'Main permainan engklek bersama.', isRedFlag: false, order: 1 },
  { ageMonthMin: 37, ageMonthMax: 48, category: 'motor_halus', textCDC: 'Uses scissors', textSantai: 'Bisa pakai gunting — waktunya crafting dengan pengawasan!', description: 'Belikan gunting anak yang aman dan ajarkan cara memegang yang benar.', isRedFlag: false, order: 2 },
  { ageMonthMin: 37, ageMonthMax: 48, category: 'bahasa', textCDC: 'Tells stories', textSantai: 'Sudah bisa cerita dengan alur — ada awal, ada akhir, meski kadang ngarang', description: 'Minta dia cerita pengalaman atau cerita buku favorit.', isRedFlag: false, order: 3 },
  { ageMonthMin: 37, ageMonthMax: 48, category: 'kognitif', textCDC: 'Names some colors and numbers', textSantai: 'Tau beberapa warna dan angka — basic data literacy dimulai!', description: 'Main tebak warna dan hitung benda di sekitar rumah.', isRedFlag: false, order: 4 },
  { ageMonthMin: 37, ageMonthMax: 48, category: 'sosial', textCDC: 'Understands rules of games', textSantai: 'Mulai ngerti aturan permainan — dan mulai protes kalau kalah!', description: 'Ajarkan sportivitas: menang dan kalah itu normal.', isRedFlag: false, order: 5 },

  // ───── 49-60 BULAN (4-5 TAHUN) ─────
  { ageMonthMin: 49, ageMonthMax: 60, category: 'motor_kasar', textCDC: 'Skips, hops, swings on bars', textSantai: 'Bisa skip, lompat, gantungan — agility level naik drastis', description: 'Ajak ke taman bermain dengan beragam wahana.', isRedFlag: false, order: 1 },
  { ageMonthMin: 49, ageMonthMax: 60, category: 'motor_halus', textCDC: 'Draws person with at least 6 body parts', textSantai: 'Gambar orang dengan 6 bagian tubuh — seniman serius ini!', description: 'Sering minta dia gambar keluarga atau dirinya sendiri.', isRedFlag: false, order: 2 },
  { ageMonthMin: 49, ageMonthMax: 60, category: 'bahasa', textCDC: 'Speaks clearly enough for strangers to understand', textSantai: 'Bicaranya sudah jelas, orang asing pun bisa ngerti — public speaking ready!', description: 'Biarkan dia memesan sendiri di restoran atau ngobrol dengan kasir.', isRedFlag: true, order: 3 },
  { ageMonthMin: 49, ageMonthMax: 60, category: 'kognitif', textCDC: 'Counts 10 or more objects', textSantai: 'Bisa hitung 10 objek — data analytics basic unlocked!', description: 'Main hitung benda sehari-hari: batu, kelereng, mainan.', isRedFlag: false, order: 4 },
  { ageMonthMin: 49, ageMonthMax: 60, category: 'sosial', textCDC: 'Wants to be like friends', textSantai: 'Mulai ikut-ikutan teman — peer influence mulai. Pilihkan lingkungan yang positif ya, Bang', description: 'Perhatikan pergaulan dan beri ruang untuk memilih teman yang baik.', isRedFlag: false, order: 5 },
]

const immunizations = [
  { name: 'Hepatitis B 0', scheduleAge: 0, type: 'wajib', description: 'Diberikan dalam 24 jam setelah lahir.' },
  { name: 'Polio 0', scheduleAge: 0, type: 'wajib', description: 'Tetes mulut, diberikan saat lahir.' },
  { name: 'BCG', scheduleAge: 1, type: 'wajib', description: 'Mencegah TBC.' },
  { name: 'Polio 1', scheduleAge: 1, type: 'wajib', description: 'Imunisasi rutin.' },
  { name: 'DTP 1', scheduleAge: 2, type: 'wajib', description: 'Difteri, Tetanus, Pertusis.' },
  { name: 'HiB 1', scheduleAge: 2, type: 'wajib', description: 'Haemophilus Influenzae tipe B.' },
  { name: 'Polio 2', scheduleAge: 2, type: 'wajib', description: 'Imunisasi rutin.' },
  { name: 'PCV 1', scheduleAge: 2, type: 'tambahan', description: 'Mencegah radang paru (Pneumonia).' },
  { name: 'Rotavirus 1', scheduleAge: 2, type: 'tambahan', description: 'Mencegah diare berat.' },
  { name: 'DTP 2', scheduleAge: 3, type: 'wajib', description: 'Difteri, Tetanus, Pertusis dosis ke-2.' },
  { name: 'HiB 2', scheduleAge: 3, type: 'wajib', description: 'HiB dosis ke-2.' },
  { name: 'Polio 3', scheduleAge: 3, type: 'wajib', description: 'Imunisasi rutin.' },
  { name: 'DTP 3', scheduleAge: 4, type: 'wajib', description: 'Difteri, Tetanus, Pertusis dosis ke-3.' },
  { name: 'HiB 3', scheduleAge: 4, type: 'wajib', description: 'HiB dosis ke-3.' },
  { name: 'Polio 4', scheduleAge: 4, type: 'wajib', description: 'Imunisasi rutin.' },
  { name: 'PCV 2', scheduleAge: 4, type: 'tambahan', description: 'PCV dosis ke-2.' },
  { name: 'Rotavirus 2', scheduleAge: 4, type: 'tambahan', description: 'Rotavirus dosis ke-2.' },
  { name: 'MR / MMR 1', scheduleAge: 9, type: 'wajib', description: 'Campak dan Rubella.' },
  { name: 'PCV 3', scheduleAge: 12, type: 'tambahan', description: 'PCV dosis ke-3.' },
  { name: 'DTP 4', scheduleAge: 18, type: 'wajib', description: 'Booster DTP.' },
  { name: 'HiB 4', scheduleAge: 18, type: 'wajib', description: 'Booster HiB.' },
  { name: 'Polio 5', scheduleAge: 18, type: 'wajib', description: 'Booster Polio.' },
  { name: 'MR / MMR 2', scheduleAge: 18, type: 'wajib', description: 'Booster Campak/Rubella.' },
]

const recipes = [
  {
    title: 'Bubur Susu Apel',
    ageMinMonths: 6,
    ageMaxMonths: 8,
    category: 'sarapan',
    ingredients: '1/2 buah apel manis, 2 sdm tepung beras haluskan, 100ml ASI/Sufor',
    instructions: 'Kukus apel hingga lunak lalu blender. Masak tepung beras dengan air hingga meletup, campur dengan apel dan ASI.',
    calories: 120,
    prepTime: 15
  },
  {
    title: 'Nasi Tim Ayam Sayur',
    ageMinMonths: 9,
    ageMaxMonths: 11,
    category: 'siang',
    ingredients: '50g beras, 30g daging ayam cincang, wortel parut, kaldu ayam',
    instructions: 'Masak beras dengan kaldu hingga lembek. Masukkan ayam dan wortel, masak hingga air meresap dan tekstur pas.',
    calories: 180,
    prepTime: 30
  },
  {
    title: 'Perkedel Tahu Kukus',
    ageMinMonths: 12,
    ageMaxMonths: 24,
    category: 'snack',
    ingredients: '2 kotak tahu putih, 1 butir telur, daun seledri, sedikit garam',
    instructions: 'Hancurkan tahu, campur dengan telur dan seledri. Masukkan ke cetakan, kukus selama 20 menit.',
    calories: 90,
    prepTime: 25
  },
  {
    title: 'Sup Telur Puyuh Nutrisi',
    ageMinMonths: 12,
    ageMaxMonths: 36,
    category: 'malam',
    ingredients: '5 butir telur puyuh rebus, buncis, kentang, bawang putih, kaldu asli',
    instructions: 'Tumis bawang putih, masukkan kaldu dan kentang. Setelah kentang empuk, masukkan buncis dan telur puyuh.',
    calories: 210,
    prepTime: 20
  }
]

async function main() {
  console.log('🌱 Seeding database ParenTech...')

  // PENTING: seed bersifat idempotent dan TIDAK memakai deleteMany().
  // Menghapus baris master akan ikut menghapus MilestoneLog/ImmunizationLog
  // semua anak lewat onDelete: Cascade. Sebagai gantinya, cari baris yang sudah
  // ada lewat natural key lalu update; baris baru dibuat bila belum ada.
  // Seed aman dijalankan berulang kali.

  // Seed milestones (natural key: rentang usia + kategori + teks CDC)
  for (const ms of milestones) {
    const existing = await prisma.milestone.findFirst({
      where: {
        ageMonthMin: ms.ageMonthMin,
        ageMonthMax: ms.ageMonthMax,
        category: ms.category,
        textCDC: ms.textCDC,
      },
    })
    if (existing) {
      await prisma.milestone.update({ where: { id: existing.id }, data: ms })
    } else {
      await prisma.milestone.create({ data: ms })
    }
  }
  const milestoneCount = await prisma.milestone.count()
  console.log(`✅ Milestone: ${milestoneCount} baris di database`)

  // Seed immunizations (natural key: nama)
  for (const imm of immunizations) {
    await prisma.immunization.upsert({
      where: { name: imm.name },
      update: imm,
      create: imm,
    })
  }
  console.log(`✅ Imunisasi: ${immunizations.length} data berhasil di-seed`)

  // Seed recipes (natural key: judul). Resep seed bersifat global (parentId null)
  // dan hanya dibuat bila belum ada agar resep hasil generate user tidak tertimpa.
  for (const r of recipes) {
    const existing = await prisma.recipe.findFirst({ where: { title: r.title, parentId: null } })
    if (!existing) {
      await prisma.recipe.create({ data: { ...r, parentId: null } })
    }
  }
  console.log(`✅ Resep bawaan: ${recipes.length} data berhasil di-seed`)

  console.log('🎉 Database siap! ParenTech ready to go.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

// fitur/video-contoh-skrip-referensi.js — Video — daftar contoh skrip referensi dan cara memilihnya ke dalam prompt.
// (Nov 2026, permintaan user) SEMUA contoh bawaan lama (VB_REF_OPSI1..25 + VB_REFERENCE_OPTIONS_16 opsi 1-37) DIHAPUS.
// 21 Nov 2026: VB_REFERENCE_OPTIONS_16 diisi 12 skrip utama user (hook + cta). 26 Nov 2026: ditambah 21 skrip (Opsi 13-33), sebagian berkurung. Daftar 24 detik masih kosong. Kalau daftar kosong, blok REFERENCE tidak ditulis ke prompt (tidak error).
// Skrip utama boleh memuat isian dalam tanda kurung, mis. (kamera mendekat memperlihatkan ...); aturannya ada di baris CAMERA CUE system prompt
// (mode 1 produk + Bulk: video-prompt-sistem-dan-perbaikan-skrip.js; mode 2 suara: _vbBuildDuaSystemPrompt). AI menyalin bentuk kurung dari contoh persis (hanya produk/detailnya diganti).
// Cara menulis contoh berkurung: taruh kurung apa adanya di dalam teks hook/cta (juga di VB_REFERENCE_OPTIONS_DUA, di dalam salah satu dari 4 baris). Kurung tidak dihitung sebagai kata.
// Format satu opsi: {nama:'Opsi 1', def:'hook: ...\ncta: ...', combo:{}}  (combo opsional, kunci 'nadaKey|aksen' seperti sebelumnya).
// Skrip user sendiri ("Skrip Saya") tetap didahulukan lewat pbUserRefOpts() di _vbRefOpts().
// 23 Nov 2026 (permintaan user): mode "Campur dengan contoh bawaan". _vbRefOpts() kini memberi pbUserRefOpts() cara mengambil daftar bawaan (_vbRefBuiltin);
// saat mode campur, daftar yang dikembalikan = skrip user + contoh bawaan (satu array yang di-cache di pbUserRefOpts). Opsi milik user bertanda own:1.
// Tiap kali skrip diminta ke AI, SATU opsi dipilih acak tanpa pengulangan berurutan.
// 2 Des 2026 (permintaan user): VERSI MEDAN tiap contoh bawaan 16 detik ada di VB_REFERENCE_MEDAN_16 (kunci = nama opsi, mis. 'Opsi 1'; isi sama bentuknya dengan def). Dipakai OTOMATIS hanya kalau
// aksen yang dipilih = 'light Medan accent' (lewat _vbRefText); aksen lain tetap memakai def. Struktur, produk, dan tanda kurung kamera tiap opsi sama dengan versi aslinya; tiap bagian 23-28 kata. Opsi milik user (own:1) tidak disentuh.
// 11 Des 2026 (permintaan user): contoh skrip referensi TIDAK lagi dikirim ke AI. Instruksi skrip kini berbasis STRUKTUR KONTEN
// (VB_STRUKTUR_KONTEN di video-prompt-sistem-dan-perbaikan-skrip.js) dan hasilnya diperiksa AI "tim kreatif" (_vbTimKreatifStep).
// Daftar contoh di file ini TIDAK dihapus. true = contoh dikirim ke prompt lagi seperti dulu (blok REFERENCE, SAMPLE BOUNDARY, CAMERA CUE, cek contoh).
var VB_REFERENCE_IN_PROMPT=false;
var VB_REFERENCE_HEAD='REFERENCE (MAIN SCRIPT): the sample below is a finished script for a DIFFERENT product. Use it as your base and rewrite it yourself for the product in DATA: keep its structure (what hook and cta each do, in the same order), sentence rhythm, casual voice, slang level and the way it talks to the viewer, but change the situation, wording and details so everything truly fits DATA. Never keep its product, its scenario or its exact sentences, and never mention its product. Product, use, daily problem and benefits come ONLY from DATA (benefits only from its advantages), and the product is named following the PRODUCT NAME rule. Pronouns and address follow Greeting/REGISTER, not the sample. If the sample tone or accent differs from DATA, use it for structure only. If the sample is already written in the same regional accent as DATA, keep the same density of regional wording (a clear regional marker in every sentence) but never its sentences. If a rule below conflicts with the sample, the rule wins. If a REVISION note includes a CURRENT SCRIPT, keep its wording and change only what the note asks.\n';

var VB_REFERENCE_OPTIONS=[];     // durasi 24 detik (3 bagian: hook, story, cta) — kosong
var VB_REFERENCE_OPTIONS_16=[
  {nama:'Opsi 1',
   def:'hook: '+"gak usah pusing lagi bun kalo kolong dapur bunda berantakan banget, tinggal pasang gorden ini aja langsung kelihatan rapi seketika, gimana bun? praktis kan??"+'\n'+'cta: '+"aku tuh suka banget ya sama motifnya, tuh liat aja, masih banget bun tampilannya. yok cek harganya di bawah siapa tau bunda beruntung dapat harga murah",
   combo:{}},
  {nama:'Opsi 2',
   def:'hook: '+"buat kalian nih ya yang suka penampilan ala cowok-cowok cool, nah pakek nih kemeja gini, aura kalian tuh bikin cewek-cewek ngelirik."+'\n'+'cta: '+"jahitannya mana rapi banget lagi tuh, terus bagian kerahnya juga oke banget sih ini, cek dulu harganya siapa tau lu hoki dapat harga murah",
   combo:{}},
  {nama:'Opsi 3',
   def:'hook: '+"kalo susah bobo malam nah coba peluk guling ini aja pas bobo, dijamin lo bakalan nyaman banget deh soalnya empuk banget terus lucu parah"+'\n'+'cta: '+"untuk harga segini sih udah lumayan banget ya apalagi ini gulingnya gede loh, liat tuh, yok besti cek dulu harganya di bawah siapa tau lu hoki",
   combo:{}},
  {nama:'Opsi 4',
   def:'hook: '+"piknik tapi bawa bekal di kresek? duh malu-maluin banget sih. mending pakek tas piknik ini aja, estetik muat banyak lagi. lo pasti bakalan puas"+'\n'+'cta: '+"bayangin ya lu sama keluarga piknik terus bawa tas ini pasti deh yang lain bakalan kepo banget minta spill harganya, cek di bawah ya",
   combo:{}},
  {nama:'Opsi 5',
   def:'hook: '+"ini buat tante-tante yang mau kelihatan simpel. tuh tinggal selempangin tas ini aja gaya lu bakalan naik drastis. para cowok pun bakalan klepek-klepek sih ini"+'\n'+'cta: '+"gak usah panik besti, harganya murah gila loh ini, aku sih gak tau ya apa si seller ini lagi khilaf atau gimana pokoknya harganya gila sih",
   combo:{}},
  {nama:'Opsi 6',
   def:'hook: '+"mau keliatan elegan tapi dompet tipis? nah ini nih solusinya, pakek clutch ini aja loh besti, murah banget bahkan harganya gak nyampe seporsi seblak loh"+'\n'+'cta: '+"lumayan banget kan? tuh mana cakep lagi clutchnya, buruan deh mumpung si seller lagi khilaf kasih harga, harga normalnya mah gak segini, cek di bawah ya",
   combo:{}},
  {nama:'Opsi 7',
   def:'hook: '+"kalo lagi nyari kemeja yang cocok buat musim hujan, nah aku rekomendasikan kemeja ini nih. cakep parah sih ini, bisa bikin gaya cool naik drastis"+'\n'+'cta: '+"aku gak paham sih ya bahannya dari apa tapi coba deh lo bayangin lo pakek ini pas ketemu pacar lo itu, duh pasti klepek-klepek deh",
   combo:{}},
  {nama:'Opsi 8',
   def:'hook: '+"buat yang sering pegel-pegel kalo duduk lama, bisa nih cobain bantal alas ini, gini-gini empuk banget loh, lo bakalan betah duduk seharian deh"+'\n'+'cta: '+"coba deketin(kamera mendekat memperlihatkan bantal alas) nah jadi dia itu bisa di ikat di kursi, jadi nanti gak bakalan mudah ke geser deh, coba cek harganya di bawah",
   combo:{}},
  {nama:'Opsi 9',
   def:'hook: '+"nah ini tuh cocok banget buat para insomnia ya, dijamin deh kalo lo bobo sama guling gemes ini bawaannya gak pengen bangun lagi deh"+'\n'+'cta: '+"(kamera mendekat memperlihatkan guling) liat tuh, se empuk ini loh, yakin gak mau? kemarin sih harganya mahal ya gak tau deh sekarang harganya berapa, coba cek",
   combo:{}},
  {nama:'Opsi 10',
   def:'hook: '+"pengen pakek jas hujan tapi gak cocok sama lu soalnya lu pakek rok terus jas hujannya malah modelan celana, pengen pakek jas hujan gini aja dong"+'\n'+'cta: '+"bro, sini lu deketin kameranya(kamera mendekat memperlihatkan jas hujan yang dipakai) jadi jas hujan ini agak beda ya, dia itu modelan gamis jadi aman banget kalo lu biasanya bepergian pakek rok, gimana?",
   combo:{}},
  {nama:'Opsi 11',
   def:'hook: '+"duh lucu banget lagi, sini deketin kameranya(kamera mendekat memperlihatkan bantal) liat deh besti, bayangin aja lu bobo sama bantal ini, dijamin banget deh lo gak mau bangun lagi"+'\n'+'cta: '+"(kamera mendekat memperlihatkan bantal guling) liat nih besti, empuk banget, yang gilanya itu harganya murah banget, aku gak tau ya apakah si seller lagi khilaf atau apa, cek dulu lu dapat harga berapa",
   combo:{}},
  {nama:'Opsi 12',
   def:'hook: '+"kalo lo pengen kaos murah tapi bahannya adem, nah ini rekomendasi dari gua, harganya gak sampai 60 ribu dan lu bisa dapat dua loh"+'\n'+'cta: '+"sini deketin kameranya(kamera mendekat ke arah kaos) tuh liat cakep abis kan, mau lu pakek buat nongkrong kek. kerja kek. ini tuh udah nyaman banget. cek dulu harganya di bawah",
   combo:{}},
  {nama:'Opsi 13',
   def:'hook: '+"gak akan ada yang peduli sama kamar lo kalo bukan lu yang rapihin, serius pernahkan kan barang-barang dimana-mana, makanya masukin kesini aja."+'\n'+'cta: '+"gua tau banget lemari lu udah penuh banget sampe-sampe selimut aja binging mau ditaruh dimana, makanya beli storage box ini, murah loh, cek harga dibawah",
   combo:{}},
  {nama:'Opsi 14',
   def:'hook: '+"lo jangan pernah harap kamar lo rapi kalo bad cover aja masih bertebaran dimana-mana, mending lo simpan aja dalam storage box ini, praktis banget"+'\n'+'cta: '+"udah cantik,cakep,estetik pula, teruss!! murah lagi harganya, bad cover lu tinggal masukin aja dalam storage box ini. cepetan lah guys cek harganya di bawah",
   combo:{}},
  {nama:'Opsi 15',
   def:'hook: '+"piknik tapi bawa kresek? kampungan kali kau. mending pakek tas pinkin ini lah, masa bawa kresek? diketawain kau entar ama orang-orang"+'\n'+'cta: '+"sini liat(kamera mendekat ke arah tas piknik) secakep apa tas nya, ayolah guys, jangan lah kau malu maluin kali, udah muak aku liat kau, gak mahal ini harganya, cek dibawah",
   combo:{}},
  {nama:'Opsi 16',
   def:'hook: '+"lu kalo mau kelihatan cool ngapain pakek bawa tas mahal-mahal, itu malah bikin gaya lu makin norak, mending bawa clutch simpel ini aja, tuh capek lagi"+'\n'+'cta: '+"dan harganya gak mahal lagi, cocok banget kalo lu mau kelihatan lebih simpel dan elegan, dan kemarin sih harganya gak segini (nunjuk kebawah)coba deh cek dibawah",
   combo:{}},
  {nama:'Opsi 17',
   def:'hook: '+"satu clutch ini bisa bikin tampilan lo makin elegan walaupun oufit lo biasa aja, ukurannya kecil tapi disitulah tampilan kelihatan makin cool karna simpel"+'\n'+'cta: '+"jadi kalo mau ke cafe atau ke mall tinggal taruh aja hp atau lipstik ke clucth ini, simpel banget kan? cek dulu harganya dibawah",
   combo:{}},
  {nama:'Opsi 18',
   def:'hook: '+"ransel anak baru sebulan dipakek malah pada koyak, makanya kalo beli ransel itu jangan cuma harganya yang murah lah, kualitasnya juga penting kayak ransel ini"+'\n'+'cta: '+"coba liat baik-baik sebagus apa ransel ini, di toko mana ada modelan kayak secakep ini ya, liat tuh bun baik baik dan cek harganya dibawah",
   combo:{}},
  {nama:'Opsi 19',
   def:'hook: '+"jangan pernah pakek gorden kolong dapur ini kalo kamu mau dapur kamu jadi estetik seketika, coba deh liat ya secakep apa nih gorden. tuhhh"+'\n'+'cta: '+"dari motifnya aja udah keliatan kalo ini tuh bukan gorden kaleng-kaleng ya, ditempat lain mana ada kayak gini, kalo adapun harganya jutaan, mending cek harga dibawah",
   combo:{}},
  {nama:'Opsi 20',
   def:'hook: '+"percuma.... kolong dapur berantakan itu akan selalu keliatan berantakan kalo gak ditutup sama gorden ini, liat tuuh motifnya, cakep abis kan bun?"+'\n'+'cta: '+"percuma.... kolong dapur berantakan itu akan selalu keliatan berantakan kalo gak ditutup sama gorden ini, liat tuuh motifnya, cakep abis kan bun?",
   combo:{}},
  {nama:'Opsi 21',
   def:'hook: '+"kalo kolong dapur keliatan berantakan coba pakek gorden ini deh bun. dijamin tamu yang datang gak ada yang tau kalo dibalik gorden dapur ini berantakan banget"+'\n'+'cta: '+"sini(kamera mendekat ke arah produk). cantik kan bun? manis banget sih ini, aku aja sampe geleng-geleng kepala loh, mana murah banget lagi harganya, cek aja dibawah",
   combo:{}},
  {nama:'Opsi 22',
   def:'hook: '+"jangan heran kenapa orang-orang pada suka pakek tas selempan harajuku, ya karna kece abis loh, tuh liat.. kece parah kan? lu pasti bakalan suka deh"+'\n'+'cta: '+"terus kalo lu mau kekampus kan tinggal selempangin aja, praktis banget sih. harganya juga gak mahalan banget, pokoknya sesuai lah, mending cek sendiri deh dibawah",
   combo:{}},
  {nama:'Opsi 23',
   def:'hook: '+"mau glowing tapi gak mau pakek ini? mending lu jauh-jauh aja deh sana jangan temenan sama gua. ayo lah ini demi kecantikan lu loh"+'\n'+'cta: '+"lu tinggal pakek rutin aja dijamin cowok lu bakalan ngajak ketemuan deh setiap hari, buruan deh gak usah peduliin harga kalo masalah kecantikan, cek dibawah",
   combo:{}},
  {nama:'Opsi 24',
   def:'hook: '+"kalo lo mau anak lo rajin sekolah beli aja ransel cantik ini bun, dijamin sikecil bakalan semangat terus setiap hari sekolah dan bunda makin senang deh"+'\n'+'cta: '+"liat nih( kamera bergerak mendekat ke produk), cantik kan bun, duh ini sih manis banget ya, cepat deh bun panggil sikecil biat dia liat, dan belinya dibawah ya",
   combo:{}},
  {nama:'Opsi 25',
   def:'hook: '+"cara nyaman bobo dimalam hari tuh pakek piyama lah besti, masa sih lu nyaman pakek kaos doang, mana bolong lagi, pake ini lah cantik banget"+'\n'+'cta: '+"liat tuh cantik banget sih ini, mana murah lagi harganya, ini satu set harganya murah banget loh, kalo gak percara cek sendiri deh di bawah",
   combo:{}},
  {nama:'Opsi 26',
   def:'hook: '+"satu-satunya cara jadi cewek elegan buat bikin mantan lo nyesel adalah pakek jam tangan ini besti, tuh liat deh, cakep parah sih ini, iya gak?"+'\n'+'cta: '+"aku gak tau ya bahannya dari apa, tapi liat deh tuh cool parah desainnya, mana murah lagi harganya, cek aja sekarang di bawah",
   combo:{}},
  {nama:'Opsi 27',
   def:'hook: '+"jangan pernah berani-berani bilang kolong dapur ini norak kalo lu belum punya ya, ini tuh bisa nutupin barang berantakan lu didapur, tuh liat deh"+'\n'+'cta: '+"kemarin sih harganya mahal banget ya tapi sekarang sih gak tau ya harganya berapa, semoga aja siseller gatau ya harganya lagi murah, yuk cek dibawah",
   combo:{}},
  {nama:'Opsi 28',
   def:'hook: '+"jangan ngaku anak kece kalo lu belum punya clutch kayak gini, duh ini sih manis banget ya apalagi dia tuh punya kesan kesan cool gitu"+'\n'+'cta: '+"kalo cuma bawa hp doang atau lipstik atau apapun itu ya cukup lah buat masukin ke sini, simpel kali ini. cek deh harganya dibawah",
   combo:{}},
  {nama:'Opsi 29',
   def:'hook: '+"nyesel banget baru nemu sekarang. kenapa gak dari dulu sih, liat dih, tuh estetik banget mana murah lagi harganya, wajib punya sih kalo mau tampil elegan"+'\n'+'cta: '+"jadi kalo di ajak nongki nih ya sama besti ya lu tinggal simpan aja hp atau lipstik ke dalam sini. praktis banget kan, ayok cek harganya dibawah",
   combo:{}},
  {nama:'Opsi 30',
   def:'hook: '+"yang tau gorden kalong dapur ini pasti udah pada paham, hmmmm sini liat, cantik kali kan motifnya, nah kalo kolong berantakan kan jadi ketutup nih"+'\n'+'cta: '+"bayangin pas ada keluarga suami datang, duhh lu pasti bakalan pd(percaya diri) banget sama dapur lu yang estetik, harganya murah loh, kalo harga normal ya, ck deh",
   combo:{}},
  {nama:'Opsi 31',
   def:'hook: '+"ini nih yang namanya defenisi murah tapi gak murahan. barang sepraktis ini loh, jadi kalo lemari lu udah penuh, nah tinggal taruh dalam sini aja"+'\n'+'cta: '+"apalagi bad cover dirumah sering pusing kan naruhnya dimana? nah bisa nih bunda coba apalagi harganya itu loh yang bikin gila, cek deh dikeranjang bawah",
   combo:{}},
  {nama:'Opsi 32',
   def:'hook: '+"gak heran sih glow ini bisa viral, karna emang sebagus ini loh, sini liat.. tuh besti lu wajib coba sih ini, gila sih"+'\n'+'cta: '+"gua ngiranya ini harganya nyampe lima ratusan loh, pas cek keranjang, ehhhh. kok murah banget, ini siseller gak salah input harga kan? cek dulu deh",
   combo:{}},
  {nama:'Opsi 33',
   def:'hook: '+"baju kotor masih aja ditaruh di ember? loh itu mah gaya jaman dulu banget loh, mana baunya nyebar kemana-mana lagi, mending kan pakek rotan ini aja"+'\n'+'cta: '+"jadi ya tinggal ditutup aja bun, baunya gak bakal nyebar kemana dan tampilannya pun estetik parah, aku sih gak tau harganya berapa, mending cek dibawah",
   combo:{}}
];  // durasi 16 detik (hook + cta). 12 skrip utama dari user (21 Nov 2026) + 21 skrip tambahan (Opsi 13-33, 26 Nov 2026), teks apa adanya
// VERSI MEDAN (2 Des 2026): bahasa anak Medan (kau, kalen, kali, lah, pulak, tengok, cemana, kek, dah, alah), TANPA kata bah (dilarang di aturan logat), tanpa kata Batak/daerah.
// 'pala bapak kau' hanya di Opsi 15 (maks sekali per skrip). Opsi 20 versi Medan punya CTA sendiri (di versi aslinya CTA = hook yang sama).
var VB_REFERENCE_MEDAN_16={
  'Opsi 1':"hook: alah gak usah pusing kali kalau kolong dapur kau berantakan, tinggal pasang gorden ini aja dah, langsung rapi seketika. cemana, praktis kali kan?? tengok lah sendiri.\ncta: aku suka kali motifnya, tengok lah, masih cantik kali tampilannya. yok cek harganya di bawah, siapa tau kau beruntung dapat harga murah pulak, rugi kali kalau terlewat.",
  'Opsi 2':"hook: kalen yang suka gaya cowok cool, pakai kemeja ini lah. aura kau langsung naik, cewek-cewek pun pasti melirik kali tengok kau lewat, jadi pede kali kau.\ncta: jahitannya rapi kali pulak, bagian kerahnya pun oke kali, tengok lah sendiri. dah, cek lah harganya di bawah, siapa tau kau hoki dapat harga murah.",
  'Opsi 3':"hook: kalau susah tidur malam, cobalah peluk guling ini. empuk kali pulak, lucu pun kali, dijamin kau nyaman dan gak mau bangun lagi, tidur pun nyenyak kali.\ncta: harga segini dah lumayan kali, apalagi gulingnya besar kali, tengok lah. yok kawan, cek dulu harganya di bawah, siapa tau kau hoki dapat harga murah.",
  'Opsi 4':"hook: piknik tapi bawa bekal pakai kresek? malu-maluin kali itu lah. mending pakai tas piknik ini, estetik, muat banyak pulak, kau pasti puas, bawa apa pun muat.\ncta: bayangin kau piknik sama keluarga bawa tas ini, orang lain pasti kepo kali minta tau harganya, tengok lah nanti. cek di bawah lah.",
  'Opsi 5':"hook: ini buat tante-tante yang mau kelihatan simpel. selempangkan tas ini aja lah, gaya kau naik kali, cowok-cowok pun klepek-klepek tengok kau lewat, simpel kali.\ncta: gak usah panik, harganya murah kali lah ini. aku pun gak tau seller ini lagi khilaf atau cemana pulak, pokoknya murah kali, cek lah di bawah.",
  'Opsi 6':"hook: mau tampil elegan tapi dompet tipis? ini lah solusinya, pakai clutch ini aja lah. murah kali, harganya gak sampai seporsi seblak pun, hemat kali.\ncta: lumayan kali kan? clutchnya cantik pulak. cek lah di bawah, mumpung seller lagi khilaf kasih harga, harga normalnya mah bukan segini, rugi kali kalau gak cek.",
  'Opsi 7':"hook: kalau lagi cari kemeja yang cocok buat musim hujan, aku rekomendasikan kemeja ini lah. cantik kali pulak, gaya cool kau langsung naik, kece kali.\ncta: aku gak paham kali bahannya dari apa, tapi bayangin kau pakai ini ketemu pacar kau, pasti klepek-klepek dia tengok. cek lah di bawah, kawan.",
  'Opsi 8':"hook: buat yang sering pegal kalau duduk lama, cobalah bantal alas ini. empuk kali, kau pasti betah duduk seharian, gak pegal lagi pulak, percaya lah sama aku.\ncta: sini dekatkan(kamera mendekat memperlihatkan bantal alas) bisa diikat di kursi, jadi gak gampang geser lagi lah, aman kali dipakai seharian, kuat pulak. cek harganya di bawah, kawan.",
  'Opsi 9':"hook: ini cocok kali buat kalen yang susah tidur. tidur sama guling gemes ini, dijamin kau gak mau bangun lagi pulak, bawaannya betah kali, nyenyak pun kali.\ncta: (kamera mendekat memperlihatkan guling) tengok lah, seempuk ini kali. kau yakin gak mau? kemarin harganya mahal, sekarang cemana pulak aku gak tau, cek lah di bawah, kawan.",
  'Opsi 10':"hook: mau pakai jas hujan tapi gak cocok, kau pakai rok, jas hujannya malah model celana. repot kali kan itu. alah, pakai yang ini aja lah, cemana, mau?\ncta: sini dekatkan kameranya(kamera mendekat memperlihatkan jas hujan yang dipakai) jas hujan ini agak beda, model gamis, jadi aman kali kalau kau biasa pergi pakai rok. cemana, cocok kan sama kau?",
  'Opsi 11':"hook: alah lucu kali pulak, dekatkan kameranya(kamera mendekat memperlihatkan bantal) tengok lah, bayangin kau tidur sama bantal ini, dijamin kau gak mau bangun lagi, betah kali tidur kau.\ncta: (kamera mendekat memperlihatkan bantal guling) tengok ini, empuk kali. yang gilanya harganya murah kali, entah seller ini lagi khilaf atau cemana pulak, cek dulu lah kau dapat harga berapa.",
  'Opsi 12':"hook: kalau kau mau kaos murah tapi bahannya adem, ini rekomendasi aku lah. harganya gak sampai enam puluh ribu, kau bisa dapat dua pulak, hemat kali.\ncta: sini dekatkan kameranya(kamera mendekat ke arah kaos) tengok lah cantik kali kan, mau kau pakai nongkrong kek, kerja kek, nyaman kali pulak. cek dulu harganya di bawah, kawan.",
  'Opsi 13':"hook: gak ada yang peduli sama kamar kau kalau bukan kau sendiri yang rapikan. barang-barang berserak di mana-mana kan? makanya masukkan ke sini aja lah, rapi kali.\ncta: aku tau lemari kau dah penuh kali sampai selimut pun bingung mau ditaruh di mana, makanya beli storage box ini, murah pulak, cek harga di bawah.",
  'Opsi 14':"hook: jangan harap kamar kau rapi kalau bad cover masih berserak di mana-mana. mending simpan dalam storage box ini lah, praktis kali, sekali masuk langsung rapi.\ncta: dah cantik, cakep, estetik pula, murah lagi harganya. bad cover kau tinggal masukkan aja ke storage box ini. yok kawan, cek lah harganya di bawah, kalen.",
  'Opsi 15':"hook: piknik tapi bawa kresek? kampungan kali kau. mending pakai tas piknik ini lah, masa bawa kresek? diketawain kau nanti sama orang-orang, malu kali kau, tau gak?\ncta: sini tengok(kamera mendekat ke arah tas piknik) secantik apa tasnya, jangan lah kau malu-maluin kali, muak aku tengok kau. harganya gak mahal pun, cek di bawah, pala bapak kau!",
  'Opsi 16':"hook: kau mau kelihatan cool ngapain bawa tas mahal-mahal, malah norak gaya kau, tau gak? mending bawa clutch simpel ini aja lah, tengok, cantik kali.\ncta: harganya gak mahal pulak, cocok kali kalau kau mau tampil simpel dan elegan. kemarin harganya gak segini(nunjuk ke bawah) coba lah cek dulu di bawah.",
  'Opsi 17':"hook: satu clutch ini bisa bikin tampilan kau makin elegan walaupun outfit kau biasa aja. ukurannya kecil tapi di situ lah kelihatan cool kali, simpel.\ncta: kalau mau ke cafe atau ke mall, tinggal taruh hp atau lipstik ke clutch ini, praktis kali kan? cek dulu harganya di bawah lah, siapa tau cocok.",
  'Opsi 18':"hook: ransel anak baru sebulan dipakai dah koyak, makanya beli ransel jangan cuma harga yang murah, kualitasnya pun penting lah, kek ransel ini, kuat kali.\ncta: coba tengok baik-baik sebagus apa ransel ini, di toko mana ada model secantik ini pulak. tengok lah pelan-pelan dan cek harganya di bawah, kawan.",
  'Opsi 19':"hook: jangan pernah pasang gorden kolong dapur ini kalau kau mau dapur kau jadi estetik seketika, ya kan? tengok lah secantik apa gorden ini, tuh.\ncta: dari motifnya aja dah kelihatan ini bukan gorden kaleng-kaleng. di tempat lain mana ada kek gini, kalau pun ada harganya jutaan, cek lah di bawah.",
  'Opsi 20':"hook: percuma, kolong dapur berantakan itu bakal tetap kelihatan berantakan kalau gak ditutup gorden ini. tengok lah motifnya, cantik kali kan? kau suka pasti, tengok lah.\ncta: makanya pasang gorden ini, dapur kau langsung rapi dan cantik, tamu datang pun gak ada yang tau. murah kali pulak harganya, cek lah di bawah.",
  'Opsi 21':"hook: kalau kolong dapur kau kelihatan berantakan, coba pakai gorden ini lah. dijamin tamu yang datang gak ada yang tau di balik gorden ini berantakan kali.\ncta: sini(kamera mendekat ke arah produk) cantik kali kan? manis pulak, sampai geleng-geleng kepala aku tengok, mana murah kali pulak harganya, cek aja di bawah, jangan lupa ya kawan.",
  'Opsi 22':"hook: jangan heran kenapa orang-orang suka pakai tas selempang harajuku, ya karna keren kali, tengok lah, kece parah kan? kau pasti suka, kali ini aku jamin.\ncta: kalau kau mau ke kampus tinggal selempangkan aja, praktis kali. harganya pun gak mahal kali, pokoknya sesuai lah, mending cek sendiri di bawah.",
  'Opsi 23':"hook: mau glowing tapi gak mau pakai ini? alah, jauh-jauh lah kau sana, jangan temenan sama aku. ini demi cantik kau lah, tau gak kau?\ncta: kau pakai rutin aja, dijamin cowok kau ajak ketemuan tiap hari. gak usah peduli harga kalau urusan cantik, cek lah di bawah, kalen.",
  'Opsi 24':"hook: kalau kau mau anak kau rajin sekolah, belikan ransel cantik ini lah. dijamin si kecil semangat terus tiap hari ke sekolah, kau pun makin senang.\ncta: tengok ini(kamera bergerak mendekat ke produk) cantik kali kan, manis pulak. cepat lah panggil si kecil biar dia tengok sendiri, dan belinya di bawah ya, kawan, siapa tau suka.",
  'Opsi 25':"hook: cara nyaman tidur malam itu pakai piyama lah. masa kau nyaman pakai kaos aja, mana bolong pulak, pakai ini lah, cantik kali, adem kali pula.\ncta: tengok lah cantik kali, murah pulak harganya. satu set loh ini, murah kali pula. kalau gak percaya, cek sendiri lah di bawah, rugi kali kalau gak tengok.",
  'Opsi 26':"hook: satu-satunya cara jadi cewek elegan biar mantan kau menyesal itu pakai jam tangan ini lah. tengok, cantik kali kan, iya kan? kau setuju kan sama aku.\ncta: aku gak tau bahannya dari apa, tapi tengok lah desainnya cool kali, murah pulak harganya, sesuai kali sama gayanya. cek aja sekarang di bawah.",
  'Opsi 27':"hook: jangan berani bilang kolong dapur ini norak kalau kau belum punya. gorden ini bisa nutupin barang berantakan kau di dapur, tengok lah sendiri.\ncta: kemarin harganya mahal kali, sekarang cemana pulak aku gak tau, semoga seller gak tau harganya lagi murah. yok cek lah di bawah, kawan.",
  'Opsi 28':"hook: jangan ngaku anak keren kalau kau belum punya clutch kek gini. cantik kali, kesan cool nya dapat pulak, gak perlu mahal, simpel tapi paten kali.\ncta: kalau cuma bawa hp atau lipstik aja, cukup lah masukkan ke sini, simpel kali, gak ribet pulak. cek lah harganya di bawah, kawan.",
  'Opsi 29':"hook: nyesal kali baru nemu sekarang, kenapa gak dari dulu. tengok lah, estetik kali, murah pulak harganya, wajib punya kalau mau tampil elegan, paten kali.\ncta: kalau diajak nongkrong sama kawan, tinggal simpan hp atau lipstik ke dalam sini aja. praktis kali kan? yok cek harganya di bawah, siapa tau cocok.",
  'Opsi 30':"hook: yang tau gorden kolong dapur ini pasti dah paham. sini tengok, cantik kali motifnya kan? kalau kolong berantakan, jadi tertutup lah ini, aman kali.\ncta: bayangin pas keluarga suami datang, kau pasti pede kali sama dapur kau yang estetik. harganya murah kali pulak, kalau harga normal, alah, lain lah.",
  'Opsi 31':"hook: ini lah namanya murah tapi gak murahan. barang sepraktis ini, kalau lemari kau dah penuh, tinggal taruh dalam sini aja lah, rapi kali, gak ribet pulak.\ncta: apalagi bad cover di rumah, sering pusing kan naruhnya di mana? coba lah ini, harganya murah gila kali pulak, cek di keranjang bawah, kawan.",
  'Opsi 32':"hook: gak heran glow ini bisa viral, karna memang sebagus ini lah. sini tengok, kau wajib coba ini, gila kali, hasilnya paten pulak, kawan.\ncta: aku kira harganya sampai lima ratusan, pas cek keranjang, alah murah kali pulak. seller ini gak salah input harga kan? cek dulu lah, tengok sendiri.",
  'Opsi 33':"hook: baju kotor masih ditaruh di ember? alah itu gaya zaman dulu kali, mana baunya nyebar ke mana-mana pulak, mending pakai rotan ini lah, rapi kali.\ncta: tinggal ditutup aja, bau gak nyebar, tampilannya pun estetik kali. aku gak tau harganya berapa, mending kau cek sendiri di bawah lah, siapa tau cocok."
};
// VERSI SUNDA (2 Des 2026, permintaan user): bahasa Indonesia beraksen Sunda ringan (teh, mah, atuh, pisan, meni, teu, aya, naon, kumaha, nu, hayu, ieu, heula, wae), pasangan aku/kamu, nada lincah (tidak lembut/manis).
// Dipakai OTOMATIS hanya kalau aksen = 'light Sundanese accent' DAN durasi 16 detik (lewat _vbRefText). Aturannya: maks 2 kata Sunda berurutan, tanpa kata Medan/Jawa/Jakarta (kau, kali, lah, bah, wis, banget, sih, nih, dong, deh, gue, lo), tanpa kata maneh. Tiap bagian 23-28 kata.
var VB_REFERENCE_SUNDA_16={
  'Opsi 1':"hook: teu usah pusing atuh kalau kolong dapur kamu teh berantakan pisan, tinggal pasang gorden ieu wae, langsung rapi seketika. kumaha, praktis pisan kan?\ncta: aku mah suka pisan sama motifnya, perhatiin, masih meni cantik tampilannya. hayu cek harganya di bawah heula, siapa tau kamu beruntung dapat harga murah.",
  'Opsi 2':"hook: buat kamu teh yang suka gaya cowok cool, pakai kemeja ieu atuh. aura kamu langsung naik, cewek-cewek mah pasti melirik, percaya pisan sama aku.\ncta: jahitannya rapi pisan, bagian kerahnya juga oke meni pas, bahannya adem. hayu cek heula harganya di bawah, siapa tau kamu hoki dapat harga murah.",
  'Opsi 3':"hook: kalau susah tidur malam, coba atuh peluk guling ieu. empuk pisan, lucu meni gemes, dijamin kamu nyaman dan teu mau bangun lagi, tidur pun nyenyak.\ncta: harga segini mah udah lumayan pisan, apalagi gulingnya gede, lihat sendiri. hayu cek heula harganya di bawah, siapa tau kamu hoki dapat harga murah.",
  'Opsi 4':"hook: piknik tapi bawa bekal pakai kresek, aduh meni teu enak dilihat. mending pakai tas piknik ieu atuh, estetik, muat pisan, kamu pasti puas, bawa naon wae muat.\ncta: bayangin kamu piknik bareng keluarga bawa tas ieu, pasti orang lain kepo pisan nanya harganya. hayu cek heula di bawah, siapa tau kamu suka.",
  'Opsi 5':"hook: ieu buat tante-tante yang mau kelihatan simpel. tinggal selempangin tas ieu wae, gaya kamu langsung naik, cowok-cowok mah pasti kepincut lihat kamu lewat.\ncta: teu usah panik, harganya murah pisan, meni teu nyangka. aku sendiri teu ngerti seller ieu lagi khilaf atau kumaha, pokoknya meni murah, hayu cek di bawah.",
  'Opsi 6':"hook: mau tampil elegan tapi dompet lagi tipis, kumaha atuh? ieu solusinya, pakai clutch ieu wae. murah pisan, harganya teu sampai seporsi seblak, hemat pisan.\ncta: lumayan pisan kan? clutchnya meni cantik, simpel tapi elegan. hayu cek di bawah heula, mumpung seller lagi khilaf kasih harga, harga normalnya mah teu segini.",
  'Opsi 7':"hook: kalau lagi cari kemeja yang cocok buat musim hujan, aku mah rekomendasiin kemeja ieu atuh. cantik pisan, gaya cool kamu langsung naik, lihat sendiri.\ncta: aku teu paham bahannya dari naon, tapi bayangin kamu pakai ieu pas ketemu pacar, pasti kepincut pisan dia. hayu cek heula di bawah.",
  'Opsi 8':"hook: buat yang sering pegel kalau duduk lama, coba atuh bantal alas ieu. empuk pisan, kamu pasti betah duduk seharian, teu pegel lagi, percaya wae.\ncta: sini deketin(kamera mendekat memperlihatkan bantal alas) bisa diikat di kursi, jadi teu gampang geser lagi, aman pisan dipakai seharian, kuat meni. hayu cek harganya di bawah heula.",
  'Opsi 9':"hook: ieu cocok pisan buat kamu yang susah tidur. tidur bareng guling gemes ieu, dijamin teu mau bangun lagi, bawaannya betah pisan, nyenyak meni sampai pagi.\ncta: (kamera mendekat memperlihatkan guling) tuh lihat, seempuk ieu loh. kamu yakin teu mau? kemarin harganya mahal, sekarang kumaha aku teu tau, hayu cek heula di bawah, siapa tau murah.",
  'Opsi 10':"hook: mau pakai jas hujan tapi teu cocok, kamu pakai rok, jas hujannya malah model celana. repot pisan kan. coba atuh pakai ieu wae, kumaha, mau?\ncta: sini deketin kameranya(kamera mendekat memperlihatkan jas hujan yang dipakai) jas hujan ieu agak beda, model gamis, jadi aman pisan kalau kamu biasa pergi pakai rok. kumaha, cocok kan sama kamu?",
  'Opsi 11':"hook: aduh lucu pisan, sini deketin kameranya(kamera mendekat memperlihatkan bantal) tuh lihat, bayangin kamu tidur bareng bantal ieu, dijamin teu mau bangun lagi, betah pisan tidurnya, nyenyak meni.\ncta: (kamera mendekat memperlihatkan bantal guling) coba lihat, empuk pisan. yang gilanya harganya murah pisan, aku teu tau seller ieu lagi khilaf atau kumaha, hayu cek heula harganya berapa.",
  'Opsi 12':"hook: kalau kamu mau kaos murah tapi bahannya adem, ieu rekomendasi aku atuh. harganya teu sampai enam puluh ribu, kamu bisa dapat dua, hemat pisan.\ncta: sini deketin kameranya(kamera mendekat ke arah kaos) alus pisan kan, mau kamu pakai nongkrong atau kerja, nyaman pisan, adem meni. hayu cek heula harganya di bawah, siapa tau cocok.",
  'Opsi 13':"hook: teu aya orang yang peduli sama kamar kamu kalau bukan kamu sendiri yang rapihin. barang-barang berantakan di mana-mana, teu kapake pisan kan? makanya simpan ke sini wae atuh.\ncta: aku tau lemari kamu udah penuh pisan sampai selimut bingung mau ditaruh di mana, makanya beli storage box ieu, murah pisan, hayu cek harganya di bawah heula.",
  'Opsi 14':"hook: jangan harap kamar kamu teh rapi kalau bad cover masih berantakan di mana-mana. mending simpan di storage box ieu atuh, praktis pisan, sekali masuk langsung rapi.\ncta: udah cantik, alus, estetik pisan, murah lagi harganya. bad cover kamu tinggal masukin wae ke storage box ieu. hayu cek heula harganya di bawah.",
  'Opsi 15':"hook: piknik tapi bawa kresek, aduh kampungan pisan atuh. mending pakai tas piknik ieu, masa bawa kresek? diketawain kamu nanti sama orang-orang, meni malu, tau teu?\ncta: sini lihat(kamera mendekat ke arah tas piknik) secantik naon tasnya, jangan malu-maluin atuh, aku mah udah eneg lihatnya. harganya teu mahal pisan, hayu cek di bawah heula, ya.",
  'Opsi 16':"hook: kamu mau kelihatan cool kenapa bawa tas mahal-mahal, malah norak gaya kamu mah. mending bawa clutch simpel ieu aja atuh, coba lihat, cantik pisan.\ncta: harganya teu mahal pisan, cocok kalau kamu mau tampil simpel dan elegan, meni pas. kemarin harganya teu segini(nunjuk ke bawah) hayu cek heula di bawah, siapa tau masih murah.",
  'Opsi 17':"hook: satu clutch ieu bisa bikin tampilan kamu makin elegan walaupun outfit kamu biasa wae. ukurannya kecil tapi di situ meni kelihatan cool, simpel pisan.\ncta: kalau mau ke cafe atau ke mall tinggal taruh hp atau lipstik ke clutch ieu, praktis pisan kan? hayu cek heula harganya di bawah, siapa tau cocok.",
  'Opsi 18':"hook: ransel anak baru sebulan dipakai udah sobek, makanya beli ransel jangan cuma murah, kualitasnya mah penting atuh, kayak ransel ieu, kuat pisan, bagus meni.\ncta: coba lihat baik-baik sebagus naon ransel ieu, di toko mana aya model secantik ieu. hayu cek heula harganya di bawah, siapa tau kamu suka.",
  'Opsi 19':"hook: jangan pernah pasang gorden kolong dapur ieu kalau kamu mau dapur jadi estetik seketika, ya kan? coba lihat atuh secantik naon gorden ieu, tuh.\ncta: dari motifnya wae udah kelihatan ieu mah bukan gorden kaleng-kaleng. di tempat lain mana aya kayak gini, kalaupun aya harganya jutaan, hayu cek di bawah heula.",
  'Opsi 20':"hook: percuma, kolong dapur berantakan teh bakal tetap kelihatan berantakan kalau teu ditutup gorden ieu. lihat atuh motifnya, geulis pisan kan? kamu pasti suka pisan.\ncta: makanya pasang gorden ieu, dapur kamu langsung rapi dan cantik, tamu datang pun teu aya yang tau. murah pisan harganya, hayu cek di bawah heula.",
  'Opsi 21':"hook: kalau kolong dapur kamu kelihatan berantakan, coba atuh pakai gorden ieu. dijamin tamu yang datang teu aya yang tau di balik gorden ieu berantakan pisan.\ncta: sini(kamera mendekat ke arah produk) cantik pisan kan? manis meni, sampai geleng-geleng kepala aku lihatnya, mana murah pisan harganya, hayu cek di bawah heula, siapa tau kamu suka.",
  'Opsi 22':"hook: jangan heran kenapa orang-orang suka pakai tas selempang harajuku, ya karena keren pisan, kece parah kan? kamu mah pasti suka, aku jamin atuh.\ncta: kalau kamu mau ke kampus tinggal selempangin wae, praktis pisan. harganya juga teu mahal pisan, pokoknya sesuai atuh, mending hayu cek sendiri di bawah.",
  'Opsi 23':"hook: mau glowing tapi teu mau pakai ieu? ya udah atuh, jauh-jauh sana, jangan temenan sama aku. ieu demi cantik kamu loh, tau teu kamu?\ncta: kamu tinggal pakai rutin wae, dijamin cowok kamu ngajak ketemu tiap hari. teu usah peduli harga kalau urusan cantik, hayu cek heula di bawah.",
  'Opsi 24':"hook: kalau kamu mau anak kamu rajin sekolah, belikan ransel cantik ieu atuh. dijamin si kecil semangat terus tiap hari ke sekolah, kamu pun meni makin senang.\ncta: tuh lihat(kamera bergerak mendekat ke produk) cantik pisan kan, manis meni. hayu panggil si kecil biar lihat sendiri atuh, belinya di bawah ya, siapa tau dia suka pisan.",
  'Opsi 25':"hook: cara nyaman tidur malam teh pakai piyama atuh. masa kamu nyaman pakai kaos wae, mana bolong lagi, pakai ieu, cantik pisan, adem meni.\ncta: coba lihat cantik pisan, murah lagi harganya. satu set loh ieu, murah pisan. kalau teu percaya, hayu cek sendiri di bawah heula, rugi kalau teu lihat.",
  'Opsi 26':"hook: satu-satunya cara jadi cewek elegan biar mantan kamu nyesel teh pakai jam tangan ieu. tuh lihat, cantik pisan kan, iya kan? kamu setuju mah sama aku.\ncta: aku teu tau bahannya dari naon, tapi desainnya cool pisan, murah lagi harganya, meni sesuai sama gayanya. hayu cek wae sekarang di bawah.",
  'Opsi 27':"hook: jangan berani bilang kolong dapur ieu norak kalau kamu belum punya. gorden ieu bisa nutupin barang berantakan kamu di dapur, lihat sendiri atuh.\ncta: kemarin harganya mahal pisan, sekarang kumaha aku teu tau, semoga seller teu tau harganya lagi murah. hayu cek heula di bawah, siapa tau kamu hoki.",
  'Opsi 28':"hook: jangan ngaku anak keren kalau kamu belum punya clutch kayak ieu. cantik pisan, kesan cool-nya dapet meni, teu perlu mahal, simpel tapi alus, lihat dulu atuh.\ncta: kalau cuma bawa hp atau lipstik wae, cukup atuh masukin ke sini, simpel pisan, teu ribet. hayu cek heula harganya di bawah, siapa tau cocok.",
  'Opsi 29':"hook: nyesel pisan baru nemu sekarang, kenapa teu dari dulu. coba lihat, estetik pisan, murah lagi harganya, wajib punya kalau mau tampil elegan, alus pisan.\ncta: kalau diajak nongkrong bareng temen, tinggal simpan hp atau lipstik ke dalam sini wae. praktis pisan kan? hayu cek harganya di bawah heula, siapa tau cocok.",
  'Opsi 30':"hook: yang tau gorden kolong dapur ieu pasti udah paham. sini lihat, motifnya cantik pisan kan? kalau kolong berantakan, jadi ketutup atuh, aman pisan.\ncta: bayangin pas keluarga suami datang, kamu pasti pede pisan sama dapur kamu yang estetik. harganya murah meni, kalau harga normal mah, aduh, beda atuh.",
  'Opsi 31':"hook: ieu teh namanya murah tapi teu murahan. barang sepraktis ieu, kalau lemari kamu udah penuh, tinggal taruh di sini wae atuh, rapi pisan, teu ribet.\ncta: apalagi bad cover di rumah, sering pusing kan naruhnya di mana atuh? coba ieu, harganya murah pisan meni, hayu cek di keranjang bawah heula.",
  'Opsi 32':"hook: teu heran glow ieu bisa viral, karena memang sebagus ieu. sini lihat, kamu wajib coba atuh, gila pisan, hasilnya alus meni, percaya wae sama aku.\ncta: aku kira harganya sampai lima ratusan, pas cek keranjang, eh murah pisan. seller ieu teu salah input harga kan? hayu cek heula, lihat sendiri atuh.",
  'Opsi 33':"hook: baju kotor masih ditaruh di ember, aduh itu gaya jaman dulu pisan, mana baunya nyebar ke mana-mana, mending pakai rotan ieu atuh, rapi meni.\ncta: tinggal ditutup wae, bau teu nyebar, tampilannya juga estetik pisan. aku teu tau harganya berapa, mending kamu cek sendiri di bawah heula, siapa tau cocok."
};
function _vbRefBuiltin(){return _vbIsDua()?VB_REFERENCE_OPTIONS_DUA:(_vb16()?VB_REFERENCE_OPTIONS_16:VB_REFERENCE_OPTIONS);}
function _vbRefOpts(){if(!VB_REFERENCE_IN_PROMPT)return [];var _u=(typeof pbUserRefOpts==='function')?pbUserRefOpts(_vbRefBuiltin):null;if(_u)return _u;return _vbRefBuiltin();}
// 25 Okt 2026: contoh referensi diacak TANPA ulangan: semua opsi dikocok dulu, dipakai satu per satu (tiap panggilan AI = 1 opsi baru),
// baru dikocok lagi kalau habis; opsi pertama putaran baru dijamin beda dari opsi terakhir putaran sebelumnya.
var _vbRefBag=[],_vbRefLast=-1;
var _vbRefBagList=null;
// 13 Nov 2026 (audit): opsi contoh yang dipakai per produk disimpan (kunci = durasi|nama); saat REVISI (ada CURRENT SCRIPT) opsi yang sama dipakai lagi.
var _vbRefMemo={};
function _vbRefMemoKey(nama){return (typeof pbUserRefTag==='function'?pbUserRefTag():(typeof pbUserRefActive==='function'&&pbUserRefActive()?'own|':''))+(_vbIsDua()?'dua|':(_vb16()?'16|':'24|'))+String(nama||'').replace(/\s+/g,' ').trim().toLowerCase();}
function _vbPickReferenceIdx(){_vbPickReferenceOption();return _vbRefLast;}
function _vbPickReferenceOption(){
  var L=_vbRefOpts();
  if(!L||!L.length){_vbRefLast=-1;return null;} // daftar kosong: tidak ada contoh
  if(_vbRefBagList!==L){_vbRefBagList=L;_vbRefBag=[];_vbRefLast=-1;} // ganti durasi = daftar contoh beda, kocok ulang
  if(!_vbRefBag.length){
    var idx=[];for(var i=0;i<L.length;i++)idx.push(i);
    for(var a=idx.length-1;a>0;a--){var b=Math.floor(Math.random()*(a+1));var t=idx[a];idx[a]=idx[b];idx[b]=t;}
    if(idx.length>1&&idx[idx.length-1]===_vbRefLast){var t2=idx[idx.length-1];idx[idx.length-1]=idx[0];idx[0]=t2;}
    _vbRefBag=idx;
  }
  _vbRefLast=_vbRefBag.pop();
  return L[_vbRefLast]||L[0];
}
// v13.4 (16 Okt 2026, permintaan user): generate banyak produk sekaligus -> contoh referensi DIACAK PER PRODUK (semua opsi dibagi rata,
// tidak berulang berurutan lewat _vbDeal). Opsi yang terpakai ditulis SEKALI di system prompt (hemat token), tiap baris produk
// di DATA diberi tanda 'REF: Opsi N'. Produk tunggal tetap memakai satu opsi acak seperti sebelumnya.
function _vbRefKey(pitch,accent){
  var p=String(pitch==null?'':pitch).trim(),a=String(accent==null?'':accent).trim();
  var pk=(p==='toxic'||p==='snarky')?'toxic':(p==='bercanda'||p==='joking')?'joking':(p==='gaul'||p==='casual slang')?'gaul':p;
  return pk+'|'+a;
}
function _vbRefText(opt,k){
  if(!opt)return '';
  // Mode campur: opsi milik user (own:1) dan opsi bawaan masing-masing memakai opsi PERTAMA dari kelompoknya sebagai dasar combo,
  // jadi skrip user tidak pernah tertimpa combo bawaan (dan sebaliknya). Tanpa campuran, perilakunya sama dengan sebelumnya.
  var L0=_vbRefOpts()||[],base=L0[0]||{},bc;
  for(var bi=0;bi<L0.length;bi++){if(!!L0[bi].own===!!opt.own){base=L0[bi];break;}}
  bc=base.combo||{};
  var hit=(opt.combo&&opt.combo[k])||bc[k];
  if(!hit&&_vb16()&&!_vbIsDua()&&!opt.own&&/\|light Medan accent$/.test(String(k))&&VB_REFERENCE_MEDAN_16[opt.nama])hit=VB_REFERENCE_MEDAN_16[opt.nama]; // 2 Des 2026: aksen Medan -> contoh versi Medan (combo eksplisit tetap menang)
  if(!hit&&_vb16()&&!_vbIsDua()&&!opt.own&&/\|light Sundanese accent$/.test(String(k))&&VB_REFERENCE_SUNDA_16[opt.nama])hit=VB_REFERENCE_SUNDA_16[opt.nama]; // 2 Des 2026: aksen Sunda (16 detik saja) -> contoh versi Sunda
  if(!hit&&_vb16()){var pk0=String(k).split('|')[0];hit=(opt.combo&&opt.combo[pk0+'|neutral standard accent'])||bc[pk0+'|neutral standard accent'];} // 16 detik: aksen tanpa contoh -> pakai contoh nada yang sama versi netral
  return hit||opt.def||base.def||'';
}
function _vbPlanReferences(n){
  if(!_vbRefOpts().length)return []; // daftar kosong: _vbDeal tidak boleh dipanggil (loop tak berujung)
  var idx=[];for(var i=0;i<_vbRefOpts().length;i++)idx.push(i);
  return _vbDeal(idx,n);
}
function _vbReferenceBlockMulti(pitch,accent,plan){
  var k=_vbRefKey(pitch,accent),used=[];
  plan.forEach(function(i){if(used.indexOf(i)<0)used.push(i);});
  used.sort();
  used=used.filter(function(i){return _vbRefOpts()[i];});
  if(!used.length)return '';
  return VB_REFERENCE_HEAD.replace(/\n$/,' Each product in DATA is tagged with one sample (SAMPLE: Opsi N); use only that sample for that product and never mix samples.\n')
    +used.map(function(i){var o=_vbRefOpts()[i];return '['+o.nama+']\n'+_vbRefText(o,k);}).join('\n\n');
}
function _vbReferenceBlock(pitch,accent,forceIdx){
  var p=String(pitch==null?'':pitch).trim(),a=String(accent==null?'':accent).trim();
  var pk=(p==='toxic'||p==='snarky')?'toxic':(p==='bercanda'||p==='joking')?'joking':(p==='gaul'||p==='casual slang')?'gaul':p;
  var opt=(forceIdx!=null&&_vbRefOpts()[forceIdx])||_vbPickReferenceOption(),k=pk+'|'+a;
  if(!opt)return '';
  return VB_REFERENCE_HEAD+_vbRefText(opt,k);
}

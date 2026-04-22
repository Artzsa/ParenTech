export async function generateRecipeWithAI(ageMonths: number, childName: string, childAllergies?: string | null) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";

  if (!apiKey) {
    throw new Error("DeepSeek API Key tidak ditemukan di .env");
  }

  const prompt = `
    Anda adalah ahli gizi anak spesialis MPASI dan nutrisi anak berdasarkan standar Kementerian Kesehatan RI (Kemenkes).
    Tugas Anda adalah membuat 1 resep makanan sehat untuk anak bernama ${childName} yang berusia ${ageMonths} bulan.
    
    INFORMASI KESEHATAN ANAK:
    ${childAllergies ? `- ALERGI: ${childAllergies}. (PENTING: DILARANG KERAS menggunakan bahan yang mengandung ${childAllergies} dalam resep ini!)` : '- Tidak ada riwayat alergi.'}
    
    ATURAN STANDAR KEMENKES:
    1. Anak < 12 bulan: TIDAK BOLEH ada gula dan garam tambahan. Gunakan rasa alami dari bahan (lemak ayam, keju, atau buah).
    2. Tekstur harus sesuai usia:
       - 6-8 bulan: Bubur saring / lumat (puree).
       - 9-11 bulan: Bubur kasar / nasi tim / cincang halus.
       - 12 bulan ke atas: Makanan keluarga (nasi, lauk potong kecil).
    3. Komposisi: Harus mengandung Protein Hewani (sangat penting cegah stunting), Karbohidrat, dan sedikit Sayur/Buah.
    4. Gunakan bahan lokal Indonesia yang mudah ditemukan di pasar tradisional.
    
    KEMBALIKAN HANYA DALAM FORMAT JSON SEPERTI INI (TANPA PREAMBLE/PENJELASAN LAIN):
    {
      "title": "Nama Masakan",
      "category": "sarapan atau siang atau malam atau snack",
      "ingredients": "Daftar bahan yang dipisah koma",
      "instructions": "Langkah-langkah memasak yang singkat dan jelas",
      "calories": 150,
      "prepTime": 20
    }
  `;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are a professional pediatric nutritionist." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.message || "Gagal menghubungi AI");
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

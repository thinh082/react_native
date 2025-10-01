// Hàm tính cosine similarity giữa hai chuỗi (dạng bag-of-words)
export default function cosineSimilarity(a: string, b: string): number {
  // Chuyển về chữ thường và tách thành mảng từ theo whitespace
  const wordA = a.toLowerCase().split(/\s+/);
  const wordB = b.toLowerCase().split(/\s+/);

  // Lấy tập hợp tất cả các từ (unique) xuất hiện ở A hoặc B
  const allWords = Array.from(new Set([...wordA, ...wordB]));

  // Với mỗi từ trong allWords đếm tần suất trong wordA -> vectorA (bag-of-words)
  const vectorA = allWords.map((word) => wordA.filter((w) => w === word).length);

  // Tương tự cho wordB -> vectorB
  const vectorB = allWords.map((word) => wordB.filter((w) => w === word).length);

  // Tính tích vô hướng: sum( vectorA[i] * vectorB[i] )
  const dotProduct = vectorA.reduce((sum, val, i) => sum + val * vectorB[i], 0);

  // Tính độ dài (magnitude) của từng vector: sqrt(sum(val^2))
  const magnitudeA = Math.sqrt(vectorA.reduce((sum, val) => sum + val * val, 0));
  const magnitedeB = Math.sqrt(vectorB.reduce((sum, val) => sum + val * val, 0)); 

  // Nếu một trong hai vector có độ dài 0 (chuỗi rỗng hoặc không token nào) => similarity = 0
  if (magnitudeA === 0 || magnitedeB === 0) {
    return 0;
  }

  // Trả kết quả: dot / (|A| * |B|)
  return dotProduct / (magnitudeA * magnitedeB);
}

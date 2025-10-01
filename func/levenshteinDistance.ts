export default function levenshteinDistance (a: string, b: string): number {
  const lenA = a.length; // số ký tự của a
  const lenB = b.length; // số ký tự của b

  // tạo ma trận dp kích thước (lenA+1) x (lenB+1)
  // dp[i][j] = khoảng cách Levenshtein giữa tiền tố độ dài i của a và tiền tố độ dài j của b
  const dp: number[][] = Array.from({ length: lenA + 1 }, () => Array(lenB + 1).fill(0));

  // khởi tạo hàng/cột cơ sở:
  // dp[i][0] = i: để biến tiền tố độ dài i của a thành chuỗi rỗng cần i lần xóa
  for (let i = 0; i <= lenA; i++) {
    dp[i][0] = i;
  }
  // dp[0][j] = j: để biến chuỗi rỗng thành tiền tố độ dài j của b cần j lần chèn
  for (let j = 0; j <= lenB; j++) {
    dp[0][j] = j;
  }

  // điền ma trận theo quy hoạch động
  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      if (a[i - 1] === b[j - 1]) {
        // ký tự ở vị trí hiện tại giống nhau -> không tốn phép biến đổi
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        // chọn min của 3 thao tác:
        // - xoá ký tự từ A (tức biến tiền tố i-1 thành j rồi xoá ký tự a[i-1]): dp[i-1][j] + 1
        // - chèn ký tự vào A (thêm 1 ký tự để trùng với b[j-1]): dp[i][j-1] + 1
        // - thay thế ký tự (substitute): dp[i-1][j-1] + 1
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + 1
        );
      }
    }
  }

  // kết quả là khoảng cách giữa toàn bộ a và b
  return dp[lenA][lenB];
}

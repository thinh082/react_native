import api from "./api";

// định nghĩa interface cho dữ liệu sách
export interface Book {
  id: number;
  tenSach: string;
  soLuong: number;
  gia: number;
  moTa: string;
}

// hàm gọi API GetBooks
export async function GetBooks(): Promise<Book[]> {
  const respone = await api.get<Book[]>("/api/Book/GetBooks");
  return respone.data;
}

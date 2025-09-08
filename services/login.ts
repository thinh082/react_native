import api from "./api";
export interface LoginRespone {
  statusCode: number;
  message: string;
}
export async function login(
  Email: string,
  MatKhau: string
): Promise<LoginRespone> {
  const respone = await api.post<LoginRespone>(
    "/api/XacThucTaiKhoan/DangNhap",
    null,
    {
        params:{Email,MatKhau},
    }
  );
  return respone.data;
}

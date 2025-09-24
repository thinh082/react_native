import api from "./api"
import api_img from "./api_img";
export interface ThongTinRespone {
  id: number;
  tenKh: string;
  email: string
}
export interface ApiRespone {
  statusCode: number,
  message: string,
  data: ThongTinRespone

}
export interface UploadAvtRs {
  statusCode: number,
  message: string,
  url: string
}
export async function ThongTinCoBanHandle(IdTaiKhoan: number): Promise<ApiRespone> {
  const respone = api.post<ApiRespone>(`/api/KhachHang/ThongTinCoBan?IdTaiKhoan=${IdTaiKhoan}`);
  return (await respone).data;
}
export async function UpAvatarBanHandle(file: any): Promise<UploadAvtRs> {
  const formData = new FormData();
  formData.append("file", {
    uri: file.uri,
    type: file.type || "image/jpeg",
    name: file.fileName || "avatar.jpg",
  } as any);
  const response = await api_img.post<UploadAvtRs>("/api/KhachHang/UpAvatar?idTaiKhoan", formData,{
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}


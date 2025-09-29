import { getToken } from "../utils/secureStorage";
import api from "./api"
import api_img from "./api_img";
export interface ThongTinRespone {
  id: number;
  tenKh: string;
  email: string
  hinhAnh:string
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
export type CapNhatThongTinParams = {
  tenKh: string;
  email: string;
  soDienThoai: string;
  soNha: string;
  idPhuong: string;
  idQuan: string;
  idTinh: string;
};
export type Model = {
  tenKh: string;
  email: string;
  soDienThoai: string;
  soNha: string;
  idPhuong: number;
  idQuan: number;
  idTinh: number;
};
export type ThongTinCaNhanRespone = {
  statusCode: number;
  message: string;
  data : Model

}

export async function ThongTinCoBanHandle(): Promise<ApiRespone> {
  const token = await getToken();
  const respone = api.post<ApiRespone>(`/api/KhachHang/ThongTinCoBan`,{},{headers:{
    Authorization:`Bearer ${token}`
  }});
  return (await respone).data;
}
export async function CapNhatThongTinHandle(params: CapNhatThongTinParams) : Promise<ApiRespone> {
  const token = await getToken();
    const respone =  api.post<ApiRespone>("/api/KhachHang/CapNhatThongTin", params,{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data; 
  } 
export async function ThongTinCapNhat():Promise<ThongTinCaNhanRespone> {
  const token = await getToken();
  const respone = api.post<ThongTinCaNhanRespone>("/api/KhachHang/ThongTinCapNhat",null,{headers:{
    Authorization:`Bearer ${token}`
  }});
  return (await respone).data;
}

function getMimeTypeFromUri(uri: string): string {
  if (uri.endsWith(".png")) return "image/png";
  if (uri.endsWith(".jpg") || uri.endsWith(".jpeg")) return "image/jpeg";
  if (uri.endsWith(".gif")) return "image/gif";
  return "image/jpeg"; // fallback mặc định
}

export async function UpAvatarBanHandle(file: any): Promise<UploadAvtRs> {
    const token = await getToken();
  try {
    let mimeType = file.type;
    if (mimeType === "image") {
      mimeType = getMimeTypeFromUri(file.uri);
    }

    const formData = new FormData();
    formData.append("file", {
      uri: file.uri,
      type: mimeType,
      name: file.fileName || "avatar.jpg",
    } as any);

    const response = await api_img.post<UploadAvtRs>(
      `/api/KhachHang/UpAvatar`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization:`Bearer ${token}`
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error("Upload Avatar lỗi:", error.message || error);
    throw error;
  }
}




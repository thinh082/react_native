import { getToken } from "../utils/secureStorage";
import api from "./api"
import api_img from "./api_img";
export interface ThongTinRespone {
  tenKh: string;
  email: string;
  hinhAnh: string;
  isEmail: boolean;
  idTaiKhoan: number;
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
export type CapNhatPassportParams = {
  SoPassport?: string;
  TenTrenPassport?: string;
  NoiCap?: string;
  NgayCap?: string | Date; // ISO string hoặc Date
  NgayHetHan?: string | Date; // ISO string hoặc Date
  QuocTich?: string;
  LoaiPassport?: string;
  GhiChu?: string;
};
export type CapNhatThongTinParams = {
  tenKh: string;
  email: string;
  soDienThoai: string;
  soNha: string;
  gioiTinh : string;
  idPhuong: string;
  idQuan: string;
  idTinh: string;
  idQuocTich : string
};
export type CapNhatCCCDParams = {
  tenTrenCCCD: string;
  soCCCD: string;
  noiThuongTru: string;
  queQuan: string;
};
export type Model = {
  tenKh: string;
  email: string;
  soDienThoai: string;
  soNha: string;
  idPhuong: number;
  idQuan: number;
  idTinh: number;
  gioiTinh:number;
  idQuocTich:number;
};
export type ThongTinCaNhanRespone = {
  statusCode: number;
  message: string;
  data : Model

}
export interface ThongTinCCCDModel{
tenKh:string,
gioiTinh:number,
soCccd: string,
noiThuongTru:string,
queQuan:string,
idQuocTich:number
}
export interface ThongTinCCCD {
  statusCode:number,
  message:string,
  data:ThongTinCCCDModel
};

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
export async function ThongTinCapNhatCCCD():Promise<ThongTinCCCD> {
  const token = await getToken();
  const respone = api.post<ThongTinCCCD>("/api/KhachHang/ThongTinCCCD",null,{headers:{
    Authorization:`Bearer ${token}`
  }});
  return (await respone).data;
}
export async function CapNhatCCCDHandle(params: CapNhatCCCDParams) : Promise<ApiRespone> {
  const token = await getToken();
    const respone =  api.post<ApiRespone>("/api/KhachHang/CapNhatCCCD", params,{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data; 
  } 
export async function CapNhatPassportHandle(params: CapNhatPassportParams): Promise<ApiRespone> {
  const token = await getToken();
  // Chuẩn hoá ngày sang ISO yyyy-MM-dd nếu là Date
  const normalizeDate = (d?: string | Date) => {
    if (!d) return undefined;
    if (d instanceof Date) {
      const year = d.getFullYear();
      const month = `${d.getMonth() + 1}`.padStart(2, '0');
      const day = `${d.getDate()}`.padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    return d;
  };
  const payload = {
    SoPassport: params.SoPassport,
    TenTrenPassport: params.TenTrenPassport,
    NoiCap: params.NoiCap,
    NgayCap: normalizeDate(params.NgayCap),
    NgayHetHan: normalizeDate(params.NgayHetHan),
    QuocTich: params.QuocTich,
    LoaiPassport: params.LoaiPassport,
    GhiChu: params.GhiChu,
  };
  const respone = api.post<ApiRespone>("/api/KhachHang/CapNhatPassport", payload, { headers: { Authorization: `Bearer ${token}` } });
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

export interface MiddlewareCCCDResponse {
  statusCode: number;
  message: string;
}

// Thông tin Passport
export interface ThongTinPassportData {
  TenKh: string;
  GioiTinh: number;
  SoPassport?: string | null;
  TenTrenPassport?: string | null;
  NoiCap?: string | null;
  NgayCap?: string | null; // ISO từ BE
  NgayHetHan?: string | null; // ISO từ BE
  QuocTich?: string | null;
  LoaiPassport?: string | null;
  GhiChu?: string | null;
  IdQuocTich: number;
}
export interface ThongTinPassportResponse {
  statusCode: number;
  message: string;
  data: ThongTinPassportData;
}

export async function MiddlewareCCCDHandle(): Promise<MiddlewareCCCDResponse> {
  const token = await getToken();
  try {
    const respone = await api.post<MiddlewareCCCDResponse>("/api/Config/middlewareCCCD", null, { headers: { Authorization: `Bearer ${token}` } });
    return respone.data;
  } catch (error: any) {
    // Nếu có error response (403, 401, etc.), trả về data từ response
    if (error?.response?.data) {
      return error.response.data;
    }
    // Nếu không có response data, throw lại để component handle
    throw error;
  }
}

export async function ThongTinPassportHandle(): Promise<ThongTinPassportResponse> {
  const token = await getToken();
  const resp = await api.get<ThongTinPassportResponse>("/api/KhachHang/ThongTinPassport", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return resp.data;
}




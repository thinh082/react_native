import { getToken } from "../utils/secureStorage";
import api from "./api"

export interface VeMayBay {
  id: number;
  ngayDat: string;
  gia: number;
  thoiGianOsanBayDenUtc: string;
  thoiGianOsanBayDiUtc: string;
}

export interface Hotel {
  id: number;
  ngayDat: string; // để string, không phải number
  gia: number;
  hinh: string;
  tenPhong: string;
  soGiuong: number;
  moTa: string;
}

export interface DichVu {
  veMayBay: VeMayBay[];
  hotel: Hotel[];
}

export interface ApiResponse {
  statusCode: number;
  message: string;
  data: DichVu;
}

export async function LayDanhSachDichVuHandle() : Promise<ApiResponse>{
    const token = await getToken();
    const respone = api.get<ApiResponse>(`/api/DichVu/LayDanhSachDichVu`,{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data;
}
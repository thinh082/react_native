import { getToken } from "../utils/secureStorage";
import api from "./api"

export interface VeMayBay {
  loaiDichVu: string;
  id: number;
  ngayDat: string;
  diemDi: string;
  diemDen: string;
  thoiGianBatDau: string | null;
  thoiGianKetThuc: string | null;
  trangThai?: string | null;
}

export interface Hotel {
  id: number;
  ngayDat: string;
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

export interface ChiTietDichVuData {
    id: number;
    ngayDat: string;
    diemDi: string;
    diemDen: string;
    maSanBayDi: string;
    maSanBayDen: string;
    thoiGianBatDau: string | null;
    thoiGianKetThuc: string | null;
}

export interface ChiTietDichVuResponse {
    statusCode: number;
    message: string;
    data?: ChiTietDichVuData;
}

export async function ChiTietDichVuHandle(idDichVu: number, loaiDichVu: number): Promise<ChiTietDichVuResponse> {
    const token = await getToken();
    const response = api.get<ChiTietDichVuResponse>(`/api/DichVu/ChiTietDichVu`, {
        params: { idDichVu, loaiDichVu },
        headers: { Authorization: `Bearer ${token}` }
    });
    return (await response).data;
}
import api from "../api";
import { getToken } from "../../utils/secureStorage";

// ==================== TYPES ====================
export interface LuuChuyenBayRequest {
  idChuyenBay: number;
  idHangBay: number;
  maSanBayDi: string;
  maSanBayDen: string;
}

export interface LocChuyenBayModel {
  maSanBayDi?: string | null;
  maSanBayDen?: string | null;
  giaMin?: number | null;
  giaMax?: number | null;
  tenHangBay?: string | null;
}

// Interface cho dữ liệu chuyến bay từ API
export interface ChuyenBayItem {
  id: number;
  idHangBay: number;
  tenHangBay: string;
  maSanBayDi: string;
  tenSanBayDi: string;
  maSanBayDen: string;
  tenSanBayDen: string;
  soLichBay: number;
  soGheNgoi: number;
}

export interface LichBayItem {
  id: number;
  idTuyenBay: number;
  thoiGianOsanBayDiUtc: string;
  thoiGianOsanBayDenUtc: string;
  thoiGianBay: number;
  gia: number | null;
}

export interface TienNghiItem {
  id: number;
  idTienNghi: number;
  tenTienNghi: string;
  maTienIch: string;
}

export interface ChiTietChuyenBayResponse {
  id: number;
  idHangBay: number;
  hangBay: {
    id: number;
    tenHang: string;
  };
  maSanBayDi: string;
  sanBayDi: {
    maIata: string;
    ten: string;
    thanhPho: string | null;
    quocGia: string | null;
    timeZoneId: string;
    ianaTimeZoneId: string | null;
  };
  maSanBayDen: string;
  sanBayDen: {
    maIata: string;
    ten: string;
    thanhPho: string | null;
    quocGia: string | null;
    timeZoneId: string;
    ianaTimeZoneId: string | null;
  };
  soLichBay: number;
  soGheNgoi: number;
  soDatVe: number;
  lichBayHomNay: LichBayItem[];
  tienNghi: TienNghiItem[];
}

export interface ApiResponse<T = any> {
  statusCode: number;
  message: string;
  data?: T | null;
}

// ==================== AUTH HEADER ====================
async function withAuth() {
  const token = await getToken();
  return { Authorization: `Bearer ${token}` };
}

// ==================== API CALLS ====================

// 1) Danh sách chuyến bay
export async function GetDanhSachChuyenBay(filter?: LocChuyenBayModel | null): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.post<ApiResponse>("/api/QuanLyChuyenBay/GetDanhSachChuyenBay", filter || null, { headers });
  return resp.data;
}

// 3) Chi tiết chuyến bay
export async function GetChiTietChuyenBay(idChuyenBay: number): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.get<ApiResponse>("/api/QuanLyChuyenBay/GetChiTietChuyenBay", {
    params: { idChuyenBay },
    headers,
  });
  return resp.data;
}

// 4) Lưu (Thêm/Sửa) chuyến bay
export async function LuuChuyenBay(data: LuuChuyenBayRequest): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.post<ApiResponse>("/api/QuanLyChuyenBay/LuuChuyenBay", data, { headers });
  return resp.data;
}

// 5) Xóa chuyến bay
export async function XoaChuyenBay(idChuyenBay: number): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.post<ApiResponse>("/api/QuanLyChuyenBay/XoaChuyenBay", null, {
    params: { idChuyenBay },
    headers,
  });
  return resp.data;
}

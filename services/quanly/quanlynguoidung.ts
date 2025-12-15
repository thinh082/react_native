import api from "../api";
import { getToken } from "../../utils/secureStorage";

// ==================== TYPES ====================
export interface LocNguoiDungModel {
  email?: string | null;
  soDienThoai?: string | null;
  tenKhachHang?: string | null;
  loaiTaiKhoanId?: number | null;
  idQuocTich?: number | null;
}

export interface CapNhatNguoiDungRequest {
  idTaiKhoan: number;
  email?: string | null;
  soDienThoai?: string | null;
  loaiTaiKhoanId?: number | null;
  tenKhachHang?: string | null;
  diaChi?: string | null;
  gioiTinh?: number | null;
  idPhuong?: number | null;
  idQuan?: number | null;
  idTinh?: number | null;
  idQuocTich?: number | null;
}

export interface NguoiDungItem {
  id: number;
  email: string;
  soDienThoai: string | null;
  loaiTaiKhoanId: number | null;
  tenLoaiTaiKhoan: string | null;
  tenKhachHang: string | null;
  idQuocTich: number | null;
  tenQuocTich: string | null;
  hinhAnh: string | null;
  soDatVe: number;
  soDatPhong: number;
  coCCCD: boolean;
  soPassport: number;
}

export interface LichSuDatVeItem {
  id: number;
  ngayDat: string;
  trangThai: string;
  gia: number | null;
  tenChuyenBay: string | null;
}

export interface LichSuThanhToanItem {
  id: number;
  maThanhToan: string;
  ngayThanhToan: string;
  soTien: number;
  loaiDichVu: string | null;
  tenPhuongThuc: string | null;
}

export interface KhachHangCccdItem {
  id: number;
  soCccd: string | null;
  tenTrenCccd: string | null;
  ngayCap: string | null;
  noiCap: string | null;
  noiThuongTru: string | null;
  queQuan: string | null;
}

export interface KhachHangPassportItem {
  id: number;
  soPassport: string;
  tenTrenPassport: string | null;
  ngayCap: string | null;
  ngayHetHan: string | null;
  noiCap: string | null;
  quocTich: string | null;
  loaiPassport: string | null;
  ghiChu: string | null;
}

export interface ChiTietNguoiDungResponse {
  taiKhoan: {
    id: number;
    email: string;
    soDienThoai: string | null;
    loaiTaiKhoanId: number | null;
    loaiTaiKhoan: {
      id: number;
      tenLoai: string;
    } | null;
    hinhAnh: string | null;
    isEmail: boolean | null;
    ngayTao: string | null;
  };
  khachHang: {
    id: number;
    tenKh: string;
    diaChi: string | null;
    gioiTinh: number | null;
    idPhuong: number | null;
    phuong: {
      idPhuong: number;
      tenPhuong: string;
    } | null;
    idQuan: number | null;
    quan: {
      idQuan: number;
      tenQuan: string;
    } | null;
    idTinh: number | null;
    tinh: {
      idTinh: number;
      tenTinh: string;
    } | null;
    idQuocTich: number | null;
    quocTich: {
      id: number;
      quocTich1: string;
    } | null;
  } | null;
  khachHangCccd: KhachHangCccdItem | null;
  khachHangPassports: KhachHangPassportItem[];
  lichSuDatVe: LichSuDatVeItem[];
  lichSuThanhToan: LichSuThanhToanItem[];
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

// 1) Danh sách người dùng
export async function GetDanhSachNguoiDung(filter?: LocNguoiDungModel | null): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.post<ApiResponse>("/api/QuanLyNguoiDung/GetDanhSachNguoiDung", filter || null, { headers });
  return resp.data;
}

// 2) Chi tiết người dùng
export async function GetChiTietNguoiDung(idTaiKhoan: number): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.get<ApiResponse>("/api/QuanLyNguoiDung/GetChiTietNguoiDung", {
    params: { idTaiKhoan },
    headers,
  });
  return resp.data;
}

// 3) Cập nhật người dùng
export async function CapNhatNguoiDung(data: CapNhatNguoiDungRequest): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.post<ApiResponse>("/api/QuanLyNguoiDung/CapNhatNguoiDung", data, { headers });
  return resp.data;
}

// 4) Xóa người dùng
export async function XoaNguoiDung(idTaiKhoan: number): Promise<ApiResponse> {
  const headers = await withAuth();
  const resp = await api.post<ApiResponse>("/api/QuanLyNguoiDung/XoaNguoiDung", null, {
    params: { idTaiKhoan },
    headers,
  });
  return resp.data;
}


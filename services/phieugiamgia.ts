import { getToken } from "../utils/secureStorage";
import api from "./api"

export interface ApiRespone{
    statusCode :number;
    message:string;
    data:PhieuGiamGiaModel[];
    data2:ChiTietPhieuGiamGiaModel[];
}
export interface PhieuGiamGiaModel{
    id:number;
    maGiamGia:string,
    giaTriGiam:string;
    ngayKetThuc:string;
    noiDung?:string;
    active?:boolean;
}
export interface ChiTietPhieuGiamGiaModel{
    id:number,
    idMaGiamGia:number,
    ngaySuDung:string,
    maGiamGia:string,
    giaTriGiam:string,
    idLoaiGiamGia:number,
    ngayKetThuc :string,
    noiDung :string
}

// Admin side
export interface AdminPhieuGiamGiaItem {
    id: number;
    maGiamGia: string;
    giaTriGiam: number;
    ngayKetThuc: string; // ISO string
    noiDung?: string;
    active?: boolean;
    loaiGiamGia?: string; // tên loại giảm
}

export interface ThemPhieuGiamGiaModel {
    Id?: number;
    MaGiamGia: string;
    GiaTriGiam: number;
    NgayKetThuc: string; // ISO
    NoiDung?: string;
    Active?: boolean;
    IdLoaiGiamGia: number;
}

export interface AdminListResponse {
    statusCode: number;
    message: string;
    data: AdminPhieuGiamGiaItem[];
}

export interface BasicResponse {
    statusCode: number;
    message: string;
}

export async function LayToanBoPhieuGiamGiaHandle() : Promise<ApiRespone>{
    const token = await getToken();
    const respone = api.get<ApiRespone>(`/api/PhieuGiamGia/LayToanBoPhieuGiamGia`,{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data;
}
export async function TimPhieuGiamGiahandle(maGiamGia:string) : Promise<ApiRespone>{

    const respone = api.post<ApiRespone>(`/api/PhieuGiamGia/TimKiemMaGiamGia?maGiamGia=${maGiamGia}`,);
    return (await respone).data;
}
export async function ApplyVoucherHandle(idMaGiamGia:number) : Promise<ApiRespone>{
    const token = await getToken();
    const respone = api.post<ApiRespone>(`/api/PhieuGiamGia/ApplyVoucher?idMaGiamGia=${idMaGiamGia}`,{},{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data;
}
export async function LayDanhSachChiTietPhieuGiamGia() {
    const token = await getToken();
    const respone = api.post<ApiRespone>(`/api/PhieuGiamGia/LayDanhSachChiTietPhieuGiamGia`,{},{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data;
}
export function formatGiaTriGiam(value: string): string {
  const num = Number(value);

  if (isNaN(num)) return value; 

  return num < 100
    ? `${num}%`
    : `${num.toLocaleString("vi-VN")} VNĐ`;
}

// ================= ADMIN API =================
export async function Admin_GetDanhSachPhieuGiamGia(): Promise<AdminListResponse> {
    const token = await getToken();
    const resp = await api.get<AdminListResponse>(
        "/api/PhieuGiamGia/GetDanhSachPhieuGiamGia",
        { headers: { Authorization: `Bearer ${token}` } }
    );
    return resp.data;
}

export async function Admin_ActivePhieuGiamGia(idPhieuGiamGia: number): Promise<BasicResponse> {
    const token = await getToken();
    const resp = await api.post<BasicResponse>(
        `/api/PhieuGiamGia/ActivePhieuGiamGia?idPhieuGiamGia=${idPhieuGiamGia}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
    );
    return resp.data;
}

export async function Admin_CapNhatPhieuGiamGia(model: ThemPhieuGiamGiaModel): Promise<BasicResponse> {
    const token = await getToken();
    const resp = await api.post<BasicResponse>(
        "/api/PhieuGiamGia/CapNhatPhieuGiamGia",
        model,
        { headers: { Authorization: `Bearer ${token}` } }
    );
    return resp.data;
}

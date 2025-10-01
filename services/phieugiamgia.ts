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

import api from "./api"

export interface ApiRespone{
    statusCode :number;
    message:string;
    data:PhieuGiamGiaModel[];
}
export interface PhieuGiamGiaModel{
    id:number;
    maGiamGia:string,
    giaTriGiam:string;
    ngayKetThuc:string;
    noiDung?:string;
    active?:boolean;
}
export async function LayToanBoPhieuGiamGiaHandle(idTaiKhoan:number) : Promise<ApiRespone>{
    const respone = api.get<ApiRespone>(`/api/PhieuGiamGia/LayToanBoPhieuGiamGia?IdTaiKhoan=${idTaiKhoan}`);
    return (await respone).data;
}
export async function TimPhieuGiamGiahandle(maGiamGia:string) : Promise<ApiRespone>{
    const respone = api.post<ApiRespone>(`/api/PhieuGiamGia/TimKiemMaGiamGia?maGiamGia=${maGiamGia}`);
    return (await respone).data;
}
export async function ApplyVoucherHandle(idTaiKhoan:number,idMaGiamGia:number) : Promise<ApiRespone>{
    const respone = api.post<ApiRespone>(`/api/PhieuGiamGia/ApplyVoucher?idTaiKhoan=${idTaiKhoan}&idMaGiamGia=${idMaGiamGia}`);
    return (await respone).data;
}
export function formatGiaTriGiam(value: string): string {
  const num = Number(value);

  if (isNaN(num)) return value; 

  return num < 100
    ? `${num}%`
    : `${num.toLocaleString("vi-VN")} VNĐ`;
}

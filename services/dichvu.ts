import { getToken } from "../utils/secureStorage";
import api from "./api"

export interface VeMayBay{
    Id:number
    NgayDat : string,
    Gia : number,
    ThoiGianOsanBayDenUtc : string,
    ThoiGianOsanBayDiUtc : string,
}
export interface Hotel{
    Id : number,
    NgayDat: number,
    Gia:number,
    Hinh:string,
    TenPhong:string,
    SoGiuong:number,
    MoTa : string
}
export interface DichVu{
    VeMayBay : VeMayBay[];
    Hotel: Hotel[]
}
export interface ApiRespone {
   statusCode :number;
    message:string;
    data : DichVu
}
export async function LayDanhSachDichVuHandle() : Promise<ApiRespone>{
    const token = await getToken();
    const respone = api.get<ApiRespone>(`/api/DichVu/LayDanhSachDichVu`,{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data;
}
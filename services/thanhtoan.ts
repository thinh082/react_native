import { getToken } from "../utils/secureStorage";
import api from "./api"

export interface ApiRespone{
    statusCode :number;
    message:string;
    data:ThanhToanModel[];
}
export interface ThanhToanModel{
    id:number,
    maThanhToan:number,
    soTien:number,
    ngayThanhToan:string,
    loaiDichVu:string,
    phuongThucThanhToan:string,
    trangThai:string,
    congThanhToan:string
}

export async function GetThanhToan() : Promise<ApiRespone>{
    const token = await getToken();
    const respone = api.get<ApiRespone>(`/api/ThanhToan/GetThanhToan`,{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data;
}
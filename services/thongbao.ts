import { getToken } from "../utils/secureStorage"
import api from "./api"

export interface ApiRespone{
    statusCode :number,
    message:string
    data: ThongBao[]
}
export interface Chitietrespone{
  statusCode :number,
    message:string
    data: ThongBao
}
export interface ThongBao {
  id:number;
  idTaiKhoan: number;
  tieuDe: string;
  noiDung: string;
  isRead: boolean;
  hinhAnh:string;
  ngayTao: string;        
}
export async function xoaThongBao(idThongBao:number):Promise<ApiRespone> {
  const respone = await api.post<ApiRespone>(`/api/ThongBao/XoaThongBao?idThongBao=${idThongBao }`,);
  return (await respone).data;
}

export async function LayThongBaoHandle(): Promise<ThongBao[]> {
  const token = await getToken();
  const respone = await api.post<ThongBao[]>(
    `/api/ThongBao/ThongBao`,{},{headers:{Authorization:`Bearer ${token}`}}
  );
  return respone.data;  
}
export async function ChiTietThongBaoHandle(idThongBao:number):Promise<Chitietrespone> {
  const respone = await api.post<Chitietrespone>(`/api/ThongBao/ChiTietThongBao?idThongBao=${idThongBao}`);
  return (await respone).data;
}
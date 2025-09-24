import api from "./api"

export interface ApiRespone{
    statusCode :number,
    message:string
    data: ThongBao[]
}
export interface ThongBao {
  id:number;
  idTaiKhoan: number;
  tieuDe: string;
  noiDung: string;
  isRead: boolean;
  ngayTao?: string;        
}


export async function LayThongBaoHandle(idTaiKhoan:number): Promise<ThongBao[]> {
  const respone = await api.post<ThongBao[]>(
    `/api/ThongBao/ThongBao?idTaiKhoan=${idTaiKhoan}`
  );
  return respone.data;  
}
export async function ChiTietThongBaoHandle(idThongBao:number):Promise<ThongBao> {
  const respone = await api.post<ThongBao>(`/api/ThongBao/ChiTietThongBao?idThongBao=${idThongBao}`);
  return (await respone).data;
}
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


export async function LayThongBaoHandle(idTaiKhoan:number): Promise<ThongBao[]> {
  const respone = await api.post<ThongBao[]>(
    `/api/ThongBao/ThongBao?idTaiKhoan=${idTaiKhoan}`
  );
  return respone.data;  
}
export async function ChiTietThongBaoHandle(idThongBao:number):Promise<Chitietrespone> {
  const respone = await api.post<Chitietrespone>(`/api/ThongBao/ChiTietThongBao?idThongBao=${idThongBao}`);
  return (await respone).data;
}
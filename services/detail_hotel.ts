import { getToken } from "../utils/secureStorage";
import api from "./api"

export interface ApiRespone{
    statusCode :number,
    message:string,
    data : Model[],
    url:string,
    state:string
}
export interface Model{
    id:number;
    tenPhong:string;
    moTa:string;
    gia:number;
    hinh:string;
} 
export interface DetailHotelModel{
    id:number,
tenPhong:string,
moTa:string,
gia:number,
hinh:string,
}
export async function DatHangHandle(id: number, idChiTietPhieuGiamGia: number, force: boolean, gia: number, selectedPayment: number) : Promise<ApiRespone> {
    const token = await getToken();
    const response = api.post<ApiRespone>(
        `/api/Order/DatHang?idSanPham=${id}&idChiTietPhieuGiamGia=${idChiTietPhieuGiamGia}&gia=${gia}&selectedPayment=${selectedPayment}&force=${force}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
    );

    return (await response).data;
}

export async function GetDetailHotel(id:number):Promise<ApiRespone> {
    const respone = api.post(`/api/Hotel/GetHotelById?id=${id}`);
    return (await respone).data;
}
export async function GetHotel() :Promise<ApiRespone>{
    const respone = await api.get<ApiRespone>("/api/Hotel/GetAllHotel");
    return (await respone).data;
}
export async function middlewareCCCD(): Promise<ApiRespone> {
  const token = await getToken();

  try {
    const response = await api.post<ApiRespone>(
      "/api/Config/middlewareCCCD",
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.data) {
      return error.response.data; 
    } else {
      return { statusCode: 500, message: "Lỗi kết nối đến server" };
    }
  }
}

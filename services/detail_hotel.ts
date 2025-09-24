import api from "./api"

export interface ApiRespone{
    statusCode :number,
    message:string
    qr:string
}
export async function DatHotelHandle(idTaiKhoan:number) : Promise<ApiRespone>{
    const respone = api.post<ApiRespone>(`/api/Hotel/DatHotel?idTaiKhoan=${idTaiKhoan}`,);
    return (await respone).data;
}
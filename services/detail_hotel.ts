import { getToken } from "../utils/secureStorage";
import api from "./api"

export interface ApiRespone{
    statusCode :number,
    message:string
    qr:string
}
export async function DatHotelHandle() : Promise<ApiRespone>{
    const token = await getToken();
    const respone = api.post<ApiRespone>(`/api/Hotel/DatHotel`,{},{headers:{Authorization:`Bearer ${token}`}});
    return (await respone).data;
}
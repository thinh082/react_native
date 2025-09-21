
import api from "./api"

export interface ForgotRespone{
    statusCode :number,
    message:string
}
export async function ForgotPasswordHandle(Email:string,soCCCD:string) : Promise<ForgotRespone>{
    const respone = api.post<ForgotRespone>("/api/XacThucTaiKhoan/QuenMatKhau", null, {
  params: { Email, soCCCD },
});
    return (await respone).data;
}
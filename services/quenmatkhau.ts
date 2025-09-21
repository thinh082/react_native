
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
export async function ConfirmOTPHandle(Email:string,otp : string):Promise<ForgotRespone> {
    const respone = api.post<ForgotRespone>("/api/XacThucTaiKhoan/XacNhanOtp",null,{
        params:{Email,otp},
    });
    return (await respone).data;
}
export async function ChangePassword(Email:string,matKhau:string,xacNhanMatKhau:string) {
    const respone = api.post<ForgotRespone>("/api/XacThucTaiKhoan/DoiMatKhau",null,{params:{Email,matKhau,xacNhanMatKhau}});
    return (await respone).data;
}
import api from "./api"

export interface LoginRespone{
    statusCode :number,
    message:string,
    token:string
}
export async function LoginHandle(TaiKhoan:string,MatKhau:string) : Promise<LoginRespone>{
    const respone = api.post<LoginRespone>("/api/XacThucTaiKhoan/dangnhap",{TaiKhoan,MatKhau});
    return (await respone).data;
}
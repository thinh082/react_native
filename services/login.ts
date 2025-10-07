import api from "./api"

export interface LoginRespone{
    statusCode :number,
    message:string,
    token:string
}
export interface LoginGoogle{
    statusCode :number,
    message:string,
    url:string
}
export async function LoginHandle(TaiKhoan:string,MatKhau:string) : Promise<LoginRespone>{
    const respone = api.post<LoginRespone>("/api/XacThucTaiKhoan/dangnhap",{TaiKhoan,MatKhau});
    return (await respone).data;
}
export async function LoginGoole(state:string) : Promise<LoginGoogle>{
    const respone = api.get<LoginGoogle>(`/api/XacThucTaiKhoan/Create_url_google?state=${state}`);
    return (await respone).data;
}
